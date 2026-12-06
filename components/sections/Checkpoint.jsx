import { checkpoint } from "@/data/site";
import { Section, SectionHeading } from "@/components/ui/Section";

export default function Checkpoint() {
  return (
    <Section id="checkpoint">
      <div className="grid gap-10 md:grid-cols-[1fr_1fr] md:gap-12">
        <SectionHeading eyebrow={checkpoint.eyebrow} title={checkpoint.title} body={checkpoint.body} />

        <ul className="grid gap-2.5 sm:grid-cols-2">
          {checkpoint.items.map((item) => (
            <li
              key={item.title}
              className="rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-strong"
            >
              <h3 className="font-display text-[15px] font-semibold">{item.title}</h3>
              <p className="mt-2.5 text-[12.5px] leading-relaxed text-fg-2">{item.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
