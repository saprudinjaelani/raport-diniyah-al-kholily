import React from "react";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  Building2,
  School,
  Users,
  GraduationCap,
  BookOpen,
  CalendarRange,
  Layers,
  UserCheck,
  Sliders,
  ClipboardList,
  FileText,
  CheckSquare,
  BarChart3,
  UserCog,
  ShieldCheck,
  DatabaseBackup,
  RotateCcw,
} from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";
import { PortalShell, NavGroup } from "@/components/layout/PortalShell";

const adminNavGroups: NavGroup[] = [
  {
    group: "MENU UTAMA",
    items: [{ label: "Dashboard", href: "/admin", icon: <LayoutDashboard className="w-4 h-4" /> }],
  },
  {
    group: "PENGATURAN",
    items: [
      { label: "Profil Yayasan", href: "/admin/profil-yayasan", icon: <Building2 className="w-4 h-4" /> },
      { label: "Lembaga", href: "/admin/lembaga", icon: <School className="w-4 h-4" /> },
      { label: "Guru / Ustaz / Ustazah", href: "/admin/guru", icon: <Users className="w-4 h-4" /> },
      { label: "Santri", href: "/admin/santri", icon: <GraduationCap className="w-4 h-4" /> },
      { label: "Mata Pelajaran", href: "/admin/mata-pelajaran", icon: <BookOpen className="w-4 h-4" /> },
      { label: "Tahun Ajaran & Semester", href: "/admin/tahun-ajaran", icon: <CalendarRange className="w-4 h-4" /> },
      { label: "Kelas / Rombel", href: "/admin/kelas", icon: <Layers className="w-4 h-4" /> },
    ],
  },
  {
    group: "ADMINISTRASI AKADEMIK",
    items: [
      { label: "Penugasan Guru", href: "/admin/penugasan", icon: <UserCheck className="w-4 h-4" /> },
      { label: "Komponen Penilaian", href: "/admin/komponen-penilaian", icon: <Sliders className="w-4 h-4" /> },
      { label: "Data Nilai", href: "/admin/data-nilai", icon: <ClipboardList className="w-4 h-4" /> },
      { label: "Raport Diniyah", href: "/admin/raport", icon: <FileText className="w-4 h-4" /> },
      { label: "Penerbitan Raport", href: "/admin/penerbitan-raport", icon: <CheckSquare className="w-4 h-4" /> },
      { label: "Rekapitulasi Nilai", href: "/admin/rekapitulasi", icon: <BarChart3 className="w-4 h-4" /> },
    ],
  },
  {
    group: "ADMINISTRASI SISTEM",
    items: [
      { label: "Admin Aplikasi", href: "/admin/pengguna", icon: <UserCog className="w-4 h-4" /> },
      { label: "Hak Akses Pengguna", href: "/admin/hak-akses", icon: <ShieldCheck className="w-4 h-4" /> },
      { label: "Backup Database", href: "/admin/backup", icon: <DatabaseBackup className="w-4 h-4" /> },
      { label: "Restore Database", href: "/admin/restore", icon: <RotateCcw className="w-4 h-4" /> },
    ],
  },
  {
    group: "PENGATURAN AKUN",
    items: [
      { label: "Pengaturan Akun", href: "/admin/pengaturan-akun", icon: <UserCog className="w-4 h-4" /> },
    ],
  },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
  const { data: roleRow } = await supabase.from("user_roles").select("role").eq("user_id", user.id).single();

  if (roleRow?.role !== "super_admin" && roleRow?.role !== "admin") {
    redirect("/guru");
  }

  return (
    <PortalShell
      portalTitle="PORTAL ADMIN YAYASAN"
      userName={profile?.full_name || "Administrator"}
      userRoleLabel={roleRow?.role === "super_admin" ? "Super Admin" : "Admin"}
      navGroups={adminNavGroups}
    >
      {children}
    </PortalShell>
  );
}
