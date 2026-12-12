"use client";

import { useEffect } from "react";

/** Feeds the pointer position to whichever .card-glow is hovered (see globals.css). */
export function CardSpotlight() {
  useEffect(() => {
    function onPointerMove(event) {
      const card = event.target.closest?.(".card-glow");
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    }
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => document.removeEventListener("pointermove", onPointerMove);
  }, []);

  return null;
}
