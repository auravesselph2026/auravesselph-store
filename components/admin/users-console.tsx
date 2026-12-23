'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ROLE_LABELS, type AppRole } from '@/lib/auth/rbac'

interface StaffRow {
  id: string
  email: string
  full_name: string
  role: AppRole
  is_active: boolean
  created_at: string
}

export function UsersConsole({ initialUsers }: { initialUsers: StaffRow[] }) {
  const router = useRouter()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<'admin' | 'stock_manager' | 'finance'>('admin')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    const res = await fetch('/api/admin/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName, email, password, role }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      setMessage({ type: 'err', text: data.error ?? 'Failed to create account.' })
      return
    }

    setMessage({ type: 'ok', text: `Created ${email} as ${ROLE_LABELS[role]}.` })
    setFullName('')
    setEmail('')
    setPassword('')
    router.refresh()
  }

  const activeCount = initialUsers.filter((u) => u.is_active).length

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Create Staff Account Card */}
      <section className="h-fit rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-lg shadow-black/20">
        <h2 className="text-sm font-semibold text-white">Create Staff Account</h2>
        <p className="mt-1 text-xs text-zinc-400">
          Only Super Admin can provision new accounts and assign roles.
        </p>

        <form onSubmit={handleCreate} className="mt-4 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs text-zinc-300">Full Name</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Juan Dela Cruz"
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3 text-xs text-white outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-300">Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@auravessel.ph"
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3 text-xs text-white outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-300">Temporary Password (min 8 chars)</label>
            <input
              required
              minLength={8}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3 text-xs text-white outline-none focus:border-zinc-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs text-zinc-300">Assign Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as 'admin' | 'stock_manager' | 'finance')}
              className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3 text-xs text-white outline-none focus:border-zinc-500"
            >
              <option value="admin">Admin (Products, Stocks, Sales)</option>
              <option value="stock_manager">Stock Manager (Inventory Only)</option>
              <option value="finance">Finance (Revenue & Outgoing)</option>
            </select>
          </div>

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

          <button
            type="submit"
            disabled={loading}
            className="h-10 w-full cursor-pointer rounded-xl bg-white text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200 disabled:opacity-50"
          >
            {loading ? 'Creating Account…' : 'Create Account'}
          </button>
        </form>
      </section>

      {/* Staff Directory Table */}
      <section className="rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-lg shadow-black/20 lg:col-span-2">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Staff Directory</h2>
            <p className="text-xs text-zinc-400">
              {activeCount} active / {initialUsers.length} total accounts
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-zinc-800 text-[10px] tracking-wider text-zinc-500 uppercase">
              <tr>
                <th className="pb-2.5">Staff Member</th>
                <th className="pb-2.5">Role</th>
                <th className="pb-2.5">Status</th>
                <th className="pb-2.5 text-right">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {initialUsers.map((user) => (
                <tr key={user.id} className="text-zinc-300">
                  <td className="py-3">
                    <p className="font-medium text-white">{user.full_name || 'Staff Member'}</p>
                    <p className="text-[11px] text-zinc-500">{user.email}</p>
                  </td>
                  <td className="py-3">
                    <span className="rounded-full border border-indigo-400/25 bg-indigo-500/10 px-2.5 py-0.5 font-mono text-[10px] text-indigo-300">
                      {ROLE_LABELS[user.role]}
                    </span>
                  </td>
                  <td className="py-3">
                    <span className="inline-flex items-center gap-1.5 text-[11px]">
                      <span
                        className={`h-2 w-2 rounded-full ${
                          user.is_active ? 'bg-emerald-400' : 'bg-zinc-600'
                        }`}
                      />
                      {user.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3 text-right font-mono text-[11px] text-zinc-500">
                    {new Date(user.created_at).toLocaleDateString('en-PH')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}