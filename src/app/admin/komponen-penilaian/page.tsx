"use client";
import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { DEFAULT_PREDICATE_RULES } from "@/utils/gradeCalculator";
import { PredicateRule } from "@/types/database";
import { Save } from "lucide-react";

export default function KomponenPenilaianPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [id, setId] = useState("");
  const [tugas, setTugas] = useState(30);
  const [uts, setUts] = useState(30);
  const [uas, setUas] = useState(40);
  const [rules, setRules] = useState<PredicateRule[]>(DEFAULT_PREDICATE_RULES);

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("assessment_components").select("*").limit(1).maybeSingle();
      if (data) {
        setId(data.id);
        setTugas(Number(data.tugas_weight));
        setUts(Number(data.uts_weight));
        setUas(Number(data.uas_weight));
        if (Array.isArray(data.predicate_rules)) setRules(data.predicate_rules);
      }
    }
    load();
  }, [supabase]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const total = Number(tugas) + Number(uts) + Number(uas);
    if (total !== 100) {
      showToast("error", `Total bobot harus tepat 100%. Saat ini: ${total}%`);
      return;
    }
    const payload = { tugas_weight: tugas, uts_weight: uts, uas_weight: uas, predicate_rules: rules };
    const { error } = id
      ? await supabase.from("assessment_components").update(payload).eq("id", id)
      : await supabase.from("assessment_components").insert(payload);

    if (error) showToast("error", error.message);
    else showToast("success", "Komponen bobot penilaian dan aturan predikat berhasil disimpan.");
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="text-lg font-bold text-[#155D3B] mb-2">Pengaturan Bobot Penilaian</h2>
        <p className="text-sm text-[#526259] mb-4">
          Rumus: Nilai Akhir = (Tugas × Bobot Tugas) + (UTS × Bobot UTS) + (UAS × Bobot UAS). Total wajib 100%.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Bobot Nilai Tugas (%)</label>
            <input type="number" value={tugas} onChange={(e) => setTugas(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Bobot Nilai UTS (%)</label>
            <input type="number" value={uts} onChange={(e) => setUts(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Bobot Nilai UAS (%)</label>
            <input type="number" value={uas} onChange={(e) => setUas(Number(e.target.value))} className="w-full px-3 py-2 border rounded-lg text-sm" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h3 className="text-base font-bold text-[#155D3B] mb-4">Konfigurasi Predikat & Deskripsi Otomatis</h3>
        <div className="space-y-3">
          {rules.map((r, idx) => (
            <div key={r.grade} className="grid grid-cols-1 md:grid-cols-6 gap-2 items-center p-3 bg-[#F3F5F4] rounded-lg">
              <input value={r.grade} onChange={(e) => {
                const copy = [...rules];
                copy[idx].grade = e.target.value;
                setRules(copy);
              }} className="px-2 py-1.5 border rounded bg-white text-sm font-bold text-center" />
              <input type="number" step="0.01" value={r.min} onChange={(e) => {
                const copy = [...rules];
                copy[idx].min = Number(e.target.value);
                setRules(copy);
              }} className="px-2 py-1.5 border rounded bg-white text-sm" />
              <input type="number" step="0.01" value={r.max} onChange={(e) => {
                const copy = [...rules];
                copy[idx].max = Number(e.target.value);
                setRules(copy);
              }} className="px-2 py-1.5 border rounded bg-white text-sm" />
              <input value={r.description} onChange={(e) => {
                const copy = [...rules];
                copy[idx].description = e.target.value;
                setRules(copy);
              }} className="px-2 py-1.5 border rounded bg-white text-sm md:col-span-3" />
            </div>
          ))}
        </div>
        <button type="submit" className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-[#155D3B] text-white rounded-lg text-sm font-semibold">
          <Save className="w-4 h-4" /> Simpan Komponen Penilaian
        </button>
      </div>
    </form>
  );
}
