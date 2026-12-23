import { redirect } from 'next/navigation'
import { requireAdminPage } from '@/lib/admin-auth'
import { createClient } from '@/lib/supabase/server' // palitan kung iba ang export name
import { UsersConsole } from '@/components/admin/users-console'
import type { AppRole } from '@/lib/auth/rbac'

export default async function UsersPage() {
  const session = await requireAdminPage()
  if (session.role !== 'super_admin') redirect('/admin')

  const supabase = await createClient()
  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, email, full_name, role, is_active, created_at')
    .order('created_at', { ascending: false })

  const rows = (profiles ?? []).map((p) => ({
    ...p,
    role: p.role as AppRole,
  }))

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] font-medium tracking-widest text-sky-400 uppercase">
          Access Control (Super Admin Only)
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">Users & Roles</h1>
        <p className="mt-1 text-xs text-zinc-400">
          Create new staff accounts, assign RBAC roles, and monitor account status.
        </p>
      </div>

      <UsersConsole initialUsers={rows} />
    </div>
  )
}