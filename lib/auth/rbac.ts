export type AppRole = 'super_admin' | 'admin' | 'stock_manager' | 'finance'

export type AdminNavKey =
  | 'overview'
  | 'products'
  | 'stocks'
  | 'sales'
  | 'finance'
  | 'users'

export const ROLE_LABELS: Record<AppRole, string> = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  stock_manager: 'Stock Manager',
  finance: 'Finance',
}

export const ROLE_NAV: Record<AppRole, AdminNavKey[]> = {
  super_admin: ['overview', 'products', 'stocks', 'sales', 'finance', 'users'],
  admin: ['overview', 'products', 'stocks', 'sales'],
  stock_manager: ['overview', 'stocks', 'products'],
  finance: ['overview', 'finance'],
}

export function canAccess(role: AppRole, section: AdminNavKey): boolean {
  return ROLE_NAV[role].includes(section)
}