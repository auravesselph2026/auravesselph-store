'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import type { AppRole } from '@/lib/auth/rbac'

const NAV_ITEMS: ReadonlyArray<{
  key: string
  label: string
  path: string
  subdomain: string
  roles: AppRole[]
}> = [
  { key: 'overview', label: 'Overview', path: '/admin', subdomain: 'dashboard', roles: ['super_admin', 'admin', 'stock_manager', 'finance'] },
  { key: 'products', label: 'Products', path: '/admin/products', subdomain: 'products', roles: ['super_admin', 'admin', 'stock_manager'] },
  { key: 'stocks', label: 'Stocks', path: '/admin/stocks', subdomain: 'stocks', roles: ['super_admin', 'admin', 'stock_manager'] },
  { key: 'sales', label: 'Sales', path: '/admin/orders', subdomain: 'sales', roles: ['super_admin', 'admin', 'finance'] },
  { key: 'finance', label: 'Finance', path: '/admin/finance', subdomain: 'finance', roles: ['super_admin', 'admin', 'finance'] },
  { key: 'users', label: 'Users', path: '/admin/users', subdomain: 'users', roles: ['super_admin'] },
]

export function AdminTabNav({
  role,
  allowedKeys,
}: {
  role?: AppRole
  allowedKeys?: string[]
}) {
  const pathname = usePathname()
  const [rootDomain, setRootDomain] = useState<string | null>(null)

  useEffect(() => {
    const host = window.location.hostname.toLowerCase()
    if (host.endsWith('.auravesselph.com') || host === 'auravesselph.com') {
      setRootDomain('auravesselph.com')
    }
  }, [])

  const visibleItems = NAV_ITEMS.filter((item) => {
    if (allowedKeys) return allowedKeys.includes(item.key)
    if (role) return item.roles.includes(role)
    return true
  })

  return (
    <nav className="flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-900/80 p-1">
      {visibleItems.map((item) => {
        const href = rootDomain
          ? item.key === 'products'
            ? `https://admin.${rootDomain}/products`
            : `https://${item.subdomain}.${rootDomain}`
          : item.path

        const isActive = rootDomain
          ? window.location.hostname.startsWith(`${item.subdomain}.`) &&
            (item.key === 'overview' ? pathname === '/admin' : pathname.startsWith(item.path))
          : pathname === item.path || (item.path !== '/admin' && pathname.startsWith(item.path))

        return (
          <Link
            key={item.key}
            href={href}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
              isActive
                ? 'bg-white text-zinc-950'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}

export { AdminTabNav as AdminNav }