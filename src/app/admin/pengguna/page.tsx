"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { UserPlus, KeyRound } from "lucide-react";

export default function AdminPenggunaPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [users, setUsers] = useState<Record<string, unknown>[]>([]);
  const [form, setForm] = useState({ username: "", email: "", full_name: "", password: "", role: "admin" });

  const load = useCallback(async () => {
    const { data } = await supabase.from("profiles").select("*, user_roles(role)").order("created_at", { ascending: false });
    setUsers(data || []);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "CREATE_USER", ...form }),
    });
    const data = await res.json();
    if (!res.ok) showToast("error", data.error);
    else {
      showToast("success", "Akun pengguna berhasil dibuat.");
      setForm({ username: "", email: "", full_name: "", password: "", role: "admin" });
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="text-lg font-bold text-[#155D3B] mb-4">Manajemen Pengguna & Admin Aplikasi</h2>
        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <input required placeholder="Nama Lengkap" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="admin">Admin</option>
            <option value="super_admin">Super Admin</option>
          </select>
          <div className="md:col-span-5 flex justify-end">
            <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 bg-[#155D3B] text-white rounded-lg text-sm font-semibold">
              <UserPlus className="w-4 h-4" /> Tambah Pengguna
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#155D3B] text-white">
            <tr>
              <th className="px-4 py-3">Nama</th>
              <th className="px-4 py-3">Username</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {users.map((u) => {
              const roles = Array.isArray(u.user_roles) ? u.user_roles : [u.user_roles];
              return (
                <tr key={String(u.id)} className="hover:bg-[#F3F5F4]">
                  <td className="px-4 py-3 font-medium">{String(u.full_name)}</td>
                  <td className="px-4 py-3">{String(u.username)}</td>
                  <td className="px-4 py-3">{String(u.email)}</td>
                  <td className="px-4 py-3 uppercase text-xs font-bold text-[#155D3B]">{roles[0]?.role || "-"}</td>
                  <td className="px-4 py-3">{u.is_active ? "Aktif" : "Nonaktif"}</td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      onClick={async () => {
                        await fetch("/api/admin/users", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ action: "TOGGLE_ACTIVE", user_id: u.id, is_active: !u.is_active }),
                        });
                        showToast("success", "Status akun diperbarui.");
                        load();
                      }}
                      className="px-2.5 py-1 border rounded text-xs"
                    >
                      {u.is_active ? "Nonaktifkan" : "Aktifkan"}
                    </button>
                    <button
                      onClick={async () => {
                        const pwd = prompt("Masukkan password baru (minimal 6 karakter):");
                        if (!pwd || pwd.length < 6) return;
                        await fetch("/api/admin/users", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ action: "RESET_PASSWORD", user_id: u.id, new_password: pwd }),
                        });
                        showToast("success", "Password berhasil direset.");
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#E9F4EC] text-[#155D3B] rounded text-xs"
                    >
                      <KeyRound className="w-3 h-3" /> Reset
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
