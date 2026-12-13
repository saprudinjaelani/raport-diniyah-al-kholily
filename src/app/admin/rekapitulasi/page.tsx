"use client";
import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { exportToExcel } from "@/utils/excelHelper";
import { Download } from "lucide-react";

export default function RekapitulasiNilaiPage() {
  const supabase = createClient();
  const [grades, setGrades] = useState<Record<string, unknown>[]>([]);

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from("grades")
        .select("final_score, subjects(name), classes(name), teachers(full_name)");
      setGrades(data || []);
    }
    load();
  }, [supabase]);

  const validScores = grades.map((g) => Number(g.final_score)).filter((n) => !Number.isNaN(n));
  const highest = validScores.length ? Math.max(...validScores) : 0;
  const lowest = validScores.length ? Math.min(...validScores) : 0;
  const average = validScores.length
    ? (validScores.reduce((a, b) => a + b, 0) / validScores.length).toFixed(2)
    : "0.00";

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-[#155D3B]">Rekapitulasi Hasil Belajar</h2>
          <p className="text-sm text-[#526259]">Analisis statistik nilai tertinggi, terendah, dan rata-rata.</p>
        </div>
        <button
          onClick={() => exportToExcel(grades, "Rekapitulasi-Nilai-AlKholily")}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#155D3B] text-white rounded-lg text-sm font-semibold"
        >
          <Download className="w-4 h-4" /> Export Excel
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-200">
          <p className="text-xs text-[#526259]">Nilai Tertinggi</p>
          <p className="text-2xl font-bold text-[#155D3B] mt-1">{highest}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200">
          <p className="text-xs text-[#526259]">Nilai Terendah</p>
          <p className="text-2xl font-bold text-gray-800 mt-1">{lowest}</p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200">
          <p className="text-xs text-[#526259]">Rata-Rata Keseluruhan</p>
          <p className="text-2xl font-bold text-[#219653] mt-1">{average}</p>
        </div>
      </div>
    </div>
  );
}
