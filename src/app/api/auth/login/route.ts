import { NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  try {
    const { identifier } = await request.json();
    if (!identifier) {
      return NextResponse.json({ error: "Username atau email wajib diisi." }, { status: 400 });
    }

    const admin = createAdminSupabase();
    const isEmail = identifier.includes("@");

    const query = admin
      .from("profiles")
      .select("id, email, is_active, user_roles(role)")
      .limit(1);

    const { data: profile, error } = isEmail
      ? await query.eq("email", identifier.trim().toLowerCase()).single()
      : await query.eq("username", identifier.trim()).single();

    if (error || !profile) {
      return NextResponse.json({ error: "Akun tidak ditemukan dalam sistem." }, { status: 404 });
    }

    if (!profile.is_active) {
      return NextResponse.json(
        { error: "Akun Anda dinonaktifkan. Hubungi Admin Yayasan." },
        { status: 403 }
      );
    }

    const rolesArr = Array.isArray(profile.user_roles) ? profile.user_roles : [profile.user_roles];
    const role = rolesArr[0]?.role;

    if (!role) {
      return NextResponse.json({ error: "Hak akses akun belum diatur." }, { status: 403 });
    }

    return NextResponse.json({ email: profile.email, role });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Terjadi kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
