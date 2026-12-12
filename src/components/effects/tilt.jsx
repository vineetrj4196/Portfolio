"use client";

import { useRef } from "react";

/** Tilts its content in 3D toward the mouse pointer. Mouse only; off for reduced motion. */
export function Tilt({ children, className, max = 7 }) {
  const ref = useRef(null);

  function onPointerMove(event) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = ref.current;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    node.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg)`;
  }

  function reset() {
    ref.current.style.transform = "";
  }

  return (
    <div onPointerMove={onPointerMove} onPointerLeave={reset} className={className}>
      <div ref={ref} className="transition-transform duration-200 ease-out">
        {children}
      </div>
    </div>
  );
}
