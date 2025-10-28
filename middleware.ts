import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // Rotas públicas que não precisam de autenticação
  const publicPaths = [
    '/api/health',
    '/api/auth/login',
    '/login',
    '/_next',
    '/favicon.ico',
    '/api/agendamentos',
    '/api/maintenance-schedules',
    '/api/notifications',
    '/api/maintenance-dashboard',
    '/api/service-orders',
    '/api/equipment',
    '/api/companies',
    '/api/users',
    '/api/maintenance-types',
    '/api/maintenance-plans'
  ]

  // Se for uma rota pública, permitir acesso
  if (publicPaths.some(path => pathname.startsWith(path))) {
    return NextResponse.next()
  }

  // Para outras rotas, permitir por enquanto (sem autenticação)
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ]
}