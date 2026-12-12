import { describe,it,expect } from 'vitest'
import { canWrite,canDelete,validateRows,PAGE_SIZE,summarize,validEmail,friendlyError,type Guru } from '@/lib/guru-rules'
describe('Aturan akses dan data guru',()=>{
 it('admin boleh menambah, mengedit, dan menghapus',()=>{expect(canWrite('admin')).toBe(true);expect(canDelete('admin')).toBe(true)})
 it('operator boleh mengubah tetapi tidak menghapus',()=>{expect(canWrite('operator')).toBe(true);expect(canDelete('operator')).toBe(false)})
 it('viewer hanya boleh membaca',()=>{expect(canWrite('viewer')).toBe(false);expect(canDelete('viewer')).toBe(false)})
 it('menampilkan 20 data per halaman',()=>{expect(PAGE_SIZE).toBe(20)})
 it('nama wajib diisi',()=>{expect(validateRows([{Nama:' ',Email:'a@example.com',Status_Sertifikat:'Berhak'}],[])[0]?.errors).toContain('Nama wajib diisi')})
 it('email harus valid',()=>{expect(validEmail('alamat-tidak-valid')).toBe(false);expect(validEmail('nama@example.com')).toBe(true)})
 it('email ganda di file tidak peka huruf besar kecil',()=>{const rows=validateRows([{Nama:'A',Email:'A@example.com',Status_Sertifikat:'Berhak'},{Nama:'B',Email:'a@example.com',Status_Sertifikat:'Tidak Berhak'}],[]);expect(rows.every(r=>r.errors.includes('Email ganda di file'))).toBe(true)})
 it('email terdaftar tidak peka huruf besar kecil',()=>{expect(validateRows([{Nama:'A',Email:'a@example.com',Status_Sertifikat:'Berhak'}],['A@example.com'])[0]?.errors).toContain('Email sudah terdaftar')})
 it('hanya mengenali Berhak dan Tidak Berhak',()=>{const result=validateRows([{Nama:'A',Email:'a@example.com',Status_Sertifikat:'Lulus'}],[]);expect(result[0]?.errors).toContain('Status tidak dikenali');expect(validateRows([{Nama:'A',Email:'a@example.com',Status_Sertifikat:'Tidak Berhak'}],[])[0]?.errors).toHaveLength(0)})
 it('sekolah opsional dan gelar nama diperbolehkan',()=>{const result=validateRows([{Nama:'Yusuf Maulana, S.Pd.',Email:'a@example.com',Status_Sertifikat:'Berhak'}],[]);expect(result[0]?.errors).toHaveLength(0);expect(result[0]?.value.nama).toBe('Yusuf Maulana, S.Pd.');expect(result[0]?.value.sekolah).toBe('')})
 it('menghitung persentase serta rekap sekolah',()=>{const rows=[{sekolah:'SD A',status_sertifikat:'Berhak'},{sekolah:'SD A',status_sertifikat:'Tidak Berhak'}] as Guru[];const s=summarize(rows);expect(s.total).toBe(2);expect(s.berhak).toBe(1);expect(s.tidak).toBe(1);expect(s.percent).toBe(50);expect(s.schools[0]).toEqual({sekolah:'SD A',total:2,berhak:1,tidak:1})})
 it('menjelaskan alamat email yang tidak dapat menerima surat',()=>{expect(friendlyError(new Error('This email address can\'t receive email because its domain has no mail server.'))).toBe('Alamat email ini tidak dapat menerima surat. Gunakan alamat email aktif, misalnya Gmail.')})
})
