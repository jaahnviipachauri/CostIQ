import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { BrandMark } from "./BrandMark";

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label={`${BRAND.name} home`}>
      <BrandMark className="size-6" />
      <span className="text-[1.0625rem] font-semibold tracking-[0.04em]">{BRAND.name}</span>
    </Link>
  );
}
