import { queryOptions } from '@tanstack/react-query'
import type { SupabaseClient } from '@supabase/supabase-js'
import { supabase } from '@/integrations/supabase/client'
import type { Database } from '@/integrations/supabase/types'
import type { Guru } from './guru-rules'

export type CertificateTemplate = { id: boolean; path: string; name_x: number; name_y: number; font_size: number; text_color: string; updated_at: string }
// Local additive schema until Cloud can refresh its generated types.
type CertificateDatabase = Omit<Database, 'public'> & { public: Omit<Database['public'], 'Tables'> & { Tables: Database['public']['Tables'] & { certificate_templates: { Row: CertificateTemplate; Insert: CertificateTemplate; Update: Partial<CertificateTemplate>; Relationships: [] } } } }
const client = supabase as unknown as SupabaseClient<CertificateDatabase>
export const certificateEligible = (guru: Pick<Guru, 'status_sertifikat'>) => guru.status_sertifikat === 'Berhak'
export function fittedFontSize(measuredWidth: number, availableWidth: number, size: number) { return measuredWidth > availableWidth ? size * availableWidth / measuredWidth : size }
export async function imageSource(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error('Gambar tidak dapat dibaca')); reader.readAsDataURL(blob) })
}
export const certificateOptions = queryOptions({ queryKey: ['certificate-template'], queryFn: async () => {
  const { data, error } = await client.from('certificate_templates').select('*').eq('id', true).maybeSingle()
  if (error) throw new Error(error.message)
  if (!data) return null
  const result = await supabase.storage.from('berkas').download(data.path)
  if (result.error) throw new Error(result.error.message)
  return { template: data, source: await imageSource(result.data) }
} })
export async function saveCertificateTemplate(template: CertificateTemplate, file: File | null) {
  let path = template.path
  if (file) {
    if (!['image/png', 'image/jpeg'].includes(file.type) || file.size > 20 * 1024 * 1024) throw new Error('Gunakan PNG atau JPG maksimal 20 MB')
    path = `sertifikat/${crypto.randomUUID()}.${file.type === 'image/png' ? 'png' : 'jpg'}`
    const { error } = await supabase.storage.from('berkas').upload(path, file)
    if (error) throw new Error(error.message)
  }
  const { error } = await client.from('certificate_templates').upsert({ ...template, path, updated_at: new Date().toISOString() })
  if (error) { if (file) await supabase.storage.from('berkas').remove([path]); throw new Error(error.message) }
}
export async function makeCertificate(guru: Pick<Guru, 'nama' | 'status_sertifikat'>, source: string, template: CertificateTemplate) {
  if (!certificateEligible(guru)) throw new Error('Sertifikat hanya tersedia untuk guru berstatus Berhak')
  const image = new Image(); image.src = source; await image.decode()
  const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight
  const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Perangkat tidak mendukung pembuatan sertifikat')
  ctx.drawImage(image, 0, 0)
  const size = canvas.width * template.font_size / 100
  ctx.font = `bold ${size}px Georgia, serif`
  ctx.font = `bold ${fittedFontSize(ctx.measureText(guru.nama).width, canvas.width * .72, size)}px Georgia, serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = template.text_color
  ctx.fillText(guru.nama, canvas.width * template.name_x / 100, canvas.height * template.name_y / 100)
  const png = canvas.toDataURL('image/png')
  const { PDFDocument } = await import('pdf-lib')
  const pdf = await PDFDocument.create(); const embedded = await pdf.embedPng(png)
  const page = pdf.addPage([canvas.width, canvas.height]); page.drawImage(embedded, { x: 0, y: 0, width: canvas.width, height: canvas.height })
  pdf.setTitle(`Sertifikat ${guru.nama}`)
  return { source: png, blob: new Blob([new Uint8Array(await pdf.save())], { type: 'application/pdf' }) }
}
export async function deliverCertificate(blob: Blob, name: string) {
  const filename = `Sertifikat-${name.replace(/[^\p{L}\p{N} ._-]/gu, '').slice(0,100)}.pdf`
  const file = new File([blob], filename, { type: 'application/pdf' })
  if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: filename }); return } catch (error) { if ((error as DOMException).name === 'AbortError') return }
  }
  const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename; document.body.append(anchor); anchor.click(); anchor.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000)
}