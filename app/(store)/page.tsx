import Link from 'next/link'
import { adminListProducts } from '@/lib/data'
import { CollectionShowcase } from '@/components/store/collection-showcase'

export const dynamic = 'force-dynamic'

export default async function StorefrontHomePage() {
  const allProducts = await adminListProducts()
  const products = allProducts.filter((p) => p.is_live)

  return (
    <div className="flex min-h-screen flex-col bg-[#09090b] text-zinc-100 antialiased selection:bg-white selection:text-zinc-950">
      {/* Single Clean Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#09090b]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white text-xs font-bold tracking-tighter text-zinc-950">
              AV
            </span>
            <span className="text-sm font-semibold tracking-[0.18em] text-white uppercase">
              AURA VESSEL
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-xs font-medium text-zinc-400 md:flex">
            <a href="#collection" className="transition-colors hover:text-white">
              Collection
            </a>
            <a href="#craft" className="transition-colors hover:text-white">
              Heavyweight Craft
            </a>
          </nav>

          <a
            href="#collection"
            className="rounded-full bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition-all hover:bg-zinc-200 active:scale-95"
          >
            Shop Drop
          </a>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[44rem] -translate-x-1/2 rounded-full bg-indigo-500/15 blur-3xl" />
        <div className="relative mx-auto flex max-w-7xl flex-col items-center px-6 py-20 text-center md:py-28">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-[11px] font-medium tracking-wide text-zinc-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Heavyweight Cotton Essentials
          </span>

          <h1 className="max-w-4xl bg-gradient-to-b from-white via-white to-zinc-400 bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-6xl md:text-7xl">
            A physical container for your energy.
          </h1>

          <p className="mt-5 max-w-xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Precision-cut heavyweight silhouettes crafted for daily movement, quiet confidence, and modern utility.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#collection"
              className="rounded-full bg-white px-6 py-3 text-xs font-semibold text-zinc-950 shadow-lg shadow-white/10 transition-all hover:bg-zinc-200 active:scale-95"
            >
              Explore Collection
            </a>
            <a
              href="#craft"
              className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-xs font-medium text-zinc-200 transition-all hover:border-white/30 hover:bg-white/10"
            >
              Fabric & Fit
            </a>
          </div>
        </div>
      </section>

      {/* Interactive Collection Switcher (All / Core Drops / Christmas / Collaborations) */}
      <CollectionShowcase products={products} />

      {/* Craft Section */}
      <section id="craft" className="border-t border-white/10 bg-zinc-950/80">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-6 py-14 md:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <p className="text-xs font-semibold text-indigo-400">01 / FABRIC</p>
            <h3 className="mt-2 text-base font-semibold text-white">Structured Heavyweight Jersey</h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Built to hold structure without clinging, balancing breathable comfort with clean drape.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <p className="text-xs font-semibold text-indigo-400">02 / SILHOUETTE</p>
            <h3 className="mt-2 text-base font-semibold text-white">Boxy Modern Cut</h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Slightly dropped shoulders and balanced torso proportions across sizes S to 2XL.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-6">
            <p className="text-xs font-semibold text-indigo-400">03 / FULFILLMENT</p>
            <h3 className="mt-2 text-base font-semibold text-white">Direct Dispatch</h3>
            <p className="mt-2 text-xs leading-relaxed text-zinc-400">
              Tracked SKU generation and streamlined courier fulfillment from order to doorstep.
            </p>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-white/10 bg-[#09090b]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-xs text-zinc-500 sm:flex-row">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-white/10 text-[10px] font-bold text-white">
              AV
            </span>
            <span className="font-medium text-zinc-300">AURA VESSEL</span>
          </div>

          <div className="flex items-center gap-6">
            <a href="#collection" className="transition-colors hover:text-zinc-200">
              Collection
            </a>
            <a href="#craft" className="transition-colors hover:text-zinc-200">
              Heavyweight Craft
            </a>
          </div>

          <p>© {new Date().getFullYear()} AURA Vessel. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}