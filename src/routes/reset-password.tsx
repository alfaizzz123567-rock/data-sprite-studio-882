import { createFileRoute } from '@tanstack/react-router'
import { ResetPassword } from '@/components/password-pages'
import { pageHead } from '@/lib/head'

export const Route = createFileRoute('/reset-password')({
  head: () => pageHead('Atur Kata Sandi Baru', 'Atur kata sandi baru akun Data Sertifikasi Guru dari tautan pemulihan email.'),
  ssr: false,
  component: ResetPassword,
})
