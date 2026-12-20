'use client'

import { useState } from 'react'
import { COLLECTION_OPTIONS } from '@/lib/catalog'

export interface StoreProduct {
  id: string
  code?: string | null
  product_code?: string | null
  name: string
  price: number
  is_live: boolean
  collection?: string | null
  image_url?: string | null
  image?: string | null
}

const COLLECTION_META: Record<
  string,
  {
    eyebrow: string
    title: string
    description: string
    badge: string
    bannerClass: string
    accentText: string
  }
> = {
  all: {
    eyebrow: 'Full Archive & Active Drops',
    title: 'All Available Pieces',
    description: 'Complete lineup across core heavyweight essentials, holiday releases, and limited collaborations.',
    badge: 'Full Catalog',
    bannerClass: 'border-white/10 bg-white/[0.02]',
    accentText: 'text-zinc-300',
  },
  core: {
    eyebrow: 'Permanent Lineup',
    title: 'Core Heavyweight Drops',
    description: 'Signature boxy silhouettes in 220–240 GSM combed cotton built for everyday wear.',
    badge: 'Core Line',
    bannerClass: 'border-white/10 bg-zinc-900/50',
    accentText: 'text-zinc-200',
  },
  christmas: {
    eyebrow: 'Holiday Capsule · Limited Run',
    title: 'Christmas Collection',
    description: 'A physical container for holiday warmth and energy—festive heavyweight pieces crafted for the season.',
    badge: 'Holiday Capsule',
    bannerClass: 'border-emerald-500/25 bg-gradient-to-r from-emerald-950/40 via-zinc-900/70 to-rose-950/30',
    accentText: 'text-emerald-300',
  },
  collaboration: {
    eyebrow: 'Co-Created Capsules',
    title: 'Special Collaborations',
    description: 'Limited-edition joint releases pairing AURA Vessel heavyweight cuts with partner brands and artists.',
    badge: 'AV × Barkey Brews',
    bannerClass: 'border-amber-500/25 bg-gradient-to-r from-amber-950/35 via-zinc-900/70 to-zinc-900/50',
    accentText: 'text-amber-300',
  },
}

export function CollectionShowcase({ products }: { products: StoreProduct[] }) {
  const [activeCollection, setActiveCollection] = useState<string>('all')

  const filteredProducts =
    activeCollection === 'all'
      ? products
      : products.filter((p) => (p.collection || 'core') === activeCollection)

  const currentMeta = COLLECTION_META[activeCollection] ?? COLLECTION_META.all

  const tabs = [
    { value: 'all', label: 'All Pieces' },
    ...COLLECTION_OPTIONS,
  ]

  return (
    <main id="collection" className="mx-auto w-full max-w-7xl flex-1 px-6 py-16">
      {/* Top Filter Controls */}
      <div className="mb-8 flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div>
          <p className="text-xs font-medium tracking-widest text-zinc-500 uppercase">
            Collections
          </p>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Curated Releases
          </h2>
        </div>

        {/* Solo Capsule Pill Switcher */}
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const isActive = activeCollection === tab.value
            const count =
              tab.value === 'all'
                ? products.length
                : products.filter((p) => (p.collection || 'core') === tab.value).length

            const activeStyle =
              tab.value === 'christmas'
                ? 'border-emerald-400 bg-emerald-400 text-zinc-950 shadow-lg shadow-emerald-500/15'
                : tab.value === 'collaboration'
                ? 'border-amber-300 bg-amber-300 text-zinc-950 shadow-lg shadow-amber-400/15'
                : 'border-white bg-white text-zinc-950 shadow-sm'

            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => setActiveCollection(tab.value)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-all active:scale-95 ${
                  isActive
                    ? activeStyle
                    : 'border-white/10 bg-white/[0.03] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                    isActive ? 'bg-black/15 text-zinc-950' : 'bg-white/10 text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Unique Spotlight Banner per Selected Collection */}
      <div
        className={`mb-10 flex flex-col justify-between gap-4 rounded-2xl border p-6 transition-all duration-300 sm:flex-row sm:items-center ${currentMeta.bannerClass}`}
      >
        <div className="max-w-2xl">
          <div className="flex items-center gap-2.5">
            <span className={`text-[11px] font-semibold tracking-wider uppercase ${currentMeta.accentText}`}>
              {currentMeta.eyebrow}
            </span>
            <span className="rounded-full border border-white/10 bg-black/30 px-2.5 py-0.5 font-mono text-[10px] text-zinc-300">
              {currentMeta.badge}
            </span>
          </div>
          <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-white">
            {currentMeta.title}
          </h3>
          <p className="mt-1 text-xs leading-relaxed text-zinc-300/90 sm:text-sm">
            {currentMeta.description}
          </p>
        </div>

        <div className="shrink-0 text-left sm:text-right">
          <p className="font-mono text-xs text-zinc-400">
            Showing <span className="font-semibold text-white">{filteredProducts.length}</span>{' '}
            {filteredProducts.length === 1 ? 'piece' : 'pieces'}
          </p>
        </div>
      </div>

      {/* Product Grid */}
      {filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-14 text-center">
          <p className="text-sm font-medium text-zinc-200">
            No live pieces in {currentMeta.title} yet.
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Assign products to this collection from the Admin dashboard to feature them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product) => {
            const code = product.code || product.product_code || 'AURA-SKU'
            const imageUrl = product.image_url || product.image || null
            const col = product.collection || 'core'

            const cardBorderHover =
              col === 'christmas'
                ? 'hover:border-emerald-400/40'
                : col === 'collaboration'
                ? 'hover:border-amber-400/40'
                : 'hover:border-white/25'

            return (
              <article
                key={product.id}
                className={`group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/60 transition-all duration-300 hover:-translate-y-1 hover:bg-zinc-900 ${cardBorderHover}`}
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-zinc-950">
                  {col === 'christmas' && (
                    <span className="absolute top-3 left-3 z-10 rounded-full border border-emerald-400/30 bg-zinc-950/85 px-2.5 py-1 text-[10px] font-semibold text-emerald-300 backdrop-blur-md">
                      Christmas Capsule
                    </span>
                  )}
                  {col === 'collaboration' && (
                    <span className="absolute top-3 left-3 z-10 rounded-full border border-amber-400/30 bg-zinc-950/85 px-2.5 py-1 text-[10px] font-semibold text-amber-300 backdrop-blur-md">
                      AV × Collab
                    </span>
                  )}

                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-zinc-900 to-zinc-950 p-6 text-center">
                      <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 font-mono text-[10px] tracking-widest text-zinc-400">
                        {code}
                      </span>
                      <span className="text-xs font-medium text-zinc-500">AURA VESSEL</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] text-zinc-500">{code}</span>
                      <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                        In Stock
                      </span>
                    </div>
                    <h3 className="mt-2 line-clamp-1 text-sm font-semibold tracking-tight text-white">
                      {product.name}
                    </h3>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="text-sm font-semibold text-zinc-100">
                      ₱{Number(product.price).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                    </span>
                    <span className="text-xs font-medium text-zinc-400 transition-colors group-hover:text-white">
                      View →
                    </span>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </main>
  )
}