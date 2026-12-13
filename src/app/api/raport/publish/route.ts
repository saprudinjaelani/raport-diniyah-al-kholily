import { NextResponse } from "next/server";
import { createServerSupabase } from "@/lib/supabase/server";
import { createAdminSupabase } from "@/lib/supabase/admin";

export async function POST(request: Request) {
  const supabase = createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: roleRow } = await supabase.from("user_roles").select("role").eq("user_id", user.id).single();
  if (roleRow?.role !== "super_admin" && roleRow?.role !== "admin") {
    return NextResponse.json({ error: "Hanya Admin yang berwenang menerbitkan raport." }, { status: 403 });
  }

  try {
    const { student_id, class_id, institution_id, academic_year_id, semester_id, issue_place, issue_date } = await request.json();
    const admin = createAdminSupabase();

    // Ambil seluruh nilai santri pada periode tersebut
    const { data: grades, error: gErr } = await admin
      .from("grades")
      .select("*, subjects(code, name)")
      .eq("student_id", student_id)
      .eq("class_id", class_id)
      .eq("academic_year_id", academic_year_id)
      .eq("semester_id", semester_id);

    if (gErr || !grades || grades.length === 0) {
      return NextResponse.json({ error: "Data nilai santri belum tersedia." }, { status: 400 });
    }

    // Kunci nilai secara otomatis saat raport diterbitkan
    await admin
      .from("grades")
      .update({ status: "Terkunci" })
      .eq("student_id", student_id)
      .eq("class_id", class_id)
      .eq("academic_year_id", academic_year_id)
      .eq("semester_id", semester_id);

    const { data: reportCard, error: rcErr } = await admin
      .from("report_cards")
      .upsert(
        {
          student_id,
          class_id,
          institution_id,
          academic_year_id,
          semester_id,
          status: "Sudah Diterbitkan",
          published_at: new Date().toISOString(),
          published_by: user.id,
          issue_place: issue_place || "Lombok Tengah",
          issue_date: issue_date || new Date().toISOString().slice(0, 10),
        },
        { onConflict: "student_id,class_id,academic_year_id,semester_id" }
      )
      .select()
      .single();

    if (rcErr || !reportCard) {
      return NextResponse.json({ error: rcErr?.message || "Gagal membuat header raport." }, { status: 500 });
    }

    await admin.from("report_card_details").delete().eq("report_card_id", reportCard.id);

    const detailRows = grades.map((g) => ({
      report_card_id: reportCard.id,
      subject_id: g.subject_id,
      subject_code: g.subjects?.code || "-",
      subject_name: g.subjects?.name || "-",
      final_score: g.final_score ?? 0,
      predicate: g.predicate || "D",
      description: g.description || "",
    }));

    await admin.from("report_card_details").insert(detailRows);

    await admin.from("audit_logs").insert({
      user_id: user.id,
      action: "PUBLISH_RAPORT",
      entity_type: "report_cards",
      entity_id: reportCard.id,
      details: { student_id, class_id, academic_year_id, semester_id },
    });

    return NextResponse.json({ success: true, report_card_id: reportCard.id });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Gagal menerbitkan raport.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
