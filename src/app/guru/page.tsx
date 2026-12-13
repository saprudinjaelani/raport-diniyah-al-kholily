import React from "react";
import Link from "next/link";
import { createServerSupabase } from "@/lib/supabase/server";
import { Layers, BookOpen, Users, CheckCircle2, PenTool } from "lucide-react";

export default async function GuruDashboardPage() {
  const supabase = createServerSupabase();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: teacher } = await supabase
    .from("teachers")
    .select("*, institutions(name)")
    .eq("user_id", user!.id)
    .maybeSingle();

  const { data: activeYear } = await supabase.from("academic_years").select("id, name").eq("is_active", true).maybeSingle();
  const { data: activeSem } = await supabase.from("semesters").select("id, name").eq("is_active", true).maybeSingle();

  const { data: assignments } = teacher
    ? await supabase
        .from("teacher_assignments")
        .select("*, classes(id, name, class_students(count)), subjects(id, code, name)")
        .eq("teacher_id", teacher.id)
        .eq("is_active", true)
    : { data: [] };

  const uniqueClasses = new Set((assignments || []).map((a) => a.class_id)).size;
  const uniqueSubjects = new Set((assignments || []).map((a) => a.subject_id)).size;
  const totalSantri = (assignments || []).reduce((acc, a) => {
    const cntArr = a.classes?.class_students as { count: number }[] | undefined;
    return acc + (cntArr?.[0]?.count || 0);
  }, 0);
  const completedCount = (assignments || []).filter(
    (a) => a.submission_status === "Selesai" || a.submission_status === "Menunggu Pemeriksaan"
  ).length;
  const progress = (assignments || []).length > 0 ? Math.round((completedCount / (assignments || []).length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Kartu Profil Guru */}
      <div className="bg-white rounded-xl p-6 border border-gray-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-[#155D3B]">{teacher?.full_name || "Profil Guru Belum Tertaut"}</h2>
          <p className="text-xs text-[#526259] mt-1">
            NIP: {teacher?.nip || "-"} • NUPTK: {teacher?.nuptk || "-"} • {(teacher?.institutions as { name?: string })?.name || "-"}
          </p>
        </div>
        <div className="flex gap-2">
          <span className="px-3 py-1.5 rounded-lg bg-[#E9F4EC] text-[#155D3B] text-xs font-semibold">
            TA {activeYear?.name || "-"}
          </span>
          <span className="px-3 py-1.5 rounded-lg bg-[#155D3B] text-white text-xs font-semibold">
            Semester {activeSem?.name || "-"}
          </span>
        </div>
      </div>

      {/* Statistik Guru */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#526259]">Kelas Diampu</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{uniqueClasses}</p>
          </div>
          <Layers className="w-6 h-6 text-[#155D3B]" />
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#526259]">Mata Pelajaran</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{uniqueSubjects}</p>
          </div>
          <BookOpen className="w-6 h-6 text-[#155D3B]" />
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#526259]">Santri Diajar</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{totalSantri}</p>
          </div>
          <Users className="w-6 h-6 text-[#155D3B]" />
        </div>
        <div className="bg-white p-5 rounded-xl border border-gray-200 flex items-center justify-between">
          <div>
            <p className="text-xs text-[#526259]">Progres Pengisian</p>
            <p className="text-2xl font-bold text-[#219653] mt-1">{progress}%</p>
          </div>
          <CheckCircle2 className="w-6 h-6 text-[#219653]" />
        </div>
      </div>

      {/* Tabel Kelas & Mata Pelajaran Saya */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <div className="px-5 py-4 border-b font-bold text-sm text-[#155D3B]">
          KELAS DAN MATA PELAJARAN SAYA
        </div>
        <table className="w-full text-sm text-left">
          <thead className="bg-[#155D3B] text-white">
            <tr>
              <th className="px-4 py-3">No</th>
              <th className="px-4 py-3">Kelas</th>
              <th className="px-4 py-3">Mata Pelajaran</th>
              <th className="px-4 py-3">Jumlah Santri</th>
              <th className="px-4 py-3">Status Nilai</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {(assignments || []).map((a, i) => {
              const cntArr = a.classes?.class_students as { count: number }[] | undefined;
              return (
                <tr key={a.id} className="hover:bg-[#F3F5F4]">
                  <td className="px-4 py-3">{i + 1}</td>
                  <td className="px-4 py-3 font-semibold">{a.classes?.name}</td>
                  <td className="px-4 py-3">{a.subjects?.code} - {a.subjects?.name}</td>
                  <td className="px-4 py-3">{cntArr?.[0]?.count || 0} Santri</td>
                  <td className="px-4 py-3">
                    <span className="px-2.5 py-0.5 rounded bg-[#E9F4EC] text-[#155D3B] text-xs font-medium">
                      {a.submission_status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/guru/input-nilai?assignment=${a.id}`}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#155D3B] hover:bg-[#219653] text-white rounded-lg text-xs font-semibold"
                    >
                      <PenTool className="w-3.5 h-3.5" /> Input Nilai
                    </Link>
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
