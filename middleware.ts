import { type NextRequest, NextResponse } from "next/server"
import { jwtVerify } from "jose"

const publicPaths = ["/", "/auth/sign-in", "/auth/verify"]
const authPaths = ["/auth/sign-in", "/auth/verify"]

async function verifySession(token: string) {
  try {
    const secret = new TextEncoder().encode(process.env.JWT_SECRET || "fallback-secret")
    const { payload } = await jwtVerify(token, secret)
    return payload.userId as string
  } catch {
    return null
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sessionToken = request.cookies.get("session")?.value

  // Check if user is authenticated
  const userId = sessionToken ? await verifySession(sessionToken) : null
  const isAuthenticated = !!userId

  // Redirect authenticated users away from auth pages
  if (isAuthenticated && authPaths.includes(pathname)) {
    return NextResponse.redirect(new URL("/app", request.url))
  }

  // Redirect unauthenticated users to sign in
  if (!isAuthenticated && !publicPaths.includes(pathname)) {
    return NextResponse.redirect(new URL("/auth/sign-in", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)"],
}
