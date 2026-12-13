"use client";
import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { Save } from "lucide-react";

export default function ProfilYayasanPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    async function load() {
      const { data } = await supabase.from("foundations").select("*").limit(1).maybeSingle();
      if (data) setForm(data);
      setLoading(false);
    }
    load();
  }, [supabase]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const { error } = form.id
      ? await supabase.from("foundations").update(form).eq("id", form.id)
      : await supabase.from("foundations").insert(form);
    setSaving(false);
    if (error) showToast("error", error.message);
    else showToast("success", "Profil Yayasan berhasil disimpan dan otomatis digunakan pada kop raport.");
  }

  if (loading) return <div className="p-6 bg-white rounded-xl">Memuat profil yayasan...</div>;

  const fields = [
    { key: "foundation_name", label: "Nama Yayasan" },
    { key: "pesantren_name", label: "Nama Pondok Pesantren" },
    { key: "chairman_name", label: "Nama Ketua Yayasan" },
    { key: "leader_name", label: "Nama Pimpinan Pondok" },
    { key: "phone", label: "Nomor Telepon" },
    { key: "email", label: "Email Resmi" },
    { key: "address", label: "Alamat Lengkap" },
    { key: "village", label: "Desa / Kelurahan" },
    { key: "district", label: "Kecamatan" },
    { key: "regency", label: "Kabupaten / Kota" },
    { key: "province", label: "Provinsi" },
    { key: "postal_code", label: "Kode Pos" },
    { key: "logo_url", label: "URL Logo Yayasan" },
  ];

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200">
      <h2 className="text-lg font-bold text-[#155D3B] mb-1">Profil Yayasan Pondok Pesantren</h2>
      <p className="text-sm text-[#526259] mb-6">
        Data ini akan dicetak otomatis pada kop resmi dokumen Raport Diniyah.
      </p>
      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="block text-xs font-semibold text-gray-700 mb-1">{f.label}</label>
            <input
              type="text"
              value={form[f.key] || ""}
              onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
              className="w-full px-3.5 py-2 border border-gray-300 rounded-lg text-sm focus:border-[#155D3B] focus:outline-none"
            />
          </div>
        ))}
        <div className="md:col-span-2 pt-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#155D3B] hover:bg-[#219653] text-white text-sm font-semibold rounded-lg"
          >
            <Save className="w-4 h-4" />
            {saving ? "Menyimpan..." : "Simpan Profil Yayasan"}
          </button>
        </div>
      </form>
    </div>
  );
}
