import { createServerClient, type CookieOptions } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request: { headers: request.headers } });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet: Array<{ name: string; value: string; options: CookieOptions }>) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const { data: { user } } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;

  const isAdminRoute = pathname.startsWith("/admin");
  const isGuruRoute = pathname.startsWith("/guru");

  if (!user && (isAdminRoute || isGuruRoute)) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (user) {
    const { data: roleRow } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single();

    const role = roleRow?.role;

    if (pathname === "/login" || pathname === "/") {
      if (role === "super_admin" || role === "admin") {
        return NextResponse.redirect(new URL("/admin", request.url));
      }
      if (role === "guru") {
        return NextResponse.redirect(new URL("/guru", request.url));
      }
    }

    // Proteksi keras: Guru dilarang keras mengakses URL /admin
    if (isAdminRoute && role !== "super_admin" && role !== "admin") {
      return NextResponse.redirect(new URL("/guru", request.url));
    }

    if (isGuruRoute && role !== "guru") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/", "/login", "/admin/:path*", "/guru/:path*"],
};
