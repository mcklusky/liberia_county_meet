import { NextResponse, type NextRequest } from "next/server";
import { areaFor, canOpenArea } from "@/lib/areas";
import { SESSION_COOKIE, decrypt } from "@/lib/session-token";

// Optimistic check only: bounce signed-out visitors early. Layouts re-check against the database.
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const area = areaFor(pathname);
  if (!area) return NextResponse.next();
  const session = await decrypt(request.cookies.get(SESSION_COOKIE)?.value);
  if (!session) return NextResponse.redirect(new URL(`/login?next=${encodeURIComponent(pathname + search)}`, request.url));
  if (!canOpenArea(session.roles, area)) return NextResponse.redirect(new URL("/login?error=forbidden", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/admin/:path*", "/portal/:path*", "/official/:path*", "/gate/:path*", "/agent/:path*"] };
