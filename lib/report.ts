import { jsPDF } from "jspdf";

import { formatDate, formatPKR } from "@/lib/utils";
import type { CostEstimate } from "@/types";

export interface ReportMeta {
  fromCity: string;
  toCity: string;
  moveType: string;
  moveDate: string;
  distanceKm: number;
  estimate: CostEstimate;
  planMarkdown: string;
}

/** Plain-text summary, also used for WhatsApp sharing. */
export function buildShareText(meta: ReportMeta) {
  const { estimate } = meta;
  const lines = estimate.breakdown
    .filter((l) => l.amount > 0)
    .map((l) => `• ${l.label}: ${formatPKR(l.amount)}`)
    .join("\n");

  return [
    `*ShiftSaathi — Move Estimate*`,
    ``,
    `Route: ${meta.fromCity} → ${meta.toCity}`,
    `Type: ${meta.moveType}`,
    `Distance: ~${Math.round(meta.distanceKm)} km`,
    `Date: ${formatDate(meta.moveDate)}`,
    ``,
    `*Estimated Cost: ${formatPKR(estimate.total)}*`,
    `Range: ${formatPKR(estimate.low)} – ${formatPKR(estimate.high)}`,
    ``,
    `*Breakdown*`,
    lines,
    ``,
    `Plan your move free at ShiftSaathi.`,
  ].join("\n");
}

export function buildWhatsAppShareUrl(meta: ReportMeta) {
  return `https://wa.me/?text=${encodeURIComponent(buildShareText(meta))}`;
}

export function openWhatsAppShare(meta: ReportMeta) {
  const url = buildWhatsAppShareUrl(meta);
  if (typeof window !== "undefined") window.open(url, "_blank", "noopener,noreferrer");
}

/** Generate and download a clean multi-page PDF of the estimate + plan. */
export function downloadEstimatePdf(meta: ReportMeta) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  const writeLines = (text: string, size: number, style: "normal" | "bold", color: [number, number, number]) => {
    doc.setFontSize(size);
    doc.setFont("helvetica", style);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth) as string[];
    lines.forEach((line) => {
      ensureSpace(size * 1.4);
      doc.text(line, margin, y);
      y += size * 1.4;
    });
  };

  // Header
  doc.setFillColor(245, 166, 35);
  doc.rect(0, 0, pageWidth, 8, "F");
  doc.setTextColor(22, 32, 50);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text("ShiftSaathi", margin, y + 10);
  y += 34;
  doc.setTextColor(120, 120, 120);
  doc.setFontSize(11);
  doc.setFont("helvetica", "normal");
  doc.text("AI Moving Cost Estimate & Plan", margin, y);
  y += 26;

  writeLines(`${meta.fromCity}  →  ${meta.toCity}`, 16, "bold", [20, 20, 20]);
  y += 2;
  writeLines(
    `${meta.moveType}  ·  ~${Math.round(meta.distanceKm)} km  ·  ${formatDate(meta.moveDate)}`,
    11,
    "normal",
    [90, 90, 90]
  );
  y += 12;

  // Total box
  ensureSpace(70);
  doc.setDrawColor(220, 220, 220);
  doc.setFillColor(244, 250, 248);
  doc.roundedRect(margin, y, maxWidth, 62, 8, 8, "FD");
  doc.setTextColor(90, 90, 90);
  doc.setFontSize(10);
  doc.text("Estimated Total", margin + 16, y + 22);
  doc.setTextColor(30, 110, 74);
  doc.setFontSize(22);
  doc.setFont("helvetica", "bold");
  doc.text(formatPKR(meta.estimate.total), margin + 16, y + 48);
  doc.setTextColor(90, 90, 90);
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(
    `Range: ${formatPKR(meta.estimate.low)} - ${formatPKR(meta.estimate.high)}`,
    margin + 250,
    y + 48
  );
  y += 86;

  // Breakdown
  writeLines("Cost Breakdown", 14, "bold", [20, 20, 20]);
  y += 4;
  meta.estimate.breakdown.forEach((line) => {
    ensureSpace(20);
    doc.setFontSize(11);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(60, 60, 60);
    doc.text(line.label, margin, y);
    doc.setFont("helvetica", "bold");
    doc.setTextColor(20, 20, 20);
    const value = line.amount > 0 ? formatPKR(line.amount) : "—";
    doc.text(value, pageWidth - margin, y, { align: "right" });
    y += 6;
    doc.setDrawColor(235, 235, 235);
    doc.line(margin, y, pageWidth - margin, y);
    y += 14;
  });
  y += 10;

  if (meta.estimate.summary) {
    writeLines(meta.estimate.summary, 11, "normal", [70, 70, 70]);
    y += 14;
  }

  // Factors
  if (meta.estimate.factors.length > 0) {
    writeLines("Factors Affecting the Cost", 14, "bold", [20, 20, 20]);
    y += 4;
    meta.estimate.factors.forEach((f) => {
      writeLines(`•  ${f.label} — ${f.note}`, 11, "normal", [70, 70, 70]);
    });
    y += 12;
  }

  // Plan
  const planLines = meta.planMarkdown.split("\n");
  planLines.forEach((raw) => {
    const line = raw.trim();
    if (!line) {
      y += 8;
      return;
    }
    if (line.startsWith("### ")) {
      writeLines(line.replace(/^###\s+/, ""), 12, "bold", [20, 20, 20]);
    } else if (line.startsWith("## ")) {
      y += 8;
      writeLines(line.replace(/^##\s+/, ""), 14, "bold", [22, 32, 50]);
    } else if (line.startsWith("# ")) {
      writeLines(line.replace(/^#\s+/, ""), 17, "bold", [20, 20, 20]);
    } else if (line.startsWith("- ")) {
      writeLines(`•  ${line.replace(/^-\s+/, "").replace(/\*\*/g, "")}`, 11, "normal", [70, 70, 70]);
    } else {
      writeLines(line.replace(/\*\*/g, ""), 11, "normal", [70, 70, 70]);
    }
  });

  y += 14;
  writeLines(
    "Note: Figures are illustrative Pakistani market estimates — not a binding quotation. Confirm final terms in writing.",
    9,
    "normal",
    [120, 120, 120]
  );

  doc.save(`ShiftSaathi-${meta.fromCity}-to-${meta.toCity}.pdf`);
}
