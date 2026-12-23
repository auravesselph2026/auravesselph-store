export type AdminModule = 'dashboard' | 'products' | 'stocks' | 'sales' | 'finance' | 'users'

export function getModuleUrl(module: AdminModule, isProd: boolean) {
  const paths: Record<AdminModule, string> = {
    dashboard: '/admin',
    products: '/admin/products',
    stocks: '/admin/stocks',
    sales: '/admin/orders',
    finance: '/admin/finance',
    users: '/admin/users',
  }
  if (!isProd) return paths[module]
  return `https://${module}.auravesselph.com`
}