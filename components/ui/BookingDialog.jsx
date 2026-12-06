"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";

/**
 * Google Calendar booking in a pop-up.
 *
 * Any link with `data-booking` (see BookCallButton) is a plain link to the
 * Google booking page, so it works without JavaScript. This component, mounted
 * once in the layout, intercepts normal clicks on those links and opens the
 * booking page in a native <dialog> instead. Ctrl/⌘/Shift/middle clicks are
 * left alone so "open in new tab" still works. The iframe is only created the
 * first time the dialog opens, so Google's page costs nothing until then.
 */
export default function BookingDialog() {
  const dialogRef = useRef(null);
  const [requested, setRequested] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const onClick = (e) => {
      const link = e.target.closest?.("a[data-booking]");
      if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      setRequested(true);
      dialogRef.current?.showModal();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const close = () => dialogRef.current?.close();

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="booking-title"
      // Click on the backdrop (the dialog element itself, outside the panel) closes it.
      onClick={(e) => e.target === dialogRef.current && close()}
      className="m-auto w-[min(56rem,calc(100vw-1.5rem))] overflow-visible bg-transparent p-0 text-fg backdrop:bg-black/70 backdrop:backdrop-blur-sm"
    >
      <div className="flex h-[min(46rem,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-line bg-panel">
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <div>
            <h2 id="booking-title" className="font-display text-[1.125rem] font-semibold">
              Book a call
            </h2>
            <p className="mt-0.5 text-[12.5px] text-fg-2">
              Tell me what costs too much. Pick a time, and you get a Google Meet link by email.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <a
              href={site.booking.url}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-md px-2.5 py-1.5 text-[12px] text-fg-2 transition-colors hover:bg-surface hover:text-fg sm:block"
            >
              Open in new tab ↗
            </a>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="grid size-9 place-items-center rounded-full text-fg-2 transition-colors hover:bg-surface hover:text-fg"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
        </div>

        {/* Google's booking page is light-themed, so it sits on white. */}
        <div className="relative flex-1 bg-white">
          {!loaded && (
            <div className="absolute inset-0 grid place-items-center bg-panel">
              <span className="flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-muted uppercase">
                <span className="size-1.5 animate-ping rounded-full bg-accent" />
                Loading calendar
              </span>
            </div>
          )}
          {requested && (
            <iframe
              src={site.booking.embed}
              title="Book a call with Dat"
              className="size-full border-0"
              onLoad={() => setLoaded(true)}
            />
          )}
        </div>
      </div>
    </dialog>
  );
}
