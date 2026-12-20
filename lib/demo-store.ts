import 'server-only'
import type { Invoice, Product } from './types'

type DemoStore = {
  products: Product[]
  invoices: Invoice[]
  counters: Map<string, number>
}

const seed: [string, string, number, string[]][] = [
  ['AV-1226-008', 'Ember Static Tee', 1190, ['Red', 'Black']],
  ['AV-1226-009', 'Vessel Core Tee', 990, ['White', 'Black']],
  ['AV-1226-010', 'Signal Noise Tee', 1090, ['White', 'Black']],
  ['AV-1226-011', 'Marilao Dusk Tee', 1090, ['White', 'Black']],
  ['AV-1226-012', 'Halo Drift Tee', 990, ['White', 'Black']],
  ['AV-1226-013', 'Concrete Prayer Tee', 1150, ['White', 'Black']],
  ['AV-1226-014', 'Night Market Tee', 1150, ['White', 'Black']],
  ['AV-1226-015', 'Grid Patch Tee', 950, ['White', 'Black']],
]

function createStore(): DemoStore {
  return {
    products: seed.map(([code, name, price, colors], i) => ({
      id: `demo-${code.toLowerCase()}`,
      code,
      name,
      price,
      colors,
      sizes: ['S', 'M', 'L', 'XL', '2XL'],
      stock: 24 - i * 2,
      image_url: `/products/${code.toLowerCase()}.png`,
      is_live: true,
      created_at: new Date(Date.UTC(2026, 11, 1 + i)).toISOString(),
    })),
    invoices: [],
    counters: new Map(),
  }
}

const globalForDemo = globalThis as unknown as { __auraDemoStore?: DemoStore }

export function demoStore() {
  if (!globalForDemo.__auraDemoStore) globalForDemo.__auraDemoStore = createStore()
  return globalForDemo.__auraDemoStore
}
