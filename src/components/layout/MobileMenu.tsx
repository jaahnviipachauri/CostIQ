"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { ANALYSE_PATH, NAVIGATION } from "./navigation";

export function MobileMenu() {
  const menu = useRef<HTMLDetailsElement>(null);
  const close = () => menu.current?.removeAttribute("open");

  return (
    <details
      ref={menu}
      className="group md:hidden"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        close();
        menu.current?.querySelector("summary")?.focus();
      }}
    >
      <summary className="-mr-2 flex size-11 cursor-pointer list-none items-center justify-center" aria-label="Menu">
        <Menu className="size-5 group-open:hidden" aria-hidden="true" />
        <X className="hidden size-5 group-open:block" aria-hidden="true" />
      </summary>
      <nav aria-label="Main" className="absolute inset-x-0 top-full border-b border-hairline bg-paper px-5 pb-5 pt-2">
        {NAVIGATION.map((item) => (
          <Link key={item.href} href={item.href} onClick={close} className="block border-b border-rule py-3.5 font-mono text-sm">
            {item.label}
          </Link>
        ))}
        <Link href={ANALYSE_PATH} onClick={close} className="block pt-4 font-medium text-accent">
          New audit
        </Link>
      </nav>
    </details>
  );
}
