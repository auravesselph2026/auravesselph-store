import { NextResponse, type NextRequest } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { updateSession } from '@/lib/supabase/proxy'

const SUBDOMAIN_MAP: Record<string, string> = {
  admin: '/admin',
  dashboard: '/admin', // palitan ng `dasboard` kung walang 'h' ang nasa Vercel/DNS mo
  products: '/admin/products',
  stocks: '/admin/stocks',
  finance: '/admin/finance',
  users: '/admin/users',
  sales: '/admin/orders',
}

export async function proxy(req: NextRequest) {
  const baseResponse = await updateSession(req)

  const host = (req.headers.get('host') ?? '').toLowerCase()
  const subdomain = host.split('.')[0]
  const url = req.nextUrl.clone()

  // Main storefront (auravesselph.com) — normal routing
  if (!(subdomain in SUBDOMAIN_MAP)) {
    return baseResponse
  }

  const attachNoIndex = (res: NextResponse) => {
    res.headers.set('X-Robots-Tag', 'noindex, nofollow')
    return res
  }

  if (url.pathname.startsWith('/api')) {
    return attachNoIndex(baseResponse)
  }

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value, options }) => {
            baseResponse.cookies.set(name, value, {
              ...options,
              domain: host.endsWith('auravesselph.com') ? '.auravesselph.com' : undefined,
            })
          })
        },
      },
    }
  )

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const isLoginPath = url.pathname === '/login' || url.pathname === '/admin/login'

  if (!user && !isLoginPath) {
    const loginUrl = req.nextUrl.clone()
    loginUrl.host = host.endsWith('auravesselph.com') ? 'admin.auravesselph.com' : host
    loginUrl.pathname = '/login'
    const redirectRes = NextResponse.redirect(loginUrl)
    baseResponse.cookies.getAll().forEach((c) => redirectRes.cookies.set(c))
    return attachNoIndex(redirectRes)
  }

  const targetPrefix = SUBDOMAIN_MAP[subdomain]
  if (!url.pathname.startsWith('/admin')) {
    url.pathname = url.pathname === '/' ? targetPrefix : `${targetPrefix}${url.pathname}`
  }

  const rewriteRes = NextResponse.rewrite(url)
  baseResponse.cookies.getAll().forEach((c) => rewriteRes.cookies.set(c))
  return attachNoIndex(rewriteRes)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}