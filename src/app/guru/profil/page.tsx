"use client";
import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { Save } from "lucide-react";

export default function ProfilGuruPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [teacher, setTeacher] = useState<Record<string, string>>({});

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase.from("teachers").select("*, institutions(name)").eq("user_id", user.id).maybeSingle();
      if (data) setTeacher(data);
    }
    load();
  }, [supabase]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase
      .from("teachers")
      .update({
        birth_place: teacher.birth_place,
        birth_date: teacher.birth_date || null,
        last_education: teacher.last_education,
        phone: teacher.phone,
        address: teacher.address,
      })
      .eq("id", teacher.id);

    if (error) showToast("error", error.message);
    else showToast("success", "Profil pribadi berhasil diperbarui.");
  }

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 max-w-3xl">
      <h2 className="text-lg font-bold text-[#155D3B] mb-1">Profil Guru / Ustaz / Ustazah</h2>
      <p className="text-xs text-[#526259] mb-5">NIP dan Lembaga dikelola oleh Administrator Yayasan.</p>

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Nama Lengkap</label>
          <input disabled value={teacher.full_name || ""} className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-100" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">NIP</label>
          <input disabled value={teacher.nip || "-"} className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-100" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Tempat Lahir</label>
          <input value={teacher.birth_place || ""} onChange={(e) => setTeacher({ ...teacher, birth_place: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Tanggal Lahir</label>
          <input type="date" value={teacher.birth_date || ""} onChange={(e) => setTeacher({ ...teacher, birth_date: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Pendidikan Terakhir</label>
          <input value={teacher.last_education || ""} onChange={(e) => setTeacher({ ...teacher, last_education: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Nomor HP</label>
          <input value={teacher.phone || ""} onChange={(e) => setTeacher({ ...teacher, phone: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div className="md:col-span-2">
          <label className="block text-xs font-semibold mb-1">Alamat</label>
          <input value={teacher.address || ""} onChange={(e) => setTeacher({ ...teacher, address: e.target.value })} className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div className="md:col-span-2">
          <button type="submit" className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#155D3B] text-white rounded-lg text-sm font-semibold">
            <Save className="w-4 h-4" /> Simpan Perubahan
          </button>
        </div>
      </form>
    </div>
  );
}
