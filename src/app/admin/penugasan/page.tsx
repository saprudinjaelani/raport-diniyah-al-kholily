"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { Plus, Trash2, Lock, Unlock } from "lucide-react";

export default function PenugasanGuruPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [assignments, setAssignments] = useState<Record<string, unknown>[]>([]);
  const [teachers, setTeachers] = useState<Record<string, string>[]>([]);
  const [institutions, setInstitutions] = useState<Record<string, string>[]>([]);
  const [years, setYears] = useState<Record<string, string>[]>([]);
  const [semesters, setSemesters] = useState<Record<string, string>[]>([]);
  const [classes, setClasses] = useState<Record<string, string>[]>([]);
  const [subjects, setSubjects] = useState<Record<string, string>[]>([]);

  const [form, setForm] = useState({
    teacher_id: "",
    institution_id: "",
    academic_year_id: "",
    semester_id: "",
    class_id: "",
    subject_id: "",
  });

  const load = useCallback(async () => {
    const [a, t, i, y, sem, c, sub] = await Promise.all([
      supabase.from("teacher_assignments").select("*, teachers(full_name), classes(name), subjects(code, name), academic_years(name), semesters(name)"),
      supabase.from("teachers").select("id, full_name").eq("is_active", true).is("deleted_at", null),
      supabase.from("institutions").select("id, name").is("deleted_at", null),
      supabase.from("academic_years").select("id, name"),
      supabase.from("semesters").select("id, name, academic_year_id"),
      supabase.from("classes").select("id, name").is("deleted_at", null),
      supabase.from("subjects").select("id, code, name").is("deleted_at", null),
    ]);
    setAssignments(a.data || []);
    setTeachers(t.data || []);
    setInstitutions(i.data || []);
    setYears(y.data || []);
    setSemesters(sem.data || []);
    setClasses(c.data || []);
    setSubjects(sub.data || []);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleAssign(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("teacher_assignments").insert({
      ...form,
      is_active: true,
      submission_status: "Belum Diisi",
    });
    if (error) showToast("error", error.message);
    else {
      showToast("success", "Penugasan guru berhasil disimpan dan otomatis aktif di Portal Guru.");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200">
        <h2 className="text-lg font-bold text-[#155D3B] mb-4">Penugasan Guru Mengajar</h2>
        <form onSubmit={handleAssign} className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select required value={form.teacher_id} onChange={(e) => setForm({ ...form, teacher_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Pilih Guru --</option>
            {teachers.map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}
          </select>
          <select required value={form.institution_id} onChange={(e) => setForm({ ...form, institution_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Pilih Lembaga --</option>
            {institutions.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </select>
          <select required value={form.academic_year_id} onChange={(e) => setForm({ ...form, academic_year_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Pilih Tahun Ajaran --</option>
            {years.map((y) => <option key={y.id} value={y.id}>{y.name}</option>)}
          </select>
          <select required value={form.semester_id} onChange={(e) => setForm({ ...form, semester_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Pilih Semester --</option>
            {semesters.filter((s) => !form.academic_year_id || s.academic_year_id === form.academic_year_id).map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
          <select required value={form.class_id} onChange={(e) => setForm({ ...form, class_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Pilih Kelas --</option>
            {classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select required value={form.subject_id} onChange={(e) => setForm({ ...form, subject_id: e.target.value })} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Pilih Mata Pelajaran --</option>
            {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} - {s.name}</option>)}
          </select>
          <div className="md:col-span-3 flex justify-end">
            <button type="submit" className="inline-flex items-center gap-2 px-4 py-2 bg-[#155D3B] text-white rounded-lg text-sm font-semibold">
              <Plus className="w-4 h-4" /> Tetapkan Penugasan
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-[#155D3B] text-white">
            <tr>
              <th className="px-3 py-3">Guru</th>
              <th className="px-3 py-3">Kelas</th>
              <th className="px-3 py-3">Mata Pelajaran</th>
              <th className="px-3 py-3">Periode</th>
              <th className="px-3 py-3">Status Nilai</th>
              <th className="px-3 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {assignments.map((a) => (
              <tr key={String(a.id)} className="hover:bg-[#F3F5F4]">
                <td className="px-3 py-3 font-medium">{(a.teachers as { full_name?: string })?.full_name}</td>
                <td className="px-3 py-3">{(a.classes as { name?: string })?.name}</td>
                <td className="px-3 py-3">{(a.subjects as { name?: string })?.name}</td>
                <td className="px-3 py-3 text-xs">
                  {(a.academic_years as { name?: string })?.name} - {(a.semesters as { name?: string })?.name}
                </td>
                <td className="px-3 py-3">
                  <span className="px-2 py-0.5 rounded bg-[#E9F4EC] text-[#155D3B] text-xs font-medium">
                    {String(a.submission_status)} {a.is_locked ? "(Terkunci)" : ""}
                  </span>
                </td>
                <td className="px-3 py-3 text-right space-x-2">
                  <button
                    onClick={async () => {
                      await supabase.from("teacher_assignments").update({ is_locked: !a.is_locked }).eq("id", String(a.id));
                      showToast("success", !a.is_locked ? "Penugasan dikunci." : "Kunci dibuka.");
                      load();
                    }}
                    title="Kunci / Buka Kunci Nilai"
                    className="p-1.5 text-[#155D3B] hover:bg-[#E9F4EC] rounded"
                  >
                    {a.is_locked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={async () => {
                      await supabase.from("teacher_assignments").delete().eq("id", String(a.id));
                      showToast("success", "Penugasan dihapus.");
                      load();
                    }}
                    className="p-1.5 text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
