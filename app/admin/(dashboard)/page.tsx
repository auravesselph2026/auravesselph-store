import { requireAdminPage } from '@/lib/admin-auth'
import { createClient } from '@/lib/supabase/server' // palitan kung iba ang export name
import { ROLE_LABELS, canAccess } from '@/lib/auth/rbac'

export default async function AdminOverviewPage() {
  const session = await requireAdminPage()
  const supabase = await createClient()

  const [
    { count: totalSkus },
    { count: liveSkus },
    { count: lowStockCount },
    { data: orders },
    { count: staffCount },
    { data: recentProducts },
  ] = await Promise.all([
    supabase.from('products').select('*', { count: 'exact', head: true }),
    supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_live', true),
    supabase.from('products').select('*', { count: 'exact', head: true }).lte('stock_qty', 5),
    supabase.from('orders').select('order_number, customer_name, total_amount, status, created_at').order('created_at', { ascending: false }).limit(6),
    supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('is_active', true),
    supabase.from('products').select('id, name, stock_qty, price, is_live').order('stock_qty', { ascending: true }).limit(5),
  ])

  const allOrders = orders ?? []
  const paidRevenue = allOrders
    .filter((o) => o.status === 'paid' || o.status === 'fulfilled')
    .reduce((sum, o) => sum + Number(o.total_amount ?? 0), 0)
  const pendingOrders = allOrders.filter((o) => o.status === 'pending').length

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-6 backdrop-blur-md sm:flex-row sm:items-center">
        <div>
          <p className="font-mono text-[11px] font-medium tracking-widest text-indigo-400 uppercase">
            {ROLE_LABELS[session.role]} Command Center
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-white">
            Welcome back, {session.fullName}
          </h1>
          <p className="mt-1 text-xs text-zinc-400">
            Real-time overview scoped to your assigned permissions.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {canAccess(session.role, 'products') && (
            <a
              href="https://products.auravesselph.com"
              className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              + New Product
            </a>
          )}
          {canAccess(session.role, 'users') && (
            <a
              href="https://users.auravesselph.com"
              className="rounded-xl border border-zinc-700 bg-zinc-800/80 px-4 py-2 text-xs font-medium text-white transition hover:border-zinc-500"
            >
              Manage Staff
            </a>
          )}
        </div>
      </div>

      {/* Floating KPI Bento Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {canAccess(session.role, 'finance') && (
          <a
            href="https://finance.auravesselph.com"
            className="group relative overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 hover:border-emerald-500/40"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Collected Revenue</span>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-400">
                PAID
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-white">
              ₱{paidRevenue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500 group-hover:text-zinc-400">
              View finance ledger →
            </p>
          </a>
        )}

        {canAccess(session.role, 'sales') && (
          <a
            href="https://sales.auravesselph.com"
            className="group relative overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 hover:border-indigo-500/40"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Recent Orders</span>
              <span className="rounded-full bg-indigo-500/10 px-2 py-0.5 font-mono text-[10px] text-indigo-300">
                {pendingOrders} PENDING
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-white">{allOrders.length}</p>
            <p className="mt-1 text-[11px] text-zinc-500 group-hover:text-zinc-400">
              Open sales & orders →
            </p>
          </a>
        )}

        {canAccess(session.role, 'stocks') && (
          <a
            href="https://stocks.auravesselph.com"
            className="group relative overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 hover:border-amber-500/40"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Low-Stock Alerts</span>
              <span className="rounded-full bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] text-amber-400">
                ≤ 5 QTY
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-white">
              {lowStockCount ?? 0}
            </p>
            <p className="mt-1 text-[11px] text-zinc-500 group-hover:text-zinc-400">
              {liveSkus ?? 0} / {totalSkus ?? 0} SKUs live →
            </p>
          </a>
        )}

        {canAccess(session.role, 'users') && (
          <a
            href="https://users.auravesselph.com"
            className="group relative overflow-hidden rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-lg shadow-black/25 transition-all hover:-translate-y-0.5 hover:border-sky-500/40"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Active Staff</span>
              <span className="rounded-full bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] text-sky-400">
                RBAC
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold tracking-tight text-white">{staffCount ?? 0}</p>
            <p className="mt-1 text-[11px] text-zinc-500 group-hover:text-zinc-400">
              Assign roles & access →
            </p>
          </a>
        )}
      </div>

      {/* Lower Bento Grid */}
      <div className="grid gap-4 lg:grid-cols-3">
        {canAccess(session.role, 'sales') && (
          <section className="rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-lg shadow-black/20 lg:col-span-2">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Latest Orders</h2>
              <a href="https://sales.auravesselph.com" className="text-xs text-indigo-400 hover:underline">
                View all
              </a>
            </div>
            {allOrders.length === 0 ? (
              <p className="py-8 text-center text-xs text-zinc-500">No orders recorded yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-zinc-800 text-[10px] tracking-wider text-zinc-500 uppercase">
                    <tr>
                      <th className="pb-2">Order</th>
                      <th className="pb-2">Customer</th>
                      <th className="pb-2">Status</th>
                      <th className="pb-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60">
                    {allOrders.map((order) => (
                      <tr key={order.order_number} className="text-zinc-300">
                        <td className="py-2.5 font-mono text-[11px] text-white">{order.order_number}</td>
                        <td className="py-2.5">{order.customer_name}</td>
                        <td className="py-2.5">
                          <span className="rounded-full border border-zinc-700 bg-zinc-800/70 px-2 py-0.5 text-[10px] capitalize">
                            {order.status}
                          </span>
                        </td>
                        <td className="py-2.5 text-right font-medium text-white">
                          ₱{Number(order.total_amount).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {canAccess(session.role, 'stocks') && (
          <section className="rounded-2xl border border-zinc-800/90 bg-zinc-900/70 p-5 shadow-lg shadow-black/20">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Priority Restock</h2>
              <a href="https://stocks.auravesselph.com" className="text-xs text-amber-400 hover:underline">
                Manage
              </a>
            </div>
            <div className="space-y-3">
              {(recentProducts ?? []).map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-zinc-800/70 bg-zinc-950/60 px-3 py-2.5"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-medium text-white">{item.name}</p>
                    <p className="text-[10px] text-zinc-500">
                      {item.is_live ? 'Live' : 'Hidden'} · ₱{Number(item.price).toLocaleString('en-PH')}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
                      item.stock_qty <= 5
                        ? 'bg-rose-500/15 text-rose-300'
                        : 'bg-emerald-500/15 text-emerald-300'
                    }`}
                  >
                    {item.stock_qty} left
                  </span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}