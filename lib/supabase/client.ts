import { createBrowserClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | undefined

export function createClient() {
  if (!client) {
    const isProdDomain =
      typeof window !== 'undefined' &&
      window.location.hostname.toLowerCase().endsWith('auravesselph.com')

    client = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookieOptions: {
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/',
          domain: isProdDomain ? '.auravesselph.com' : undefined,
        },
      },
    )
  }
  return client
}