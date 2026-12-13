"use client";
import React, { useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { RotateCcw, UploadCloud } from "lucide-react";

export default function RestoreDatabasePage() {
  const { showToast } = useToast();
  const [backupPayload, setBackupPayload] = useState<Record<string, unknown> | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (!parsed?.meta || parsed.meta.app !== "AL-KHOLILY RAPORT DINIYAH" || !parsed.data) {
        showToast("error", "File backup tidak dikenali atau rusak.");
        return;
      }
      setBackupPayload(parsed);
      showToast("success", "File backup valid dan siap dipulihkan.");
    } catch {
      showToast("error", "Gagal membaca file JSON backup.");
    }
  }

  async function executeRestore() {
    if (!backupPayload) return;
    setLoading(true);
    const res = await fetch("/api/admin/restore", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(backupPayload),
    });
    const data = await res.json();
    setLoading(false);
    setConfirmOpen(false);

    if (!res.ok) showToast("error", data.error || "Gagal memulihkan database.");
    else showToast("success", "Pemulihan (Restore) database berhasil dilakukan!");
  }

  const meta = backupPayload?.meta as { file_name?: string; exported_at?: string; counts?: Record<string, number> } | undefined;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200 space-y-4">
        <h2 className="text-lg font-bold text-[#155D3B]">Restore Database Sistem</h2>
        <p className="text-sm text-[#526259]">
          Unggah file cadangan (.json) resmi dari sistem ini. Sistem akan membuat snapshot otomatis sebelum pemulihan dijalankan.
        </p>
        <label className="flex flex-col items-center justify-center border-2 border-dashed border-[#155D3B]/40 rounded-xl p-8 cursor-pointer hover:bg-[#E9F4EC]/40">
          <UploadCloud className="w-10 h-10 text-[#155D3B] mb-2" />
          <span className="text-sm font-semibold text-[#155D3B]">Pilih File Backup (.json)</span>
          <input type="file" accept=".json" onChange={handleFileSelect} className="hidden" />
        </label>
      </div>

      {meta && (
        <div className="bg-white rounded-xl p-6 border border-gray-200 space-y-4">
          <h3 className="font-bold text-base text-gray-800">Preview Isi File Backup</h3>
          <div className="text-sm space-y-1 text-[#526259]">
            <p>Nama File: <strong className="text-gray-900">{meta.file_name}</strong></p>
            <p>Waktu Cadangan: <strong className="text-gray-900">{meta.exported_at}</strong></p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(meta.counts || {}).map(([tbl, cnt]) => (
              <div key={tbl} className="p-3 rounded-lg bg-[#F3F5F4] text-xs">
                <p className="text-[#526259]">{tbl}</p>
                <p className="text-base font-bold text-[#155D3B]">{cnt} data</p>
              </div>
            ))}
          </div>
          <button
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#155D3B] hover:bg-[#219653] text-white rounded-lg text-sm font-semibold"
          >
            <RotateCcw className="w-4 h-4" /> Jalankan Restore Database
          </button>
        </div>
      )}

      <ConfirmModal
        open={confirmOpen}
        title="Konfirmasi Pemulihan Database"
        description="Data yang ada akan disinkronkan dengan isi file backup ini. Lanjutkan proses restore?"
        confirmLabel="Ya, Pulihkan Sekarang"
        loading={loading}
        onConfirm={executeRestore}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
