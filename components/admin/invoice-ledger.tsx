'use client'

import { useState } from 'react'

export interface InvoiceRecord {
  id: string
  invoice_number?: string | null
  customer_name?: string | null
  total_amount?: number | null
  status?: string | null
  created_at?: string | null
}

export function InvoiceLedger({ invoices = [] }: { invoices?: InvoiceRecord[] }) {
  const [query, setQuery] = useState('')

  const filtered = invoices.filter((inv) => {
    const target = `${inv.invoice_number ?? ''} ${inv.customer_name ?? ''} ${inv.status ?? ''}`.toLowerCase()
    return target.includes(query.trim().toLowerCase())
  })

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5 backdrop-blur-md sm:flex-row sm:items-center">
        <div>
          <h1 className="text-lg font-semibold tracking-tight text-white">
            Invoice & Order Ledger
          </h1>
          <p className="mt-0.5 text-xs text-zinc-400">
            {filtered.length} {filtered.length === 1 ? 'record' : 'records'} found
          </p>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search AV-1226-008-BLK-001 or SKU…"
            className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-950/80 px-3.5 text-xs text-zinc-100 placeholder:text-zinc-500 outline-none transition-all focus:border-zinc-600 focus:ring-2 focus:ring-white/10 sm:w-72"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="h-10 cursor-pointer rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs font-medium text-zinc-300 transition-colors hover:text-white"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800/90 bg-zinc-900/40 px-6 py-16 text-center">
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-zinc-800 bg-zinc-900 text-xs font-semibold text-zinc-400">
            00
          </div>
          <p className="text-sm font-medium text-zinc-200">No invoices found</p>
          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            Completed customer orders and generated SKU invoices will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/70">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-950/60 text-[11px] font-medium tracking-wider text-zinc-400 uppercase">
                  <th className="px-5 py-3.5">Invoice / SKU</th>
                  <th className="px-5 py-3.5">Customer</th>
                  <th className="px-5 py-3.5">Total</th>
                  <th className="px-5 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/70">
                {filtered.map((inv) => (
                  <tr key={inv.id} className="transition-colors hover:bg-white/[0.03]">
                    <td className="px-5 py-4 font-mono text-xs text-white">
                      {inv.invoice_number ?? inv.id}
                    </td>
                    <td className="px-5 py-4 text-zinc-300">{inv.customer_name ?? 'Guest'}</td>
                    <td className="px-5 py-4 font-mono text-xs text-zinc-100">
                      ₱{Number(inv.total_amount ?? 0).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-5 py-4">
                      <span className="rounded-full border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-[11px] font-medium text-zinc-200">
                        {inv.status ?? 'Pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}