import { PrintWipe } from "@/components/motion/PrintWipe";
import { code128Bars } from "@/lib/barcode/code128";

/** A Code 128 barcode drawn as plain SVG bars, with the encoded text printed below it. */
export function BarcodeSvg({
  value,
  height = 44,
}: {
  value: string;
  height?: number;
}) {
  const { bars, modules } = code128Bars(value);
  const quiet = 10;
  return (
    <figure className="inline-block">
      <PrintWipe>
        <svg
          role="img"
          aria-label={`Barcode for ${value}`}
          viewBox={`0 0 ${modules + quiet * 2} ${height}`}
          className="h-11 w-auto"
          shapeRendering="crispEdges"
        >
          {bars.map((bar) => (
            <rect
              key={bar.x}
              x={bar.x + quiet}
              y={0}
              width={bar.width}
              height={height}
              className="fill-ink"
            />
          ))}
        </svg>
      </PrintWipe>
      <figcaption className="mt-1 text-center font-mono text-[0.6875rem] tracking-[0.2em] text-ink-soft">
        {value}
      </figcaption>
    </figure>
  );
}
