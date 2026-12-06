import { watch } from "@/data/site";
import { Section } from "@/components/ui/Section";
import CheckpointShort from "@/components/short/CheckpointShort";

export default function Watch() {
  const seconds = Math.round(watch.scenes.reduce((sum, s) => sum + s.duration, 0) / 1000);
  const length = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

  return (
    <Section id="watch">
      <CheckpointShort scenes={watch.scenes} label={watch.title}>
        <p className="eyebrow mb-3">
          {watch.eyebrow} · {length}
        </p>
        <h2 className="max-w-[16ch] font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.02em] text-balance md:text-[2.125rem]">
          {watch.title}
        </h2>
        <p className="mt-4 max-w-[24rem] text-[14px] leading-relaxed text-fg-2">{watch.body}</p>
      </CheckpointShort>
    </Section>
  );
}
