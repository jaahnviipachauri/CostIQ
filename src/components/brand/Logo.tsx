import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { BrandMark } from "./BrandMark";

export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5" aria-label={`${BRAND.name} home`}>
      <BrandMark className="size-5" />
      <span className="text-[0.9375rem] font-semibold uppercase tracking-[0.02em]">
        {BRAND.name}
        <span aria-hidden="true" className="ml-px inline-block size-[5px] bg-redline align-baseline" />
      </span>
    </Link>
  );
}
