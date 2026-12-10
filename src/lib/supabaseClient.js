import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const supabase = url && key ? createClient(url, key) : null
export async function call(name, args = {}) {
 if (!supabase) throw new Error('The shared board is not connected yet.')
 const { data, error } = await supabase.rpc(name, args)
 if (error) throw new Error(error.message)
 return data
}
