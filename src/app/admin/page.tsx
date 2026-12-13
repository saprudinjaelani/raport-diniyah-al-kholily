import React from "react";
import { createServerSupabase } from "@/lib/supabase/server";
import {
  Users,
  GraduationCap,
  School,
  Layers,
  BookOpen,
  FileText,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { AdminCharts } from "@/components/admin/AdminCharts";

export default async function AdminDashboardPage() {
  const supabase = createServerSupabase();

  const [
    { count: totalSantri },
    { count: totalGuru },
    { count: totalLembaga },
    { count: totalKelas },
    { count: totalMapel },
    { count: totalRaport },
    { count: nilaiTerisi },
    { count: nilaiBelum },
    { data: activeYear },
    { data: activeSemester },
    { data: classes },
    { data: auditLogs },
  ] = await Promise.all([
    supabase.from("students").select("*", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("teachers").select("*", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("institutions").select("*", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("classes").select("*", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("subjects").select("*", { count: "exact", head: true }).is("deleted_at", null),
    supabase.from("report_cards").select("*", { count: "exact", head: true }).eq("status", "Sudah Diterbitkan"),
    supabase.from("grades").select("*", { count: "exact", head: true }).not("final_score", "is", null),
    supabase.from("grades").select("*", { count: "exact", head: true }).is("final_score", null),
    supabase.from("academic_years").select("name").eq("is_active", true).maybeSingle(),
    supabase.from("semesters").select("name").eq("is_active", true).maybeSingle(),
    supabase.from("classes").select("id, name, class_students(count)").is("deleted_at", null).limit(8),
    supabase.from("audit_logs").select("id, action, entity_type, created_at").order("created_at", { ascending: false }).limit(6),
  ]);

  const totalNilaiSlot = (nilaiTerisi || 0) + (nilaiBelum || 0);
  const progressPct = totalNilaiSlot > 0 ? Math.round(((nilaiTerisi || 0) / totalNilaiSlot) * 100) : 0;

  const stats = [
    { label: "Total Santri", value: totalSantri || 0, icon: <GraduationCap className="w-5 h-5" /> },
    { label: "Total Guru", value: totalGuru || 0, icon: <Users className="w-5 h-5" /> },
    { label: "Total Lembaga", value: totalLembaga || 0, icon: <School className="w-5 h-5" /> },
    { label: "Total Kelas", value: totalKelas || 0, icon: <Layers className="w-5 h-5" /> },
    { label: "Mata Pelajaran", value: totalMapel || 0, icon: <BookOpen className="w-5 h-5" /> },
    { label: "Raport Terbit", value: totalRaport || 0, icon: <FileText className="w-5 h-5" /> },
    { label: "Nilai Terisi", value: nilaiTerisi || 0, icon: <CheckCircle2 className="w-5 h-5" /> },
    { label: "Nilai Belum Diisi", value: nilaiBelum || 0, icon: <Clock className="w-5 h-5" /> },
  ];

  const chartData = (classes || []).map((c) => ({
    name: c.name,
    terisi: nilaiTerisi || 0,
    belum: nilaiBelum || 0,
  }));

  return (
    <div className="space-y-6">
      {/* Banner Periode Aktif */}
      <div className="bg-white rounded-xl p-5 border border-gray-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#155D3B]">Dashboard Administrasi Diniyah</h2>
          <p className="text-sm text-[#526259]">
            Ringkasan data akademik dan progres pengisian raport secara real-time.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 rounded-lg bg-[#E9F4EC] text-[#155D3B] text-xs font-semibold">
            Tahun Ajaran: {activeYear?.name || "Belum Diatur"}
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-[#155D3B] text-white text-xs font-semibold">
            Semester: {activeSemester?.name || "Belum Diatur"}
          </span>
        </div>
      </div>

      {/* Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-xl p-5 border border-gray-200 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#526259]">{s.label}</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">{s.value}</p>
            </div>
            <div className="p-3 rounded-xl bg-[#E9F4EC] text-[#155D3B]">{s.icon}</div>
          </div>
        ))}
      </div>

      {/* Progres Pengisian Raport */}
      <div className="bg-white rounded-xl p-5 border border-gray-200">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-bold text-gray-800">Progres Kelengkapan Pengisian Nilai</h3>
          <span className="text-sm font-bold text-[#155D3B]">{progressPct}%</span>
        </div>
        <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
          <div className="h-full bg-[#219653] transition-all" style={{ width: `${progressPct}%` }} />
        </div>
      </div>

      {/* Grafik & Aktivitas Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl p-5 border border-gray-200">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Statistik Pengisian Nilai per Kelas</h3>
          <AdminCharts data={chartData} />
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Aktivitas Terbaru Sistem</h3>
          <div className="space-y-3">
            {(auditLogs || []).length === 0 ? (
              <p className="text-xs text-[#526259]">Belum ada aktivitas tercatat.</p>
            ) : (
              (auditLogs || []).map((log) => (
                <div key={log.id} className="p-3 rounded-lg bg-[#F3F5F4] text-xs">
                  <p className="font-semibold text-[#155D3B]">{log.action}</p>
                  <p className="text-[#526259]">
                    Entitas: {log.entity_type} • {new Date(log.created_at).toLocaleString("id-ID")}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
