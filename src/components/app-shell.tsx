import { Link, useLocation, useNavigate } from '@tanstack/react-router'
import { useQueryClient } from '@tanstack/react-query'
import { GraduationCap, LayoutDashboard, Users, History, UserCog, FolderOpen, Megaphone, Award, LogOut, ShieldCheck, ChevronRight, School, CalendarDays, CircleHelp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { supabase } from '@/integrations/supabase/client'
import type { ReactNode } from 'react'
import type { Role } from '@/lib/guru-rules'
const nav = [{to:'/guru',name:'Daftar Guru',icon:Users},{to:'/dashboard',name:'Dashboard',icon:LayoutDashboard},{to:'/berkas',name:'Berkas',icon:FolderOpen},{to:'/sertifikat',name:'Sertifikat',icon:Award},{to:'/pengumuman',name:'Pengumuman',icon:Megaphone},{to:'/riwayat',name:'Riwayat Perubahan',icon:History,admin:true},{to:'/pengguna',name:'Kelola Pengguna',icon:UserCog,admin:true}] as const
export function Brand() { return <div className="brand"><div className="brand-symbol"><GraduationCap size={25}/></div><div className="brand-name"><span>Data Sertifikasi</span><span>Guru</span></div></div> }
export function AppShell({children,email,name,role}:{children:ReactNode;email:string;name:string;role:Role}) {
 const path=useLocation().pathname, navigate=useNavigate(), qc=useQueryClient()
 const label=nav.find(n=>n.to===path)?.name ?? 'Daftar Guru'
 const links=nav.filter(n=>!('admin' in n) || role==='admin')
 const display=name || email.split('@')[0] || 'Pengguna'
 async function signOut() { await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); await navigate({to:'/auth',replace:true}) }
 return <div className="app-shell">
  <aside className="sidebar"><Brand/><div className="nav-caption">Menu Utama</div><nav className="side-nav">{links.map(n=><Button asChild variant="ghost" key={n.to} className={`nav-item justify-start h-auto ${path===n.to?'active':''}`}><Link to={n.to}><n.icon/>{n.name}</Link></Button>)}</nav><div className="sidebar-bottom"><div className="safe-note"><ShieldCheck size={20}/><div><strong className="block text-foreground mb-1">Data terlindungi</strong>Akses sesuai peran pengguna</div></div><div className="account"><div className="avatar">{display.slice(0,2).toUpperCase()}</div><div className="account-text"><strong title={email}>{display}</strong><span>{role==='admin'?'Administrator':role==='operator'?'Operator':'Viewer'}</span></div><Button variant="ghost" size="icon" title="Keluar" aria-label="Keluar" onClick={signOut}><LogOut size={16}/></Button></div></div></aside>
  <div className="main-shell"><header className="topbar"><div className="breadcrumb"><span>Ruang Kerja</span><ChevronRight size={13}/><strong>{label}</strong></div><div className="mobile-brand"><Brand/></div><div className="topbar-right"><span className="school-label">Administrasi Guru SD</span><div title={`${display} · ${role}`} className="avatar">{display.slice(0,2).toUpperCase()}</div><Button className="md:hidden" variant="ghost" size="icon" aria-label="Keluar" title="Keluar" onClick={signOut}><LogOut/></Button></div></header>{children}</div>
  <nav className="bottom-nav">{links.map(n=><Link key={n.to} to={n.to} className={path===n.to?'active':''}><n.icon/><span>{n.name==='Riwayat Perubahan'?'Riwayat':n.name==='Kelola Pengguna'?'Pengguna':n.name}</span></Link>)}</nav>
 </div>
}
export function PageHeading({title,description}:{title:string;description:string}) { return <div className="page-heading"><div><h1>{title}</h1><p>{description}</p></div><div className="date-tag"><CalendarDays size={15}/>{new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric'}).format(new Date())}</div></div> }
export function PageFooter() { return <footer className="footer-note"><span>© {new Date().getFullYear()} Data Sertifikasi Guru</span><span><ShieldCheck size={12}/>Data aman · Akses sesuai peran</span></footer> }
