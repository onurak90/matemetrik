import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const COOKIE_NAME = 'matemetrik_session';
// Must match the fallback in lib/auth.ts (that file uses Node crypto, which the Edge runtime lacks).
const DEFAULT_SECRET = '8040c15688f79386b3f1a73dd94af2cf3a8c5f707813d8da60d90be636addcee';

function base64UrlToBytes(value: string): Uint8Array<ArrayBuffer> {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, '='));
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/** Edge-compatible counterpart of verifySessionToken in lib/auth.ts. */
async function isValidSession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;

  try {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(process.env.ADMIN_JWT_SECRET || DEFAULT_SECRET),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify']
    );
    const valid = await crypto.subtle.verify(
      'HMAC',
      key,
      base64UrlToBytes(parts[1]),
      encoder.encode(parts[0])
    );
    if (!valid) return false;

    const payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[0])));
    return typeof payload.exp === 'number' && payload.exp >= Date.now();
  } catch {
    return false;
  }
}

/** API calls that visitors (or Vercel Cron) make without an admin session. Everything else is admin-only. */
function isPublicApiRequest(request: NextRequest): boolean {
  const { pathname } = request.nextUrl;
  const { method } = request;

  if (/^\/api\/(auth|analytics|yds)\/|^\/api\/(search|comments|cerceve-plan|club-documents)$/.test(pathname)) {
    return true;
  }

  if (pathname === '/api/news-bot/crawl' && method === 'GET') {
    const cronSecret = process.env.CRON_SECRET;
    if (cronSecret) {
      return request.headers.get('authorization') === `Bearer ${cronSecret}`;
    }
    // Without CRON_SECRET the user agent is the only signal, and it can be spoofed: allow just the plain cron call
    return (
      request.nextUrl.search === '' &&
      (request.headers.get('user-agent') || '').startsWith('vercel-cron/')
    );
  }

  return false;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/') && isPublicApiRequest(request)) {
    return NextResponse.next();
  }

  const isAdmin = await isValidSession(request.cookies.get(COOKIE_NAME)?.value);

  if (pathname.startsWith('/api/')) {
    const response = isAdmin
      ? NextResponse.next()
      : NextResponse.json({ error: 'Yetkisiz erişim' }, { status: 401 });
    // Keep admin data out of Vercel's and Cloudflare's shared caches
    response.headers.set('Cache-Control', 'private, no-store');
    return response;
  }

  // Protect /admin routes
  if (pathname.startsWith('/admin') && !isAdmin) {
    return NextResponse.redirect(new URL('/yonetim', request.url));
  }

  // If already logged in, redirect /yonetim to /admin
  if (pathname === '/yonetim' && isAdmin) {
    return NextResponse.redirect(new URL('/admin', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Admin HTML pages, /yonetim and APIs; never static assets or images.
    // Public APIs are left out so they do not cost a middleware invocation (comments checks access itself).
    '/admin',
    '/admin/((?!api|_next|.*\\..*).*)',
    '/yonetim',
    '/api/((?!auth/|analytics/|search$|comments$|cerceve-plan$|club-documents$|yds/).*)',
  ],
};
