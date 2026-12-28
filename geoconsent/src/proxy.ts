import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const cookieHeader = req.headers.get("cookie") ?? "";
  if (cookieHeader.length > 8192) {
    res = NextResponse.redirect(new URL("/admin/login", req.url));
    for (const part of cookieHeader.split(";")) {
      const name = part.trim().split("=")[0];
      if (name.startsWith("sb-")) res.cookies.set(name, "", { path: "/", maxAge: 0 });
    }
    return res;
  }
  const db = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    cookies: { getAll: () => req.cookies.getAll(), setAll: (list) => {
      list.forEach((c) => req.cookies.set(c.name, c.value));
      res = NextResponse.next({ request: req });
      list.forEach((c) => res.cookies.set(c.name, c.value, c.options));
    } },
  });
  await db.auth.getUser();
  return res;
}
export const config = { matcher: ["/admin/:path*", "/api/locations/:path*"] };
