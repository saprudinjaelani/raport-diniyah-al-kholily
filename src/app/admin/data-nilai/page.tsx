"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { exportToExcel } from "@/utils/excelHelper";
import { Download, Lock, CheckCircle } from "lucide-react";

export default function DataNilaiAdminPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [grades, setGrades] = useState<Record<string, unknown>[]>([]);
  const [filterClass, setFilterClass] = useState("");
  const [classes, setClasses] = useState<Record<string, string>[]>([]);

  const load = useCallback(async () => {
    const [{ data: gData }, { data: cData }] = await Promise.all([
      supabase
        .from("grades")
        .select("*, students(nis, full_name), subjects(name), classes(name), teachers(full_name)")
        .order("updated_at", { ascending: false }),
      supabase.from("classes").select("id, name").is("deleted_at", null),
    ]);
    setGrades(gData || []);
    setClasses(cData || []);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateGradeStatus(id: string, status: string) {
    const { error } = await supabase.from("grades").update({ status }).eq("id", id);
    if (error) showToast("error", error.message);
    else {
      showToast("success", `Status nilai diubah menjadi ${status}.`);
      load();
    }
  }

  const filtered = grades.filter((g) => !filterClass || g.class_id === filterClass);

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-5 border border-gray-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#155D3B]">Pemeriksaan & Data Nilai Santri</h2>
          <p className="text-xs text-[#526259]">Periksa, verifikasi, dan kunci nilai hasil input ustaz/ustazah.</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={filterClass} onChange={(e) => setFilterClass(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">Semua Kelas</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button
            onClick={() =>
              exportToExcel(
                filtered.map((g) => ({
                  Santri: (g.students as { full_name?: string })?.full_name,
                  Kelas: (g.classes as { name?: string })?.name,
                  Mapel: (g.subjects as { name?: string })?.name,
                  Tugas: g.tugas_score,
                  UTS: g.uts_score,
                  UAS: g.uas_score,
                  NilaiAkhir: g.final_score,
                  Predikat: g.predicate,
                  Status: g.status,
                })),
                "Data-Nilai-Diniyah"
              )
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#219653] text-white rounded-lg text-xs font-semibold"
          >
            <Download className="w-4 h-4" /> Export Excel
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#155D3B] text-white">
            <tr>
              <th className="px-3 py-3">Santri</th>
              <th className="px-3 py-3">Kelas</th>
              <th className="px-3 py-3">Mata Pelajaran</th>
              <th className="px-3 py-3">Tugas</th>
              <th className="px-3 py-3">UTS</th>
              <th className="px-3 py-3">UAS</th>
              <th className="px-3 py-3">Akhir</th>
              <th className="px-3 py-3">Guru</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((g) => (
              <tr key={String(g.id)} className="hover:bg-[#F3F5F4]">
                <td className="px-3 py-3 font-medium">{(g.students as { full_name?: string })?.full_name}</td>
                <td className="px-3 py-3">{(g.classes as { name?: string })?.name}</td>
                <td className="px-3 py-3">{(g.subjects as { name?: string })?.name}</td>
                <td className="px-3 py-3">{String(g.tugas_score ?? "-")}</td>
                <td className="px-3 py-3">{String(g.uts_score ?? "-")}</td>
                <td className="px-3 py-3">{String(g.uas_score ?? "-")}</td>
                <td className="px-3 py-3 font-bold text-[#155D3B]">{String(g.final_score ?? "-")}</td>
                <td className="px-3 py-3 text-xs">{(g.teachers as { full_name?: string })?.full_name}</td>
                <td className="px-3 py-3">
                  <span className="px-2 py-0.5 rounded bg-[#E9F4EC] text-[#155D3B] text-xs font-medium">{String(g.status)}</span>
                </td>
                <td className="px-3 py-3 text-right space-x-1">
                  <button
                    onClick={() => updateGradeStatus(String(g.id), "Terverifikasi")}
                    title="Verifikasi"
                    className="p-1.5 text-[#219653] hover:bg-[#E9F4EC] rounded"
                  >
                    <CheckCircle className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => updateGradeStatus(String(g.id), "Terkunci")}
                    title="Kunci Nilai"
                    className="p-1.5 text-[#155D3B] hover:bg-[#E9F4EC] rounded"
                  >
                    <Lock className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
