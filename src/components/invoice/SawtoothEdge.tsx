/** The torn edge of the paper, cut into the desk with a repeating zigzag. Decorative. */
export function SawtoothEdge({ side }: { side: "top" | "bottom" }) {
  const angle = side === "top" ? ["135deg", "225deg"] : ["45deg", "-45deg"];
  return (
    <div
      aria-hidden="true"
      className="desk-chrome h-[9px] w-full print:hidden"
      style={{
        backgroundImage: `linear-gradient(${angle[0]}, var(--color-paper) 6px, transparent 0), linear-gradient(${angle[1]}, var(--color-paper) 6px, transparent 0)`,
        backgroundSize: "12px 12px",
        backgroundRepeat: "repeat-x",
        backgroundPosition: side === "top" ? "left bottom" : "left top",
      }}
    />
  );
}
