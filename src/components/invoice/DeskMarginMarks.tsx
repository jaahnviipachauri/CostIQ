import { MODELS } from "@/lib/catalog/models";
import { SCORES } from "@/lib/catalog/tiers";

/** The four inks the invoice is printed in, as a press would check them. */
const INKS = ["#141413", "#5a564f", "#8f6012", "#c82a14"];

/** A press registration target and ink swatches, printed in the right margin above the savings ticker. Decorative. */
export function RegistrationStrip() {
  return (
    <div aria-hidden="true" data-print="hide" className="desk-chrome mb-5 hidden items-center gap-2 text-[#787166] xl:flex print:hidden">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="0.75">
        <circle cx="7" cy="7" r="4" />
        <path d="M7 0v14M0 7h14" />
      </svg>
      <span className="flex gap-[3px]">
        {INKS.map((ink) => (
          <span key={ink} className="size-1.5" style={{ backgroundColor: ink }} />
        ))}
      </span>
      <span className="font-mono text-[0.5rem] tracking-[0.14em]">REG · INK SPEC</span>
    </div>
  );
}

/** A drawing's title block, printed on the mat in the lower-right corner of the viewport. Decorative. */
export function TitleBlock() {
  const cells: Array<[string, string]> = [
    ["SHEET", "01 OF 01"],
    ["UNIT", "USD"],
    ["SCALE", "1M TOKENS"],
    ["MATH", "DETERMINISTIC"],
    ["REV", "2026"],
  ];
  return (
    <div
      aria-hidden="true"
      data-print="hide"
      className="desk-chrome pointer-events-none fixed bottom-5 right-4 -z-10 hidden w-52 whitespace-nowrap border border-[#787166] font-mono text-[0.5rem] tracking-[0.06em] text-[#5a564f] opacity-45 xl:block print:hidden"
    >
      <dl className="grid grid-cols-2">
        {cells.map(([label, value], index) => (
          <div
            key={label}
            className={`flex gap-1.5 px-1.5 py-1 ${index % 2 === 0 ? "border-r border-[#787166]" : ""} ${index > 1 ? "border-t border-[#787166]" : ""} ${index === cells.length - 1 ? "col-span-2 border-r-0" : ""}`}
          >
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

const W = 160;
const H = 108;
const PAD = { left: 18, right: 8, top: 8, bottom: 18 };

interface Point {
  id: string;
  price: number;
  quality: number;
}

/** Models with a published intelligence score, plotted by output price (log scale) against that score. */
function catalogPoints(): Point[] {
  return MODELS.filter((model) => !model.retiresOn && SCORES[model.id] !== undefined && model.outputPerM > 0).map((model) => ({
    id: model.id,
    price: model.outputPerM,
    quality: SCORES[model.id]!.intelligence,
  }));
}

/** The cheapest model at each level of quality: walking up in price, keep only points better than every cheaper one. */
function frontier(points: Point[]): Point[] {
  const sorted = [...points].sort((a, b) => a.price - b.price || b.quality - a.quality);
  const kept: Point[] = [];
  for (const point of sorted) {
    if (kept.length === 0 || point.quality > kept[kept.length - 1].quality) kept.push(point);
  }
  return kept;
}

/**
 * A price-quality chart silkscreened onto the cutting mat in the lower-left corner, behind the paper.
 * It plots the real catalogue (output price against the published intelligence score) but is decoration:
 * faint, hidden from screen readers, and never used to rank anything. The rate sheet and the workbench do that.
 * Shown from 1400px wide, the first width where it clears the paper.
 */
export function ParetoMat() {
  const points = catalogPoints();
  if (points.length < 2) return null;

  const logs = points.map((point) => Math.log10(point.price));
  const qualities = points.map((point) => point.quality);
  const [minX, maxX] = [Math.min(...logs), Math.max(...logs)];
  const [minY, maxY] = [Math.min(...qualities), Math.max(...qualities)];
  const x = (price: number) => PAD.left + ((Math.log10(price) - minX) / (maxX - minX || 1)) * (W - PAD.left - PAD.right);
  const y = (quality: number) => H - PAD.bottom - ((quality - minY) / (maxY - minY || 1)) * (H - PAD.top - PAD.bottom);
  const line = frontier(points)
    .map((point) => `${x(point.price).toFixed(1)},${y(point.quality).toFixed(1)}`)
    .join(" ");

  return (
    <svg
      aria-hidden="true"
      data-print="hide"
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      className="desk-chrome pointer-events-none fixed bottom-5 left-4 -z-10 hidden text-[#787166] opacity-[0.28] min-[1400px]:block print:hidden"
      fill="none"
      stroke="currentColor"
    >
      <path d={`M${PAD.left} ${PAD.top}V${H - PAD.bottom}H${W - PAD.right}`} strokeWidth="0.75" />
      {points.map((point) => (
        <circle key={point.id} cx={x(point.price)} cy={y(point.quality)} r="1.5" strokeWidth="0.75" />
      ))}
      <polyline points={line} strokeWidth="0.75" strokeDasharray="3 2" />
      <text x={W - PAD.right} y={H - 5} textAnchor="end" fill="currentColor" stroke="none" className="font-mono" fontSize="7" letterSpacing="0.8">
        $/1M OUT →
      </text>
      <text x={7} y={H - PAD.bottom} fill="currentColor" stroke="none" className="font-mono" fontSize="7" letterSpacing="0.8" transform={`rotate(-90 7 ${H - PAD.bottom})`}>
        QUALITY →
      </text>
    </svg>
  );
}
