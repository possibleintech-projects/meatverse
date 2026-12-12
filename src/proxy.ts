import NextAuth from 'next-auth';
import { NextResponse } from 'next/server';
import { ADMIN_ROUTES } from '@/constants/routes';
import { authConfig, isAdminRole } from '@/lib/auth/auth.config';

const { auth } = NextAuth(authConfig);

/** Optimistic admin gate. API routes re-check the session with requireAdmin(). */
export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLogin = pathname === ADMIN_ROUTES.login;
  const isAdmin = isAdminRole(req.auth?.user?.role);

  if (isLogin) {
    return isAdmin ? NextResponse.redirect(new URL(ADMIN_ROUTES.dashboard, req.url)) : NextResponse.next();
  }
  if (!isAdmin) {
    const login = new URL(ADMIN_ROUTES.login, req.url);
    login.searchParams.set('callbackUrl', `${pathname}${req.nextUrl.search}`);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
});

export const config = {
  matcher: ['/admin/:path*'],
};
