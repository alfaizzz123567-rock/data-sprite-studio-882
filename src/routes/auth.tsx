import { createFileRoute, redirect } from '@tanstack/react-router'
import { Login } from '@/components/login'
import { supabase } from '@/integrations/supabase/client'
import { pageHead } from '@/lib/head'
export const Route=createFileRoute('/auth')({head:()=>pageHead('Login Pengguna','Login pengguna terdaftar Data Sertifikasi Guru dengan email dan kata sandi.'),ssr:false,beforeLoad:async()=>{const {data:{user}}=await supabase.auth.getUser();if(user)throw redirect({to:'/guru'})},component:Login})
