import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const TENANT_SLUG_REGEX = /^[a-z0-9-]{2,50}$/;

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip root, Next.js internals, API routes, and static files
  if (
    pathname === '/' ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api') ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  const segments = pathname.split('/').filter(Boolean);
  const tenantSlug = segments[0];

  if (!tenantSlug || !TENANT_SLUG_REGEX.test(tenantSlug)) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
