'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const inputClass =
  'h-11 w-full border border-input bg-background px-3 text-base outline-none focus:border-foreground'

export function SignUpForm() {
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    if (password !== String(form.get('confirm'))) {
      setError('Passwords do not match.')
      return
    }
    setPending(true)
    setError(null)
    const { error } = await createClient().auth.signUp({
      email: String(form.get('email')),
      password,
      options: {
        emailRedirectTo:
          process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ?? `${window.location.origin}/auth/callback`,
      },
    })
    setPending(false)
    if (error) {
      if (error.status === 429) setError('Too many attempts. Please wait and try again.')
      else if (error.code === 'weak_password') setError('Password is too weak. Use at least 8 characters.')
      else if (error.code === 'email_address_invalid') setError('Please use a valid email address.')
      else setError('Sign-up failed unexpectedly. Please try again.')
      return
    }
    setSent(true)
  }

  if (sent) {
    return (
      <p className="text-sm leading-relaxed">
        Check your inbox to confirm your email. Once confirmed and granted admin access, you can sign in.
      </p>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="font-mono text-xs text-muted-foreground">EMAIL</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="font-mono text-xs text-muted-foreground">PASSWORD</label>
        <input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="confirm" className="font-mono text-xs text-muted-foreground">CONFIRM PASSWORD</label>
        <input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className={inputClass} />
      </div>
      {error && (
        <p role="alert" className="font-mono text-xs text-signal">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-11 bg-foreground font-bold uppercase text-background disabled:opacity-50"
      >
        {pending ? 'Creating account…' : 'Create account'}
      </button>
    </form>
  )
}
