import { currentlyLearning, skills, tools } from "@/lib/site-data";

const ITEMS = [...skills.map((s) => s.name), ...tools, ...currentlyLearning.map((c) => c.name)];

/** Endless strip of the tech stack. The second copy only exists to make the loop seamless. */
export function TechMarquee() {
  return (
    <div className="marquee overflow-hidden border-y border-slate-200 bg-white/60 py-4 dark:border-slate-800 dark:bg-[#0f172a]/60">
      <div className="marquee-track flex w-max">
        {[false, true].map((isCopy) => (
          <ul key={String(isCopy)} aria-hidden={isCopy || undefined} aria-label={isCopy ? undefined : "Tech stack"} className="flex">
            {ITEMS.map((item) => (
              <li key={item} className="flex items-center gap-3 whitespace-nowrap px-6 font-mono text-sm text-slate-500 dark:text-slate-400">
                <span aria-hidden="true" className="text-primary">{"//"}</span>
                {item}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
