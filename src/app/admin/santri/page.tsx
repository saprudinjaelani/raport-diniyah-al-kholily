"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { exportToExcel, parseExcelFile } from "@/utils/excelHelper";
import { Plus, Download, Upload, Trash2, Pencil } from "lucide-react";

export default function SantriAdminPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [students, setStudents] = useState<Record<string, unknown>[]>([]);
  const [institutions, setInstitutions] = useState<Record<string, string>[]>([]);
  const [search, setSearch] = useState("");
  const [filterInst, setFilterInst] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [form, setForm] = useState({
    id: "",
    nis: "",
    nisn: "",
    full_name: "",
    gender: "Laki-laki",
    birth_place: "",
    birth_date: "",
    guardian_name: "",
    guardian_phone: "",
    address: "",
    institution_id: "",
    entry_year: "2026",
    status: "Aktif",
  });

  const load = useCallback(async () => {
    const [{ data: sData }, { data: iData }] = await Promise.all([
      supabase.from("students").select("*, institutions(name)").is("deleted_at", null).order("nis"),
      supabase.from("institutions").select("id, name").is("deleted_at", null),
    ]);
    setStudents(sData || []);
    setInstitutions(iData || []);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const { id, ...rest } = form;
    const payload = {
      ...rest,
      institution_id: rest.institution_id || null,
      birth_date: rest.birth_date || null,
      entry_year: rest.entry_year ? Number(rest.entry_year) : null,
    };
    const { error } = id
      ? await supabase.from("students").update(payload).eq("id", id)
      : await supabase.from("students").insert(payload);

    if (error) showToast("error", error.message);
    else {
      showToast("success", "Data santri berhasil disimpan.");
      setForm({
        id: "", nis: "", nisn: "", full_name: "", gender: "Laki-laki",
        birth_place: "", birth_date: "", guardian_name: "", guardian_phone: "",
        address: "", institution_id: "", entry_year: "2026", status: "Aktif",
      });
      load();
    }
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const rows = await parseExcelFile(file);
    const mapped = rows.map((r) => ({
      nis: String(r["NIS"] || r["nis"] || ""),
      nisn: r["NISN"] ? String(r["NISN"]) : null,
      full_name: String(r["Nama Lengkap"] || r["full_name"] || ""),
      gender: String(r["Jenis Kelamin"] || "Laki-laki"),
      guardian_name: r["Nama Wali"] ? String(r["Nama Wali"]) : null,
      guardian_phone: r["HP Wali"] ? String(r["HP Wali"]) : null,
      address: r["Alamat"] ? String(r["Alamat"]) : null,
      status: "Aktif",
    }));
    const { error } = await supabase.from("students").insert(mapped);
    if (error) showToast("error", error.message);
    else {
      showToast("success", `${mapped.length} data santri berhasil diimpor.`);
      load();
    }
  }

  const filtered = students.filter((s) => {
    const matchText =
      String(s.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      String(s.nis || "").includes(search);
    const matchInst = !filterInst || s.institution_id === filterInst;
    return matchText && matchInst;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-[#155D3B]">Manajemen Data Santri</h2>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#155D3B] text-[#155D3B] rounded-lg text-xs font-semibold cursor-pointer hover:bg-[#E9F4EC]">
              <Upload className="w-4 h-4" />
              Import Excel
              <input type="file" accept=".xlsx,.xls" onChange={handleImport} className="hidden" />
            </label>
            <button
              onClick={() => exportToExcel(filtered, "Data-Santri-AlKholily")}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#219653] text-white rounded-lg text-xs font-semibold"
            >
              <Download className="w-4 h-4" />
              Export Excel
            </button>
          </div>
        </div>

        <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input required placeholder="NIS" value={form.nis} onChange={(e) => setForm({ ...form, nis: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="NISN (Opsional)" value={form.nisn} onChange={(e) => setForm({ ...form, nisn: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input required placeholder="Nama Lengkap Santri" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm md:col-span-2" />
          <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
          <input placeholder="Tempat Lahir" value={form.birth_place} onChange={(e) => setForm({ ...form, birth_place: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input type="date" value={form.birth_date} onChange={(e) => setForm({ ...form, birth_date: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="Tahun Masuk" value={form.entry_year} onChange={(e) => setForm({ ...form, entry_year: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="Nama Orang Tua / Wali" value={form.guardian_name} onChange={(e) => setForm({ ...form, guardian_name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="Nomor HP Wali" value={form.guardian_phone} onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <select value={form.institution_id} onChange={(e) => setForm({ ...form, institution_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Pilih Lembaga --</option>
            {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="Aktif">Aktif</option>
            <option value="Nonaktif">Nonaktif</option>
            <option value="Lulus">Lulus</option>
            <option value="Pindah">Pindah</option>
          </select>
          <input placeholder="Alamat Santri" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="px-3 py-2 border rounded-lg text-sm md:col-span-3" />
          <button type="submit" className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#155D3B] text-white rounded-lg text-sm font-semibold">
            <Plus className="w-4 h-4" />
            {form.id ? "Update Santri" : "Tambah Santri"}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-xl p-4 border border-gray-200 flex flex-wrap gap-3">
        <input placeholder="Cari nama atau NIS santri..." value={search} onChange={(e) => setSearch(e.target.value)} className="px-3 py-2 border rounded-lg text-sm flex-1" />
        <select value={filterInst} onChange={(e) => setFilterInst(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
          <option value="">Semua Lembaga</option>
          {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#155D3B] text-white">
            <tr>
              <th className="px-3 py-3">NIS</th>
              <th className="px-3 py-3">Nama Lengkap</th>
              <th className="px-3 py-3">L/P</th>
              <th className="px-3 py-3">Wali Santri</th>
              <th className="px-3 py-3">Lembaga</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-3 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((s) => (
              <tr key={String(s.id)} className="hover:bg-[#F3F5F4]">
                <td className="px-3 py-3 font-semibold">{String(s.nis)}</td>
                <td className="px-3 py-3">{String(s.full_name)}</td>
                <td className="px-3 py-3">{String(s.gender || "-")}</td>
                <td className="px-3 py-3">{String(s.guardian_name || "-")}</td>
                <td className="px-3 py-3">{(s.institutions as { name?: string })?.name || "-"}</td>
                <td className="px-3 py-3">
                  <span className="px-2 py-0.5 rounded bg-[#E9F4EC] text-[#155D3B] text-xs font-medium">
                    {String(s.status)}
                  </span>
                </td>
                <td className="px-3 py-3 text-right space-x-1">
                  <button
                    onClick={() => setForm({
                      id: String(s.id),
                      nis: String(s.nis || ""),
                      nisn: String(s.nisn || ""),
                      full_name: String(s.full_name || ""),
                      gender: String(s.gender || "Laki-laki"),
                      birth_place: String(s.birth_place || ""),
                      birth_date: String(s.birth_date || ""),
                      guardian_name: String(s.guardian_name || ""),
                      guardian_phone: String(s.guardian_phone || ""),
                      address: String(s.address || ""),
                      institution_id: String(s.institution_id || ""),
                      entry_year: String(s.entry_year || ""),
                      status: String(s.status || "Aktif"),
                    })}
                    className="p-1.5 text-[#155D3B] hover:bg-[#E9F4EC] rounded"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDeleteId(String(s.id))} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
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
        title="Hapus Data Santri"
        description="Apakah Anda yakin ingin menghapus data santri ini?"
        onConfirm={async () => {
          if (deleteId) {
            await supabase.from("students").update({ deleted_at: new Date().toISOString() }).eq("id", deleteId);
            showToast("success", "Data santri dihapus.");
            setDeleteId(null);
            load();
          }
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
