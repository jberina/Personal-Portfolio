"use client";

import { useEffect, useRef, useState } from "react";
import { PROFILE } from "@/data/profile";

type GazeDirection =
  | "center"
  | "up"
  | "up-right"
  | "right"
  | "down-right"
  | "down"
  | "down-left"
  | "left"
  | "up-left";

const GAZE_DIRECTIONS: readonly GazeDirection[] = [
  "center",
  "up",
  "up-right",
  "right",
  "down-right",
  "down",
  "down-left",
  "left",
  "up-left",
] as const;

const CENTER_DEADZONE_PX = 65;
const MAX_TILT_DEG = 3;

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function angleToDirection(dx: number, dy: number): GazeDirection {
  const deg = (Math.atan2(dy, dx) * 180) / Math.PI;
  if (deg >= -22.5 && deg < 22.5) return "right";
  if (deg >= 22.5 && deg < 67.5) return "down-right";
  if (deg >= 67.5 && deg < 112.5) return "down";
  if (deg >= 112.5 && deg < 157.5) return "down-left";
  if (deg >= 157.5 || deg < -157.5) return "left";
  if (deg >= -157.5 && deg < -112.5) return "up-left";
  if (deg >= -112.5 && deg < -67.5) return "up";
  return "up-right";
}

export function GazePortrait() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const tiltRef = useRef<HTMLDivElement | null>(null);
  const preloadedRef = useRef<Map<GazeDirection, HTMLImageElement>>(new Map());
  const loadedSetRef = useRef<Set<GazeDirection>>(new Set(["center"]));

  const [direction, setDirection] = useState<GazeDirection>("center");

  // Preload all 9 directional gaze portraits into memory
  useEffect(() => {
    let cancelled = false;
    const cache = preloadedRef.current;

    for (const dir of GAZE_DIRECTIONS) {
      if (cache.has(dir)) continue;
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        if (!cancelled) {
          loadedSetRef.current.add(dir);
        }
      };
      img.src = `/gaze/${dir}.jpg`;
      cache.set(dir, img);
    }

    return () => {
      cancelled = true;
    };
  }, []);

  // Pointer-driven gaze quantization, GPU 3D head-follow, and subtle scroll parallax
  useEffect(() => {
    const container = containerRef.current;
    const tiltEl = tiltRef.current;
    if (!container || !tiltEl) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const finePointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );

    let rafId = 0;
    let currentRx = 0;
    let currentRy = 0;
    let targetRx = 0;
    let targetRy = 0;
    let currentParallax = 0;
    let targetParallax = 0;

    const canTrackPointer = () =>
      !reducedMotionQuery.matches && finePointerQuery.matches;

    const applyTransform = () => {
      if (reducedMotionQuery.matches) {
        tiltEl.style.transform = "";
        return;
      }
      tiltEl.style.transform = `perspective(900px) rotateY(${currentRy.toFixed(
        2
      )}deg) rotateX(${currentRx.toFixed(2)}deg) translate3d(0, ${currentParallax.toFixed(
        2
      )}px, 0)`;
    };

    const tick = () => {
      rafId = 0;
      if (reducedMotionQuery.matches) {
        tiltEl.style.transform = "";
        return;
      }

      currentRx += (targetRx - currentRx) * 0.14;
      currentRy += (targetRy - currentRy) * 0.14;
      currentParallax += (targetParallax - currentParallax) * 0.16;

      applyTransform();

      if (
        Math.abs(targetRx - currentRx) > 0.015 ||
        Math.abs(targetRy - currentRy) > 0.015 ||
        Math.abs(targetParallax - currentParallax) > 0.08
      ) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        currentRx = targetRx;
        currentRy = targetRy;
        currentParallax = targetParallax;
        applyTransform();
      }
    };

    const scheduleTick = () => {
      if (!rafId && !reducedMotionQuery.matches) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resetPose = () => {
      setDirection("center");
      targetRx = 0;
      targetRy = 0;
      scheduleTick();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!canTrackPointer() || event.pointerType === "touch") return;

      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = event.clientX - cx;
      const dy = event.clientY - cy;
      const dist = Math.hypot(dx, dy);

      if (dist < CENTER_DEADZONE_PX) {
        setDirection((prev) => (prev === "center" ? prev : "center"));
      } else {
        const nextDir = angleToDirection(dx, dy);
        if (loadedSetRef.current.has(nextDir)) {
          setDirection((prev) => (prev === nextDir ? prev : nextDir));
        }
      }

      const normX = clamp(dx / Math.max(window.innerWidth * 0.45, 240), -1, 1);
      const normY = clamp(dy / Math.max(window.innerHeight * 0.45, 240), -1, 1);
      targetRy = normX * MAX_TILT_DEG;
      targetRx = -normY * MAX_TILT_DEG;
      scheduleTick();
    };

    const onScroll = () => {
      if (reducedMotionQuery.matches) {
        targetParallax = 0;
        currentParallax = 0;
        tiltEl.style.transform = "";
        return;
      }
      targetParallax = clamp(window.scrollY * 0.05, 0, 26);
      scheduleTick();
    };

    const onMediaChange = () => {
      if (!canTrackPointer()) {
        setDirection("center");
        targetRx = 0;
        targetRy = 0;
      }
      if (reducedMotionQuery.matches) {
        if (rafId) {
          window.cancelAnimationFrame(rafId);
          rafId = 0;
        }
        currentRx = 0;
        currentRy = 0;
        currentParallax = 0;
        targetParallax = 0;
        tiltEl.style.transform = "";
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseleave", resetPose);
    window.addEventListener("blur", resetPose);
    reducedMotionQuery.addEventListener("change", onMediaChange);
    finePointerQuery.addEventListener("change", onMediaChange);

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseleave", resetPose);
      window.removeEventListener("blur", resetPose);
      reducedMotionQuery.removeEventListener("change", onMediaChange);
      finePointerQuery.removeEventListener("change", onMediaChange);
    };
  }, []);

  return (
    <figure className="relative mx-auto flex w-full max-w-[410px] flex-col items-center">
      <div
        ref={containerRef}
        className="relative aspect-[3/4] w-full overflow-hidden bg-[#050505]"
      >
        <div
          ref={tiltRef}
          className="profile-fade relative h-full w-full will-change-transform"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/gaze/${direction}.jpg`}
            alt={`Monochrome editorial portrait of ${PROFILE.name}`}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            draggable={false}
            onError={() => {
              if (direction !== "center") {
                setDirection("center");
              }
            }}
            className="pointer-events-none h-full w-full select-none object-cover object-center grayscale contrast-[1.06]"
          />

          {/* Subtle monochrome halftone / editorial grain overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.14] mix-blend-overlay"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255, 255, 255, 0.35) 0.6px, transparent 0.6px)",
              backgroundSize: "4px 4px",
            }}
          />

          {/* Extra bottom melt into #050505 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[28%] bg-gradient-to-t from-[#050505] via-[#050505]/70 to-transparent"
          />
        </div>
      </div>

      <figcaption className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center font-mono text-[0.62rem] uppercase tracking-[0.08em] text-[#787878] sm:text-[0.68rem] sm:tracking-[0.14em]">
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-white/80"
          />
          <span>Open for OJT</span>
        </span>
        <span aria-hidden="true" className="text-[#4A4A4A]">
          ·
        </span>
        <span className="whitespace-nowrap tabular-nums">
          {PROFILE.coordinates}
        </span>
      </figcaption>
    </figure>
  );
}

export default GazePortrait;
