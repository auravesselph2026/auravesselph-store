import Link from 'next/link'
import type { ReactNode } from 'react'
import { requireAdminPage } from '@/lib/admin-auth'
import { signOutAction } from '@/app/admin/actions'
import { AdminNav as AdminTabNav } from '@/components/admin/admin-nav'
import { ROLE_LABELS, type AppRole } from '@/lib/auth/rbac'
import { createClient } from '@/lib/supabase/server'
import { ForcePasswordResetModal } from '@/components/admin/force-password-reset-modal'

export default async function AdminDashboardLayout({ children }: { children: ReactNode }) {
  const session = await requireAdminPage()

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const mustChangePassword = Boolean(user?.user_metadata?.must_change_password)

  const adminLabel =
    typeof session === 'object' && session && 'email' in session && session.email
      ? String(session.email)
      : user?.email ?? 'Admin Account'

  const role: AppRole =
    typeof session === 'object' && session && 'role' in session && session.role
      ? (session.role as AppRole)
      : 'admin'

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 antialiased">
      <ForcePasswordResetModal
        mustChangePassword={mustChangePassword}
        userEmail={adminLabel}
      />

      <header className="sticky top-0 z-30 border-b border-zinc-800/90 bg-[#09090b]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs font-bold tracking-tighter text-zinc-950">
                AV
              </span>
              <span className="text-sm font-semibold tracking-[0.16em] text-white uppercase">
                AURA VESSEL
              </span>
            </Link>

            <span className="hidden h-4 w-px bg-zinc-800 sm:block" />

            <AdminTabNav role={role} />
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-indigo-300 uppercase sm:inline-flex">
              {ROLE_LABELS[role]}
            </span>

            <div className="hidden items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 text-xs text-zinc-300 md:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              <span className="max-w-[190px] truncate font-medium">{adminLabel}</span>
            </div>

            <Link
              href="/"
              className="rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:text-white"
            >
              Storefront
            </Link>

            <form action={signOutAction}>
              <button
                type="submit"
                className="cursor-pointer rounded-lg border border-rose-500/25 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 transition-all hover:border-rose-500/40 hover:bg-rose-500 hover:text-white active:scale-[0.98]"
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  )
}