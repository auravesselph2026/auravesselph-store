'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ROLE_NAV, type AdminNavKey, type AppRole } from '@/lib/auth/rbac'

const NAV_ITEMS: { key: AdminNavKey; label: string; href: string }[] = [
  { key: 'overview', label: 'Overview', href: '/admin' },
  { key: 'products', label: 'Products', href: '/admin/products' },
  { key: 'stocks', label: 'Stocks', href: '/admin/stocks' },
  { key: 'sales', label: 'Sales', href: '/admin/orders' },
  { key: 'finance', label: 'Finance', href: '/admin/finance' },
  { key: 'users', label: 'Users', href: '/admin/users' },
]

export function AdminTabNav({ role }: { role: AppRole }) {
  const pathname = usePathname()
  const allowed = new Set(ROLE_NAV[role])
  const visibleItems = NAV_ITEMS.filter((item) => allowed.has(item.key))

  return (
    <nav className="flex items-center gap-1 rounded-xl border border-zinc-800/80 bg-zinc-900/70 p-1">
      {visibleItems.map((item) => {
        const active = pathname === item.href
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              active ? 'bg-white text-zinc-950' : 'text-zinc-400 hover:text-white'
            }`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}