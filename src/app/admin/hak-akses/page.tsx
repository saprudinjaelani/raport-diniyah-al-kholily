import React from "react";
import { ShieldCheck } from "lucide-react";

export default function HakAksesPage() {
  const matrix = [
    { feature: "Pengaturan Profil Yayasan & Lembaga", superAdmin: "Penuh", admin: "Penuh", guru: "Tidak Ada" },
    { feature: "Manajemen Guru, Santri & Kelas", superAdmin: "Penuh", admin: "Penuh", guru: "Lihat Kelas Diampu" },
    { feature: "Penugasan Guru & Bobot Nilai", superAdmin: "Penuh", admin: "Penuh", guru: "Tidak Ada" },
    { feature: "Input Nilai Tugas, UTS, UAS", superAdmin: "Penuh", admin: "Verifikasi & Kunci", guru: "Sesuai Penugasan Aktif" },
    { feature: "Penerbitan Raport Diniyah", superAdmin: "Penuh", admin: "Penuh", guru: "Tidak Ada (Hanya Lihat)" },
    { feature: "Backup & Restore Database", superAdmin: "Penuh", admin: "Penuh", guru: "Tidak Ada" },
    { feature: "Manajemen Super Admin", superAdmin: "Penuh", admin: "Terbatas", guru: "Tidak Ada" },
  ];

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 space-y-4">
      <div className="flex items-center gap-2 text-[#155D3B]">
        <ShieldCheck className="w-6 h-6" />
        <h2 className="text-lg font-bold">Matriks Hak Akses Pengguna (RBAC & RLS)</h2>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border">
          <thead className="bg-[#155D3B] text-white">
            <tr>
              <th className="px-4 py-3">Modul / Kewenangan</th>
              <th className="px-4 py-3">Super Admin</th>
              <th className="px-4 py-3">Admin</th>
              <th className="px-4 py-3">Guru (Ustaz/Ustazah)</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {matrix.map((m) => (
              <tr key={m.feature}>
                <td className="px-4 py-3 font-medium">{m.feature}</td>
                <td className="px-4 py-3 text-[#155D3B] font-semibold">{m.superAdmin}</td>
                <td className="px-4 py-3">{m.admin}</td>
                <td className="px-4 py-3 text-[#526259]">{m.guru}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
