import Link from "next/link";

const STYLES = {
  primary: "bg-redline text-paper hover:bg-redline-hover",
  secondary: "border border-ink text-ink hover:bg-ink hover:text-paper",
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
      className={`inline-flex min-h-11 items-center justify-center rounded-sm px-5 font-medium transition-colors ${STYLES[variant]}`}
    >
      {children}
    </Link>
  );
}
