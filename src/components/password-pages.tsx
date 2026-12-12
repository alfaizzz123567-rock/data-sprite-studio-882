import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, ArrowRight, GraduationCap, LoaderCircle, MailCheck, ShieldCheck } from 'lucide-react'
import { supabase } from '@/integrations/supabase/client'
import { Button } from '@/components/ui/button'
import { newPasswordError } from '@/lib/auth-rules'
import { friendlyError, validEmail } from '@/lib/guru-rules'
import { sendPasswordResetEmail } from '@/lib/password-reset'
import school from '@/assets/school-courtyard.png.asset.json'

function PasswordPage({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return <main className="login-page"><img className="login-photo" src={school.url} alt="Halaman sekolah dasar dengan pepohonan"/><div className="login-overlay"/><div className="login-title"><div className="brand-symbol"><GraduationCap size={31}/></div><h1>Data Sertifikasi Guru</h1><p>Administrasi data guru dan status hak sertifikat</p></div><section className="login-form"><h2>{title}</h2><p>{description}</p>{children}</section><div className="login-foot"><ShieldCheck size={14}/>Akses aman sesuai peran pengguna</div></main>
}

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!validEmail(email.trim())) { setError('Masukkan alamat email yang valid.'); return }
    setBusy(true)
    try {
      await sendPasswordResetEmail(email)
      setSent(true)
    } catch (e) {
      setError(friendlyError(e))
    } finally {
      setBusy(false)
    }
  }

  return <PasswordPage title="Lupa kata sandi" description="Masukkan email akun Anda. Kami akan mengirim tautan untuk membuat kata sandi baru.">
    {sent ? <div className="form-grid"><div role="status" className="text-success text-sm leading-relaxed"><MailCheck className="mb-2"/>Jika email terdaftar dan dapat menerima surat, tautan pengaturan kata sandi sudah dikirim. Periksa kotak masuk dan folder spam.</div><Link to="/auth" className="text-sm text-primary font-semibold inline-flex items-center gap-2"><ArrowLeft size={16}/>Kembali ke login member</Link><Link to="/admin-login" className="text-sm text-primary font-semibold">Kembali ke login admin</Link></div> : <form className="form-grid" onSubmit={submit} noValidate><label>Email<input className="field" type="email" autoComplete="username" required placeholder="Masukkan email akun" value={email} onChange={e=>setEmail(e.target.value)}/></label>{error?<div role="alert" className="form-error">{error}</div>:null}<Button type="submit" size="lg" disabled={busy}>{busy?<LoaderCircle className="spin"/>:null}Kirim tautan ke email{!busy?<ArrowRight/>:null}</Button><div className="flex flex-wrap justify-between gap-3 text-xs"><Link to="/auth" className="text-primary font-semibold inline-flex items-center gap-1"><ArrowLeft size={14}/>Login member</Link><Link to="/admin-login" className="text-primary font-semibold">Login admin</Link></div></form>}
  </PasswordPage>
}

export function ResetPassword() {
  const [status, setStatus] = useState<'checking'|'ready'|'invalid'|'saved'>('checking')
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    if (params.get('type') !== 'recovery') { setStatus('invalid'); return }
    const { data: listener } = supabase.auth.onAuthStateChange(event => {
      if (active && (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN')) setStatus('ready')
    })
    void supabase.auth.getSession().then(({ data }) => {
      if (active) setStatus(data.session ? 'ready' : 'invalid')
    })
    return () => { active = false; listener.subscription.unsubscribe() }
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    setError('')
    const validation = newPasswordError(password, confirmation)
    if (validation) { setError(validation); return }
    setBusy(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      await supabase.auth.signOut()
      setStatus('saved')
    } catch (e) {
      setError(friendlyError(e))
    } finally {
      setBusy(false)
    }
  }

  return <PasswordPage title="Atur kata sandi baru" description="Gunakan minimal 8 karakter dan jangan bagikan kata sandi kepada siapa pun.">
    {status==='checking'?<div className="loading" role="status"><LoaderCircle className="spin"/>Memeriksa tautan…</div>:null}
    {status==='invalid'?<div className="form-grid"><div role="alert" className="form-error">Tautan tidak valid, sudah digunakan, atau kedaluwarsa. Silakan minta tautan baru.</div><Link to="/lupa-kata-sandi" className="text-sm text-primary font-semibold">Minta tautan baru</Link><Link to="/auth" className="text-sm text-primary font-semibold inline-flex items-center gap-2"><ArrowLeft size={16}/>Kembali ke login</Link></div>:null}
    {status==='saved'?<div className="form-grid"><div role="status" className="text-success text-sm leading-relaxed">Kata sandi berhasil diperbarui. Sekarang Anda dapat masuk dengan kata sandi baru.</div><Link to="/auth" className="text-sm text-primary font-semibold">Login member</Link><Link to="/admin-login" className="text-sm text-primary font-semibold">Login admin</Link></div>:null}
    {status==='ready'?<form className="form-grid" onSubmit={submit} noValidate><label>Kata sandi baru<input className="field" type="password" autoComplete="new-password" required minLength={8} value={password} onChange={e=>setPassword(e.target.value)} placeholder="Minimal 8 karakter"/></label><label>Ulangi kata sandi baru<input className="field" type="password" autoComplete="new-password" required minLength={8} value={confirmation} onChange={e=>setConfirmation(e.target.value)} placeholder="Ketik ulang kata sandi"/></label>{error?<div role="alert" className="form-error">{error}</div>:null}<Button type="submit" size="lg" disabled={busy}>{busy?<LoaderCircle className="spin"/>:null}Simpan kata sandi baru{!busy?<ArrowRight/>:null}</Button></form>:null}
  </PasswordPage>
}
