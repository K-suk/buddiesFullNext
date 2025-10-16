import { auth } from "@/auth";
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { jwtVerify } from "jose";
import { prisma } from "./prisma";

async function getUserFromSessionCookie() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    return null;
  }

  try {
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || "fallback-secret"
    );
    const { payload } = await jwtVerify(sessionToken, secret);
    const userId = payload.userId as string | undefined;

    if (!userId) {
      return null;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
      },
    });

    return user;
  } catch {
    return null;
  }
}

/**
 * Get the current authenticated user from NextAuth session
 * Returns user ID if authenticated, null otherwise
 */
export async function getCurrentUser() {
  const session = await auth();
  if (session?.user) {
    return {
      id: (session.user as any).id,
      email: session.user.email,
    };
  }

  return await getUserFromSessionCookie();
}

/**
 * Require authentication for API routes
 * Returns user if authenticated, or error response if not
 */
export async function requireAuth() {
  const user = await getCurrentUser();

  if (!user?.id) {
    return {
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
      user: null,
    };
  }

  return { error: null, user };
}

/**
 * Get user ID from NextAuth session for API routes
 * Throws error if not authenticated
 */
export async function getUserIdOrThrow(): Promise<string> {
  const user = await getCurrentUser();

  if (!user?.id) {
    throw new Error("Unauthorized");
  }

  return user.id;
}
