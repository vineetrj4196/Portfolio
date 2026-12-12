"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { currentlyLearning, siteConfig } from "@/lib/site-data";

const KEY = "text-sky-300";
const STR = "text-amber-200";
const KEYWORD = "text-fuchsia-300";

const str = (value) => [`"${value}"`, STR];
const field = (name) => [`\n  ${name}`, KEY];

const TOKENS = [
  ["const ", KEYWORD],
  ["developer", "text-teal-300"],
  [" = {"],
  field("name"), [": "], str(siteConfig.name), [","],
  field("role"), [": "], str(siteConfig.title), [","],
  field("stack"), [": ["], str("React"), [", "], str("Next.js"), [", "], str("Redux"), ["],"],
  field("learning"), [": "], str(currentlyLearning[0].name), [","],
  ["\n};"],
];

const TOTAL = TOKENS.reduce((sum, [text]) => sum + text.length, 0);

/** Editor window that types out a short description of the developer. */
export function CodeCard({ className }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown = 0;
    let timer;
    const step = () => {
      shown = reduced ? TOTAL : shown + 1;
      setCount(shown);
      if (shown < TOTAL) timer = setTimeout(step, 32);
    };
    timer = setTimeout(step, reduced ? 0 : 900);
    return () => clearTimeout(timer);
  }, []);

  // Untyped text stays in the layout (invisible) so the card never changes size.
  const parts = TOKENS.map(([text, color], i) => {
    const before = TOKENS.slice(0, i).reduce((sum, [t]) => sum + t.length, 0);
    const typed = Math.max(0, Math.min(text.length, count - before));
    const isCursorHere = count >= before && count < before + text.length;
    return (
      <span key={i} className={color}>
        {text.slice(0, typed)}
        {isCursorHere && <span className="-mr-[0.5ch] inline-block w-[0.5ch] animate-blink bg-teal-300 align-middle">&nbsp;</span>}
        <span className="invisible">{text.slice(typed)}</span>
      </span>
    );
  });

  return (
    <div
      aria-hidden="true"
      className={cn("rounded-2xl border border-white/10 bg-[#0b1224]/90 text-slate-200 shadow-2xl backdrop-blur-lg", className)}
    >
      <div className="flex items-center justify-between border-b border-white/10 px-3 py-2 font-mono text-[0.65rem] text-slate-400">
        developer.js
        <span className="h-1.5 w-1.5 rounded-full bg-teal-300" />
      </div>
      <pre className="px-3 py-2.5 font-mono text-[0.68rem] leading-relaxed">{parts}</pre>
    </div>
  );
}
