import React from "react";
import { createServerSupabase } from "@/lib/supabase/server";

export default async function GuruRaportSantriPage() {
  const supabase = createServerSupabase();
  const { data: reports } = await supabase
    .from("report_cards")
    .select("*, students(nis, full_name), classes(name), academic_years(name), semesters(name)")
    .order("updated_at", { ascending: false });

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
      <div className="px-6 py-4 border-b">
        <h2 className="text-lg font-bold text-[#155D3B]">Status Penerbitan Raport Santri</h2>
        <p className="text-xs text-[#526259]">Penerbitan resmi dilakukan oleh Administrator Yayasan setelah seluruh nilai terverifikasi.</p>
      </div>
      <table className="w-full text-sm text-left">
        <thead className="bg-[#155D3B] text-white">
          <tr>
            <th className="px-4 py-3">NIS</th>
            <th className="px-4 py-3">Nama Santri</th>
            <th className="px-4 py-3">Kelas</th>
            <th className="px-4 py-3">Periode</th>
            <th className="px-4 py-3">Status Raport</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {(reports || []).map((r) => (
            <tr key={r.id}>
              <td className="px-4 py-3">{r.students?.nis}</td>
              <td className="px-4 py-3 font-medium">{r.students?.full_name}</td>
              <td className="px-4 py-3">{r.classes?.name}</td>
              <td className="px-4 py-3">{r.academic_years?.name} - {r.semesters?.name}</td>
              <td className="px-4 py-3">
                <span className="px-2.5 py-0.5 rounded bg-[#E9F4EC] text-[#155D3B] text-xs font-semibold">
                  {r.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
