import { NextResponse } from 'next/server';

// JWT cookie name set by the Spring Boot API Gateway
const COOKIE_NAME = 'payflow_token';

// Routes that require an authenticated session
const protectedRoutes = [
  '/dashboard',
  '/payments',
  '/refunds',
  '/wallet',
  '/settlements',
  '/api-keys',
  '/profile',
  '/settings',
  '/onboarding',
  '/admin',
  '/customer',
];

// Routes only accessible for unauthenticated users
const authRoutes = ['/login', '/signup', '/verify-email'];

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // Read the JWT cookie
  const token = request.cookies.get(COOKIE_NAME)?.value;
  const isAuthenticated = Boolean(token);

  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.some((route) =>
    pathname.startsWith(route)
  );

  // Redirect unauthenticated users away from protected pages
  if (isProtectedRoute && !isAuthenticated) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Redirect already-authenticated users away from auth pages
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
