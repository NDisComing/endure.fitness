import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let clientInstance: SupabaseClient | null = null

export const useSupabase = () => {
  const config = useRuntimeConfig()
  const url = config.public.supabaseUrl as string
  const key = (config.public.supabasePublishableKey || config.public.supabaseAnonKey) as string

  const isConfigured = Boolean(
    url &&
    key &&
    !url.includes('your-project') &&
    !key.includes('your-anon-key')
  )

  if (!isConfigured) {
    return {
      supabase: null as SupabaseClient | null,
      isConfigured: false
    }
  }

  if (!clientInstance) {
    clientInstance = createClient(url, key, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  }

  return {
    supabase: clientInstance,
    isConfigured: true
  }
}
