"use client";

import { useEffect, useRef } from "react";

const LINK_DISTANCE = 130;

/** Drifting "network graph" behind the hero. Nodes link to each other and to the mouse. */
export function ParticleField({ className }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: -9999, y: -9999 };
    let width = 0;
    let height = 0;
    let nodes = [];
    let frameId = 0;
    let visible = true;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(80, Math.round((width * height) / 14000));
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
      }));
      draw();
    }

    function line(a, b, distance, rgb, strength) {
      ctx.strokeStyle = `rgba(${rgb}, ${(1 - distance / LINK_DISTANCE) * strength})`;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    function draw() {
      const rgb = document.documentElement.classList.contains("dark") ? "45, 212, 191" : "15, 118, 110";
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      nodes.forEach((node, i) => {
        ctx.fillStyle = `rgba(${rgb}, 0.55)`;
        ctx.beginPath();
        ctx.arc(node.x, node.y, 1.6, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(node.x - nodes[j].x, node.y - nodes[j].y);
          if (d < LINK_DISTANCE) line(node, nodes[j], d, rgb, 0.22);
        }
        const toMouse = Math.hypot(node.x - mouse.x, node.y - mouse.y);
        if (toMouse < LINK_DISTANCE) line(node, mouse, toMouse, rgb, 0.6);
      });
    }

    function tick() {
      nodes.forEach((node) => {
        node.x += node.vx;
        node.y += node.vy;
        if (node.x < 0 || node.x > width) node.vx *= -1;
        if (node.y < 0 || node.y > height) node.vy *= -1;
      });
      draw();
      frameId = requestAnimationFrame(tick);
    }

    function start() {
      cancelAnimationFrame(frameId);
      if (!reduced && visible) frameId = requestAnimationFrame(tick);
    }

    function onPointerMove(event) {
      const rect = canvas.getBoundingClientRect();
      mouse.x = event.clientX - rect.left;
      mouse.y = event.clientY - rect.top;
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    // Stop drawing while the hero is scrolled out of view.
    const viewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    viewObserver.observe(canvas);

    if (!reduced) window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      viewObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
