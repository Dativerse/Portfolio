import { howItWorks } from "@/data/site";
import { Section, SectionHeading } from "@/components/ui/Section";

export default function HowItWorks() {
  return (
    <Section id="how-it-works">
      <div className="grid gap-10 md:grid-cols-[2fr_3fr] md:gap-12">
        <div>
          <SectionHeading eyebrow={howItWorks.eyebrow} title={howItWorks.title} size="md" titleClassName="max-w-[12em]" />
          <ul className="mt-6 flex flex-wrap gap-2" aria-label="Stack">
            {howItWorks.stack.map((tech) => (
              <li key={tech} className="rounded border border-line-strong px-2 py-1 font-mono text-[10.5px] text-fg-2">
                {tech}
              </li>
            ))}
            <li className="rounded border border-accent/60 px-2 py-1 font-mono text-[10.5px] text-fg">
              {howItWorks.stackExtra}
            </li>
          </ul>
        </div>

        <ol className="divide-y divide-line">
          {howItWorks.steps.map((step, i) => (
            <li key={step.title} className="flex gap-5 py-5 first:pt-0">
              <span className="pt-0.5 font-mono text-[11px] text-accent">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-display text-[15px] font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-fg-2">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
