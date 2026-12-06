import { audience } from "@/data/site";
import { Section, SectionHeading } from "@/components/ui/Section";

export default function WhoIHelp() {
  return (
    <Section id="who-i-help">
      <SectionHeading eyebrow={audience.eyebrow} title={audience.title} body={audience.body} titleClassName="max-w-[14em]" />

      <ol className="mt-10 grid overflow-hidden rounded-xl border border-line sm:grid-cols-2 lg:grid-cols-4">
        {audience.items.map((item, i) => (
          <li
            key={item.title}
            className={`border-line p-6 max-sm:not-first:border-t sm:max-lg:nth-[n+3]:border-t sm:max-lg:even:border-l lg:not-first:border-l ${
              item.highlight ? "bg-surface" : "bg-bg"
            }`}
          >
            <p className={`font-mono text-[10px] tracking-[0.14em] uppercase ${item.highlight ? "text-accent" : "text-muted"}`}>
              Scale {i + 1}
            </p>
            <h3 className="mt-2.5 font-display text-[1.125rem] font-semibold">{item.title}</h3>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-fg-2">{item.body}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
