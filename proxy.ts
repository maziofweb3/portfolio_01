import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const PUBLIC_CMS_PATHS = new Set(["/cms/login"]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith("/cms") && PUBLIC_CMS_PATHS.has(pathname)) {
    return NextResponse.next();
  }

  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
    secureCookie: process.env.NODE_ENV === "production",
  });

  if (token) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/api/cms")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.redirect(new URL("/cms/login", request.url));
}

export const config = {
  matcher: ["/cms", "/cms/:path*", "/api/cms/:path*"],
};
