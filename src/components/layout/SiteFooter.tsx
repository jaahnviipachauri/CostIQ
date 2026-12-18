import Link from "next/link";
import { BRAND } from "@/lib/brand";
import { CATALOG_VERSION } from "@/lib/catalog/models";
import { formatDate } from "@/lib/format";
import { ANALYSE_PATH, NAVIGATION } from "./navigation";

/** A sparse colophon on the desk, under the paper. */
export function SiteFooter() {
  return (
    <footer className="border-t border-hairline px-4 py-10 text-[0.8125rem] text-ink-soft print:hidden sm:px-6 [body:has(.desk-page)_&]:border-transparent">
      <div className="mx-auto grid max-w-[960px] gap-8 sm:grid-cols-[1fr_1fr_1.4fr]">
        <div>
          <p className="font-semibold uppercase text-ink">{BRAND.name}</p>
          <p className="mt-1">{BRAND.tagline}</p>
          <p className="mt-3 font-mono text-[0.75rem]">Prices checked {formatDate(CATALOG_VERSION)}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="space-y-1.5 font-mono">
            <li>
              <Link href={ANALYSE_PATH} className="hover:text-ink hover:underline">New audit</Link>
            </li>
            {NAVIGATION.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-ink hover:underline">{item.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-2">
          <p>
            A free tool from Meterline, a fictional company created for a web development assignment. Meterline sells
            committed LLM capacity and request routing.
          </p>
          <p>
            Form entries stay in your browser unless you make a shareable report, which stores figures but never your description. Plain-English
            descriptions are sent to Anthropic to fill in the form and are not stored.
          </p>
        </div>
      </div>
    </footer>
  );
}
