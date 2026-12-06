/**
 * A page section separated from the previous one by a hairline rule.
 * All Sections sit below the fold, so `content-visibility: auto` lets the
 * browser skip their rendering work until they approach the viewport.
 */
export function Section({ id, className = "", children, ...props }) {
  return (
    <section
      id={id}
      className={`container-page [contain-intrinsic-size:auto_640px] [content-visibility:auto] ${className}`}
      {...props}
    >
      <div className="border-t border-line py-20 md:py-24">{children}</div>
    </section>
  );
}

const titleSizes = {
  lg: "text-[2rem] md:text-[2.375rem]",
  md: "text-[1.75rem] md:text-[2rem]",
};

export function SectionHeading({ eyebrow, title, body, size = "lg", className = "", titleClassName = "" }) {
  return (
    <div className={className}>
      {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
      <h2
        className={`font-display ${titleSizes[size]} leading-[1.1] font-semibold tracking-[-0.02em] text-balance ${titleClassName}`}
      >
        {title}
      </h2>
      {body && <p className="mt-5 max-w-[38rem] text-[15px] leading-relaxed text-fg-2">{body}</p>}
    </div>
  );
}
