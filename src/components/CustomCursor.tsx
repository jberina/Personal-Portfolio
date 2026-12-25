"use client";

import { useEffect, useRef, useState } from "react";

type CursorMode = "default" | "interactive" | "view" | "open";

const DOT_LERP = 0.45;
const RING_LERP = 0.16;

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [inverted, setInverted] = useState(false);

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const noReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: no-preference)"
    );

    const evaluateSupport = () => {
      setEnabled(finePointer.matches && noReducedMotion.matches);
    };

    evaluateSupport();
    finePointer.addEventListener("change", evaluateSupport);
    noReducedMotion.addEventListener("change", evaluateSupport);

    return () => {
      finePointer.removeEventListener("change", evaluateSupport);
      noReducedMotion.removeEventListener("change", evaluateSupport);
    };
  }, []);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let dotX = mouseX;
    let dotY = mouseY;
    let ringX = mouseX;
    let ringY = mouseY;
    let rafId: number | null = null;
    let isPointerInside = false;

    const resolveTargetState = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        setMode("default");
        setInverted(false);
        setVisible(isPointerInside);
        return;
      }

      const overInput = target.closest(
        "input, textarea, select, [contenteditable='true']"
      );
      if (overInput) {
        setVisible(false);
        return;
      }

      setVisible(isPointerInside);

      const lightSurface = target.closest('[data-surface="light"]');
      setInverted(Boolean(lightSurface));

      const cursorEl = target.closest<HTMLElement>("[data-cursor]");
      const cursorType = cursorEl?.dataset.cursor;
      if (cursorType === "view") {
        setMode("view");
        return;
      }
      if (cursorType === "open") {
        setMode("open");
        return;
      }

      const interactive = target.closest(
        "a, button, [role='button'], summary, label[for]"
      );
      setMode(interactive ? "interactive" : "default");
    };

    const tick = () => {
      dotX += (mouseX - dotX) * DOT_LERP;
      dotY += (mouseY - dotY) * DOT_LERP;
      ringX += (mouseX - ringX) * RING_LERP;
      ringY += (mouseY - ringY) * RING_LERP;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${dotX.toFixed(2)}px, ${dotY.toFixed(2)}px, 0) translate(-50%, -50%)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        setVisible(false);
        return;
      }

      const firstMove = !isPointerInside;
      isPointerInside = true;
      mouseX = event.clientX;
      mouseY = event.clientY;

      if (firstMove) {
        dotX = mouseX;
        dotY = mouseY;
        ringX = mouseX;
        ringY = mouseY;
      }

      resolveTargetState(event.target);

      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerOver = (event: PointerEvent) => {
      if (!isPointerInside || event.pointerType === "touch") return;
      resolveTargetState(event.target);
    };

    const handlePointerLeave = () => {
      isPointerInside = false;
      setVisible(false);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerover", handlePointerOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", handlePointerLeave);
    window.addEventListener("blur", handlePointerLeave);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerover", handlePointerOver);
      document.documentElement.removeEventListener(
        "mouseleave",
        handlePointerLeave
      );
      window.removeEventListener("blur", handlePointerLeave);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  const isExpanded = mode === "view" || mode === "open";
  const label = mode === "view" ? "VIEW" : mode === "open" ? "OPEN" : "";

  const dotBg = inverted ? "bg-[#080808]" : "bg-[#FFFFFF]";
  const ringBorder = inverted ? "border-[#080808]/60" : "border-[#FFFFFF]/55";
  const ringExpandedColors = inverted
    ? "border-[#080808] bg-[#080808] text-[#F5F5F5]"
    : "border-[#FFFFFF] bg-[#FFFFFF] text-[#050505]";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[120] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        ref={ringRef}
        className={`fixed left-0 top-0 flex items-center justify-center rounded-full border transition-[width,height,background-color,border-color,opacity] duration-200 ease-[var(--ease-expo)] will-change-transform ${
          isExpanded
            ? `h-[84px] w-[84px] ${ringExpandedColors}`
            : mode === "interactive"
              ? `h-[46px] w-[46px] ${ringBorder} bg-transparent`
              : `h-[32px] w-[32px] ${ringBorder} bg-transparent`
        }`}
      >
        {isExpanded && (
          <span className="font-mono text-[10px] font-bold tracking-[0.2em]">
            {label}
          </span>
        )}
      </div>

      <div
        ref={dotRef}
        className={`fixed left-0 top-0 h-[6px] w-[6px] rounded-full transition-opacity duration-150 will-change-transform ${dotBg} ${
          isExpanded ? "opacity-0" : "opacity-100"
        }`}
      />
    </div>
  );
}
