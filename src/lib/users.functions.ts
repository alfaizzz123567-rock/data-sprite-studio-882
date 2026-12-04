import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { z } from 'zod'
export const listUsers = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const { data: allowed, error } = await context.supabase.rpc('has_role', { _user_id: context.userId, _role: 'admin' })
  if (error || !allowed) throw new Error('Tidak memiliki izin admin')
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')
  const { data: roles, error: roleError } = await context.supabase.from('user_roles').select('*')
  if (roleError) throw new Error(roleError.message)
  const { data: profiles, error: profileError } = await context.supabase.from('profiles').select('id,display_name')
  if (profileError) throw new Error(profileError.message)
  const users = []
  for (let page=1; ;page++) { const {data,error: e} = await supabaseAdmin.auth.admin.listUsers({page, perPage:1000}); if(e) throw new Error(e.message); users.push(...data.users); if(data.users.length<1000) break }
  return users.map(u => ({ id:u.id, email:u.email ?? '', name: profiles.find(p=>p.id===u.id)?.display_name ?? '', created_at:u.created_at, role: roles.find(r => r.user_id === u.id)?.role ?? 'viewer', active:roles.find(r => r.user_id === u.id)?.active ?? false }))
})
export const createUser = createServerFn({ method: 'POST' }).middleware([requireSupabaseAuth]).inputValidator(z.object({name:z.string().trim().min(1),email:z.email(),password:z.string().min(8),role:z.enum(['admin','operator','viewer'])})).handler(async ({context,data}) => {
  const {data: allowed} = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'})
  if(!allowed) throw new Error('Tidak memiliki izin admin')
  const {supabaseAdmin} = await import('@/integrations/supabase/client.server')
  const {data: account,error} = await supabaseAdmin.auth.admin.createUser({email:data.email,password:data.password,email_confirm:true,app_metadata:{created_by_admin:true},user_metadata:{display_name:data.name}})
  if(error || !account.user) throw new Error(error?.message ?? 'Gagal membuat pengguna')
  const {error: e} = await supabaseAdmin.from('user_roles').update({role:data.role}).eq('user_id',account.user.id)
  if(e) { await supabaseAdmin.auth.admin.deleteUser(account.user.id); throw new Error(e.message) }
  return {success:true}
})
export const updateUser = createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator(z.object({id:z.uuid(),name:z.string().trim().min(1),role:z.enum(['admin','operator','viewer']),active:z.boolean()})).handler(async ({context,data}) => {
  const {data: allowed} = await context.supabase.rpc('has_role',{_user_id:context.userId,_role:'admin'})
  if(!allowed) throw new Error('Tidak memiliki izin admin')
  if(data.id === context.userId && (!data.active || data.role !== 'admin')) throw new Error('Anda tidak dapat menonaktifkan atau menurunkan peran akun sendiri.')
  const {supabaseAdmin} = await import('@/integrations/supabase/client.server')
  const {error} = await supabaseAdmin.from('user_roles').update({role:data.role,active:data.active}).eq('user_id',data.id).select().single()
  if(error) throw new Error(error.message)
  const {error: profileError} = await supabaseAdmin.from('profiles').update({display_name:data.name}).eq('id',data.id)
  if(profileError) throw new Error(profileError.message)
  // RLS consults active on every request; revocation takes effect immediately, even for existing tokens.
  return {success:true}
})
