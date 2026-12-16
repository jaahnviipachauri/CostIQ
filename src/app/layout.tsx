import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Downshift",
  description: "Find out what your LLM workload costs, and what it could cost.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
