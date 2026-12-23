import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server' // palitan kung iba ang export name
import type { AppRole } from '@/lib/auth/rbac'

export interface AdminSession {
  id: string
  email: string
  fullName: string
  role: AppRole
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, is_active')
    .eq('id', user.id)
    .single()

  if (!profile || !profile.is_active) return null

  return {
    id: user.id,
    email: user.email ?? '',
    fullName: profile.full_name || user.email || 'Staff Account',
    role: (profile.role as AppRole) ?? 'admin',
  }
}

export async function requireAdminPage(): Promise<AdminSession> {
  const session = await getAdminSession()
  if (!session) redirect('/admin/login')
  return session
}

export async function requireAdminAction(): Promise<AdminSession> {
  const session = await getAdminSession()
  if (!session) {
    throw new Error('Unauthorized: Please sign in.')
  }
  return session
}