"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Lock, User, LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";

const loginSchema = z.object({
  identifier: z.string().min(3, "Username atau email wajib diisi"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const { showToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
  });

  async function onSubmit(values: LoginForm) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast("error", data.error || "Login gagal. Periksa kembali akun Anda.");
        setLoading(false);
        return;
      }

      const supabase = createClient();
      const { error: signInErr } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: values.password,
      });

      if (signInErr) {
        showToast("error", "Email atau password tidak sesuai.");
        setLoading(false);
        return;
      }

      showToast("success", "Login berhasil! Mengalihkan ke portal...");
      if (data.role === "super_admin" || data.role === "admin") {
        router.push("/admin");
      } else {
        router.push("/guru");
      }
      router.refresh();
    } catch {
      showToast("error", "Terjadi kesalahan koneksi ke server.");
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen relative flex items-center justify-center px-4 py-8 overflow-hidden bg-cover bg-center"
      style={{ backgroundImage: "url('/logo/Background1.png')" }}
    >
      <div className="absolute inset-0 bg-white/20 backdrop-blur-[1px]" />
      <div className="max-w-md w-full relative z-10 bg-white rounded-2xl shadow-2xl border border-white/70 overflow-hidden">
        <div className="bg-[#155D3B] px-6 py-8 text-center text-white">
          <img
            src="/logo/Logo.png"
            alt="Logo Al-Kholily"
            className="w-16 h-16 mx-auto mb-3 rounded-full bg-white p-1"
          />
          <h1 className="text-base font-bold tracking-wide">
            YAYASAN PONDOK PESANTREN AL-KHOLILY
          </h1>
          <p className="text-xs text-[#E9F4EC] mt-1 font-medium">
            SISTEM INFORMASI RAPORT DINIYAH
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 sm:p-8 space-y-5">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Username atau Email
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#526259] absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Masukkan username atau email"
                {...register("identifier")}
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#155D3B]"
              />
            </div>
            {errors.identifier && (
              <p className="text-xs text-red-600 mt-1">{errors.identifier.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#526259] absolute left-3.5 top-3.5" />
              <input
                type={showPass ? "text" : "password"}
                placeholder="Masukkan password"
                {...register("password")}
                className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#155D3B]"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute right-3 top-3 text-[#526259] hover:text-gray-800"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-[#155D3B] hover:bg-[#219653] text-white font-semibold py-2.5 rounded-lg text-sm transition-colors disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" />
            {loading ? "Memverifikasi..." : "Masuk ke Sistem"}
          </button>

          <p className="text-center text-xs text-[#526259] pt-2">
            Akun guru dikelola secara resmi oleh Administrator Yayasan.
          </p>
        </form>
      </div>
    </div>
  );
}
