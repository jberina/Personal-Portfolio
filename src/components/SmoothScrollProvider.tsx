"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import Lenis from "lenis";

export interface SmoothScrollContextValue {
  stop: () => void;
  start: () => void;
  scrollTo: (target: string | number | HTMLElement) => void;
}

const defaultSmoothScroll: SmoothScrollContextValue = {
  stop: () => {},
  start: () => {},
  scrollTo: () => {},
};

const SmoothScrollContext =
  createContext<SmoothScrollContextValue>(defaultSmoothScroll);

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    const teardown = () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };

    const setup = () => {
      teardown();
      if (motionQuery.matches) return;

      const lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
      });

      lenisRef.current = lenis;

      const raf = (time: number) => {
        lenis.raf(time);
        rafRef.current = window.requestAnimationFrame(raf);
      };
      rafRef.current = window.requestAnimationFrame(raf);
    };

    setup();

    const handleMotionChange = () => setup();
    motionQuery.addEventListener("change", handleMotionChange);

    return () => {
      motionQuery.removeEventListener("change", handleMotionChange);
      teardown();
    };
  }, []);

  const stop = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.stop();
    } else if (typeof document !== "undefined") {
      document.body.style.overflow = "hidden";
    }
  }, []);

  const start = useCallback(() => {
    if (lenisRef.current) {
      lenisRef.current.start();
    } else if (typeof document !== "undefined") {
      document.body.style.overflow = "";
    }
  }, []);

  const scrollTo = useCallback((target: string | number | HTMLElement) => {
    if (typeof window === "undefined") return;

    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, {
        offset: 0,
      });
      return;
    }

    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "auto" });
      return;
    }

    const element =
      typeof target === "string"
        ? target === "#top"
          ? null
          : document.querySelector<HTMLElement>(target)
        : target;

    if (target === "#top") {
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }

    if (element) {
      element.scrollIntoView({ behavior: "auto" });
    }
  }, []);

  const value = useMemo<SmoothScrollContextValue>(
    () => ({ stop, start, scrollTo }),
    [stop, start, scrollTo]
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}
