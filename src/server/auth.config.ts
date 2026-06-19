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
      const isLoggedIn = !!auth?.user;
      const { pathname } = nextUrl;
      // The login page is always reachable.
      if (pathname === "/admin/login") return true;
      // Everything else under /admin requires a session.
      if (pathname.startsWith("/admin")) return isLoggedIn;
      return true;
    },
  },
  providers: [], // real provider added in auth.ts (Node runtime)
} satisfies NextAuthConfig;
