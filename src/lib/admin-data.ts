import { queryOptions } from '@tanstack/react-query'
import { listUsers } from './users.functions'
import { supabase } from '@/integrations/supabase/client'
import type { Tables } from '@/integrations/supabase/types'
export const usersOptions=queryOptions({queryKey:['users'],queryFn:()=>listUsers(),staleTime:10_000})
export const auditOptions=queryOptions({queryKey:['audit'],queryFn:async()=>{const result:Tables<'audit_log'>[]=[];for(let offset=0;;offset+=1000){const {data,error}=await supabase.from('audit_log').select('*').order('waktu',{ascending:false}).order('id').range(offset,offset+999);if(error)throw new Error(error.message);result.push(...data);if(data.length<1000)break}return result},staleTime:0})
