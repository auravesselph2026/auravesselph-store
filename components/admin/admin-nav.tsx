'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function AdminTabNav() {
  const pathname = usePathname()
  const isOrders = pathname.startsWith('/admin/orders') || pathname.startsWith('/admin/invoices')

  return (
    <nav aria-label="Admin tabs" className="flex items-center gap-1 rounded-xl border border-zinc-800/90 bg-zinc-900/70 p-1">
      <Link
        href="/admin"
        className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all ${
          !isOrders
            ? 'bg-white text-zinc-950 shadow-sm'
            : 'text-zinc-400 hover:text-white'
        }`}
      >
        Products
      </Link>
      <Link
        href="/admin/orders"
        className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all ${
          isOrders
            ? 'bg-white text-zinc-950 shadow-sm'
            : 'text-zinc-400 hover:text-white'
        }`}
      >
        Invoices & Orders
      </Link>
    </nav>
  )
}