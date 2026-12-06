"use client";

import { useEffect, useRef, useState } from "react";
import { mailto, site } from "@/data/site";
import Button from "./Button";

const align = {
  start: "left-0",
  end: "right-0",
};

/**
 * Link to the Google booking page; BookingDialog turns clicks into a pop-up.
 *
 * Shows an "Or email me" pop-over on mouse hover or keyboard focus. Touch has
 * no hover, so there the first tap shows the pop-over and a second tap on the
 * button opens the booking (tapping anywhere else closes the pop-over).
 * `popoverAlign="end"` anchors it to the right edge, for buttons near the
 * right side of the screen.
 */
export default function BookCallButton({ children = "Book a call", popoverAlign = "start", ...props }) {
  const wrapperRef = useRef(null);
  const pointerType = useRef("mouse");
  const [touchOpen, setTouchOpen] = useState(false);

  useEffect(() => {
    if (!touchOpen) return;
    const onPointerDown = (e) => {
      if (!wrapperRef.current?.contains(e.target)) setTouchOpen(false);
    };
    const onKeyDown = (e) => e.key === "Escape" && setTouchOpen(false);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [touchOpen]);

  const onClick = (e) => {
    if (pointerType.current !== "touch") return;
    if (!touchOpen) {
      // First tap only reveals the pop-over; BookingDialog skips prevented clicks.
      e.preventDefault();
      setTouchOpen(true);
    } else {
      setTouchOpen(false);
    }
  };

  return (
    <span
      ref={wrapperRef}
      data-open={touchOpen || undefined}
      onPointerDown={(e) => (pointerType.current = e.pointerType)}
      className="group relative inline-flex"
    >
      <Button href={site.booking.url} data-booking="" onClick={onClick} {...props}>
        {children}
      </Button>

      {/* pt-2 bridges the gap so the mouse can travel from the button into the pop-over. */}
      <span
        className={`invisible absolute top-full z-10 pt-2 opacity-0 transition-[opacity,visibility] duration-150 group-hover:visible group-hover:opacity-100 group-has-[:focus-visible]:visible group-has-[:focus-visible]:opacity-100 group-data-[open]:visible group-data-[open]:opacity-100 ${align[popoverAlign]}`}
      >
        <span className="block rounded-lg border border-line-strong bg-panel px-3 py-2 text-[12.5px] whitespace-nowrap text-fg-2 shadow-lg shadow-black/40">
          Or email me at{" "}
          <a href={mailto("What costs too much")} className="text-accent underline-offset-2 hover:underline">
            {site.email}
          </a>
        </span>
      </span>
    </span>
  );
}
