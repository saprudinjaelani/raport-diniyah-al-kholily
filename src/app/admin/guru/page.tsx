"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { exportToExcel, parseExcelFile } from "@/utils/excelHelper";
import { Plus, Download, Upload, KeyRound, Trash2, Pencil } from "lucide-react";

export default function GuruAdminPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [teachers, setTeachers] = useState<Record<string, unknown>[]>([]);
  const [institutions, setInstitutions] = useState<Record<string, string>[]>([]);
  const [search, setSearch] = useState("");
  const [filterInst, setFilterInst] = useState("");
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [accountModal, setAccountModal] = useState<Record<string, string> | null>(null);
  const [accountForm, setAccountForm] = useState({ username: "", email: "", password: "" });

  const [form, setForm] = useState({
    id: "",
    full_name: "",
    nip: "",
    nuptk: "",
    gender: "Laki-laki",
    birth_place: "",
    birth_date: "",
    last_education: "",
    phone: "",
    address: "",
    institution_id: "",
    is_active: true,
  });

  const load = useCallback(async () => {
    const [{ data: tData }, { data: iData }] = await Promise.all([
      supabase.from("teachers").select("*, institutions(name)").is("deleted_at", null).order("full_name"),
      supabase.from("institutions").select("id, name").is("deleted_at", null),
    ]);
    setTeachers(tData || []);
    setInstitutions(iData || []);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSaveTeacher(e: React.FormEvent) {
    e.preventDefault();
    const { id, ...rest } = form;
    const payload = { ...rest, institution_id: rest.institution_id || null, birth_date: rest.birth_date || null };
    const { error } = id
      ? await supabase.from("teachers").update(payload).eq("id", id)
      : await supabase.from("teachers").insert(payload);
    if (error) showToast("error", error.message);
    else {
      showToast("success", "Data guru berhasil disimpan.");
      setForm({
        id: "", full_name: "", nip: "", nuptk: "", gender: "Laki-laki",
        birth_place: "", birth_date: "", last_education: "", phone: "", address: "", institution_id: "", is_active: true,
      });
      load();
    }
  }

  async function handleCreateGuruAccount(e: React.FormEvent) {
    e.preventDefault();
    if (!accountModal) return;
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "CREATE_USER",
        ...accountForm,
        full_name: accountModal.full_name,
        role: "guru",
        teacher_id: accountModal.id,
      }),
    });
    const data = await res.json();
    if (!res.ok) showToast("error", data.error);
    else {
      showToast("success", "Akun login guru berhasil dibuat.");
      setAccountModal(null);
      setAccountForm({ username: "", email: "", password: "" });
      load();
    }
  }

  async function handleImportExcel(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const rows = await parseExcelFile(file);
    const mapped = rows.map((r) => ({
      full_name: String(r["Nama Lengkap"] || r["full_name"] || ""),
      nip: r["NIP"] ? String(r["NIP"]) : null,
      nuptk: r["NUPTK"] ? String(r["NUPTK"]) : null,
      gender: String(r["Jenis Kelamin"] || "Laki-laki"),
      phone: r["Nomor HP"] ? String(r["Nomor HP"]) : null,
      address: r["Alamat"] ? String(r["Alamat"]) : null,
    }));
    const { error } = await supabase.from("teachers").insert(mapped);
    if (error) showToast("error", error.message);
    else {
      showToast("success", `${mapped.length} data guru berhasil diimpor.`);
      load();
    }
  }

  const filtered = teachers.filter((t) => {
    const matchSearch = String(t.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      String(t.nip || "").includes(search);
    const matchInst = !filterInst || t.institution_id === filterInst;
    return matchSearch && matchInst;
  });

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h2 className="text-lg font-bold text-[#155D3B]">Manajemen Data Guru / Ustaz / Ustazah</h2>
          <div className="flex items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#155D3B] text-[#155D3B] rounded-lg text-xs font-semibold cursor-pointer hover:bg-[#E9F4EC]">
              <Upload className="w-4 h-4" />
              Import Excel
              <input type="file" accept=".xlsx,.xls" onChange={handleImportExcel} className="hidden" />
            </label>
            <button
              onClick={() => exportToExcel(filtered, "Data-Guru-AlKholily")}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#219653] text-white rounded-lg text-xs font-semibold"
            >
              <Download className="w-4 h-4" />
              Export Excel
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveTeacher} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input required placeholder="Nama Lengkap & Gelar" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="NIP" value={form.nip} onChange={(e) => setForm({ ...form, nip: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="NUPTK" value={form.nuptk} onChange={(e) => setForm({ ...form, nuptk: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
          <input placeholder="Tempat Lahir" value={form.birth_place} onChange={(e) => setForm({ ...form, birth_place: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input type="date" value={form.birth_date} onChange={(e) => setForm({ ...form, birth_date: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="Pendidikan Terakhir" value={form.last_education} onChange={(e) => setForm({ ...form, last_education: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input placeholder="Nomor HP" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <select value={form.institution_id} onChange={(e) => setForm({ ...form, institution_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Pilih Lembaga --</option>
            {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          <input placeholder="Alamat" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="px-3 py-2 border rounded-lg text-sm md:col-span-2" />
          <button type="submit" className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-[#155D3B] text-white rounded-lg text-sm font-semibold">
            <Plus className="w-4 h-4" />
            {form.id ? "Update Guru" : "Tambah Guru"}
          </button>
        </form>
      </div>

      {/* Filter & Pencarian */}
      <div className="bg-white rounded-xl p-4 border border-gray-200 flex flex-wrap gap-3">
        <input
          placeholder="Cari nama atau NIP guru..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border rounded-lg text-sm flex-1 min-w-[200px]"
        />
        <select value={filterInst} onChange={(e) => setFilterInst(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
          <option value="">Semua Lembaga</option>
          {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
        </select>
      </div>

      {/* Tabel Guru */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#155D3B] text-white">
            <tr>
              <th className="px-3 py-3">No</th>
              <th className="px-3 py-3">Nama Lengkap</th>
              <th className="px-3 py-3">NIP / NUPTK</th>
              <th className="px-3 py-3">Lembaga</th>
              <th className="px-3 py-3">No HP</th>
              <th className="px-3 py-3">Akun Login</th>
              <th className="px-3 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtered.map((t, idx) => (
              <tr key={String(t.id)} className="hover:bg-[#F3F5F4]">
                <td className="px-3 py-3">{idx + 1}</td>
                <td className="px-3 py-3 font-medium">{String(t.full_name)}</td>
                <td className="px-3 py-3 text-xs">{String(t.nip || "-")} / {String(t.nuptk || "-")}</td>
                <td className="px-3 py-3">{(t.institutions as { name?: string })?.name || "-"}</td>
                <td className="px-3 py-3">{String(t.phone || "-")}</td>
                <td className="px-3 py-3">
                  {t.user_id ? (
                    <span className="px-2 py-0.5 bg-[#E9F4EC] text-[#155D3B] rounded text-xs font-medium">Terhubung</span>
                  ) : (
                    <button
                      onClick={() => setAccountModal({ id: String(t.id), full_name: String(t.full_name) })}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#155D3B] text-white rounded text-xs"
                    >
                      <KeyRound className="w-3 h-3" /> Buat Akun
                    </button>
                  )}
                </td>
                <td className="px-3 py-3 text-right space-x-1">
                  <button
                    onClick={() => setForm({
                      id: String(t.id),
                      full_name: String(t.full_name || ""),
                      nip: String(t.nip || ""),
                      nuptk: String(t.nuptk || ""),
                      gender: String(t.gender || "Laki-laki"),
                      birth_place: String(t.birth_place || ""),
                      birth_date: String(t.birth_date || ""),
                      last_education: String(t.last_education || ""),
                      phone: String(t.phone || ""),
                      address: String(t.address || ""),
                      institution_id: String(t.institution_id || ""),
                      is_active: Boolean(t.is_active),
                    })}
                    className="p-1.5 text-[#155D3B] hover:bg-[#E9F4EC] rounded"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => setDeleteId(String(t.id))} className="p-1.5 text-red-600 hover:bg-red-50 rounded">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal Buat Akun Guru */}
      {accountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form onSubmit={handleCreateGuruAccount} className="bg-white rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="font-bold text-[#155D3B]">Buat Akun Login Guru</h3>
            <p className="text-xs text-[#526259]">Guru: {accountModal.full_name}</p>
            <input required placeholder="Username" value={accountForm.username} onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <input required type="email" placeholder="Email" value={accountForm.email} onChange={(e) => setAccountForm({ ...accountForm, email: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <input required type="password" placeholder="Password Awal (min 6 karakter)" value={accountForm.password} onChange={(e) => setAccountForm({ ...accountForm, password: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setAccountModal(null)} className="px-4 py-2 bg-gray-100 rounded-lg text-sm">Batal</button>
              <button type="submit" className="px-4 py-2 bg-[#155D3B] text-white rounded-lg text-sm font-semibold">Simpan Akun</button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        open={!!deleteId}
        title="Hapus Data Guru"
        description="Data guru akan dihapus secara lunak dari daftar aktif."
        onConfirm={async () => {
          if (deleteId) {
            await supabase.from("teachers").update({ deleted_at: new Date().toISOString() }).eq("id", deleteId);
            showToast("success", "Data guru dihapus.");
            setDeleteId(null);
            load();
          }
        }}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
