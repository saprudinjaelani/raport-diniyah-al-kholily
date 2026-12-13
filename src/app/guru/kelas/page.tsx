"use client";
import React, { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function GuruKelasPage() {
  const supabase = createClient();
  const [assignments, setAssignments] = useState<Record<string, unknown>[]>([]);
  const [students, setStudents] = useState<Record<string, unknown>[]>([]);
  const [activeClassName, setActiveClassName] = useState("");

  useEffect(() => {
    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: teacher } = await supabase.from("teachers").select("id").eq("user_id", user.id).maybeSingle();
      if (!teacher) return;
      const { data } = await supabase
        .from("teacher_assignments")
        .select("*, classes(id, name), subjects(name), academic_years(name), semesters(name)")
        .eq("teacher_id", teacher.id)
        .eq("is_active", true);
      setAssignments(data || []);
    }
    load();
  }, [supabase]);

  async function viewStudents(classId: string, className: string) {
    setActiveClassName(className);
    const { data } = await supabase
      .from("class_students")
      .select("students(nis, full_name, gender)")
      .eq("class_id", classId);
    setStudents(data || []);
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="text-lg font-bold text-[#155D3B] mb-4">Kelas yang Saya Ampu</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {assignments.map((a) => {
            const cls = a.classes as { id: string; name: string };
            return (
              <div key={String(a.id)} className="p-4 rounded-xl border bg-[#F3F5F4] flex items-center justify-between">
                <div>
                  <p className="font-bold text-gray-900">{cls?.name}</p>
                  <p className="text-xs text-[#526259]">
                    Mapel: {(a.subjects as { name?: string })?.name} • {(a.academic_years as { name?: string })?.name} ({(a.semesters as { name?: string })?.name})
                  </p>
                </div>
                <button
                  onClick={() => viewStudents(cls.id, cls.name)}
                  className="px-3 py-1.5 bg-[#155D3B] text-white rounded-lg text-xs font-semibold"
                >
                  Daftar Santri
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {activeClassName && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <div className="px-5 py-3 border-b font-bold text-sm text-[#155D3B]">
            Daftar Santri — {activeClassName}
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-[#155D3B] text-white">
              <tr>
                <th className="px-4 py-2.5">No</th>
                <th className="px-4 py-2.5">NIS</th>
                <th className="px-4 py-2.5">Nama Santri</th>
                <th className="px-4 py-2.5">Jenis Kelamin</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {students.map((s, idx) => {
                const st = s.students as { nis?: string; full_name?: string; gender?: string };
                return (
                  <tr key={idx}>
                    <td className="px-4 py-2.5">{idx + 1}</td>
                    <td className="px-4 py-2.5">{st?.nis}</td>
                    <td className="px-4 py-2.5 font-medium">{st?.full_name}</td>
                    <td className="px-4 py-2.5">{st?.gender}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
