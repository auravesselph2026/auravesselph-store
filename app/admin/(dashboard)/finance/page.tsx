import { redirect } from 'next/navigation'
import { requireAdminPage } from '@/lib/admin-auth'
import { createClient } from '@/lib/supabase/server' // palitan kung iba ang export name
import { canAccess } from '@/lib/auth/rbac'

export default async function FinancePage() {
  const session = await requireAdminPage()
  if (!canAccess(session.role, 'finance')) redirect('/admin')

  const supabase = await createClient()

  const [{ data: orders }, { data: outgoingItems }] = await Promise.all([
    supabase.from('orders').select('id, order_number, customer_name, status, total_amount, created_at').order('created_at', { ascending: false }),
    supabase
      .from('order_items')
      .select('id, product_name, sku_code, qty, unit_price, order_id')
      .limit(50),
  ])

  const allOrders = orders ?? []
  const incomingTotal = allOrders
    .filter((o) => o.status === 'paid' || o.status === 'fulfilled')
    .reduce((sum, o) => sum + Number(o.total_amount ?? 0), 0)

  const pendingTotal = allOrders
    .filter((o) => o.status === 'pending')
    .reduce((sum, o) => sum + Number(o.total_amount ?? 0), 0)

  const cancelledTotal = allOrders
    .filter((o) => o.status === 'cancelled')
    .reduce((sum, o) => sum + Number(o.total_amount ?? 0), 0)

  const totalUnitsOut = (outgoingItems ?? []).reduce((sum, i) => sum + Number(i.qty ?? 0), 0)

  return (
    <div className="space-y-6">
      <div>
        <p className="font-mono text-[11px] font-medium tracking-widest text-emerald-400 uppercase">
          Finance Module
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
          Revenue & Outgoing Products
        </h1>
        <p className="mt-1 text-xs text-zinc-400">
          Track overall incoming cashflow, pending payments, and fulfilled units leaving inventory.
        </p>
      </div>

      {/* Finance KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-500/20 bg-zinc-900/70 p-5 shadow-lg shadow-black/20">
          <p className="text-xs text-zinc-400">Overall Incoming (Paid)</p>
          <p className="mt-2 text-2xl font-bold text-emerald-400">
            ₱{incomingTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-zinc-900/70 p-5 shadow-lg shadow-black/20">
          <p className="text-xs text-zinc-400">Pending Receivables</p>
          <p className="mt-2 text-2xl font-bold text-amber-300">
            ₱{pendingTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="rounded-2xl border border-rose-500/20 bg-zinc-900/70 p-5 shadow-lg shadow-black/20">
          <p className="text-xs text-zinc-400">Cancelled / Voided</p>
          <p className="mt-2 text-2xl font-bold text-rose-300">
            ₱{cancelledTotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-5 shadow-lg shadow-black/20">
          <p className="text-xs text-zinc-400">Units Outgoing</p>
          <p className="mt-2 text-2xl font-bold text-white">{totalUnitsOut} pcs</p>
        </div>
      </div>

      {/* Two-Column Tables */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">Outgoing Product Movement</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 text-[10px] tracking-wider text-zinc-500 uppercase">
                <tr>
                  <th className="pb-2">Product</th>
                  <th className="pb-2">SKU</th>
                  <th className="pb-2 text-right">Qty</th>
                  <th className="pb-2 text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {(outgoingItems ?? []).length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-zinc-500">
                      No outgoing items recorded yet.
                    </td>
                  </tr>
                ) : (
                  (outgoingItems ?? []).map((item) => (
                    <tr key={item.id} className="text-zinc-300">
                      <td className="py-2.5 font-medium text-white">{item.product_name}</td>
                      <td className="py-2.5 font-mono text-[11px] text-zinc-400">{item.sku_code ?? '—'}</td>
                      <td className="py-2.5 text-right">{item.qty}</td>
                      <td className="py-2.5 text-right text-emerald-400">
                        ₱{(Number(item.qty) * Number(item.unit_price)).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5">
          <h2 className="mb-4 text-sm font-semibold text-white">Transaction Ledger</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-800 text-[10px] tracking-wider text-zinc-500 uppercase">
                <tr>
                  <th className="pb-2">Order #</th>
                  <th className="pb-2">Customer</th>
                  <th className="pb-2">Status</th>
                  <th className="pb-2 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {allOrders.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-zinc-500">
                      No transactions yet.
                    </td>
                  </tr>
                ) : (
                  allOrders.map((order) => (
                    <tr key={order.id} className="text-zinc-300">
                      <td className="py-2.5 font-mono text-[11px] text-white">{order.order_number}</td>
                      <td className="py-2.5">{order.customer_name}</td>
                      <td className="py-2.5 capitalize">{order.status}</td>
                      <td className="py-2.5 text-right font-medium text-white">
                        ₱{Number(order.total_amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  )
}