"use client";

import React, { useEffect, useState } from "react";
import { AtSign, KeyRound, Save, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";

export default function AccountSettingsForm() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loadingUsername, setLoadingUsername] = useState(false);
  const [loadingPassword, setLoadingPassword] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      const client = createClient();
      const { data: { user } } = await client.auth.getUser();
      if (!user) return;
      setEmail(user.email || "");
      const { data } = await client
        .from("profiles")
        .select("username")
        .eq("id", user.id)
        .single();
      setUsername(data?.username || "");
    }
    loadProfile();
  }, []);

  async function handleUsername(e: React.FormEvent) {
    e.preventDefault();
    const cleanUsername = username.trim();
    if (cleanUsername.length < 3) {
      showToast("error", "Username minimal 3 karakter.");
      return;
    }
    setLoadingUsername(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setLoadingUsername(false);
      showToast("error", "Sesi akun tidak ditemukan.");
      return;
    }

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ username: cleanUsername })
      .eq("id", user.id);

    if (profileError) {
      setLoadingUsername(false);
      showToast("error", profileError.message);
      return;
    }

    const { error: authError } = await supabase.auth.updateUser({
      data: { username: cleanUsername },
    });
    setLoadingUsername(false);

    if (authError) showToast("error", authError.message);
    else {
      setUsername(cleanUsername);
      showToast("success", "Username berhasil diperbarui.");
    }
  }

  async function handlePassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      showToast("error", "Password baru minimal 6 karakter.");
      return;
    }
    if (password !== confirm) {
      showToast("error", "Konfirmasi password tidak cocok.");
      return;
    }
    setLoadingPassword(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoadingPassword(false);
    if (error) showToast("error", error.message);
    else {
      setPassword("");
      setConfirm("");
      showToast("success", "Password berhasil diperbarui.");
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <section id="username" className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-[#E9F4EC] text-[#155D3B] flex items-center justify-center">
            <AtSign className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-[#155D3B]">Ganti Username</h2>
            <p className="text-xs text-[#526259]">Username digunakan untuk masuk ke sistem.</p>
          </div>
        </div>
        <form onSubmit={handleUsername} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Username Baru</label>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value.replace(/\s/g, ""))}
              required
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#155D3B]"
            />
          </div>
          <button disabled={loadingUsername} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#155D3B] text-white rounded-lg text-sm font-semibold disabled:opacity-60">
            <Save className="w-4 h-4" />
            {loadingUsername ? "Memproses..." : "Simpan Username"}
          </button>
        </form>
      </section>

      <section id="password" className="bg-white rounded-xl border border-gray-200 p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-lg bg-[#E9F4EC] text-[#155D3B] flex items-center justify-center">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-[#155D3B]">Ganti Password</h2>
            <p className="text-xs text-[#526259]">Gunakan password yang kuat dan rahasia.</p>
          </div>
        </div>
        <form onSubmit={handlePassword} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5">Password Baru</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#155D3B]" />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5">Ulangi Password Baru</label>
            <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#155D3B]" />
          </div>
          <button disabled={loadingPassword} className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#155D3B] text-white rounded-lg text-sm font-semibold disabled:opacity-60">
            <ShieldCheck className="w-4 h-4" />
            {loadingPassword ? "Memproses..." : "Simpan Password"}
          </button>
        </form>
      </section>

      {email && (
        <p className="lg:col-span-2 text-xs text-[#526259] bg-[#E9F4EC]/60 border border-[#D6E9DC] rounded-lg px-4 py-3">
          Email akun: <strong className="text-gray-700">{email}</strong>
        </p>
      )}
    </div>
  );
}
