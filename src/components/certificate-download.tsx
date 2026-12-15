import { useState } from 'react'
import { Download, Award } from 'lucide-react'
import { toast } from 'sonner'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { certificateEligible, certificateOptions, makeCertificate, deliverCertificate } from '@/lib/certificates'
import { friendlyError, type Guru } from '@/lib/guru-rules'
import { supabase } from '@/integrations/supabase/client'
export function CertificateDownload({ guru }: { guru: Guru }) {
  const qc = useQueryClient(); const [open, setOpen] = useState(false); const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ source: string; blob: Blob } | null>(null)
  if (!certificateEligible(guru)) return null
  async function prepare() {
    setBusy(true)
    try {
      const { data: latest, error } = await supabase.from('guru').select('*').eq('id', guru.id).single()
      if (error || !latest) throw new Error(error?.message ?? 'Data guru tidak ditemukan')
      const data = await qc.fetchQuery(certificateOptions)
      if (!data) { toast.info('Admin belum memasang template sertifikat'); return }
      setResult(await makeCertificate(latest, data.source, data.template)); setOpen(true)
    } catch (error) { toast.error(friendlyError(error)) } finally { setBusy(false) }
  }
  return <><Button className="certificate-button" variant="outline" size="sm" disabled={busy} aria-label={`Unduh sertifikat ${guru.nama}`} onClick={() => void prepare()}><Award size={15}/>{busy ? 'Menyiapkan…' : 'Sertifikat'}</Button><Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-w-3xl"><DialogHeader><DialogTitle>Sertifikat {guru.nama}</DialogTitle><DialogDescription>Nama diisi otomatis dari data guru. Simpan sertifikat digital sebagai PDF.</DialogDescription></DialogHeader>{result ? <><img src={result.source} alt={`Sertifikat atas nama ${guru.nama}`} width={1087} height={768} className="w-full h-auto rounded"/><Button onClick={() => void deliverCertificate(result.blob, guru.nama).catch(error => toast.error(friendlyError(error)))}><Download/>Unduh PDF</Button></> : null}</DialogContent></Dialog></>
}