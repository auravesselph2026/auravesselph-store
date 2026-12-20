import 'server-only'
import { redirect } from 'next/navigation'
import { isDemoAdminAllowed, isDemoMode } from './supabase/env'
import { createClient } from './supabase/server'

export type AdminSession = { mode: 'demo' } | { mode: 'supabase'; email: string | null; userId: string }

/** Returns the admin session or null. Membership is checked against the `admins` table. */
export async function getAdminSession(): Promise<AdminSession | null> {
  if (isDemoMode) return isDemoAdminAllowed ? { mode: 'demo' } : null

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase.from('admins').select('user_id').eq('user_id', user.id).maybeSingle()
  if (!data) return null
  return { mode: 'supabase', email: user.email ?? null, userId: user.id }
}

export async function requireAdminPage() {
  const session = await getAdminSession()
  if (!session) redirect('/admin/login')
  return session
}

export async function requireAdminAction() {
  const session = await getAdminSession()
  if (!session) throw new Error('Unauthorized')
  return session
}
