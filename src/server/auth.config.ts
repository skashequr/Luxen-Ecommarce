import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe NextAuth config (no database imports). Used by middleware to
 * decide access, and spread into the full Node config in `auth.ts`.
 */
export const authConfig = {
  trustHost: true,
  pages: { signIn: "/admin/login" },
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const { pathname } = nextUrl;
      // The login page is always reachable.
      if (pathname.startsWith("/admin/login")) return true;

      const isLoggedIn = !!auth?.user;
      const role = auth?.user?.role as string | undefined;
      const isAdminUser = isLoggedIn && role && role !== "CUSTOMER";

      if (pathname.startsWith("/admin")) return isAdminUser;
      return true;
    },
    jwt({ token, user }) {
      // Add role to JWT token when user signs in
      if (user) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        token.role = (user as any).role;
      }
      return token;
    },
    session({ session, token }) {
      // Add role from JWT token to session
      if (session.user) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (session.user as any).role = token.role;
      }
      return session;
    },
  },
  providers: [], // real provider added in auth.ts (Node runtime)
} satisfies NextAuthConfig;
