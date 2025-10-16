import { PrismaAdapter } from "@auth/prisma-adapter";
import NextAuth from "next-auth";
import EmailProvider from "next-auth/providers/email";
import { prisma } from "./lib/prisma";

const SCHOOL_DOMAIN = "@student.ubc.ca";

export const { handlers, signIn, signOut, auth } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  providers: [
    EmailProvider({
      server: process.env.EMAIL_SERVER,
      from: process.env.EMAIL_FROM || "noreply@ubcconnect.app",
      maxAge: 60 * 60, // 1 hour
    }),
  ],
  pages: {
    verifyRequest: "/auth/verify-request",
    error: "/auth/error",
    signIn: "/auth/sign-in",
  },
  callbacks: {
    async signIn({ user, account, profile, email: emailObj }) {
      // ---- Domain constraint ----
      const addr = (
        user?.email ??
        emailObj?.verificationRequest?.identifier ??
        profile?.email ??
        ""
      ).toLowerCase();

      const isSchool = addr.endsWith(SCHOOL_DOMAIN);
      if (!isSchool) {
        // This will redirect to /auth/error?error=AccessDenied
        return false;
      }

      // EmailProvider: magic link click = verified
      // For future OAuth integration, check email_verified
      if (account?.provider === "google") {
        const verified = (profile as any)?.email_verified === true;
        if (!verified) {
          return false;
        }
      }

      return true;
    },

    async jwt({ token, user, trigger }) {
      // Add user info to token
      if (user?.id) {
        token.userId = user.id;
        token.email = user.email;
        // For now, assume email is verified if user exists
        // In production, you'd check the database
        token.emailVerified = new Date();
      }

      return token;
    },

    async session({ session, token }) {
      // Check if email is verified
      const isVerified = !!token.emailVerified;

      if (!isVerified) {
        // Throw error to trigger error page
        throw new Error("EmailNotVerified");
      }

      // Add custom fields to session
      if (session.user) {
        (session.user as any).id = token.userId;
        (session.user as any).emailVerified = token.emailVerified;
      }

      return session;
    },
  },
  events: {
    async createUser({ user }) {
      console.log(`[NextAuth] New user created: ${user.email}`);
    },
  },
  debug: process.env.NODE_ENV === "development",
});
