"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { PROFILE } from "@/data/profile";
import { useSound } from "@/components/SoundProvider";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useMagnetic } from "@/hooks/useMagnetic";
import { ScrollProgress } from "@/components/ui/scroll-progress";

const NAV_ITEMS = [
  { index: "01", label: "About", href: "#about" },
  { index: "02", label: "Works", href: "#works" },
  { index: "03", label: "Skills", href: "#skills" },
  { index: "04", label: "Timeline", href: "#timeline" },
  { index: "05", label: "Contact", href: "#contact" },
] as const;

export function Header() {
  const { enabled, toggle, playHoverTick, playClickPop } = useSound();
  const { stop, start, scrollTo } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();

  const [scrolled, setScrolled] = useState(false);
  const [isLightSurface, setIsLightSurface] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const monogramMagnetic = useMagnetic<HTMLAnchorElement>({ strength: 0.28 });

  useEffect(() => {
    let rafId = 0;

    const evaluateHeaderState = () => {
      rafId = 0;
      setScrolled(window.scrollY > 24);

      const lightSections = document.querySelectorAll<HTMLElement>(
        '[data-surface="light"]'
      );
      let overlapsLight = false;
      for (const section of lightSections) {
        const rect = section.getBoundingClientRect();
        if (rect.top <= 68 && rect.bottom > 12) {
          overlapsLight = true;
          break;
        }
      }
      setIsLightSurface(overlapsLight);
    };

    const onScrollOrResize = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluateHeaderState);
      }
    };

    evaluateHeaderState();
    window.addEventListener("scroll", onScrollOrResize, { passive: true });
    window.addEventListener("resize", onScrollOrResize, { passive: true });

    return () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", onScrollOrResize);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    stop();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const onResize = () => {
      if (window.innerWidth >= 820) {
        setMenuOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      start();
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("resize", onResize);
    };
  }, [menuOpen, start, stop]);

  const handleNavClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      event.preventDefault();
      playClickPop();
      if (menuOpen) {
        setMenuOpen(false);
        window.requestAnimationFrame(() => {
          scrollTo(href);
        });
      } else {
        scrollTo(href);
      }
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", href);
      }
    },
    [menuOpen, playClickPop, scrollTo]
  );

  const handleToggleMenu = useCallback(() => {
    playClickPop();
    setMenuOpen((prev) => !prev);
  }, [playClickPop]);

  const lightMode = isLightSurface && !menuOpen;

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-[120] focus:rounded-full focus:border focus:border-[#050505] focus:bg-white focus:px-4 focus:py-2 focus:font-mono focus:text-xs focus:uppercase focus:tracking-[0.12em] focus:text-[#050505] focus:outline-none"
      >
        Skip to main content
      </a>

      <ScrollProgress
        className={`top-0 z-[100] h-[2px] bg-none transition-colors duration-300 ${
          lightMode ? "bg-[#080808]" : "bg-white"
        }`}
      />

      <header
        className={`fixed inset-x-0 top-0 z-50 h-[76px] border-b transition-[background-color,border-color,color] duration-300 ${
          menuOpen
            ? "border-[#1F1F1F] bg-[#050505] text-[#F5F5F5]"
            : lightMode
              ? "border-[#141414]/20 bg-[rgba(244,244,244,0.9)] text-[#080808] backdrop-blur-md"
              : scrolled
                ? "border-[#1F1F1F] bg-[rgba(5,5,5,0.84)] text-[#F5F5F5] backdrop-blur-md"
                : "border-transparent bg-transparent text-[#F5F5F5]"
        }`}
      >
        <div className="mx-auto flex h-full w-full max-w-[1400px] items-center justify-between gap-2 px-[clamp(1.25rem,4vw,3.5rem)]">
          <a
            ref={monogramMagnetic.outerRef}
            href="#top"
            onMouseEnter={playHoverTick}
            onClick={(event) => handleNavClick(event, "#top")}
            aria-label={`${PROFILE.name} — Back to top`}
            className={`-ml-4 inline-flex shrink-0 items-center justify-center overflow-visible py-2 pl-4 pr-4 font-script text-[1.95rem] font-normal leading-[1.35] tracking-normal transition-colors duration-300 ${
              lightMode ? "text-[#080808]" : "text-white"
            }`}
          >
            <span
              ref={monogramMagnetic.innerRef}
              className="inline-block overflow-visible px-2 py-1"
            >
              {PROFILE.monogram}
            </span>
          </a>

          <div className="flex shrink-0 items-center gap-2 min-[400px]:gap-3 min-[820px]:gap-7">
            <nav
              aria-label="Primary"
              className="hidden items-center gap-7 min-[820px]:flex"
            >
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onMouseEnter={playHoverTick}
                  onClick={(event) => handleNavClick(event, item.href)}
                  className={`group relative inline-flex h-[1.4em] items-center overflow-hidden font-mono text-[0.72rem] uppercase tracking-[0.14em] transition-colors duration-200 ${
                    lightMode
                      ? "text-[#080808]/80 hover:text-[#080808]"
                      : "text-[#A6A6A6] hover:text-white"
                  }`}
                >
                  <span className="block transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-full motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
                    {item.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`absolute inset-0 flex translate-y-full items-center transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 motion-reduce:hidden ${
                      lightMode ? "text-[#080808]" : "text-white"
                    }`}
                  >
                    {item.label}
                  </span>
                </a>
              ))}
            </nav>

            <button
              type="button"
              aria-pressed={enabled}
              onMouseEnter={playHoverTick}
              onClick={toggle}
              className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1.5 font-mono text-[0.64rem] uppercase tracking-[0.08em] transition-colors duration-200 min-[400px]:gap-2 min-[400px]:px-3 min-[400px]:text-[0.68rem] min-[400px]:tracking-[0.12em] ${
                lightMode
                  ? enabled
                    ? "border-[#080808] bg-[#080808] text-white"
                    : "border-[#141414]/35 text-[#080808] hover:border-[#080808]"
                  : enabled
                    ? "border-white/70 bg-white/10 text-white"
                    : "border-[#2E2E2E] text-[#A6A6A6] hover:border-[#4A4A4A] hover:text-white"
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-200 ${
                  lightMode
                    ? enabled
                      ? "bg-white"
                      : "border border-[#080808]/60 bg-transparent"
                    : enabled
                      ? "bg-white"
                      : "border border-[#787878] bg-transparent"
                }`}
              />
              <span>{enabled ? "Sound: On" : "Sound: Off"}</span>
            </button>

            <button
              ref={menuButtonRef}
              type="button"
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              onMouseEnter={playHoverTick}
              onClick={handleToggleMenu}
              className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border px-2.5 py-1.5 font-mono text-[0.64rem] uppercase tracking-[0.08em] transition-colors duration-200 min-[400px]:px-3.5 min-[400px]:text-[0.68rem] min-[400px]:tracking-[0.12em] min-[820px]:hidden ${
                lightMode
                  ? "border-[#141414]/35 text-[#080808] hover:border-[#080808]"
                  : "border-[#2E2E2E] text-[#F5F5F5] hover:border-white"
              }`}
            >
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { clipPath: "inset(0% 0% 100% 0%)" }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { clipPath: "inset(0% 0% 0% 0%)" }
            }
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { clipPath: "inset(0% 0% 100% 0%)" }
            }
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.56,
              ease: [0.76, 0, 0.24, 1],
            }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-[#050505] px-[clamp(1.25rem,4vw,3.5rem)] pb-8 pt-[104px] text-[#F5F5F5] min-[820px]:hidden"
          >
            <nav aria-label="Mobile navigation links" className="my-auto">
              <ul className="border-t border-[#1F1F1F]">
                {NAV_ITEMS.map((item, idx) => (
                  <motion.li
                    key={item.href}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 0, y: 16 }
                    }
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      delay: prefersReducedMotion ? 0 : 0.12 + idx * 0.045,
                      duration: 0.42,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="border-b border-[#1F1F1F]"
                  >
                    <a
                      href={item.href}
                      onMouseEnter={playHoverTick}
                      onClick={(event) => handleNavClick(event, item.href)}
                      className="group flex items-baseline justify-between py-5"
                    >
                      <span className="font-display text-[clamp(1.9rem,8vw,2.75rem)] font-medium tracking-[-0.03em] text-[#F5F5F5] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-2">
                        {item.label}
                      </span>
                      <span className="font-mono text-xs tracking-[0.14em] text-[#787878] transition-colors duration-200 group-hover:text-white">
                        {item.index}
                      </span>
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="flex flex-col gap-2 border-t border-[#1F1F1F] pt-5 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-[#A6A6A6]">
              <div className="flex items-center justify-between gap-4">
                <span>{PROFILE.school}</span>
                <span className="text-[#787878]">{PROFILE.location}</span>
              </div>
              <div className="flex items-center gap-2 text-white">
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rounded-full bg-white"
                />
                <span>Open to Collaborate · Metro Manila</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export default Header;
