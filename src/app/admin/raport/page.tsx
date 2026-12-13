"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { generateRaportPDF } from "@/utils/pdfRaport";
import { Foundation } from "@/types/database";
import { Printer, Eye } from "lucide-react";

export default function RaportDiniyahPage() {
  const supabase = createClient();
  const [reports, setReports] = useState<Record<string, unknown>[]>([]);
  const [foundation, setFoundation] = useState<Foundation | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const load = useCallback(async () => {
    const [{ data: fData }, { data: rData }] = await Promise.all([
      supabase.from("foundations").select("*").limit(1).maybeSingle(),
      supabase
        .from("report_cards")
        .select("*, students(nis, full_name), classes(name, teachers(full_name)), institutions(name, headmaster_name), academic_years(name), semesters(name), report_card_details(*)")
        .order("updated_at", { ascending: false }),
    ]);
    if (fData) setFoundation(fData as Foundation);
    setReports(rData || []);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function handlePrint(r: Record<string, unknown>, mode: "download" | "bloburl") {
    if (!foundation) return;
    const st = r.students as { nis: string; full_name: string };
    const cls = r.classes as { name: string; teachers?: { full_name: string } };
    const inst = r.institutions as { name: string; headmaster_name?: string };
    const yr = r.academic_years as { name: string };
    const sem = r.semesters as { name: string };
    const details = (r.report_card_details as Array<{
      subject_code: string;
      subject_name: string;
      final_score: number;
      predicate: string;
      description: string;
    }>) || [];

    const { data: att } = await supabase
      .from("attendance")
      .select("*")
      .eq("student_id", String(r.student_id))
      .eq("academic_year_id", String(r.academic_year_id))
      .eq("semester_id", String(r.semester_id))
      .maybeSingle();

    const { data: note } = await supabase
      .from("report_notes")
      .select("homeroom_note")
      .eq("student_id", String(r.student_id))
      .eq("academic_year_id", String(r.academic_year_id))
      .eq("semester_id", String(r.semester_id))
      .maybeSingle();

    const result = generateRaportPDF(
      {
        foundation,
        institutionName: inst?.name || "Madrasah Diniyah Al-Kholily",
        headmasterName: inst?.headmaster_name || "",
        homeroomTeacherName: cls?.teachers?.full_name || "",
        academicYear: yr?.name || "",
        semester: sem?.name || "",
        student: { full_name: st.full_name, nis: st.nis, class_name: cls.name },
        grades: details,
        attendance: {
          sick_days: att?.sick_days || 0,
          permission_days: att?.permission_days || 0,
          absent_days: att?.absent_days || 0,
        },
        homeroomNote: note?.homeroom_note || "",
        issuePlace: String(r.issue_place || "Lombok Tengah"),
        issueDate: String(r.issue_date || ""),
      },
      mode
    );
    if (mode === "bloburl" && typeof result === "string") {
      setPreviewUrl(result);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-5 border border-gray-200">
        <h2 className="text-lg font-bold text-[#155D3B]">Daftar Raport Diniyah Santri</h2>
        <p className="text-sm text-[#526259]">Pratinjau dan cetak dokumen resmi Raport Diniyah ukuran A4.</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#155D3B] text-white">
            <tr>
              <th className="px-4 py-3">NIS</th>
              <th className="px-4 py-3">Nama Santri</th>
              <th className="px-4 py-3">Kelas</th>
              <th className="px-4 py-3">Periode</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Cetak PDF</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {reports.map((r) => (
              <tr key={String(r.id)} className="hover:bg-[#F3F5F4]">
                <td className="px-4 py-3">{(r.students as { nis?: string })?.nis}</td>
                <td className="px-4 py-3 font-medium">{(r.students as { full_name?: string })?.full_name}</td>
                <td className="px-4 py-3">{(r.classes as { name?: string })?.name}</td>
                <td className="px-4 py-3 text-xs">
                  {(r.academic_years as { name?: string })?.name} - {(r.semesters as { name?: string })?.name}
                </td>
                <td className="px-4 py-3">
                  <span className="px-2 py-0.5 rounded bg-[#E9F4EC] text-[#155D3B] text-xs font-semibold">
                    {String(r.status)}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => handlePrint(r, "bloburl")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-[#155D3B] text-[#155D3B] rounded text-xs font-medium"
                  >
                    <Eye className="w-3.5 h-3.5" /> Preview
                  </button>
                  <button
                    onClick={() => handlePrint(r, "download")}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-[#155D3B] text-white rounded text-xs font-medium"
                  >
                    <Printer className="w-3.5 h-3.5" /> Unduh PDF
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {previewUrl && (
        <div className="bg-white rounded-xl p-4 border border-gray-200 space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm text-[#155D3B]">Preview PDF Raport Diniyah</h3>
            <button onClick={() => setPreviewUrl(null)} className="text-xs text-red-600 font-semibold">
              Tutup Preview
            </button>
          </div>
          <iframe src={previewUrl} className="w-full h-[650px] border rounded-lg" />
        </div>
      )}
    </div>
  );
}
