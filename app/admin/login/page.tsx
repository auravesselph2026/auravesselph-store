import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { LoginForm } from '@/components/admin/login-form'
import { getAdminSession } from '@/lib/admin-auth'
import { isDemoAdminAllowed, isDemoMode } from '@/lib/supabase/env'

export const metadata: Metadata = { title: 'Admin login — AURA Vessel', robots: { index: false } }

export default async function AdminLoginPage() {
  const session = await getAdminSession()
  if (session) redirect('/admin')

  return (
    <main className="flex min-h-svh items-center justify-center px-4">
      <div className="flex w-full max-w-sm flex-col gap-6 border border-foreground bg-card p-6">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs text-muted-foreground">{'AURA VESSEL / ADMIN'}</p>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Sign in</h1>
        </div>
        {isDemoMode ? (
          <div className="flex flex-col gap-3 text-sm leading-relaxed">
            <p>
              {isDemoAdminAllowed
                ? 'Supabase is not connected yet, so admin runs in local preview mode.'
                : 'Admin is unavailable until Supabase is connected.'}
            </p>
            {isDemoAdminAllowed && (
              <Link href="/admin" className="flex h-11 items-center justify-center bg-foreground font-bold uppercase text-background">
                Enter preview dashboard
              </Link>
            )}
          </div>
        ) : (
          <>
            <LoginForm />
            <Link href="/admin/sign-up" className="font-mono text-xs underline">
              Need an account? Create one
            </Link>
          </>
        )}
      </div>
    </main>
  )
}
