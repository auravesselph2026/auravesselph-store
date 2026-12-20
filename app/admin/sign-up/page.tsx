import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { SignUpForm } from '@/components/admin/sign-up-form'
import { isDemoMode } from '@/lib/supabase/env'

export const metadata: Metadata = { title: 'Create admin account — AURA Vessel', robots: { index: false } }

export default function AdminSignUpPage() {
  if (isDemoMode) redirect('/admin/login')

  return (
    <main className="flex min-h-svh items-center justify-center px-4">
      <div className="flex w-full max-w-sm flex-col gap-6 border border-foreground bg-card p-6">
        <div className="flex flex-col gap-1">
          <p className="font-mono text-xs text-muted-foreground">{'AURA VESSEL / ADMIN'}</p>
          <h1 className="text-3xl font-black uppercase tracking-tighter">Create account</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">
            New accounts have no access until an existing owner grants admin rights.
          </p>
        </div>
        <SignUpForm />
        <Link href="/admin/login" className="font-mono text-xs underline">
          Already have an account? Sign in
        </Link>
      </div>
    </main>
  )
}
