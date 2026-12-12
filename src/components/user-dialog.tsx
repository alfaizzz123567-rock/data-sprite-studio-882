import { useState, type FormEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { Save, LoaderCircle } from 'lucide-react'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { createUser, updateUser } from '@/lib/users.functions'
import { validEmail, friendlyError, type Role } from '@/lib/guru-rules'
import { sendPasswordResetEmail } from '@/lib/password-reset'
import { toast } from 'sonner'

export type Account = { id: string; email: string; name: string; role: Role; active: boolean; created_at: string }

export function UserDialog({ user, onClose }: { user: Account | null; onClose: () => void }) {
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>(user?.role ?? 'viewer')
  const [active, setActive] = useState(user?.active ?? true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const qc = useQueryClient()
  const router = useRouter()
  const create = useServerFn(createUser)
  const update = useServerFn(updateUser)

  async function save(e: FormEvent) {
    e.preventDefault()
    setError('')
    if (!name.trim()) { setError('Nama tampilan wajib diisi.'); return }
    if (!user && !validEmail(email)) { setError('Masukkan alamat email yang valid.'); return }
    if (!user && password.length < 8) { setError('Kata sandi minimal 8 karakter.'); return }
    setBusy(true)
    try {
      if (user) {
        await update({ data: { id: user.id, name: name.trim(), role, active } })
        toast.success('Pengguna berhasil diperbarui')
      } else {
        const normalizedEmail = email.trim().toLowerCase()
        await create({ data: { name: name.trim(), email: normalizedEmail, password, role } })
        try {
          await sendPasswordResetEmail(normalizedEmail)
          toast.success('Pengguna ditambahkan. Email pengaturan kata sandi sudah dikirim.')
        } catch (emailError) {
          toast.warning(`Pengguna ditambahkan, tetapi email belum terkirim: ${friendlyError(emailError)}`)
        }
      }
      await qc.invalidateQueries({ queryKey: ['users'] })
      await router.invalidate()
      onClose()
    } catch (e) {
      setError(friendlyError(e))
    } finally {
      setBusy(false)
    }
  }

  return <Dialog open onOpenChange={open => { if (!open && !busy) onClose() }}><DialogContent><DialogTitle>{user ? 'Edit Pengguna' : 'Tambah Pengguna'}</DialogTitle><DialogDescription>{user ? 'Atur identitas dan akses pengguna.' : 'Buat akun dan kirim email agar pengguna dapat mengatur kata sandinya sendiri.'}</DialogDescription><form className="form-grid" onSubmit={save} noValidate><label>Nama tampilan<input className="field" value={name} onChange={e => setName(e.target.value)} placeholder="Nama lengkap pengguna" required /></label><label>Email<input className="field" type="email" value={email} disabled={!!user} onChange={e => setEmail(e.target.value)} placeholder="nama@example.com" required /></label>{!user ? <><label>Kata sandi awal<input className="field" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Minimal 8 karakter" required minLength={8} /></label><p className="text-xs text-muted-foreground leading-relaxed">Email berisi tautan untuk mengganti kata sandi awal ini, bukan kata sandi dalam bentuk teks.</p></> : null}<label>Peran<select className="field" value={role} onChange={e => setRole(e.target.value as Role)}><option value="admin">Admin</option><option value="operator">Operator</option><option value="viewer">Viewer</option></select></label>{user ? <label className="check-label"><input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} />Akun aktif</label> : null}{error ? <div className="form-error" role="alert">{error}</div> : null}<div className="dialog-actions"><Button type="button" variant="outline" disabled={busy} onClick={onClose}>Batal</Button><Button type="submit" disabled={busy}>{busy ? <LoaderCircle className="spin" /> : <Save />}Simpan Pengguna</Button></div></form></DialogContent></Dialog>
}
