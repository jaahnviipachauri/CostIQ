import { ImageResponse } from "next/og";
import { BRAND_COLORS, MARK } from "@/lib/brand";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: BRAND_COLORS.background,
      }}
    >
      <svg width="124" height="124" viewBox={`0 0 ${MARK.size} ${MARK.size}`}>
        <path d={MARK.ring} fill={BRAND_COLORS.text} />
        <rect x={MARK.tail.x} y={MARK.tail.y} width={MARK.tail.size} height={MARK.tail.size} fill={BRAND_COLORS.accent} />
      </svg>
    </div>,
    size,
  );
}
