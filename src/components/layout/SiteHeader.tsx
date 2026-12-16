import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { Container } from "@/components/ui/Container";
import { MobileMenu } from "./MobileMenu";
import { ANALYSE_PATH, NAVIGATION } from "./navigation";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/95">
      <Container className="flex h-16 items-center justify-between">
        <Logo />
        <nav aria-label="Main" className="hidden gap-7 text-[0.9375rem] text-text-soft md:flex">
          {NAVIGATION.map((item) => (
            <Link key={item.href} href={item.href} className="transition-colors hover:text-text">
              {item.label}
            </Link>
          ))}
        </nav>
        <Link href={ANALYSE_PATH} className="hidden text-[0.9375rem] font-medium text-accent hover:text-accent-soft md:block">
          How much could I save?
        </Link>
        <MobileMenu />
      </Container>
    </header>
  );
}
