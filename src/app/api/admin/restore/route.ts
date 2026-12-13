import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

const RESTORE_ORDER = [
  "foundations",
  "institutions",
  "academic_years",
  "semesters",
  "teachers",
  "students",
  "classes",
  "class_students",
  "subjects",
  "teacher_assignments",
  "assessment_components",
  "grades",
  "report_cards",
  "report_card_details",
  "attendance",
  "report_notes",
];

export async function POST(request: Request) {
  const supabase = createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: roleRow } = await supabase.from("user_roles").select("role").eq("user_id", user.id).single();
  if (roleRow?.role !== "super_admin" && roleRow?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const payload = await request.json();
    if (!payload?.meta || payload.meta.app !== "AL-KHOLILY RAPORT DINIYAH" || !payload.data) {
      return NextResponse.json({ error: "Format file backup tidak valid." }, { status: 400 });
    }

    const admin = createAdminSupabase();

    // Auto-backup sebelum restore untuk keamanan
    await admin.from("backup_logs").insert({
      created_by: user.id,
      backup_type: "PRE_RESTORE_SNAPSHOT",
      file_name: `PRE-RESTORE-${Date.now()}.json`,
      record_counts: payload.meta.counts || {},
    });

    for (const table of RESTORE_ORDER) {
      const rows = payload.data[table];
      if (Array.isArray(rows) && rows.length > 0) {
        const { error } = await admin.from(table).upsert(rows, { onConflict: "id" });
        if (error) {
          return NextResponse.json(
            { error: `Gagal memulihkan tabel ${table}: ${error.message}` },
            { status: 500 }
          );
        }
      }
    }

    await admin.from("audit_logs").insert({
      user_id: user.id,
      action: "RESTORE_DATABASE",
      entity_type: "database",
      details: { source_file: payload.meta.file_name },
    });

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal memproses restore.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
