"use client";

import { useEffect, useRef } from "react";

const INFLUENCE_RADIUS = 155;
const MAX_DEFLECT = 7;

export function HeroCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );
    const finePointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    );

    let isInteractive =
      !reducedMotionQuery.matches && finePointerQuery.matches;
    let isVisible = true;
    let rafId = 0;
    let width = 0;
    let height = 0;
    let gridSize = 56;

    const pointer = {
      active: false,
      targetX: -9999,
      targetY: -9999,
      x: -9999,
      y: -9999,
      strength: 0,
      targetStrength: 0,
    };

    const drawFrame = () => {
      if (width === 0 || height === 0) return;

      ctx.clearRect(0, 0, width, height);

      const cols = Math.ceil(width / gridSize) + 1;
      const rows = Math.ceil(height / gridSize) + 1;
      const offsetX = Math.floor((width % gridSize) / 2);
      const offsetY = Math.floor((height % gridSize) / 2);

      // Faint monochrome hairline grid
      ctx.beginPath();
      ctx.strokeStyle = "rgba(255, 255, 255, 0.042)";
      ctx.lineWidth = 1;

      for (let c = 0; c <= cols; c++) {
        const x = offsetX + c * gridSize + 0.5;
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }

      for (let r = 0; r <= rows; r++) {
        const y = offsetY + r * gridSize + 0.5;
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();

      // Base crosshairs & pointer-deflected highlights
      const hasField = isInteractive && pointer.strength > 0.004;
      const px = pointer.x;
      const py = pointer.y;

      for (let c = 0; c <= cols; c++) {
        const gx = offsetX + c * gridSize;
        for (let r = 0; r <= rows; r++) {
          const gy = offsetY + r * gridSize;

          let drawX = gx;
          let drawY = gy;
          let intensity = 0;

          if (hasField) {
            const dx = gx - px;
            const dy = gy - py;
            const distSq = dx * dx + dy * dy;

            if (distSq < INFLUENCE_RADIUS * INFLUENCE_RADIUS) {
              const dist = Math.sqrt(distSq);
              const t = 1 - dist / INFLUENCE_RADIUS;
              const smooth = t * t * (3 - 2 * t) * pointer.strength;
              intensity = smooth;

              if (dist > 0.001) {
                const shift = smooth * MAX_DEFLECT;
                drawX += (dx / dist) * shift;
                drawY += (dy / dist) * shift;
              }
            }
          }

          const arm = 3 + intensity * 3.5;
          const alpha = 0.11 + intensity * 0.45;

          ctx.beginPath();
          ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          const rx = Math.round(drawX) + 0.5;
          const ry = Math.round(drawY) + 0.5;
          ctx.moveTo(rx - arm, ry);
          ctx.lineTo(rx + arm, ry);
          ctx.moveTo(rx, ry - arm);
          ctx.lineTo(rx, ry + arm);
          ctx.stroke();
        }
      }
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      rafId = 0;
      if (!isVisible || !isInteractive) return;

      pointer.x += (pointer.targetX - pointer.x) * 0.18;
      pointer.y += (pointer.targetY - pointer.y) * 0.18;
      pointer.strength += (pointer.targetStrength - pointer.strength) * 0.14;

      drawFrame();

      const dx = Math.abs(pointer.targetX - pointer.x);
      const dy = Math.abs(pointer.targetY - pointer.y);
      const ds = Math.abs(pointer.targetStrength - pointer.strength);

      if (pointer.active || dx > 0.25 || dy > 0.25 || ds > 0.005) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        pointer.strength = pointer.targetStrength;
        drawFrame();
      }
    };

    const startLoop = () => {
      if (!rafId && isVisible && isInteractive) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      gridSize = window.innerWidth < 640 ? 44 : 56;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      drawFrame();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!isInteractive || !isVisible) return;
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;

      if (x >= -INFLUENCE_RADIUS && x <= rect.width + INFLUENCE_RADIUS && y >= -INFLUENCE_RADIUS && y <= rect.height + INFLUENCE_RADIUS) {
        if (!pointer.active && pointer.strength < 0.01) {
          pointer.x = x;
          pointer.y = y;
        }
        pointer.active = true;
        pointer.targetX = x;
        pointer.targetY = y;
        pointer.targetStrength = 1;
        startLoop();
      } else if (pointer.active) {
        pointer.active = false;
        pointer.targetStrength = 0;
        startLoop();
      }
    };

    const onPointerLeave = () => {
      if (!isInteractive) return;
      pointer.active = false;
      pointer.targetStrength = 0;
      startLoop();
    };

    const onMediaChange = () => {
      isInteractive = !reducedMotionQuery.matches && finePointerQuery.matches;
      if (!isInteractive) {
        stopLoop();
        pointer.active = false;
        pointer.strength = 0;
        pointer.targetStrength = 0;
        drawFrame();
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
        if (!isVisible) {
          stopLoop();
        } else {
          drawFrame();
          if (isInteractive && (pointer.active || pointer.strength > 0.005)) {
            startLoop();
          }
        }
      },
      { threshold: 0.01 }
    );

    const resizeObserver = new ResizeObserver(resize);

    resize();
    observer.observe(canvas);
    resizeObserver.observe(canvas);

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);
    window.addEventListener("blur", onPointerLeave);
    reducedMotionQuery.addEventListener("change", onMediaChange);
    finePointerQuery.addEventListener("change", onMediaChange);

    return () => {
      stopLoop();
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      reducedMotionQuery.removeEventListener("change", onMediaChange);
      finePointerQuery.removeEventListener("change", onMediaChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full [mask-image:radial-gradient(ellipse_90%_85%_at_50%_42%,#000_55%,transparent_100%)]"
    />
  );
}

export default HeroCanvas;
