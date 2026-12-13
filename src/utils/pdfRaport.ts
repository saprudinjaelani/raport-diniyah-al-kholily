import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Foundation } from "@/types/database";

export interface RaportPrintPayload {
  foundation: Foundation;
  institutionName: string;
  headmasterName: string;
  homeroomTeacherName: string;
  academicYear: string;
  semester: string;
  student: {
    full_name: string;
    nis: string;
    class_name: string;
  };
  grades: Array<{
    subject_code: string;
    subject_name: string;
    final_score: number;
    predicate: string;
    description: string;
  }>;
  attendance: {
    sick_days: number;
    permission_days: number;
    absent_days: number;
  };
  homeroomNote: string;
  issuePlace: string;
  issueDate: string;
}

export function generateRaportPDF(data: RaportPrintPayload, mode: "download" | "bloburl" = "download") {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Kop Resmi Yayasan
  doc.setDrawColor(21, 93, 59);
  doc.setLineWidth(0.8);
  doc.rect(10, 10, pageWidth - 20, 277);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.setTextColor(21, 93, 59);
  doc.text(data.foundation.foundation_name || "YAYASAN PONDOK PESANTREN AL-KHOLILY", pageWidth / 2, 20, { align: "center" });

  doc.setFontSize(11);
  doc.setTextColor(33, 150, 83);
  doc.text(data.institutionName.toUpperCase(), pageWidth / 2, 26, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(82, 98, 89);
  const fullAddr = [
    data.foundation.address,
    data.foundation.village,
    data.foundation.district,
    data.foundation.regency,
    data.foundation.province,
  ].filter(Boolean).join(", ");
  doc.text(fullAddr || "Alamat Yayasan Pondok Pesantren Al-Kholily", pageWidth / 2, 31, { align: "center" });

  doc.setLineWidth(0.6);
  doc.line(15, 35, pageWidth - 15, 35);
  doc.setLineWidth(0.2);
  doc.line(15, 36.2, pageWidth - 15, 36.2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(12);
  doc.setTextColor(20, 20, 20);
  doc.text("LAPORAN HASIL BELAJAR SANTRI (RAPORT DINIYAH)", pageWidth / 2, 44, { align: "center" });

  // Identitas Santri
  doc.setFontSize(9.5);
  doc.setFont("helvetica", "normal");
  doc.text(`Nama Santri   : ${data.student.full_name}`, 16, 53);
  doc.text(`NIS                 : ${data.student.nis}`, 16, 59);
  doc.text(`Kelas              : ${data.student.class_name}`, 16, 65);

  doc.text(`Tahun Ajaran  : ${data.academicYear}`, 120, 53);
  doc.text(`Semester         : ${data.semester}`, 120, 59);
  doc.text(`Lembaga         : ${data.institutionName}`, 120, 65);

  // Tabel Nilai
  autoTable(doc, {
    startY: 72,
    margin: { left: 15, right: 15 },
    head: [["No", "Kode", "Mata Pelajaran", "Nilai Akhir", "Predikat", "Deskripsi Capaian"]],
    body: data.grades.map((g, i) => [
      i + 1,
      g.subject_code,
      g.subject_name,
      Number(g.final_score).toFixed(2),
      g.predicate,
      g.description || "-",
    ]),
    headStyles: { fillColor: [21, 93, 59], textColor: 255, fontSize: 9 },
    bodyStyles: { fontSize: 8.5, textColor: 30 },
    columnStyles: {
      0: { cellWidth: 10, halign: "center" },
      1: { cellWidth: 16, halign: "center" },
      2: { cellWidth: 48 },
      3: { cellWidth: 22, halign: "center" },
      4: { cellWidth: 18, halign: "center" },
      5: { cellWidth: "auto" },
    },
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

  // Tabel Absensi
  autoTable(doc, {
    startY: finalY,
    margin: { left: 15, right: 110 },
    head: [["Ketidakhadiran", "Jumlah"]],
    body: [
      ["Sakit", `${data.attendance.sick_days} hari`],
      ["Izin", `${data.attendance.permission_days} hari`],
      ["Tanpa Keterangan", `${data.attendance.absent_days} hari`],
    ],
    headStyles: { fillColor: [33, 150, 83], textColor: 255, fontSize: 8.5 },
    bodyStyles: { fontSize: 8.5 },
  });

  const afterAbsensiY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // Catatan Wali Kelas
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("Catatan Wali Kelas:", 15, afterAbsensiY);
  doc.setDrawColor(180, 180, 180);
  doc.rect(15, afterAbsensiY + 2, pageWidth - 30, 18);
  doc.setFont("helvetica", "normal");
  doc.text(data.homeroomNote || "Terus tingkatkan semangat belajar dan akhlakul karimah.", 18, afterAbsensiY + 8, {
    maxWidth: pageWidth - 36,
  });

  // Tanda Tangan
  const signY = afterAbsensiY + 30;
  doc.text("Mengetahui,", 25, signY);
  doc.text("Orang Tua / Wali Santri", 25, signY + 5);
  doc.text("(..........................................)", 22, signY + 26);

  doc.text(`${data.issuePlace}, ${data.issueDate}`, 130, signY);
  doc.text("Wali Kelas,", 130, signY + 5);
  doc.setFont("helvetica", "bold");
  doc.text(data.homeroomTeacherName || "..........................................", 130, signY + 26);

  doc.setFont("helvetica", "normal");
  doc.text("Mengetahui,", pageWidth / 2, signY + 34, { align: "center" });
  doc.text("Kepala Lembaga Diniyah", pageWidth / 2, signY + 39, { align: "center" });
  doc.setFont("helvetica", "bold");
  doc.text(data.headmasterName || "..........................................", pageWidth / 2, signY + 58, { align: "center" });

  if (mode === "bloburl") {
    return doc.output("bloburl");
  }
  doc.save(`RAPORT-${data.student.nis}-${data.student.full_name}.pdf`);
}
