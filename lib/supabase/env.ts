export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY)

// Demo mode uses an in-memory catalog so the storefront can be previewed before
// Supabase is connected. Admin access in demo mode is limited to local development.
export const isDemoMode = !isSupabaseConfigured
export const isDemoAdminAllowed = isDemoMode && process.env.NODE_ENV === 'development'
