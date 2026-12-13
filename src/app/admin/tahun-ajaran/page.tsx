"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { Plus, CheckCircle2, Lock } from "lucide-react";

export default function TahunAjaranPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [years, setYears] = useState<Record<string, unknown>[]>([]);
  const [newYear, setNewYear] = useState("");

  const load = useCallback(async () => {
    const { data } = await supabase
      .from("academic_years")
      .select("*, semesters(*)")
      .order("name", { ascending: false });
    setYears(data || []);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAddYear(e: React.FormEvent) {
    e.preventDefault();
    const { data: created, error } = await supabase
      .from("academic_years")
      .insert({ name: newYear, is_active: false })
      .select()
      .single();

    if (error) {
      showToast("error", error.message);
      return;
    }

    await supabase.from("semesters").insert([
      { academic_year_id: created.id, name: "Ganjil", is_active: false, is_closed: false },
      { academic_year_id: created.id, name: "Genap", is_active: false, is_closed: false },
    ]);

    showToast("success", "Tahun ajaran beserta semester Ganjil & Genap berhasil dibuat.");
    setNewYear("");
    load();
  }

  async function activatePeriod(yearId: string, semesterId: string) {
    await supabase.from("academic_years").update({ is_active: false }).neq("id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("academic_years").update({ is_active: true }).eq("id", yearId);
    await supabase.from("semesters").update({ is_active: false }).neq("id", "00000000-0000-0000-0000-000000000000");
    await supabase.from("semesters").update({ is_active: true }).eq("id", semesterId);
    showToast("success", "Periode akademik aktif diperbarui.");
    load();
  }

  async function toggleCloseSemester(semesterId: string, currentClosed: boolean) {
    await supabase.from("semesters").update({ is_closed: !currentClosed }).eq("id", semesterId);
    showToast("success", !currentClosed ? "Periode pengisian nilai ditutup." : "Periode pengisian nilai dibuka kembali.");
    load();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="text-lg font-bold text-[#155D3B] mb-4">Tahun Ajaran & Semester</h2>
        <form onSubmit={handleAddYear} className="flex gap-3 max-w-md">
          <input
            required
            placeholder="Contoh: 2027/2028"
            value={newYear}
            onChange={(e) => setNewYear(e.target.value)}
            className="flex-1 px-3 py-2 border rounded-lg text-sm"
          />
          <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 bg-[#155D3B] text-white rounded-lg text-sm font-semibold">
            <Plus className="w-4 h-4" />
            Tambah
          </button>
        </form>
      </div>

      <div className="space-y-4">
        {years.map((y) => {
          const sems = (y.semesters as Record<string, unknown>[]) || [];
          return (
            <div key={String(y.id)} className="bg-white rounded-xl p-5 border border-gray-200">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-base text-gray-900">Tahun Ajaran {String(y.name)}</h3>
                {Boolean(y.is_active) && (
                  <span className="px-2.5 py-1 rounded-full bg-[#E9F4EC] text-[#155D3B] text-xs font-semibold">
                    Tahun Ajaran Aktif
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {sems.map((sem) => (
                  <div key={String(sem.id)} className="p-4 rounded-lg border bg-[#F3F5F4] flex items-center justify-between">
                    <div>
                      <p className="font-semibold text-sm">Semester {String(sem.name)}</p>
                      <p className="text-xs text-[#526259]">
                        {sem.is_active ? "Sedang Aktif" : "Nonaktif"} • {sem.is_closed ? "Periode Ditutup" : "Terbuka"}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {!sem.is_active && (
                        <button
                          onClick={() => activatePeriod(String(y.id), String(sem.id))}
                          className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#155D3B] text-white rounded-lg text-xs font-medium"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Aktifkan
                        </button>
                      )}
                      <button
                        onClick={() => toggleCloseSemester(String(sem.id), Boolean(sem.is_closed))}
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-gray-300 bg-white rounded-lg text-xs font-medium"
                      >
                        <Lock className="w-3.5 h-3.5" /> {sem.is_closed ? "Buka" : "Tutup"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
