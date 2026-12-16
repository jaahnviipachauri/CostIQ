import { Container } from "@/components/ui/Container";

interface SectionProps {
  id?: string;
  title: string;
  intro?: string;
  raised?: boolean;
  children: React.ReactNode;
}

export function Section({ id, title, intro, raised = false, children }: SectionProps) {
  return (
    <section id={id} className={`border-b border-line py-16 sm:py-24 ${raised ? "bg-bg-raised" : ""}`}>
      <Container>
        <h2 className="max-w-2xl text-3xl font-semibold leading-[1.12] tracking-[-0.025em] sm:text-[2.5rem]">{title}</h2>
        {intro && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-text-soft">{intro}</p>}
        <div className="mt-10 sm:mt-14">{children}</div>
      </Container>
    </section>
  );
}
