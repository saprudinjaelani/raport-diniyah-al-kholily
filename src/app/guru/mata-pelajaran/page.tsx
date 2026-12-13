import React from "react";
import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function GuruMataPelajaranPage() {
  const supabase = createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: teacher } = await supabase.from("teachers").select("id").eq("user_id", user!.id).maybeSingle();

  const { data: assignments } = teacher
    ? await supabase
        .from("teacher_assignments")
        .select("*, classes(name), subjects(code, name, kkm), academic_years(name), semesters(name)")
        .eq("teacher_id", teacher.id)
        .eq("is_active", true)
    : { data: [] };

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
      <div className="px-6 py-4 border-b">
        <h2 className="text-lg font-bold text-[#155D3B]">Mata Pelajaran yang Ditugaskan</h2>
      </div>
      <table className="w-full text-sm text-left">
        <thead className="bg-[#155D3B] text-white">
          <tr>
            <th className="px-4 py-3">Kode</th>
            <th className="px-4 py-3">Mata Pelajaran</th>
            <th className="px-4 py-3">Kelas</th>
            <th className="px-4 py-3">KKM</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right">Input</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {(assignments || []).map((a) => (
            <tr key={a.id}>
              <td className="px-4 py-3 font-bold text-[#155D3B]">{a.subjects?.code}</td>
              <td className="px-4 py-3">{a.subjects?.name}</td>
              <td className="px-4 py-3">{a.classes?.name}</td>
              <td className="px-4 py-3">{a.subjects?.kkm}</td>
              <td className="px-4 py-3">{a.submission_status}</td>
              <td className="px-4 py-3 text-right">
                <Link href={`/guru/input-nilai?assignment=${a.id}`} className="px-3 py-1.5 bg-[#155D3B] text-white rounded text-xs font-semibold">
                  Buka Nilai
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
