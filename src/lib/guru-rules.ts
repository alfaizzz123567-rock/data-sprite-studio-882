import type { Tables, Enums } from '@/integrations/supabase/types'
export type Guru = Tables<'guru'>
export type Role = Enums<'app_role'>
export type Status = Enums<'certificate_status'>
export const PAGE_SIZE = 20
export const canWrite = (role: Role) => role === 'admin' || role === 'operator'
export const canDelete = (role: Role) => role === 'admin'
export const validEmail = (email: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
export type GuruInput = { nama: string; email: string; sekolah: string; status_sertifikat: Status }
export type ImportRow = { row: number; value: GuruInput; errors: string[]; saved?: boolean }
export function validateRows(rows: Record<string, unknown>[], existing: string[]): ImportRow[] {
  const counts = new Map<string, number>()
  const emails = new Set(existing.map(e => e.trim().toLowerCase()))
  for (const row of rows) { const email = String(row['Email'] ?? '').trim().toLowerCase(); counts.set(email, (counts.get(email) ?? 0) + 1) }
  return rows.map((r, index) => {
    const nama = String(r['Nama'] ?? '').trim(), email = String(r['Email'] ?? '').trim().toLowerCase(), status = String(r['Status_Sertifikat'] ?? '').trim()
    const errors: string[] = []
    if (!nama) errors.push('Nama wajib diisi')
    if (!validEmail(email)) errors.push('Email tidak valid')
    if ((counts.get(email) ?? 0) > 1) errors.push('Email ganda di file')
    if (emails.has(email)) errors.push('Email sudah terdaftar')
    if (status !== 'Berhak' && status !== 'Tidak Berhak') errors.push('Status tidak dikenali')
    return { row: index + 2, value: { nama, email, sekolah: String(r['Sekolah'] ?? '').trim(), status_sertifikat: status === 'Berhak' ? 'Berhak' : 'Tidak Berhak' }, errors }
  })
}
export function summarize(guru: Guru[]) {
  const total = guru.length, berhak = guru.filter(g => g.status_sertifikat === 'Berhak').length
  const schools = new Map<string, { sekolah: string; total: number; berhak: number; tidak: number }>()
  for (const g of guru) { const name = g.sekolah || 'Belum diisi'; const item = schools.get(name) ?? { sekolah: name, total: 0, berhak: 0, tidak: 0 }; item.total++; if (g.status_sertifikat === 'Berhak') item.berhak++; else item.tidak++; schools.set(name, item) }
  return { total, berhak, tidak: total - berhak, percent: total ? Math.round(berhak / total * 100) : 0, schools: [...schools.values()].sort((a,b) => a.sekolah.localeCompare(b.sekolah)) }
}
export function friendlyError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  if (/duplicate|unique|23505/i.test(message)) return 'Email sudah terdaftar. Gunakan email lain.'
  if (/invalid login|credentials/i.test(message)) return 'Email atau kata sandi salah.'
  if (/permission|forbidden|row.level|nonaktif/i.test(message)) return 'Akun tidak memiliki izin atau sudah dinonaktifkan.'
  if (/no mail server|can't receive email|cannot receive email/i.test(message)) return 'Alamat email ini tidak dapat menerima surat. Gunakan alamat email aktif, misalnya Gmail.'
  if (/over_email_send_rate_limit|rate limit|too many/i.test(message)) return 'Terlalu banyak email diminta. Tunggu sekitar satu jam lalu coba lagi.'
  if (/fetch|network/i.test(message)) return 'Tidak dapat terhubung. Periksa koneksi Anda.'
  return message || 'Terjadi kesalahan. Silakan coba lagi.'
}
