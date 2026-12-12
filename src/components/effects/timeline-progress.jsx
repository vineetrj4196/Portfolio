"use client";

import { useEffect, useRef } from "react";

/** Gradient line that fills down the timeline as the page scrolls. */
export function TimelineProgress() {
  const ref = useRef(null);

  useEffect(() => {
    const line = ref.current;
    let frameId = 0;
    const update = () => {
      frameId = 0;
      const rect = line.parentElement.getBoundingClientRect();
      const progress = (window.innerHeight * 0.65 - rect.top) / rect.height;
      line.style.transform = `scaleY(${Math.max(0, Math.min(1, progress))})`;
    };
    const onScroll = () => {
      if (!frameId) frameId = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="absolute -left-0.5 top-0 h-full w-0.5 origin-top bg-gradient-to-b from-primary to-primary-2"
      style={{ transform: "scaleY(0)" }}
    />
  );
}
