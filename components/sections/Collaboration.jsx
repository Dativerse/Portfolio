import { collaboration } from "@/data/site";
import { ArrowRightIcon, BriefcaseIcon, KeyIcon, LogoMark, PlusIcon, WrenchIcon } from "@/components/ui/Icons";

function CardLabel({ icon, label, accent = false, solid = false }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`grid size-8 place-items-center rounded-md ${
          solid ? "bg-accent text-accent-ink" : "bg-surface-2 text-fg-2"
        }`}
      >
        {icon}
      </span>
      <span className={`font-mono text-[10px] uppercase tracking-[0.14em] ${accent ? "text-accent" : "text-muted"}`}>
        {label}
      </span>
    </div>
  );
}

const cardTitle = "mt-5 font-display text-[1.25rem] leading-tight font-semibold tracking-[-0.01em]";

/** "You + Me → Result" diagram under the hero. */
export default function Collaboration({ className = "" }) {
  const { you, me, result, ownership } = collaboration;

  return (
    <div className={`rounded-2xl border border-line bg-panel p-4 sm:p-6 ${className}`}>
      <h2 className="sr-only">How we work together</h2>
      <div className="grid items-center gap-3 md:grid-cols-[5fr_auto_6fr_auto] md:gap-4">
        <article className="h-full rounded-xl border border-line bg-surface p-5 sm:p-6">
          <CardLabel icon={<BriefcaseIcon size={15} />} label={you.label} />
          <h3 className={cardTitle}>{you.title}</h3>
          <p className="mt-3 max-w-[24rem] text-[13px] leading-relaxed text-fg-2">{you.body}</p>
        </article>

        <PlusIcon size={16} className="mx-auto text-muted" />

        <article className="h-full rounded-xl border border-line bg-surface p-5 sm:p-6">
          <CardLabel icon={<WrenchIcon size={15} />} label={me.label} accent />
          <h3 className={cardTitle}>{me.title}</h3>
          <p className="mt-3 text-[13px] leading-relaxed text-fg-2">{me.body}</p>
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="What I take on">
            {me.tasks.map((task, i) => (
              <li
                key={task}
                className={`rounded-full border px-3 py-1 text-[12px] transition-colors ${
                  i === 0
                    ? "border-accent/70 text-fg"
                    : "border-line-strong text-fg-2 hover:border-accent/50 hover:text-fg"
                }`}
              >
                {task}
              </li>
            ))}
          </ul>
        </article>

        <ArrowRightIcon size={20} className="mx-auto rotate-90 text-accent md:rotate-0" />
      </div>

      <article className="mt-3 rounded-xl border border-accent/80 bg-bg p-6 shadow-[0_0_0_4px_rgba(61,221,151,0.04)] md:mt-4">
        <CardLabel icon={<LogoMark size={16} />} label={result.label} accent solid />
        <h3 className={cardTitle}>{result.title}</h3>
        <ul className="mt-3 space-y-1.5 text-[13px] text-fg">
          {result.points.map((point) => (
            <li key={point}>{point}</li>
          ))}
        </ul>
      </article>

      <div className="mt-3 flex flex-col gap-1 rounded-lg bg-bg px-5 py-3.5 sm:flex-row sm:items-center sm:gap-3 md:mt-4">
        <div className="flex items-center gap-3">
          <KeyIcon size={14} className="shrink-0 text-accent" />
          <p className="font-display text-[15px] font-semibold">{ownership.title}</p>
        </div>
        <p className="pl-[26px] text-[13px] text-fg-2 sm:pl-0">{ownership.body}</p>
      </div>
    </div>
  );
}
