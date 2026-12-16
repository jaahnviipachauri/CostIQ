import { MARK } from "@/lib/brand";

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${MARK.size} ${MARK.size}`} className={className} aria-hidden="true">
      <path d={MARK.ring} className="fill-text" />
      <rect x={MARK.tail.x} y={MARK.tail.y} width={MARK.tail.size} height={MARK.tail.size} className="fill-accent" />
    </svg>
  );
}
