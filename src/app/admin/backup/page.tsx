"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { DatabaseBackup, Download } from "lucide-react";

export default function BackupDatabasePage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [logs, setLogs] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);

  const loadLogs = useCallback(async () => {
    const { data } = await supabase.from("backup_logs").select("*").order("created_at", { ascending: false }).limit(15);
    setLogs(data || []);
  }, [supabase]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  async function handleCreateBackup() {
    setLoading(true);
    const res = await fetch("/api/admin/backup", { method: "POST" });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      showToast("error", data.error || "Gagal membuat backup.");
      return;
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = data.meta.file_name;
    a.click();
    URL.revokeObjectURL(url);

    showToast("success", "Backup database berhasil dibuat dan diunduh.");
    loadLogs();
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#155D3B]">Backup Database Sistem</h2>
          <p className="text-sm text-[#526259]">
            Mencadangkan seluruh data yayasan, lembaga, guru, santri, kelas, nilai, dan raport dalam format JSON terstruktur.
          </p>
        </div>
        <button
          onClick={handleCreateBackup}
          disabled={loading}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#155D3B] hover:bg-[#219653] text-white rounded-lg text-sm font-semibold"
        >
          <DatabaseBackup className="w-4 h-4" />
          {loading ? "Membuat Backup..." : "BUAT & UNDUH BACKUP"}
        </button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <div className="px-5 py-4 border-b font-bold text-sm text-gray-800">Riwayat Backup Database</div>
        <table className="w-full text-sm text-left">
          <thead className="bg-[#155D3B] text-white">
            <tr>
              <th className="px-4 py-3">Nama File</th>
              <th className="px-4 py-3">Tipe</th>
              <th className="px-4 py-3">Tanggal Dibuat</th>
              <th className="px-4 py-3">Ringkasan Data</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {logs.map((l) => (
              <tr key={String(l.id)}>
                <td className="px-4 py-3 font-medium flex items-center gap-2">
                  <Download className="w-4 h-4 text-[#219653]" />
                  {String(l.file_name)}
                </td>
                <td className="px-4 py-3">{String(l.backup_type)}</td>
                <td className="px-4 py-3">{new Date(String(l.created_at)).toLocaleString("id-ID")}</td>
                <td className="px-4 py-3 text-xs text-[#526259]">{JSON.stringify(l.record_counts)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
