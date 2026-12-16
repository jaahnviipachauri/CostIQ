import Link from "next/link";

const STYLES = {
  primary: "bg-accent text-bg hover:bg-accent-soft",
  secondary: "border border-control text-text hover:border-text",
} as const;

interface ButtonLinkProps {
  href: string;
  variant?: keyof typeof STYLES;
  children: React.ReactNode;
}

export function ButtonLink({ href, variant = "primary", children }: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center justify-center rounded-md px-5 font-medium transition-colors ${STYLES[variant]}`}
    >
      {children}
    </Link>
  );
}
