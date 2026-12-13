"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { Plus, Pencil, Trash2 } from "lucide-react";

export default function MataPelajaranPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [subjects, setSubjects] = useState<Record<string, unknown>[]>([]);
  const [institutions, setInstitutions] = useState<Record<string, string>[]>([]);
  const [form, setForm] = useState({ id: "", code: "", name: "", kkm: "75", institution_id: "" });

  const load = useCallback(async () => {
    const [{ data: sData }, { data: iData }] = await Promise.all([
      supabase.from("subjects").select("*, institutions(name)").is("deleted_at", null).order("code"),
      supabase.from("institutions").select("id, name").is("deleted_at", null),
    ]);
    setSubjects(sData || []);
    setInstitutions(iData || []);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      code: form.code.toUpperCase(),
      name: form.name,
      kkm: Number(form.kkm),
      institution_id: form.institution_id || null,
    };
    const { error } = form.id
      ? await supabase.from("subjects").update(payload).eq("id", form.id)
      : await supabase.from("subjects").insert(payload);

    if (error) showToast("error", error.message);
    else {
      showToast("success", "Mata pelajaran berhasil disimpan.");
      setForm({ id: "", code: "", name: "", kkm: "75", institution_id: "" });
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="text-lg font-bold text-[#155D3B] mb-4">Mata Pelajaran Diniyah</h2>
        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input required placeholder="Kode (mis. QH, FIK)" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input required placeholder="Nama Mata Pelajaran" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm md:col-span-2" />
          <input required type="number" placeholder="KKM" value={form.kkm} onChange={(e) => setForm({ ...form, kkm: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <select value={form.institution_id} onChange={(e) => setForm({ ...form, institution_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">Semua Lembaga</option>
            {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          <div className="md:col-span-5 flex justify-end">
            <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 bg-[#155D3B] text-white rounded-lg text-sm font-semibold">
              <Plus className="w-4 h-4" />
              Simpan Mata Pelajaran
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#155D3B] text-white">
            <tr>
              <th className="px-4 py-3">Kode</th>
              <th className="px-4 py-3">Mata Pelajaran</th>
              <th className="px-4 py-3">KKM</th>
              <th className="px-4 py-3">Lembaga</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {subjects.map((s) => (
              <tr key={String(s.id)} className="hover:bg-[#F3F5F4]">
                <td className="px-4 py-3 font-bold text-[#155D3B]">{String(s.code)}</td>
                <td className="px-4 py-3">{String(s.name)}</td>
                <td className="px-4 py-3">{String(s.kkm)}</td>
                <td className="px-4 py-3">{(s.institutions as { name?: string })?.name || "Semua"}</td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => setForm({
                      id: String(s.id),
                      code: String(s.code),
                      name: String(s.name),
                      kkm: String(s.kkm),
                      institution_id: String(s.institution_id || ""),
                    })}
                    className="p-1.5 text-[#155D3B] hover:bg-[#E9F4EC] rounded"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={async () => {
                      await supabase.from("subjects").update({ deleted_at: new Date().toISOString() }).eq("id", String(s.id));
                      showToast("success", "Mata pelajaran dihapus.");
                      load();
                    }}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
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
