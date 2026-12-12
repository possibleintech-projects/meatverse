import type { NextAuthConfig } from 'next-auth';
import { ADMIN_ROLE } from '@/constants/admin';
import { ADMIN_ROUTES } from '@/constants/routes';

/** Provider-free config shared with proxy.ts so the proxy bundle never imports the database. */
export const authConfig = {
  trustHost: true,
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id ?? '';
      session.user.role = token.role ?? '';
      return session;
    },
  },
  pages: { signIn: ADMIN_ROUTES.login },
  session: { strategy: 'jwt', maxAge: 7 * 24 * 60 * 60 },
} satisfies NextAuthConfig;

export function isAdminRole(role: string | undefined | null): boolean {
  return role === ADMIN_ROLE;
}
