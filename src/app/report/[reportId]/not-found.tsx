import { ButtonLink } from "@/components/ui/ButtonLink";

export default function ReportNotFound() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-20">
      <p className="font-mono text-xs text-ink-soft">Report not found</p>
      <h1 className="mt-2 font-serif text-4xl">This report link does not open a report</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-soft">
        Check that the whole link was copied: report links end in a 14-character code. If it is right, the report may not exist on this site.
      </p>
      <div className="mt-8">
        <ButtonLink href="/workload">Run your own analysis</ButtonLink>
      </div>
    </div>
  );
}
