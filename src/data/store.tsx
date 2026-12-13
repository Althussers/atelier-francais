import { createContext, type ReactNode, useContext, useEffect, useState } from 'react'
import { openDB, type IDBPDatabase, type DBSchema } from 'idb'
import type { State } from '../types'
import {
  activeProfile,
  connect,
  eraseCloud,
  signedIn,
  sync,
  watchAccount,
  type SyncQueue,
} from './cloud'
import { changeData, empty, merge, type Journal } from './records'
import { parseJournal } from './validate'

type Persistence = 'saved' | 'saving' | 'error'
interface Store {
  state: State
  update: (change: (state: State) => State) => void
  persistence: Persistence
  syncStatus: string
  synchronize: () => Promise<void>
  clearProfile: () => Promise<void>
  restore: (data: State) => Promise<void>
}

const Context = createContext<Store | null>(null)
export function useStore() {
  const store = useContext(Context)
  if (!store) throw Error('请在 StoreProvider 内使用 useStore')
  return store
}

interface Profile extends SyncQueue {
  epoch: string
}
interface Database extends DBSchema {
  profiles: { key: string; value: Profile }
}
const profile = activeProfile()

function blank(): Profile {
  return {
    epoch: crypto.randomUUID(),
    journal: empty(),
    generation: null,
    revision: 0,
    dirty: false,
  }
}

async function openProfile() {
  const db = await openDB<Database>('atelier-v1', 1, {
    upgrade(db) {
      db.createObjectStore('profiles')
    },
  })
  const tx = db.transaction('profiles', 'readwrite')
  const raw = await tx.store.get(profile)
  let local = raw
  if (!local) {
    local = blank()
    await tx.store.put(local, profile)
  } else if (!local.journal) {
    // Upgrade the original unclocked local v1 snapshot exactly once.
    local = { ...blank(), journal: changeData(empty(), parseJournal(raw).data) }
    await tx.store.put(local, profile)
  }
  await tx.done
  parseJournal(local.journal)
  return { db, local }
}

function manager(db: IDBPDatabase<Database>, local: Profile, render: (store: Store) => void) {
  let journal = local.journal
  let persistence: Persistence = 'saved'
  let syncStatus = signedIn ? '等待同步' : '仅保存在本机'
  let syncing = false,
    closed = false
  const channel =
    typeof BroadcastChannel === 'function'
      ? new BroadcastChannel('atelier-v1:' + profile)
      : undefined

  function show() {
    if (!closed)
      render({
        state: journal.data,
        update,
        persistence,
        syncStatus,
        synchronize,
        clearProfile,
        restore,
      })
  }

  async function transaction(work: (row: Profile) => Profile) {
    const tx = db.transaction('profiles', 'readwrite')
    const row = await tx.store.get(profile)
    if (!row || row.epoch !== local.epoch) {
      location.reload()
      throw Error('本机档案发生变化，请刷新页面。')
    }
    const next = work(row)
    if (next !== row) await tx.store.put(next, profile)
    await tx.done
    if (next !== row) channel?.postMessage('refresh')
    return next
  }

  // Changes are visible synchronously. IDB read/write transactions serialize tabs.
  // A stale tab cannot replace newer records, nor undo a profile wipe.
  let version = 0
  let timer: number
  async function save(next: Journal) {
    const token = ++version
    journal = next
    persistence = 'saving'
    show()
    try {
      const saved = await transaction((row) => ({
        ...row,
        journal: merge(row.journal, next),
        dirty: signedIn,
      }))
      if (version === token) {
        journal = merge(journal, saved.journal)
        persistence = 'saved'
        if (signedIn) {
          syncStatus = '本机已保存，等待同步'
          clearTimeout(timer)
          timer = window.setTimeout(synchronize, 2500)
        }
      }
    } catch (error) {
      persistence = 'error'
      throw error
    } finally {
      show()
    }
  }

  function update(f: (s: State) => State) {
    if (closed) return
    const next = changeData(journal, f(journal.data))
    if (next !== journal) void save(next).catch(() => {}) // visible error remains until a successful write
  }

  async function restore(data: State) {
    await save(changeData(journal, data))
  }

  async function clearProfile() {
    if (syncing) throw Error('正在同步，请稍后再试。')
    syncing = true
    try {
      const next = { ...blank(), ...(signedIn ? await eraseCloud() : {}) }
      await transaction(() => next)
      closed = true
    } finally {
      syncing = false
    }
  }

  async function synchronize() {
    if (closed || !signedIn || syncing) return
    if (!navigator.onLine) {
      syncStatus = '离线中，恢复联网后同步'
      show()
      return
    }
    syncing = true
    syncStatus = '正在同步…'
    show()
    try {
      const before = await transaction((row) => row)
      const result = await sync(before, await connect())
      const wiped = before.generation && before.generation !== result.generation
      const after = await transaction((row) => {
        if (wiped) return { ...result, epoch: crypto.randomUUID() }
        if (
          row.revision > before.revision &&
          (row.generation !== result.generation || row.revision > result.revision)
        )
          return row
        const merged = merge(result.journal, row.journal)
        return { ...row, ...result, journal: merged, dirty: merged !== result.journal }
      })
      if (wiped) {
        location.reload()
        return
      }
      journal = merge(journal, after.journal)
      syncStatus = after.dirty ? '等待同步' : '已同步 · ' + new Date().toLocaleTimeString('zh-CN')
    } catch (error) {
      syncStatus = (error instanceof Error ? error.message : '同步未完成。') + ' 稍后自动重试'
    } finally {
      syncing = false
      show()
    }
  }

  async function refresh() {
    try {
      const row = await transaction((row) => row)
      journal = merge(journal, row.journal)
    } catch {
      persistence = 'error'
    }
    show()
  }
  if (channel) channel.onmessage = refresh
  const unwatch = watchAccount()
  const interval = signedIn ? window.setInterval(synchronize, 60000) : undefined
  window.addEventListener('online', synchronize)
  window.addEventListener('focus', refresh)
  show()
  void synchronize()
  return () => {
    closed = true
    clearInterval(interval)
    clearTimeout(timer)
    window.removeEventListener('online', synchronize)
    window.removeEventListener('focus', refresh)
    unwatch()
    channel?.close()
    db.close()
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<Store>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let active = true,
      dispose: (() => void) | undefined
    openProfile()
      .then(({ db, local }) => {
        if (active) dispose = manager(db, local, setStore)
        else db.close()
      })
      .catch(() => {
        if (active) setFailed(true)
      })
    return () => {
      active = false
      dispose?.()
    }
  }, [])
  if (failed)
    return (
      <main role="alert">
        <h1>无法读取学习档案</h1>
        <p>为保护原记录，已停止写入。请允许本站使用浏览器存储，检查磁盘空间后刷新。</p>
        <button className="btn" onClick={() => location.reload()}>
          重新读取
        </button>
      </main>
    )
  if (!store) return <p role="status">正在读取学习记录…</p>
  return (
    <Context.Provider value={store}>
      {store.persistence === 'error' && (
        <div
          className="card"
          role="alert"
          style={{ position: 'fixed', bottom: 8, left: 8, right: 8, zIndex: 1000 }}
        >
          无法保存到本机，请立即<a href="#/settings">导出备份</a>，再检查存储空间。
        </div>
      )}
      {children}
    </Context.Provider>
  )
}
