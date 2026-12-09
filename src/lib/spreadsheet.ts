import { supabase } from '@/integrations/supabase/client'
import { validEmail, type Status } from './guru-rules'
export function parseSpreadsheet(buffer: ArrayBuffer) {
  return new Promise<Record<string, unknown>[]>((resolve, reject) => {
    const worker = new Worker(new URL('./import.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = e => { worker.terminate(); if (e.data.error) reject(new Error(e.data.error)); else resolve(e.data.rows) }
    worker.onerror = () => { worker.terminate(); reject(new Error('File tidak dapat dibaca.')) }
    worker.postMessage(buffer, [buffer])
  })
}
/** Adds new teachers and updates existing ones (matched by email) from spreadsheet rows. */
export async function syncGuru(rows: Record<string, unknown>[]) {
  const { data: existing, error } = await supabase.from('guru').select('id,email').limit(10000)
  if (error) throw new Error(error.message)
  const byEmail = new Map(existing.map(g => [g.email.toLowerCase(), g.id]))
  const seen = new Set<string>(); let added = 0, updated = 0, skipped = 0
  for (const r of rows) {
    const nama = String(r['Nama'] ?? '').trim(), email = String(r['Email'] ?? '').trim().toLowerCase(), s = String(r['Status_Sertifikat'] ?? '').trim()
    if (!nama || !validEmail(email) || seen.has(email) || (s !== 'Berhak' && s !== 'Tidak Berhak')) { skipped++; continue }
    seen.add(email)
    const value = { nama, email, sekolah: String(r['Sekolah'] ?? '').trim(), status_sertifikat: s as Status }
    const id = byEmail.get(email)
    const { error: e } = id ? await supabase.from('guru').update(value).eq('id', id) : await supabase.from('guru').insert(value)
    if (e) skipped++; else if (id) updated++; else added++
  }
  return { added, updated, skipped }
}
