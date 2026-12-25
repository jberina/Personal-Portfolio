"use client";

import { useEffect, useRef } from "react";

export interface UseMagneticOptions {
  strength?: number;
}

export interface UseMagneticReturn<T extends HTMLElement = HTMLElement> {
  outerRef: React.RefObject<T | null>;
  innerRef: React.RefObject<HTMLSpanElement | null>;
}

const MAX_PULL_X = 14;
const MAX_PULL_Y = 10;
const INNER_RATIO = 0.45;
const LERP_FACTOR = 0.22;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function useMagnetic<T extends HTMLElement = HTMLElement>(
  options?: UseMagneticOptions
): UseMagneticReturn<T> {
  const strength = options?.strength ?? 0.35;
  const outerRef = useRef<T | null>(null);
  const innerRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || typeof window === "undefined") return;

    const finePointerQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const motionQuery = window.matchMedia("(prefers-reduced-motion: no-preference)");

    if (!finePointerQuery.matches || !motionQuery.matches) {
      return;
    }

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId: number | null = null;
    let isActive = false;

    const applyTransforms = (x: number, y: number) => {
      outer.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (inner) {
        const ix = x * INNER_RATIO;
        const iy = y * INNER_RATIO;
        inner.style.transform = `translate3d(${ix.toFixed(2)}px, ${iy.toFixed(2)}px, 0)`;
      }
    };

    const tick = () => {
      currentX += (targetX - currentX) * LERP_FACTOR;
      currentY += (targetY - currentY) * LERP_FACTOR;

      const settled =
        !isActive &&
        Math.abs(targetX - currentX) < 0.05 &&
        Math.abs(targetY - currentY) < 0.05;

      if (settled) {
        currentX = 0;
        currentY = 0;
        outer.style.transform = "";
        if (inner) {
          inner.style.transform = "";
        }
        rafId = null;
        return;
      }

      applyTransforms(currentX, currentY);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!finePointerQuery.matches || !motionQuery.matches) return;
      const rect = outer.getBoundingClientRect();
      const relX = event.clientX - (rect.left + rect.width / 2);
      const relY = event.clientY - (rect.top + rect.height / 2);

      targetX = clamp(relX * strength, -MAX_PULL_X, MAX_PULL_X);
      targetY = clamp(relY * strength, -MAX_PULL_Y, MAX_PULL_Y);
      isActive = true;
      startLoop();
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
      isActive = false;
      startLoop();
    };

    outer.addEventListener("pointermove", handlePointerMove, { passive: true });
    outer.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    return () => {
      outer.removeEventListener("pointermove", handlePointerMove);
      outer.removeEventListener("pointerleave", handlePointerLeave);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      outer.style.transform = "";
      if (inner) {
        inner.style.transform = "";
      }
    };
  }, [strength]);

  return { outerRef, innerRef };
}
