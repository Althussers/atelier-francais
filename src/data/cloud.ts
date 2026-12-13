import type { SupabaseClient } from '@supabase/supabase-js'
import { empty, merge, type Journal } from './records'
import { parseJournal } from './validate'

const endpoint = import.meta.env.VITE_SUPABASE_URL
const publicKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY
// Only the public publishable key or a legacy anonymous JWT may be bundled.
function publicConfig() {
  try {
    return (
      new URL(endpoint).protocol === 'https:' &&
      (publicKey.startsWith('sb_publishable_') ||
        JSON.parse(atob(publicKey.split('.')[1].replaceAll('-', '+').replaceAll('_', '/'))).role ===
          'anon')
    )
  } catch {
    return false
  }
}
export const configured = publicConfig()
const scope = 'atelier-v1:' + import.meta.env.BASE_URL + ':' + endpoint
const profileKey = scope + ':profile'
function readProfile() {
  try {
    return configured ? localStorage.getItem(profileKey) || 'guest' : 'guest'
  } catch {
    return 'guest'
  }
}
const profile = readProfile()
export function activeProfile() {
  return profile
}
export const signedIn = profile !== 'guest'

export function watchAccount() {
  const check = () => {
    if (readProfile() !== profile) location.reload()
  }
  window.addEventListener('storage', check)
  window.addEventListener('pageshow', check)
  return () => {
    window.removeEventListener('storage', check)
    window.removeEventListener('pageshow', check)
  }
}

let clientPromise: Promise<SupabaseClient> | undefined
async function client() {
  if (!configured) throw Error('尚未配置云端。')
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(endpoint, publicKey, {
      auth: { storageKey: scope + ':auth', detectSessionInUrl: false },
    }),
  )
  return clientPromise
}

export async function signIn(email: string, password: string) {
  const backend = await client()
  const { data, error } = await backend.auth.signInWithPassword({ email: email.trim(), password })
  if (error || !data.user) throw Error('登录失败，请检查邮箱、密码和网络。')
  if (signedIn && data.user.id !== profile) {
    await backend.auth.signOut({ scope: 'local' })
    throw Error('此档案已绑定其他账号。请先退出再切换账号。')
  }
  localStorage.setItem(profileKey, data.user.id)
  location.reload()
}

export async function signOut() {
  try {
    const backend = await client()
    await backend.auth.signOut({ scope: 'local' })
  } finally {
    localStorage.removeItem(scope + ':auth')
    localStorage.removeItem(profileKey)
    location.reload()
  }
}

export interface SyncQueue {
  // Until acknowledged by Postgres, pending edits live in the journal with their clocks.
  journal: Journal
  generation: string | null
  revision: number
  dirty: boolean
}

const TABLE = 'atelier_profiles'
interface Snapshot {
  document: unknown
  revision: number
  generation: string
}
export interface Remote {
  load: () => Promise<Snapshot | null>
  save: (row: Snapshot, base: Snapshot | null) => Promise<boolean>
}

export async function connect(): Promise<Remote> {
  if (!signedIn || readProfile() !== profile) throw Error('请登录后再同步。')
  const backend = await client()
  const {
    data: { session },
  } = await backend.auth.getSession()
  if (session?.user.id !== profile) throw Error('登录已过期，请重新登录原账号。')
  return {
    async load() {
      const { data, error } = await backend
        .from(TABLE)
        .select('document,revision,generation')
        .eq('user_id', profile)
        .maybeSingle()
      if (error) throw Error('无法读取云端，请检查账号与数据库配置。')
      return data
    },
    async save(row, base) {
      const table = backend.from(TABLE)
      const query = base
        ? table
            .update(row)
            .eq('user_id', profile)
            .eq('generation', base.generation)
            .eq('revision', base.revision)
        : table.insert({ ...row, user_id: profile })
      const { data, error } = await query.select('revision').maybeSingle()
      if (error?.code === '23505') return false // another device inserted first
      if (error) throw Error('云端写入未成功。请检查权限和存储空间。')
      return !!data
    },
  }
}

export async function sync(queue: SyncQueue, remote: Remote): Promise<SyncQueue> {
  for (let tries = 0; tries < 4; tries++) {
    const base = await remote.load()
    if (queue.generation && queue.generation !== base?.generation) {
      // Server wipe is authoritative. Never resurrect deleted data from an offline device.
      return {
        journal: base ? parseJournal(base.document) : empty(),
        generation: base?.generation ?? null,
        revision: base?.revision ?? 0,
        dirty: false,
      }
    }
    if (!queue.dirty && base && queue.revision === base.revision) return queue
    const merged = base ? merge(queue.journal, parseJournal(base.document)) : queue.journal
    if (base && !queue.dirty)
      return { ...queue, journal: merged, generation: base.generation, revision: base.revision }
    const revision = (base?.revision ?? 0) + 1
    const generation = base?.generation ?? crypto.randomUUID()
    if (await remote.save({ generation, revision, document: merged }, base)) {
      return { journal: merged, generation, revision, dirty: false }
    }
  }
  throw Error('另一台设备正在写入，稍后将重新合并。')
}

export async function eraseCloud() {
  const remote = await connect()
  const generation = crypto.randomUUID()
  const base = await remote.load()
  const revision = (base?.revision ?? 0) + 1
  if (!(await remote.save({ generation, revision, document: empty() }, base)))
    throw Error('另一台设备刚刚修改了数据，请确认后再清除。')
  return { generation, revision }
}
