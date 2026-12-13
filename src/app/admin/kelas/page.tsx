"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { Plus, UserPlus } from "lucide-react";

export default function KelasPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [classes, setClasses] = useState<Record<string, unknown>[]>([]);
  const [institutions, setInstitutions] = useState<Record<string, string>[]>([]);
  const [years, setYears] = useState<Record<string, string>[]>([]);
  const [teachers, setTeachers] = useState<Record<string, string>[]>([]);
  const [students, setStudents] = useState<Record<string, string>[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>("");
  const [selectedStudent, setSelectedStudent] = useState<string>("");
  const [classMembers, setClassMembers] = useState<Record<string, unknown>[]>([]);

  const [form, setForm] = useState({
    institution_id: "",
    academic_year_id: "",
    homeroom_teacher_id: "",
    name: "",
    grade_level: "",
  });

  const load = useCallback(async () => {
    const [{ data: c }, { data: i }, { data: y }, { data: t }, { data: s }] = await Promise.all([
      supabase.from("classes").select("*, institutions(name), academic_years(name), teachers(full_name)").is("deleted_at", null),
      supabase.from("institutions").select("id, name").is("deleted_at", null),
      supabase.from("academic_years").select("id, name"),
      supabase.from("teachers").select("id, full_name").is("deleted_at", null),
      supabase.from("students").select("id, nis, full_name").eq("status", "Aktif").is("deleted_at", null),
    ]);
    setClasses(c || []);
    setInstitutions(i || []);
    setYears(y || []);
    setTeachers(t || []);
    setStudents(s || []);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function loadMembers(classId: string) {
    setSelectedClass(classId);
    const { data } = await supabase
      .from("class_students")
      .select("id, students(nis, full_name, gender)")
      .eq("class_id", classId);
    setClassMembers(data || []);
  }

  async function handleCreateClass(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("classes").insert({
      ...form,
      homeroom_teacher_id: form.homeroom_teacher_id || null,
    });
    if (error) showToast("error", error.message);
    else {
      showToast("success", "Kelas / Rombel berhasil dibuat.");
      setForm({ institution_id: "", academic_year_id: "", homeroom_teacher_id: "", name: "", grade_level: "" });
      load();
    }
  }

  async function handleAssignStudent(e: React.FormEvent) {
    e.preventDefault();
    const cls = classes.find((c) => c.id === selectedClass);
    if (!cls || !selectedStudent) return;
    const { error } = await supabase.from("class_students").upsert(
      {
        class_id: selectedClass,
        student_id: selectedStudent,
        academic_year_id: cls.academic_year_id,
        status: "Aktif",
      },
      { onConflict: "student_id,academic_year_id" }
    );
    if (error) showToast("error", error.message);
    else {
      showToast("success", "Santri berhasil ditempatkan ke kelas.");
      setSelectedStudent("");
      loadMembers(selectedClass);
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="text-lg font-bold text-[#155D3B] mb-4">Buat Kelas / Rombongan Belajar</h2>
        <form onSubmit={handleCreateClass} className="grid grid-cols-1 md:grid-cols-5 gap-3">
          <select required value={form.institution_id} onChange={(e) => setForm({ ...form, institution_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Lembaga --</option>
            {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          <select required value={form.academic_year_id} onChange={(e) => setForm({ ...form, academic_year_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Tahun Ajaran --</option>
            {years.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
          </select>
          <input required placeholder="Nama Kelas (mis. 1 Ula A)" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <input required placeholder="Tingkat (mis. Tingkat 1)" value={form.grade_level} onChange={(e) => setForm({ ...form, grade_level: e.target.value })} className="px-3 py-2 border rounded-lg text-sm" />
          <select value={form.homeroom_teacher_id} onChange={(e) => setForm({ ...form, homeroom_teacher_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Wali Kelas --</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
          </select>
          <div className="md:col-span-5 flex justify-end">
            <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 bg-[#155D3B] text-white rounded-lg text-sm font-semibold">
              <Plus className="w-4 h-4" /> Simpan Kelas
            </button>
          </div>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#155D3B] text-white">
              <tr>
                <th className="px-3 py-3">Kelas</th>
                <th className="px-3 py-3">Tahun</th>
                <th className="px-3 py-3">Wali Kelas</th>
                <th className="px-3 py-3">Santri</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {classes.map((c) => (
                <tr key={String(c.id)} className="hover:bg-[#F3F5F4]">
                  <td className="px-3 py-3 font-semibold">{String(c.name)}</td>
                  <td className="px-3 py-3">{(c.academic_years as { name?: string })?.name}</td>
                  <td className="px-3 py-3">{(c.teachers as { full_name?: string })?.full_name || "-"}</td>
                  <td className="px-3 py-3">
                    <button
                      onClick={() => loadMembers(String(c.id))}
                      className="px-2.5 py-1 bg-[#E9F4EC] text-[#155D3B] rounded text-xs font-semibold"
                    >
                      Kelola Santri
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="bg-white rounded-xl p-5 border border-gray-200">
          <h3 className="font-bold text-[#155D3B] mb-3">Anggota Santri Kelas</h3>
          {!selectedClass ? (
            <p className="text-sm text-[#526259]">Pilih tombol &ldquo;Kelola Santri&rdquo; pada salah satu kelas.</p>
          ) : (
            <div className="space-y-4">
              <form onSubmit={handleAssignStudent} className="flex gap-2">
                <select required value={selectedStudent} onChange={(e) => setSelectedStudent(e.target.value)} className="flex-1 px-3 py-2 border rounded-lg text-sm">
                  <option value="">-- Pilih Santri untuk Dimasukkan / Dipindah --</option>
                  {students.map((s) => <option key={s.id} value={s.id}>{s.nis} - {s.full_name}</option>)}
                </select>
                <button type="submit" className="inline-flex items-center gap-1 px-3 py-2 bg-[#155D3B] text-white rounded-lg text-sm">
                  <UserPlus className="w-4 h-4" /> Masukkan
                </button>
              </form>
              <div className="divide-y border rounded-lg">
                {classMembers.map((m) => {
                  const st = m.students as { nis?: string; full_name?: string };
                  return (
                    <div key={String(m.id)} className="px-3 py-2 text-sm flex justify-between">
                      <span>{st?.full_name}</span>
                      <span className="text-xs text-[#526259]">{st?.nis}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
