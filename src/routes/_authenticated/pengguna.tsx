import { createFileRoute, redirect } from '@tanstack/react-router'
import { useSuspenseQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Search, Plus, Pencil, UserCog, Mail, LoaderCircle } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeading, PageFooter } from '@/components/app-shell'
import { Button } from '@/components/ui/button'
import { UserDialog, type Account } from '@/components/user-dialog'
import { usersOptions } from '@/lib/admin-data'
import { pageHead } from '@/lib/head'
import { sendPasswordResetEmail } from '@/lib/password-reset'
import { friendlyError } from '@/lib/guru-rules'

export const Route = createFileRoute('/_authenticated/pengguna')({
  head: () => pageHead('Kelola Pengguna', 'Pengelolaan akun, nama tampilan, peran, dan status aktif pengguna oleh administrator.'),
  beforeLoad: ({ context }) => { if (context.account.role !== 'admin') throw redirect({ to: '/guru' }) },
  loader: ({ context }) => context.queryClient.ensureQueryData(usersOptions),
  component: UsersPage,
})

function UsersPage() {
  const { account } = Route.useRouteContext()
  const { data: users } = useSuspenseQuery(usersOptions)
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<Account | null | undefined>(undefined)
  const [sending, setSending] = useState('')
  const filtered = users.filter(u => (u.name + ' ' + u.email).toLowerCase().includes(search.toLowerCase()))

  async function sendReset(user: Account) {
    setSending(user.id)
    try {
      await sendPasswordResetEmail(user.email)
      toast.success(`Tautan pengaturan kata sandi dikirim ke ${user.email}`)
    } catch (e) {
      toast.error(friendlyError(e))
    } finally {
      setSending('')
    }
  }

  return <main className="page"><PageHeading title="Kelola Pengguna" description="Kelola akun dan tentukan akses setiap pengguna."/><section className="data-section"><div className="section-head"><div><h2>Pengguna <span className="total-tag">{users.length} akun</span></h2><p>Admin, operator, dan viewer yang terdaftar.</p></div><div className="actions"><Button onClick={() => setEditing(null)}><Plus/>Tambah Pengguna</Button></div></div><div className="toolbar"><div className="search-box"><Search/><input className="field" aria-label="Cari pengguna" placeholder="Cari nama atau email pengguna…" value={search} onChange={e => setSearch(e.target.value)}/></div></div><div className="table-wrap admin-table"><table className="data-table"><thead><tr><th>Pengguna</th><th>Peran</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{filtered.map(u => <tr key={u.id}><td><strong className="block mb-1 whitespace-nowrap">{u.name || 'Belum diisi'}{u.id === account.id ? ' (Anda)' : ''}</strong><span className="teacher-email">{u.email}</span></td><td><span className="total-tag capitalize">{u.role}</span></td><td><span className={`status-badge ${u.active ? 'eligible' : ''}`}>{u.active ? 'Aktif' : 'Nonaktif'}</span></td><td><div className="row-actions"><Button variant="ghost" size="icon" disabled={sending === u.id} title={`Kirim email atur kata sandi ke ${u.email}`} aria-label={`Kirim email atur kata sandi ke ${u.email}`} onClick={() => sendReset(u)}>{sending === u.id ? <LoaderCircle className="spin"/> : <Mail/>}</Button><Button variant="ghost" size="icon" title={`Edit pengguna ${u.email}`} aria-label={`Edit pengguna ${u.email}`} onClick={() => setEditing(u)}><Pencil/></Button></div></td></tr>)}</tbody></table>{!filtered.length ? <div className="empty"><UserCog/><h3>Tidak ada pengguna ditemukan</h3></div> : null}</div></section><PageFooter/>{editing !== undefined ? <UserDialog user={editing} onClose={() => setEditing(undefined)}/> : null}</main>
}
