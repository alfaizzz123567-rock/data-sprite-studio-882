import { describe, it, expect } from 'vitest'
import { certificateEligible, fittedFontSize, makeCertificate } from '@/lib/certificates'
describe('Sertifikat otomatis', () => {
  it('mengizinkan guru lulus Berhak', () => { expect(certificateEligible({ status_sertifikat: 'Berhak' })).toBe(true) })
  it('tidak memberikan sertifikat untuk Tidak Berhak', async () => { expect(certificateEligible({ status_sertifikat: 'Tidak Berhak' })).toBe(false); await expect(makeCertificate({ nama: 'Guru', status_sertifikat: 'Tidak Berhak' }, '', {} as never)).rejects.toThrow('hanya tersedia') })
  it('mengecilkan nama panjang agar muat', () => { expect(fittedFontSize(1000, 500, 50)).toBe(25); expect(fittedFontSize(400, 500, 50)).toBe(50) })
})