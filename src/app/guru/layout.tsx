import React from "react";
import { redirect } from "next/navigation";
import {
  LayoutDashboard,
  UserCircle,
  Layers,
  BookOpen,
  PenTool,
  ClipboardCheck,
  FileText,
  KeyRound,
} from "lucide-react";
import { createServerSupabase } from "@/lib/supabase/server";
import { PortalShell, NavGroup } from "@/components/layout/PortalShell";

const guruNavGroups: NavGroup[] = [
  {
    group: "PORTAL USTAZ / USTAZAH",
    items: [
      { label: "Dashboard", href: "/guru", icon: <LayoutDashboard className="w-4 h-4" /> },
      { label: "Profil Saya", href: "/guru/profil", icon: <UserCircle className="w-4 h-4" /> },
      { label: "Kelas Saya", href: "/guru/kelas", icon: <Layers className="w-4 h-4" /> },
      { label: "Mata Pelajaran Saya", href: "/guru/mata-pelajaran", icon: <BookOpen className="w-4 h-4" /> },
      { label: "Input Nilai", href: "/guru/input-nilai", icon: <PenTool className="w-4 h-4" /> },
      { label: "Rekap Nilai", href: "/guru/rekap-nilai", icon: <ClipboardCheck className="w-4 h-4" /> },
      { label: "Raport Santri", href: "/guru/raport", icon: <FileText className="w-4 h-4" /> },
      { label: "Ganti Password", href: "/guru/ganti-password", icon: <KeyRound className="w-4 h-4" /> },
    ],
  },
];

export default async function GuruLayout({ children }: { children: React.ReactNode }) {
  const supabase = createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("full_name").eq("id", user.id).single();
  const { data: roleRow } = await supabase.from("user_roles").select("role").eq("user_id", user.id).single();

  if (roleRow?.role !== "guru") {
    redirect("/admin");
  }

  return (
    <PortalShell
      portalTitle="PORTAL GURU DINIYAH"
      userName={profile?.full_name || "Ustaz / Ustazah"}
      userRoleLabel="Guru Pengampu"
      navGroups={guruNavGroups}
    >
      {children}
    </PortalShell>
  );
}
