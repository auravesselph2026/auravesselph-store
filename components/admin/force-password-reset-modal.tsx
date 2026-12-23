'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function ForcePasswordResetModal({
  mustChangePassword,
  userEmail,
}: {
  mustChangePassword: boolean
  userEmail: string
}) {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [sendingOtp, setSendingOtp] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  if (!mustChangePassword) return null

  async function handleSendOtp() {
    setMessage(null)

    if (password.length < 8) {
      setMessage({ type: 'err', text: 'Password must be at least 8 characters.' })
      return
    }
    if (password !== confirmPassword) {
      setMessage({ type: 'err', text: 'Passwords do not match.' })
      return
    }

    setSendingOtp(true)
    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), 12000)

      const res = await fetch('/api/auth/send-reset-otp', {
        method: 'POST',
        signal: controller.signal,
      })
      clearTimeout(timeout)

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error ?? 'Failed to send OTP.' })
        return
      }

      setOtpSent(true)
      setMessage({ type: 'ok', text: `OTP sent to ${userEmail}. Check Inbox or Spam.` })
    } catch (err) {
      const isAbort = err instanceof Error && err.name === 'AbortError'
      setMessage({
        type: 'err',
        text: isAbort ? 'OTP request timed out. Check Resend config.' : 'Network error while sending OTP.',
      })
    } finally {
      setSendingOtp(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setMessage(null)

    try {
      const res = await fetch('/api/auth/confirm-password-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password, confirmPassword, otp }),
      })

      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setMessage({ type: 'err', text: data.error ?? 'Failed to update password.' })
        return
      }

      setMessage({ type: 'ok', text: 'Password updated! Refreshing…' })
      router.refresh()
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs font-bold text-zinc-950">
            AV
          </span>
          <div>
            <h2 className="text-sm font-semibold text-white">Reset Temporary Password</h2>
            <p className="text-[11px] text-zinc-400">Required security setup for {userEmail}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs text-zinc-300">Reset Password</label>
            <input
              required
              minLength={8}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 8 characters"
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs text-white outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-300">Confirm Password</label>
            <input
              required
              minLength={8}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs text-white outline-none focus:border-zinc-500"
            />
          </div>

          <button
            type="button"
            onClick={handleSendOtp}
            disabled={sendingOtp}
            className="h-10 w-full cursor-pointer rounded-xl border border-indigo-500/40 bg-indigo-500/15 text-xs font-semibold text-indigo-300 transition hover:bg-indigo-500/25 disabled:opacity-50"
          >
            {sendingOtp ? 'Sending OTP…' : otpSent ? 'Resend OTP for Confirmation' : 'Send OTP for Confirmation'}
          </button>

          {otpSent && (
            <div>
              <label className="mb-1 block text-xs text-zinc-300">Paste 6-Digit OTP from Email</label>
              <input
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-center font-mono text-sm tracking-[0.25em] text-white outline-none focus:border-zinc-500"
              />
            </div>
          )}

          {message && (
            <p
              className={`rounded-xl px-3 py-2 text-xs ${
                message.type === 'ok'
                  ? 'border border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border border-rose-500/30 bg-rose-500/10 text-rose-300'
              }`}
            >
              {message.text}
            </p>
          )}

          {otpSent && (
            <button
              type="submit"
              disabled={submitting}
              className="h-10 w-full cursor-pointer rounded-xl bg-white text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-50"
            >
              {submitting ? 'Updating Password…' : 'Verify & Update Password'}
            </button>
          )}
        </form>
      </div>
    </div>
  )
}