import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { MobileMenu } from "./MobileMenu";
import { ANALYSE_PATH, NAVIGATION } from "./navigation";

/** A slim strip above the page: on the landing page it sits on the desk, in the app on the workbench. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-hairline bg-workbench print:hidden [body:has(.desk-page)_&]:bg-desk">
      <div className="mx-auto flex h-[52px] max-w-[1200px] items-center justify-between px-4 sm:px-6">
        <Logo />
        <nav aria-label="Main" className="hidden gap-6 font-mono text-[0.8125rem] text-ink-soft md:flex">
          {NAVIGATION.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-ink hover:underline hover:underline-offset-4">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-4 md:flex">
          <span className="text-[0.8125rem] text-ink-soft">Zero-login calculator</span>
          <Link
            href={ANALYSE_PATH}
            className="inline-flex h-8 items-center rounded-sm bg-ink px-3 text-[0.8125rem] font-medium text-paper hover:bg-ink-soft"
          >
            New audit
          </Link>
        </div>
        <MobileMenu />
      </div>
    </header>
  );
}
