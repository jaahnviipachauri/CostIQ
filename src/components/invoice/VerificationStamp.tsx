/** The red rubber stamp. Tilted by 2°, the only rotation on the sheet besides the memo. */
export function VerificationStamp({ lines }: { lines: string[] }) {
  return (
    <div
      className="inline-block -rotate-2 border-2 border-redline px-4 py-2.5 text-center font-mono text-redline select-none"
      aria-label={lines.join(". ")}
      role="img"
    >
      {lines.map((line, index) => (
        <p key={line} className={index === 0 ? "text-[0.8125rem] font-semibold tracking-[0.14em]" : "mt-1 text-[0.6875rem] tracking-[0.1em]"}>
          {line}
        </p>
      ))}
    </div>
  );
}
