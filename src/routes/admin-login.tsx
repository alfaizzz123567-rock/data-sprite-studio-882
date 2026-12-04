import { createFileRoute, redirect } from '@tanstack/react-router'
import { Login } from '@/components/login'
import { supabase } from '@/integrations/supabase/client'
import { pageHead } from '@/lib/head'
export const Route=createFileRoute('/admin-login')({head:()=>pageHead('Login Admin','Login khusus administrator Data Sertifikasi Guru.'),ssr:false,beforeLoad:async()=>{const {data:{user}}=await supabase.auth.getUser();if(user)throw redirect({to:'/guru'})},component:AdminLogin})
function AdminLogin(){return <Login mode="admin"/>}
