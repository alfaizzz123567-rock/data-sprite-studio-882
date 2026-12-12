import { describe, expect, it } from 'vitest'
import { newPasswordError, normalizeLoginEmail, normalizePastedPassword } from '@/lib/auth-rules'

describe('Aturan kata sandi dan login', () => {
  it('menghapus spasi di depan kata sandi yang ditempel dari chat', () => {
    expect(normalizePastedPassword(' Guru7b8e940f!A')).toBe('Guru7b8e940f!A')
  })
  it('membersihkan spasi dan huruf besar pada email login', () => {
    expect(normalizeLoginEmail(' Admin@SertifikasiGuru.id ')).toBe('admin@sertifikasiguru.id')
  })
  it('kata sandi baru minimal 8 karakter', () => {
    expect(newPasswordError('1234567', '1234567')).toBe('Kata sandi baru minimal 8 karakter.')
  })
  it('konfirmasi kata sandi baru harus sama', () => {
    expect(newPasswordError('12345678', '12345679')).toBe('Ulangi kata sandi tidak sama.')
  })
})
