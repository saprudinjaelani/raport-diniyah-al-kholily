"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { Plus, Pencil, Trash2 } from "lucide-react";

interface InstitutionRow {
  id: string;
  code: string;
  name: string;
  level: string;
  headmaster_name: string;
  is_active: boolean;
}

export default function LembagaPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [rows, setRows] = useState<InstitutionRow[]>([]);
  const [form, setForm] = useState({ id: "", code: "", name: "", level: "", headmaster_name: "", is_active: true });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabase.from("institutions").select("*").is("deleted_at", null).order("created_at");
    setRows((data as InstitutionRow[]) || []);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      code: form.code,
      name: form.name,
      level: form.level,
      headmaster_name: form.headmaster_name,
      is_active: form.is_active,
    };
    const { error } = form.id
      ? await supabase.from("institutions").update(payload).eq("id", form.id)
      : await supabase.from("institutions").insert(payload);

    if (error) showToast("error", error.message);
    else {
      showToast("success", "Data lembaga berhasil disimpan.");
      setForm({ id: "", code: "", name: "", level: "", headmaster_name: "", is_active: true });
      load();
    }
  }

  async function confirmDelete() {
    if (!deleteId) return;
    await supabase.from("institutions").update({ deleted_at: new Date().toISOString() }).eq("id", deleteId);
    showToast("success", "Lembaga berhasil dihapus.");
    setDeleteId(null);
    load();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="text-lg font-bold text-[#155D3B] mb-4">
          {form.id ? "Edit Lembaga Diniyah" : "Tambah Lembaga Diniyah"}
        </h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input
            required
            placeholder="Kode (mis. MDT-ULA)"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            className="px-3 py-2 border rounded-lg text-sm"
          />
          <input
            required
            placeholder="Nama Lembaga"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="px-3 py-2 border rounded-lg text-sm md:col-span-2"
          />
          <input
            placeholder="Jenjang (Ula/Wustha/Ulya)"
            value={form.level}
            onChange={(e) => setForm({ ...form, level: e.target.value })}
            className="px-3 py-2 border rounded-lg text-sm"
          />
          <input
            placeholder="Nama Kepala Lembaga"
            value={form.headmaster_name}
            onChange={(e) => setForm({ ...form, headmaster_name: e.target.value })}
            className="px-3 py-2 border rounded-lg text-sm"
          />
          <div className="md:col-span-5 flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
              />
              Status Aktif
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#155D3B] hover:bg-[#219653] text-white text-sm font-semibold rounded-lg"
            >
              <Plus className="w-4 h-4" />
              Simpan Lembaga
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#155D3B] text-white">
            <tr>
              <th className="px-4 py-3">Kode</th>
              <th className="px-4 py-3">Nama Lembaga</th>
              <th className="px-4 py-3">Jenjang</th>
              <th className="px-4 py-3">Kepala Lembaga</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((r) => (
              <tr key={r.id} className="hover:bg-[#F3F5F4]">
                <td className="px-4 py-3 font-semibold">{r.code}</td>
                <td className="px-4 py-3">{r.name}</td>
                <td className="px-4 py-3">{r.level || "-"}</td>
                <td className="px-4 py-3">{r.headmaster_name || "-"}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${r.is_active ? "bg-[#E9F4EC] text-[#155D3B]" : "bg-gray-100 text-gray-600"}`}>
                    {r.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </td>
                <td className="px-4 py-3 text-right space-x-2">
                  <button
                    onClick={() => setForm(r)}
                    className="p-1.5 text-[#155D3B] hover:bg-[#E9F4EC] rounded"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDeleteId(r.id)}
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

      <ConfirmModal
        open={!!deleteId}
        title="Hapus Lembaga"
        description="Apakah Anda yakin ingin menghapus data lembaga ini?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
