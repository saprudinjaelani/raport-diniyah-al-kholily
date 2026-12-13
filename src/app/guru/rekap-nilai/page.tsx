import React from "react";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function GuruRekapNilaiPage() {
  const supabase = createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: teacher } = await supabase.from("teachers").select("id").eq("user_id", user!.id).maybeSingle();

  const { data: grades } = teacher
    ? await supabase
        .from("grades")
        .select("*, students(nis, full_name), classes(name), subjects(name)")
        .eq("teacher_id", teacher.id)
        .order("updated_at", { ascending: false })
    : { data: [] };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
      <div className="px-6 py-4 border-b">
        <h2 className="text-lg font-bold text-[#155D3B]">Rekap Nilai Kelas & Mata Pelajaran Saya</h2>
      </div>
      <table className="w-full text-sm text-left">
        <thead className="bg-[#155D3B] text-white">
          <tr>
            <th className="px-4 py-3">Santri</th>
            <th className="px-4 py-3">Kelas</th>
            <th className="px-4 py-3">Mata Pelajaran</th>
            <th className="px-4 py-3">Tugas</th>
            <th className="px-4 py-3">UTS</th>
            <th className="px-4 py-3">UAS</th>
            <th className="px-4 py-3">Akhir</th>
            <th className="px-4 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {(grades || []).map((g) => (
            <tr key={g.id}>
              <td className="px-4 py-3 font-medium">{g.students?.full_name}</td>
              <td className="px-4 py-3">{g.classes?.name}</td>
              <td className="px-4 py-3">{g.subjects?.name}</td>
              <td className="px-4 py-3">{g.tugas_score ?? "-"}</td>
              <td className="px-4 py-3">{g.uts_score ?? "-"}</td>
              <td className="px-4 py-3">{g.uas_score ?? "-"}</td>
              <td className="px-4 py-3 font-bold text-[#155D3B]">{g.final_score ?? "-"}</td>
              <td className="px-4 py-3">{g.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
