"use client";

import { useEffect, useRef, useState } from "react";

export interface PreloaderProps {
  onComplete?: () => void;
}

const COUNT_DURATION_MS = 700;
const LIFT_DURATION_MS = 820;

export function Preloader({ onComplete }: PreloaderProps) {
  const [phase, setPhase] = useState<"counting" | "lifting" | "done">("counting");
  const [count, setCount] = useState(0);
  const completedRef = useRef(false);

  const notifyComplete = () => {
    if (!completedRef.current) {
      completedRef.current = true;
      onComplete?.();
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const hash = window.location.hash;
    const hasDeepHash = Boolean(hash && hash !== "#top");

    if (prefersReducedMotion || hasDeepHash) {
      setPhase("done");
      notifyComplete();
      return;
    }

    let rafId: number | null = null;
    let liftTimeoutId: number | null = null;
    const startTime = performance.now();

    const step = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / COUNT_DURATION_MS, 1);
      // Smooth cubic ease-out for crisp counter acceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const nextValue = Math.round(eased * 100);
      setCount(nextValue);

      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setCount(100);
        setPhase("lifting");
        notifyComplete();
        liftTimeoutId = window.setTimeout(() => {
          setPhase("done");
        }, LIFT_DURATION_MS + 40);
      }
    };

    rafId = window.requestAnimationFrame(step);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (liftTimeoutId !== null) window.clearTimeout(liftTimeoutId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (phase === "done") return null;

  const formattedCount = String(count).padStart(3, "0");

  return (
    <div
      aria-hidden={phase === "lifting"}
      role="status"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[150] flex flex-col justify-between bg-[#050505] px-[var(--gutter)] py-8 text-[#F5F5F5]"
      style={{
        transform:
          phase === "lifting"
            ? "translate3d(0, -100%, 0)"
            : "translate3d(0, 0, 0)",
        transition: `transform ${LIFT_DURATION_MS}ms var(--ease-curtain)`,
        willChange: "transform",
      }}
    >
      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.2em] text-[#A6A6A6]">
        <span>James Erdee Berina</span>
        <span>Mapúa University · BSIT</span>
      </div>

      <div className="flex flex-col items-start gap-4">
        <span className="font-mono text-[clamp(3.25rem,11vw,7.5rem)] font-normal leading-none tracking-[-0.04em] text-[#FFFFFF] tabular-nums">
          {formattedCount}
        </span>
        <div className="h-px w-full bg-[#1F1F1F]">
          <div
            className="h-full bg-[#FFFFFF] transition-[width] duration-75 ease-linear"
            style={{ width: `${count}%` }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.18em] text-[#787878]">
        <span>Portfolio · 2026</span>
        <span className="tabular-nums">{formattedCount} / 100</span>
      </div>
    </div>
  );
}
