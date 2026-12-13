import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

const BACKUP_TABLES = [
  "foundations",
  "institutions",
  "teachers",
  "students",
  "academic_years",
  "semesters",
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

export async function POST() {
  const supabase = createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: roleRow } = await supabase.from("user_roles").select("role").eq("user_id", user.id).single();
  if (roleRow?.role !== "super_admin" && roleRow?.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const admin = createAdminSupabase();
  const tablesData: Record<string, unknown[]> = {};
  const counts: Record<string, number> = {};

  for (const table of BACKUP_TABLES) {
    const { data, error } = await admin.from(table).select("*");
    if (error) {
      return NextResponse.json({ error: `Gagal mencadangkan tabel ${table}: ${error.message}` }, { status: 500 });
    }
    tablesData[table] = data || [];
    counts[table] = (data || []).length;
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const fileName = `BACKUP-ALKHOLILY-${timestamp}.json`;

  await admin.from("backup_logs").insert({
    created_by: user.id,
    backup_type: "MANUAL",
    file_name: fileName,
    record_counts: counts,
  });

  await admin.from("audit_logs").insert({
    user_id: user.id,
    action: "CREATE_BACKUP",
    entity_type: "database",
    details: { fileName, counts },
  });

  return NextResponse.json({
    meta: {
      app: "AL-KHOLILY RAPORT DINIYAH",
      version: "1.0.0",
      exported_at: new Date().toISOString(),
      file_name: fileName,
      counts,
    },
    data: tablesData,
  });
}
