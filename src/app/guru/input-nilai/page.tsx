"use client";
import React, { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/ToastProvider";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { calculateFinalGrade, DEFAULT_PREDICATE_RULES } from "@/utils/gradeCalculator";
import { PredicateRule } from "@/types/database";
import { Save, Send } from "lucide-react";

interface StudentGradeRow {
  student_id: string;
  nis: string;
  full_name: string;
  tugas_score: string;
  uts_score: string;
  uas_score: string;
  final_score: number;
  predicate: string;
  description: string;
  status: string;
}

function InputNilaiContent() {
  const supabase = createClient();
  const searchParams = useSearchParams();
  const { showToast } = useToast();

  const [teacherId, setTeacherId] = useState("");
  const [assignments, setAssignments] = useState<Record<string, unknown>[]>([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState(searchParams.get("assignment") || "");
  const [weights, setWeights] = useState({ tugas_weight: 30, uts_weight: 30, uas_weight: 40 });
  const [rules, setRules] = useState<PredicateRule[]>(DEFAULT_PREDICATE_RULES);
  const [rows, setRows] = useState<StudentGradeRow[]>([]);
  const [search, setSearch] = useState("");
  const [saving, setSaving] = useState(false);
  const [submitModal, setSubmitModal] = useState(false);

  const loadInitial = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: teacher } = await supabase.from("teachers").select("id").eq("user_id", user.id).maybeSingle();
    if (!teacher) return;
    setTeacherId(teacher.id);

    const [{ data: assignData }, { data: compData }] = await Promise.all([
      supabase
        .from("teacher_assignments")
        .select("*, classes(name), subjects(code, name), academic_years(name), semesters(name)")
        .eq("teacher_id", teacher.id)
        .eq("is_active", true),
      supabase.from("assessment_components").select("*").limit(1).maybeSingle(),
    ]);

    setAssignments(assignData || []);
    if (compData) {
      setWeights({
        tugas_weight: Number(compData.tugas_weight),
        uts_weight: Number(compData.uts_weight),
        uas_weight: Number(compData.uas_weight),
      });
      if (Array.isArray(compData.predicate_rules)) setRules(compData.predicate_rules);
    }
  }, [supabase]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const activeAssignment = assignments.find((a) => a.id === selectedAssignmentId);

  const loadStudentsAndGrades = useCallback(async () => {
    if (!activeAssignment) {
      setRows([]);
      return;
    }

    const [{ data: members }, { data: existingGrades }] = await Promise.all([
      supabase
        .from("class_students")
        .select("student_id, students(nis, full_name)")
        .eq("class_id", String(activeAssignment.class_id)),
      supabase
        .from("grades")
        .select("*")
        .eq("class_id", String(activeAssignment.class_id))
        .eq("subject_id", String(activeAssignment.subject_id))
        .eq("academic_year_id", String(activeAssignment.academic_year_id))
        .eq("semester_id", String(activeAssignment.semester_id)),
    ]);

    const gradeMap = new Map((existingGrades || []).map((g) => [g.student_id, g]));

    const built: StudentGradeRow[] = (members || []).map((m) => {
      const st = m.students as unknown as { nis: string; full_name: string };
      const g = gradeMap.get(m.student_id);
      const tVal = g?.tugas_score != null ? String(g.tugas_score) : "";
      const mVal = g?.uts_score != null ? String(g.uts_score) : "";
      const fVal = g?.uas_score != null ? String(g.uas_score) : "";
      const calc = calculateFinalGrade(Number(tVal || 0), Number(mVal || 0), Number(fVal || 0), weights, rules);

      return {
        student_id: m.student_id,
        nis: st.nis,
        full_name: st.full_name,
        tugas_score: tVal,
        uts_score: mVal,
        uas_score: fVal,
        final_score: g?.final_score != null ? Number(g.final_score) : calc.finalScore,
        predicate: g?.predicate || calc.predicate,
        description: g?.description || calc.description,
        status: g?.status || "Draft",
      };
    });

    setRows(built);
  }, [activeAssignment, supabase, weights, rules]);

  useEffect(() => {
    loadStudentsAndGrades();
  }, [loadStudentsAndGrades]);

  function handleScoreChange(studentId: string, field: "tugas_score" | "uts_score" | "uas_score", rawVal: string) {
    if (rawVal !== "" && (Number(rawVal) < 0 || Number(rawVal) > 100 || Number.isNaN(Number(rawVal)))) {
      return;
    }
    setRows((prev) =>
      prev.map((row) => {
        if (row.student_id !== studentId) return row;
        const updated = { ...row, [field]: rawVal };
        const calc = calculateFinalGrade(
          Number(updated.tugas_score || 0),
          Number(updated.uts_score || 0),
          Number(updated.uas_score || 0),
          weights,
          rules
        );
        return {
          ...updated,
          final_score: calc.finalScore,
          predicate: calc.predicate,
          description: calc.description,
        };
      })
    );
  }

  async function persistGrades(finalize: boolean) {
    if (!activeAssignment || !teacherId) return;
    if (activeAssignment.is_locked) {
      showToast("error", "Nilai sudah dikunci oleh Admin dan tidak dapat diubah.");
      return;
    }

    setSaving(true);
    const nextStatus = finalize ? "Menunggu Pemeriksaan" : "Draft";

    const upsertRows = rows.map((r) => ({
      student_id: r.student_id,
      class_id: String(activeAssignment.class_id),
      subject_id: String(activeAssignment.subject_id),
      teacher_id: teacherId,
      academic_year_id: String(activeAssignment.academic_year_id),
      semester_id: String(activeAssignment.semester_id),
      tugas_score: r.tugas_score === "" ? null : Number(r.tugas_score),
      uts_score: r.uts_score === "" ? null : Number(r.uts_score),
      uas_score: r.uas_score === "" ? null : Number(r.uas_score),
      final_score: r.final_score,
      predicate: r.predicate,
      description: r.description,
      status: nextStatus,
    }));

    const { error } = await supabase
      .from("grades")
      .upsert(upsertRows, { onConflict: "student_id,class_id,subject_id,academic_year_id,semester_id" });

    if (error) {
      setSaving(false);
      showToast("error", error.message);
      return;
    }

    await supabase
      .from("teacher_assignments")
      .update({
        submission_status: finalize ? "Menunggu Pemeriksaan" : "Sedang Dikerjakan",
      })
      .eq("id", String(activeAssignment.id));

    setSaving(false);
    setSubmitModal(false);
    showToast(
      "success",
      finalize
        ? "Pengisian nilai diselesaikan dan dikirim ke Admin untuk pemeriksaan."
        : "Nilai berhasil disimpan sebagai draft."
    );
    loadInitial();
  }

  const isLocked = Boolean(activeAssignment?.is_locked);
  const filteredRows = rows.filter(
    (r) => r.full_name.toLowerCase().includes(search.toLowerCase()) || r.nis.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 border border-gray-200 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#155D3B]">Input Nilai Santri</h2>
            <p className="text-xs text-[#526259]">
              Bobot Aktif: Tugas {weights.tugas_weight}% • UTS {weights.uts_weight}% • UAS {weights.uas_weight}%
            </p>
          </div>
          <select
            value={selectedAssignmentId}
            onChange={(e) => setSelectedAssignmentId(e.target.value)}
            className="px-3.5 py-2 border border-gray-300 rounded-lg text-sm min-w-[280px]"
          >
            <option value="">-- Pilih Kelas & Mata Pelajaran --</option>
            {assignments.map((a) => (
              <option key={String(a.id)} value={String(a.id)}>
                {(a.classes as { name?: string })?.name} — {(a.subjects as { name?: string })?.name}
              </option>
            ))}
          </select>
        </div>

        {isLocked && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-amber-800 text-xs font-medium">
            Nilai pada penugasan ini telah dikunci oleh Admin. Perubahan tidak diizinkan.
          </div>
        )}
      </div>

      {activeAssignment && (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="p-4 border-b flex flex-wrap items-center justify-between gap-3">
            <input
              placeholder="Cari NIS atau Nama Santri..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3 py-2 border rounded-lg text-sm w-64"
            />
            {!isLocked && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => persistGrades(false)}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 border border-[#155D3B] text-[#155D3B] hover:bg-[#E9F4EC] rounded-lg text-sm font-semibold"
                >
                  <Save className="w-4 h-4" /> Simpan Draft
                </button>
                <button
                  onClick={() => setSubmitModal(true)}
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#155D3B] hover:bg-[#219653] text-white rounded-lg text-sm font-semibold"
                >
                  <Send className="w-4 h-4" /> Selesaikan Pengisian
                </button>
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-[#155D3B] text-white">
                <tr>
                  <th className="px-3 py-3">No</th>
                  <th className="px-3 py-3">NIS</th>
                  <th className="px-3 py-3">Nama Santri</th>
                  <th className="px-3 py-3 w-28">Tugas (0-100)</th>
                  <th className="px-3 py-3 w-28">UTS (0-100)</th>
                  <th className="px-3 py-3 w-28">UAS (0-100)</th>
                  <th className="px-3 py-3">Nilai Akhir</th>
                  <th className="px-3 py-3">Predikat</th>
                  <th className="px-3 py-3">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filteredRows.map((r, i) => (
                  <tr key={r.student_id} className="hover:bg-[#F3F5F4]">
                    <td className="px-3 py-2.5">{i + 1}</td>
                    <td className="px-3 py-2.5">{r.nis}</td>
                    <td className="px-3 py-2.5 font-medium">{r.full_name}</td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="0.01"
                        disabled={isLocked}
                        value={r.tugas_score}
                        onChange={(e) => handleScoreChange(r.student_id, "tugas_score", e.target.value)}
                        className="w-24 px-2 py-1.5 border rounded text-center"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="0.01"
                        disabled={isLocked}
                        value={r.uts_score}
                        onChange={(e) => handleScoreChange(r.student_id, "uts_score", e.target.value)}
                        className="w-24 px-2 py-1.5 border rounded text-center"
                      />
                    </td>
                    <td className="px-3 py-2.5">
                      <input
                        type="number"
                        min={0}
                        max={100}
                        step="0.01"
                        disabled={isLocked}
                        value={r.uas_score}
                        onChange={(e) => handleScoreChange(r.student_id, "uas_score", e.target.value)}
                        className="w-24 px-2 py-1.5 border rounded text-center"
                      />
                    </td>
                    <td className="px-3 py-2.5 font-bold text-[#155D3B]">{r.final_score.toFixed(2)}</td>
                    <td className="px-3 py-2.5 font-bold">{r.predicate}</td>
                    <td className="px-3 py-2.5 text-xs text-[#526259]">{r.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmModal
        open={submitModal}
        danger={false}
        title="Selesaikan Pengisian Nilai"
        description="Status nilai akan diubah menjadi Menunggu Pemeriksaan oleh Admin Yayasan. Pastikan seluruh nilai sudah benar."
        confirmLabel="Ya, Kirim ke Admin"
        loading={saving}
        onConfirm={() => persistGrades(true)}
        onCancel={() => setSubmitModal(false)}
      />
    </div>
  );
}

export default function GuruInputNilaiPage() {
  return (
    <Suspense fallback={<div className="p-6 bg-white rounded-xl">Memuat formulir nilai...</div>}>
      <InputNilaiContent />
    </Suspense>
  );
}
