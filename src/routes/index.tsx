import { createFileRoute, redirect } from '@tanstack/react-router'
import { Login } from '@/components/login'
import { supabase } from '@/integrations/supabase/client'
import { pageHead } from '@/lib/head'
export const Route=createFileRoute('/')({head:()=>pageHead('Masuk','Masuk ke Data Sertifikasi Guru untuk mengelola data guru SD dan status hak sertifikat.'),ssr:false,beforeLoad:async()=>{const {data:{user}}=await supabase.auth.getUser();if(user)throw redirect({to:'/guru'})},component:Login})
