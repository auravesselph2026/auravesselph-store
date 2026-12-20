'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const inputClass =
  'h-11 w-full border border-input bg-background px-3 text-base outline-none focus:border-foreground'

export function LoginForm() {
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    const { error } = await createClient().auth.signInWithPassword({
      email: String(form.get('email')),
      password: String(form.get('password')),
    })
    if (error) {
      setPending(false)
      if (error.status === 429) setError('Too many attempts. Please wait and try again.')
      else if (error.code === 'email_not_confirmed') setError('Please confirm your email first.')
      else if (error.status === 400) setError('Invalid email or password.')
      else setError('Sign-in failed unexpectedly. Please try again.')
      return
    }
    window.location.assign('/admin')
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label htmlFor="email" className="font-mono text-xs text-muted-foreground">EMAIL</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor="password" className="font-mono text-xs text-muted-foreground">PASSWORD</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className={inputClass} />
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
        {pending ? 'Signing in…' : 'Sign in'}
      </button>
    </form>
  )
}