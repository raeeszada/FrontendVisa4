import { NextRequest, NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://127.0.0.1:8000";

// The Python backend decides who is the admin. Here we only hide /admin pages from everyone else.
export async function middleware(req: NextRequest) {
  const isLogin = req.nextUrl.pathname === "/admin/login";
  let ok = false;
  try {
    const r = await fetch(`${BACKEND}/api/admin/me`, { headers: { cookie: req.headers.get("cookie") ?? "" }, cache: "no-store" });
    ok = r.ok;
  } catch { ok = false; }

  let res: NextResponse;
  if (!ok && !isLogin) res = NextResponse.rewrite(new URL("/not-found-admin", req.url), { status: 404 });
  else if (ok && isLogin) res = NextResponse.redirect(new URL("/admin", req.url));
  else res = NextResponse.next();

  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("Cache-Control", "no-store");
  return res;
}
export const config = { matcher: ["/admin/:path*"] };
