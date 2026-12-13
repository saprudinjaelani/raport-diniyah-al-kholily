import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

async function verifyAdminCaller() {
  const supabase = createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: roleRow } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", user.id)
    .single();
  if (roleRow?.role !== "super_admin" && roleRow?.role !== "admin") return null;
  return { user, role: roleRow.role };
}

export async function POST(request: Request) {
  const caller = await verifyAdminCaller();
  if (!caller) {
    return NextResponse.json({ error: "Akses ditolak." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const admin = createAdminSupabase();

    if (body.action === "CREATE_USER") {
      const { email, password, username, full_name, role, teacher_id } = body;
      if (role === "super_admin" && caller.role !== "super_admin") {
        return NextResponse.json({ error: "Hanya Super Admin yang dapat membuat Super Admin." }, { status: 403 });
      }
      const { data: created, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { username, full_name },
      });
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });

      const uid = created.user.id;
      await admin.from("profiles").upsert({ id: uid, username, email, full_name, is_active: true });
      await admin.from("user_roles").upsert({ user_id: uid, role });
      if (teacher_id) {
        await admin.from("teachers").update({ user_id: uid }).eq("id", teacher_id);
      }
      await admin.from("audit_logs").insert({
        user_id: caller.user.id,
        action: "CREATE_USER",
        entity_type: "profiles",
        entity_id: uid,
        details: { username, email, role },
      });
      return NextResponse.json({ success: true, user_id: uid });
    }

    if (body.action === "RESET_PASSWORD") {
      const { user_id, new_password } = body;
      const { error } = await admin.auth.admin.updateUserById(user_id, { password: new_password });
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      await admin.from("audit_logs").insert({
        user_id: caller.user.id,
        action: "RESET_PASSWORD",
        entity_type: "profiles",
        entity_id: user_id,
      });
      return NextResponse.json({ success: true });
    }

    if (body.action === "TOGGLE_ACTIVE") {
      const { user_id, is_active } = body;
      await admin.from("profiles").update({ is_active }).eq("id", user_id);
      await admin.from("audit_logs").insert({
        user_id: caller.user.id,
        action: is_active ? "ACTIVATE_USER" : "DEACTIVATE_USER",
        entity_type: "profiles",
        entity_id: user_id,
      });
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Aksi tidak dikenali." }, { status: 400 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Kesalahan server.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
