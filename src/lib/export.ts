import type { Guru } from './guru-rules'
export async function downloadRows(rows: Record<string, unknown>[], filename: string, type: 'csv'|'xlsx') {
  const XLSX = await import('xlsx')
  const worksheet = XLSX.utils.json_to_sheet(rows)
  if(type === 'xlsx') { const book = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(book,worksheet,'Data'); XLSX.writeFile(book,`${filename}.xlsx`); return }
  const safe = rows.map(row => Object.fromEntries(Object.entries(row).map(([key,value]) => [key,typeof value === 'string' && /^[=+@\-]/.test(value) ? `'${value}` : value])))
  const csv = '\uFEFF' + XLSX.utils.sheet_to_csv(XLSX.utils.json_to_sheet(safe))
  const url = URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'})); const a = document.createElement('a'); a.href=url; a.download=`${filename}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(url),1000)
}
export function exportGuru(guru: Guru[], type:'csv'|'xlsx') { return downloadRows(guru.map(g => ({Nama:g.nama,Email:g.email,Sekolah:g.sekolah ?? '',Status_Sertifikat:g.status_sertifikat})),'data-sertifikasi-guru',type) }
