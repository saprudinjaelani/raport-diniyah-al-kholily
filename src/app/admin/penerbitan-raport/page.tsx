"use client";
import React, { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { CheckSquare } from "lucide-react";

export default function PenerbitanRaportPage() {
  const supabase = createClient();
  const { showToast } = useToast();
  const [classes, setClasses] = useState<Record<string, unknown>[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [members, setMembers] = useState<Record<string, unknown>[]>([]);
  const [activeSem, setActiveSem] = useState<{ id: string; academic_year_id: string } | null>(null);
  const [issuePlace, setIssuePlace] = useState("Lombok Tengah");
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));

  const load = useCallback(async () => {
    const [{ data: cData }, { data: semData }] = await Promise.all([
      supabase.from("classes").select("id, name, institution_id, academic_year_id").is("deleted_at", null),
      supabase.from("semesters").select("id, academic_year_id").eq("is_active", true).maybeSingle(),
    ]);
    setClasses(cData || []);
    if (semData) setActiveSem(semData);
  }, [supabase]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleSelectClass(classId: string) {
    setSelectedClass(classId);
    const { data } = await supabase
      .from("class_students")
      .select("student_id, students(nis, full_name)")
      .eq("class_id", classId);
    setMembers(data || []);
  }

  async function publishStudent(studentId: string) {
    const cls = classes.find((c) => c.id === selectedClass);
    if (!cls || !activeSem) {
      showToast("error", "Pastikan semester aktif telah diatur.");
      return;
    }

    const res = await fetch("/api/raport/publish", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        student_id: studentId,
        class_id: selectedClass,
        institution_id: cls.institution_id,
        academic_year_id: cls.academic_year_id,
        semester_id: activeSem.id,
        issue_place: issuePlace,
        issue_date: issueDate,
      }),
    });
    const data = await res.json();
    if (!res.ok) showToast("error", data.error);
    else showToast("success", "Raport berhasil diterbitkan dan nilai dikunci.");
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200 space-y-4">
        <h2 className="text-lg font-bold text-[#155D3B]">Penerbitan Raport Diniyah</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <select value={selectedClass} onChange={(e) => handleSelectClass(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
            <option value="">-- Pilih Kelas --</option>
            {classes.map((c) => <option key={String(c.id)} value={String(c.id)}>{String(c.name)}</option>)}
          </select>
          <input value={issuePlace} onChange={(e) => setIssuePlace(e.target.value)} placeholder="Tempat Terbit" className="px-3 py-2 border rounded-lg text-sm" />
          <input type="date" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} className="px-3 py-2 border rounded-lg text-sm" />
        </div>
      </div>

      {selectedClass && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-[#155D3B] text-white">
              <tr>
                <th className="px-4 py-3">NIS</th>
                <th className="px-4 py-3">Nama Santri</th>
                <th className="px-4 py-3 text-right">Aksi Penerbitan</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {members.map((m) => {
                const st = m.students as { nis?: string; full_name?: string };
                return (
                  <tr key={String(m.student_id)} className="hover:bg-[#F3F5F4]">
                    <td className="px-4 py-3">{st?.nis}</td>
                    <td className="px-4 py-3 font-medium">{st?.full_name}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => publishStudent(String(m.student_id))}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#155D3B] hover:bg-[#219653] text-white rounded-lg text-xs font-semibold"
                      >
                        <CheckSquare className="w-4 h-4" /> Kunci Nilai & Terbitkan Raport
                      </button>
                    </td>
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
