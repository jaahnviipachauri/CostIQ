import Link from "next/link";
import { BrandMark } from "@/components/brand/BrandMark";
import { Container } from "@/components/ui/Container";
import { BRAND } from "@/lib/brand";
import { ANALYSE_PATH, NAVIGATION } from "./navigation";

export function SiteFooter() {
  return (
    <footer className="border-t border-line py-12 text-[0.9375rem] text-text-soft">
      <Container className="grid gap-10 sm:grid-cols-[1.4fr_1fr_1.4fr]">
        <div>
          <p className="flex items-center gap-2.5 font-semibold tracking-[0.04em] text-text">
            <BrandMark className="size-5" />
            {BRAND.name}
          </p>
          <p className="mt-3">{BRAND.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="space-y-2.5">
            <li>
              <Link href={ANALYSE_PATH} className="hover:text-text">Analyse a workload</Link>
            </li>
            {NAVIGATION.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-text">{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-3">
          <p>
            A free tool from Meterline, a fictional company created for a web development assignment. Meterline sells
            committed LLM capacity and request routing.
          </p>
          <p>The privacy policy and terms are still being written, so there is nothing to link to yet.</p>
        </div>
      </Container>
    </footer>
  );
}
