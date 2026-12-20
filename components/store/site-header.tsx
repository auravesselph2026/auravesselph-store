'use client'

import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { useCart } from './cart-provider'

export function SiteHeader() {
  const { count, setOpen } = useCart()

  return (
    <header className="no-print sticky top-0 z-40 border-b border-foreground bg-background">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 md:px-8">
        <Link href="/" className="flex items-baseline gap-2" aria-label="AURA Vessel home">
          <span className="text-xl font-black uppercase tracking-tighter">Aura Vessel</span>
          <span className="hidden font-mono text-xs text-muted-foreground sm:inline">
            {'MARILAO, BUL. / PH'}
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="flex h-9 items-center gap-2 border border-foreground px-3 text-sm font-bold uppercase transition-colors hover:bg-foreground hover:text-background"
          aria-label={`Open cart, ${count} item${count === 1 ? '' : 's'}`}
        >
          <ShoppingBag className="size-4" aria-hidden="true" />
          <span>Cart</span>
          <span className="min-w-5 bg-signal px-1 text-center font-mono text-xs text-signal-foreground">
            {count}
          </span>
        </button>
      </div>
    </header>
  )
}
