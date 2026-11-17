import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { pagePolicy } from './lib/security-policy.mjs';
import { pageRecords } from './lib/content.mjs';

const canonicalDirectories = new Set(pageRecords.filter(page => page.url.endsWith('/')).map(page => page.url));

export function proxy(request) {
  if (!request.nextUrl.pathname.endsWith('/') && canonicalDirectories.has(request.nextUrl.pathname + '/')) {
    const destination = new URL(request.url);
    destination.pathname += '/';
    return NextResponse.redirect(destination, 308);
  }
  const nonce = randomBytes(24).toString('base64');
  const policy = pagePolicy(nonce, process.env.NODE_ENV === 'development');
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-nonce', nonce);
  requestHeaders.set('content-security-policy', policy);
  const response = NextResponse.next({ request: { headers: requestHeaders } });
  response.headers.set('Content-Security-Policy', policy);
  response.headers.set('Cache-Control', 'private, no-store');
  return response;
}
export const config = {
  matcher: ['/((?!api(?:/|$)|metricas(?:/|$)|versoes(?:/|$)|_next/|assets/|[^/]+\\.(?:js|css|svg|png|webp|jpg|ico|woff2|txt|xml)$).*)'],
};
