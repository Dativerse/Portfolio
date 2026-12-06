import { hero } from "@/data/site";
import Button from "@/components/ui/Button";
import BookCallButton from "@/components/ui/BookCallButton";
import Collaboration from "./Collaboration";

export default function Hero() {
  return (
    <section className="container-page pt-14 pb-20 md:pt-20 md:pb-24">
      <p className="font-mono text-[12px] text-accent">{hero.eyebrow}</p>

      {/* max-w in em keeps the design's line breaks at every font size */}
      <h1 className="mt-5 max-w-[9.6em] font-display text-[clamp(2.75rem,8.5vw,5.25rem)] leading-[1.02] font-semibold tracking-[-0.035em]">
        <span className="block text-fg">{hero.headline}</span>
        <span className="block text-muted">{hero.headlineMuted}</span>
      </h1>

      <p className="mt-6 max-w-[30rem] text-[15px] leading-relaxed text-fg-2">{hero.intro}</p>

      <div className="mt-8 flex flex-wrap gap-3">
        <BookCallButton>Get a savings estimate</BookCallButton>
        <Button href="#checkpoint" variant="ghost">
          See the work
        </Button>
      </div>

      <Collaboration className="mt-14" />
    </section>
  );
}
