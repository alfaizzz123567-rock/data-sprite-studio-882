import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { supabase } from '@/integrations/supabase/client'
import { AppShell } from '@/components/app-shell'
export const Route = createFileRoute('/_authenticated')({
 ssr:false,
 beforeLoad:async()=>{
  const {data:{user},error}=await supabase.auth.getUser()
  if(error||!user) throw redirect({to:'/auth'})
  const {data:account}=await supabase.from('user_roles').select('role,active').eq('user_id',user.id).single()
  if(!account?.active) {await supabase.auth.signOut();throw redirect({to:'/auth'})}
  const {data:profile}=await supabase.from('profiles').select('display_name').eq('id',user.id).single()
  return {account:{id:user.id,email:user.email??'',name:profile?.display_name??'',role:account.role}}
 },
 component:Layout
})
function Layout(){const {account}=Route.useRouteContext();return <AppShell email={account.email} name={account.name} role={account.role}><Outlet/></AppShell>}
