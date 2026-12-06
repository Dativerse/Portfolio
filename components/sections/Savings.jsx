import { savings } from "@/data/site";
import { Section, SectionHeading } from "@/components/ui/Section";

export default function Savings() {
  return (
    <Section id="savings">
      <SectionHeading eyebrow={savings.eyebrow} title={savings.title} body={savings.body} />

      <ul className="mt-10 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {savings.items.map((item) => (
          <li key={item.label} className="flex flex-col rounded-xl border border-line bg-bg p-5">
            <p className="font-mono text-[10px] tracking-[0.14em] text-accent uppercase">{item.label}</p>
            <p className="mt-3 text-[12.5px] leading-relaxed text-fg-2">{item.body}</p>
            <p className="mt-auto pt-4 font-display text-[1.25rem] leading-snug font-medium tracking-[-0.01em]">
              {item.metric}
            </p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
