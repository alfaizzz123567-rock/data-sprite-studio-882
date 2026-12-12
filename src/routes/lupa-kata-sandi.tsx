import { createFileRoute } from '@tanstack/react-router'
import { ForgotPassword } from '@/components/password-pages'
import { pageHead } from '@/lib/head'

export const Route = createFileRoute('/lupa-kata-sandi')({
  head: () => pageHead('Lupa Kata Sandi', 'Minta tautan pengaturan ulang kata sandi Data Sertifikasi Guru melalui email.'),
  ssr: false,
  component: ForgotPassword,
})
