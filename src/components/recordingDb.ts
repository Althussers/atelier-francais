import { openDB, type DBSchema } from 'idb'
import { z } from 'zod'
import { activeProfile } from '../data/cloud'

const metadata = z.object({
  id: z.string().uuid(),
  at: z.number().int().positive(),
  text: z.string().max(100_000),
  duration: z.number().min(0),
  rating: z.enum(['再练一次', '基本流畅', '轻松完成']).optional(),
})
export type VoiceRecording = z.infer<typeof metadata> & { blob: Blob }
type LocalRecording = VoiceRecording & { profile: string }
interface AudioDB extends DBSchema {
  recordings: {
    key: [string, string]
    value: LocalRecording
    indexes: { profile: string }
  }
}

function connect() {
  return openDB<AudioDB>('atelier-francais-recordings', 1, {
    upgrade(db) {
      db.createObjectStore('recordings', { keyPath: ['profile', 'id'] }).createIndex(
        'profile',
        'profile',
      )
    },
  })
}

export const recordingsChanged = 'atelier:recordingsChanged'
const notify = () => window.dispatchEvent(new Event(recordingsChanged))

export async function saveRecording(record: VoiceRecording) {
  const profile = activeProfile()
  const db = await connect()
  try {
    await db.put('recordings', { ...record, profile })
    notify()
  } finally {
    db.close()
  }
}

export async function removeRecording(id: string) {
  const profile = activeProfile()
  const db = await connect()
  try {
    await db.delete('recordings', [profile, id])
    notify()
  } finally {
    db.close()
  }
}

export async function listRecordings(): Promise<VoiceRecording[]> {
  const profile = activeProfile()
  const db = await connect()
  try {
    const all = await db.getAllFromIndex('recordings', 'profile', profile)
    return all.map(({ profile: _, ...entry }) => entry).sort((a, b) => b.at - a.at)
  } finally {
    db.close()
  }
}

export async function clearRecordings() {
  const profile = activeProfile()
  const db = await connect()
  try {
    const tx = db.transaction('recordings', 'readwrite')
    const keys = await tx.store.index('profile').getAllKeys(profile)
    await Promise.all([...keys.map((key) => tx.store.delete(key)), tx.done])
    notify()
  } finally {
    db.close()
  }
}

// The backup contains plain data, never a URI to fetch or a profile name.
const backup = z.array(
  metadata.extend({
    audio: z.base64().min(4),
    type: z.string().regex(/^audio\/(mp4|webm|ogg|aac|mpeg|wav)(;\s*codecs=[a-zA-Z0-9., "_-]+)?$/i),
  }),
)

export function validateRecordings(raw: unknown): void {
  if (!backup.safeParse(raw).success)
    throw new Error('录音备份格式有误，请使用本应用导出的完整文件。')
}

export async function exportRecordings() {
  return Promise.all(
    (await listRecordings()).map(async ({ blob, ...rest }) => {
      const encoded = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(String(reader.result).split(',')[1])
        reader.onerror = () => reject(reader.error)
        reader.readAsDataURL(blob)
      })
      return { ...rest, type: blob.type, audio: encoded }
    }),
  )
}

export async function restoreRecordings(raw: unknown) {
  const profile = activeProfile()
  const records = backup.parse(raw).map(({ type, audio, ...rest }) => ({
    ...rest,
    profile,
    blob: new Blob([Uint8Array.from(atob(audio), (c) => c.charCodeAt(0))], { type }),
  }))
  const db = await connect()
  try {
    const tx = db.transaction('recordings', 'readwrite')
    await Promise.all([...records.map((record) => tx.store.put(record)), tx.done])
    notify()
  } finally {
    db.close()
  }
}
