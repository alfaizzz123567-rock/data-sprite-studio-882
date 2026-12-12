export function normalizeLoginEmail(email: string) {
  return email.trim().toLowerCase()
}

// Menghapus spasi yang sering ikut saat email/kata sandi disalin dari chat.
export function normalizePastedPassword(password: string) {
  return password.trim()
}

export function newPasswordError(password: string, confirmation: string) {
  if (password.length < 8) return 'Kata sandi baru minimal 8 karakter.'
  if (password !== confirmation) return 'Ulangi kata sandi tidak sama.'
  return ''
}
