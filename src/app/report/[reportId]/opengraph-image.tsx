import { ImageResponse } from "next/og";
import { BRAND, BRAND_COLORS, MARK } from "@/lib/brand";
import { formatUsd } from "@/lib/format";
import { reportReference } from "@/lib/report/id";
import { loadReport } from "@/lib/server/load-report";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = `${BRAND.name} LLM cost report`;

/** Figures only. No workload names, so a preview never shows anything more private than the numbers. */
export default async function Image({ params }: { params: Promise<{ reportId: string }> }) {
  const { reportId } = await params;
  const loaded = await loadReport(reportId);
  const report = loaded.state === "found" ? loaded.report : null;
  const saves = report && report.totals.monthlySaving > 0.005;
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: BRAND_COLORS.background, padding: 48 }}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", background: BRAND_COLORS.sheet, border: `1px solid ${BRAND_COLORS.border}`, padding: "48px 56px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <svg width="44" height="44" viewBox={`0 0 ${MARK.size} ${MARK.size}`}>
            <path d={MARK.ring} fill={BRAND_COLORS.text} />
            <rect x={MARK.tail.x} y={MARK.tail.y} width={MARK.tail.size} height={MARK.tail.size} fill={BRAND_COLORS.accent} />
          </svg>
          <div style={{ fontSize: 30, fontWeight: 700, letterSpacing: 2, color: BRAND_COLORS.text }}>{BRAND.name}</div>
          <div style={{ marginLeft: "auto", fontSize: 24, color: BRAND_COLORS.textSoft }}>{report ? reportReference(report.id) : "Report"}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 28 }}>
          <div style={{ display: "flex", height: 2, background: BRAND_COLORS.text }} />
          <div style={{ display: "flex", height: 2, background: BRAND_COLORS.text }} />
        </div>
        <div style={{ fontSize: 60, marginTop: 36, color: BRAND_COLORS.text, lineHeight: 1.1 }}>LLM cost optimisation report</div>
        {report ? (
          <div style={{ display: "flex", gap: 64, marginTop: "auto" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 24, color: BRAND_COLORS.textSoft }}>Spend today, a month</div>
              <div style={{ fontSize: 56, color: BRAND_COLORS.text }}>{formatUsd(report.totals.monthly)}</div>
            </div>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ fontSize: 24, color: BRAND_COLORS.textSoft }}>Estimated saving, a year</div>
              <div style={{ fontSize: 56, color: saves ? BRAND_COLORS.accent : BRAND_COLORS.text }}>
                {saves ? `${formatUsd(report.totals.annualSaving)} (${Math.round(report.totals.savingShare * 100)}%)` : "None found"}
              </div>
            </div>
          </div>
        ) : (
          <div style={{ marginTop: "auto", fontSize: 32, color: BRAND_COLORS.textSoft }}>{BRAND.tagline}</div>
        )}
      </div>
    </div>,
    size,
  );
}
