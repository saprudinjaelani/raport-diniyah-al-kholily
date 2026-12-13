"use client";
import React, { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { KeyRound } from "lucide-react";

export default function GantiPasswordGuruPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      showToast("error", "Password baru minimal 6 karakter.");
      return;
    }
    if (password !== confirm) {
      showToast("error", "Konfirmasi password tidak cocok.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) showToast("error", error.message);
    else {
      showToast("success", "Password berhasil diperbarui.");
      setPassword("");
      setConfirm("");
    }
  }

  return (
    <div className="bg-white rounded-xl p-6 border border-gray-200 max-w-md">
      <h2 className="text-lg font-bold text-[#155D3B] mb-4">Ganti Password Akun</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold mb-1">Password Baru</label>
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1">Ulangi Password Baru</label>
          <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
        </div>
        <button type="submit" disabled={loading} className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#155D3B] text-white rounded-lg text-sm font-semibold">
          <KeyRound className="w-4 h-4" />
          {loading ? "Memproses..." : "Perbarui Password"}
        </button>
      </form>
    </div>
  );
}
