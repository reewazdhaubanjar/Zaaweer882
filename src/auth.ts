import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import type { Provider } from "next-auth/providers";
import Resend from "next-auth/providers/resend";
import { authConfig } from "@/auth.config";
import { db } from "@/lib/db";
import { isEmailLoginEnabled, isGithubLoginEnabled } from "@/lib/env";

/**
 * Full Auth.js setup (server only).
 *
 * Google login: always on.
 * GitHub login: OFF until you add AUTH_GITHUB_ID and AUTH_GITHUB_SECRET
 *   (see docs/ACCOUNTS.md → B2).
 * Email magic-link: READY but OFF. It switches on automatically when you add
 *   AUTH_RESEND_KEY and AUTH_EMAIL_FROM to your environment (see docs/ACCOUNTS.md → D).
 *
 * Account linking: we keep Auth.js's default (allowDangerousEmailAccountLinking = false).
 * A GitHub account is matched only by its GitHub id (Account table). If its email already
 * belongs to a Google user, sign-in stops with OAuthAccountNotLinked instead of merging the
 * two accounts, so nobody can take over an account just by matching an email address.
 */
const providers: Provider[] = [...authConfig.providers];

if (isGithubLoginEnabled()) {
  providers.push(
    GitHub({
      clientId: process.env.AUTH_GITHUB_ID,
      clientSecret: process.env.AUTH_GITHUB_SECRET,
    }),
  );
}

if (isEmailLoginEnabled()) {
  providers.push(
    Resend({
      apiKey: process.env.AUTH_RESEND_KEY,
      from: process.env.AUTH_EMAIL_FROM,
    }),
  );
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(db),
  providers,
});
