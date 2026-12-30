import { NextResponse, type NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import {
  UI_THEME_COOKIE,
  UI_THEME_HEADER,
  isValidUiTheme,
} from "@/lib/ui-themes/registry";

const PUBLIC_CMS_PATHS = new Set(["/cms/login"]);

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // CMS & CMS API auth protection (unchanged).
  if (pathname === "/cms" || pathname.startsWith("/cms/") || pathname.startsWith("/api/cms")) {
    const cmsHeaders = new Headers(request.headers);
    const themeParam = request.nextUrl.searchParams.get("theme");
    const hasValidCmsTheme =
      (pathname === "/cms" || pathname.startsWith("/cms/")) &&
      isValidUiTheme(themeParam);

    if (pathname === "/cms" || pathname.startsWith("/cms/")) {
      cmsHeaders.set("x-is-cms", "1");
      if (hasValidCmsTheme) {
        cmsHeaders.set(UI_THEME_HEADER, themeParam);
      }
    }

    const withCmsThemeCookie = (res: NextResponse) => {
      if (hasValidCmsTheme) {
        res.cookies.set(UI_THEME_COOKIE, themeParam, {
          path: "/",
          maxAge: 60 * 60 * 24 * 365,
          sameSite: "lax",
        });
      }
      return res;
    };

    if (pathname.startsWith("/cms") && PUBLIC_CMS_PATHS.has(pathname)) {
      return withCmsThemeCookie(
        NextResponse.next({ request: { headers: cmsHeaders } })
      );
    }

    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
      secureCookie: process.env.NODE_ENV === "production",
    });

    if (token) {
      return withCmsThemeCookie(
        NextResponse.next({ request: { headers: cmsHeaders } })
      );
    }

    if (pathname.startsWith("/api/cms")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    return NextResponse.redirect(new URL("/cms/login", request.url));
  }

  // Public shareable theme links: ?theme=editorial or ?theme=terminal
  const themeParam = request.nextUrl.searchParams.get("theme");
  if (isValidUiTheme(themeParam)) {
    const requestHeaders = new Headers(request.headers);
    requestHeaders.set(UI_THEME_HEADER, themeParam);

    const response = NextResponse.next({
      request: { headers: requestHeaders },
    });
    response.cookies.set(UI_THEME_COOKIE, themeParam, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/cms",
    "/cms/:path*",
    "/api/cms/:path*",
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|txt|xml|json|woff2?)$).*)",
  ],
};
