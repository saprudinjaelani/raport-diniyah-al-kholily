import { PredicateRule } from "@/types/database";

export const DEFAULT_PREDICATE_RULES: PredicateRule[] = [
  { grade: "A", min: 90, max: 100, description: "Sangat Baik dalam memahami dan mengamalkan materi" },
  { grade: "B", min: 80, max: 89.99, description: "Baik dalam memahami materi pembelajaran" },
  { grade: "C", min: 70, max: 79.99, description: "Cukup dalam memahami materi pembelajaran" },
  { grade: "D", min: 0, max: 69.99, description: "Perlu bimbingan lebih lanjut dalam memahami materi" },
];

export function calculateFinalGrade(
  tugas: number,
  uts: number,
  uas: number,
  weights: { tugas_weight: number; uts_weight: number; uas_weight: number },
  rules: PredicateRule[] = DEFAULT_PREDICATE_RULES
) {
  const clamp = (v: number) => Math.max(0, Math.min(100, Number(v) || 0));
  const t = clamp(tugas);
  const m = clamp(uts);
  const f = clamp(uas);

  const raw =
    (t * weights.tugas_weight) / 100 +
    (m * weights.uts_weight) / 100 +
    (f * weights.uas_weight) / 100;

  const finalScore = Math.round(raw * 100) / 100;
  const matched =
    rules.find((r) => finalScore >= r.min && finalScore <= r.max) ||
    rules[rules.length - 1];

  return {
    finalScore,
    predicate: matched.grade,
    description: matched.description,
  };
}
