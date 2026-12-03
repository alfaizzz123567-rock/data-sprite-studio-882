import { queryOptions } from '@tanstack/react-query'
import { supabase } from '@/integrations/supabase/client'
import type { Guru, GuruInput } from './guru-rules'
export const guruOptions = queryOptions({ queryKey: ['guru'], queryFn: async () => {
  const result: Guru[] = []
  for (let offset = 0; ; offset += 1000) { const { data, error } = await supabase.from('guru').select('*').order('created_at', { ascending: true }).order('id').range(offset,offset+999); if (error) throw new Error(error.message); result.push(...data); if (data.length < 1000) break }
  return result
}, staleTime: 30_000 })
export async function saveGuru(value: GuruInput, id?: string) {
  const request = id ? supabase.from('guru').update(value).eq('id',id).select().single() : supabase.from('guru').insert(value).select().single()
  const { error } = await request; if (error) throw new Error(error.message)
}
export async function deleteGuru(id: string) { const { error } = await supabase.from('guru').delete().eq('id',id).select().single(); if (error) throw new Error(error.message) }
