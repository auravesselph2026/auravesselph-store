import 'server-only'
import { createServerClient } from '@supabase/ssr'
import { createClient as createSupabaseClient } from '@supabase/supabase-js'
import { cookies, headers } from 'next/headers'
import { SUPABASE_ANON_KEY, SUPABASE_URL } from './env'

export async function createClient() {
  const cookieStore = await cookies()
  const headerStore = await headers()
  const host = (headerStore.get('host') ?? '').toLowerCase()
  const isProdDomain = host.endsWith('auravesselph.com')

  return createServerClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
    cookieOptions: {
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
      domain: isProdDomain ? '.auravesselph.com' : undefined,
    },
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, {
              ...options,
              domain: isProdDomain ? '.auravesselph.com' : undefined,
            }),
          )
        } catch {
          // Called from a Server Component; the proxy refreshes sessions.
        }
      },
    },
  })
}

export function createAnonClient() {
  return createSupabaseClient(SUPABASE_URL!, SUPABASE_ANON_KEY!, {
    auth: { persistSession: false },
  })
}

export function createServiceClient() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!SUPABASE_URL || !key) return null
  return createSupabaseClient(SUPABASE_URL, key, {
    auth: { persistSession: false },
  })
}