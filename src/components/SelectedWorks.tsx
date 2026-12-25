"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useMotionValueEvent, useScroll, useTransform } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { PROJECTS, type ProjectItem } from "@/data/projects";
import { useMagnetic } from "@/hooks/useMagnetic";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useSound } from "@/components/SoundProvider";
import { CaseStudyModal } from "@/components/CaseStudyModal";

export function SelectedWorks() {
  const { scrollTo } = useSmoothScroll();
  const { playHoverTick, playClickPop } = useSound();

  const outerRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const modalTriggerRef = useRef<HTMLElement | null>(null);

  const prevMag = useMagnetic<HTMLButtonElement>({ strength: 0.35 });
  const nextMag = useMagnetic<HTMLButtonElement>({ strength: 0.35 });

  const [isPinnedMode, setIsPinnedMode] = useState(false);
  const [isReducedMotionDesktop, setIsReducedMotionDesktop] = useState(false);
  const [outerHeight, setOuterHeight] = useState<number | null>(null);
  const [maxTranslate, setMaxTranslate] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [modalIndex, setModalIndex] = useState<number | null>(null);

  const total = PROJECTS.length;

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  const trackX = useTransform(scrollYProgress, [0, 1], [0, -maxTranslate]);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!isPinnedMode || total <= 1) return;
    const nextIdx = Math.min(
      total - 1,
      Math.max(0, Math.round(latest * (total - 1))),
    );
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  });

  useEffect(() => {
    const desktopMq = window.matchMedia("(min-width: 901px)");
    const finePointerMq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateMode = () => {
      const pinned = desktopMq.matches && finePointerMq.matches && !reducedMq.matches;
      setIsPinnedMode(pinned);
      setIsReducedMotionDesktop(desktopMq.matches && !pinned);
    };

    updateMode();
    desktopMq.addEventListener("change", updateMode);
    finePointerMq.addEventListener("change", updateMode);
    reducedMq.addEventListener("change", updateMode);

    return () => {
      desktopMq.removeEventListener("change", updateMode);
      finePointerMq.removeEventListener("change", updateMode);
      reducedMq.removeEventListener("change", updateMode);
    };
  }, []);

  useEffect(() => {
    if (!isPinnedMode) {
      setOuterHeight(null);
      setMaxTranslate(0);
      return;
    }

    const measure = () => {
      const track = trackRef.current;
      const viewport = viewportRef.current;
      if (!track || !viewport) return;

      const winW = window.innerWidth;
      const winH = window.innerHeight;
      const computedHeight = Math.max(
        track.scrollWidth - winW + winH,
        winH * 2.1,
      );
      const computedMaxTranslate = Math.max(
        track.scrollWidth - viewport.clientWidth,
        0,
      );

      setOuterHeight(Math.round(computedHeight));
      setMaxTranslate(Math.round(computedMaxTranslate));
    };

    measure();

    const ro = new ResizeObserver(measure);
    if (trackRef.current) ro.observe(trackRef.current);
    if (viewportRef.current) ro.observe(viewportRef.current);
    window.addEventListener("resize", measure);

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [isPinnedMode, total]);

  // Track visible card on stacked / static layouts
  useEffect(() => {
    if (isPinnedMode) return;

    const cards = cardRefs.current.filter(Boolean) as HTMLElement[];
    if (cards.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-project-index"));
            if (!Number.isNaN(idx)) {
              setActiveIndex(idx);
            }
          }
        }
      },
      { threshold: 0.45 },
    );

    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [isPinnedMode]);

  const scrollToProject = useCallback(
    (targetIndex: number) => {
      const clamped = Math.max(0, Math.min(total - 1, targetIndex));
      playClickPop();
      setActiveIndex(clamped);

      if (isPinnedMode && outerRef.current) {
        const rect = outerRef.current.getBoundingClientRect();
        const sectionTop = rect.top + window.scrollY;
        const scrollableSpan = Math.max(
          outerRef.current.offsetHeight - window.innerHeight,
          1,
        );
        const fraction = total > 1 ? clamped / (total - 1) : 0;
        scrollTo(sectionTop + scrollableSpan * fraction);
        return;
      }

      const cardEl = cardRefs.current[clamped];
      if (cardEl) {
        scrollTo(cardEl);
      }
    },
    [isPinnedMode, playClickPop, scrollTo, total],
  );

  const openModal = useCallback(
    (index: number, triggerEl: HTMLElement | null) => {
      playClickPop();
      modalTriggerRef.current = triggerEl;
      setModalIndex(index);
    },
    [playClickPop],
  );

  const activeProject: ProjectItem | null =
    modalIndex !== null ? PROJECTS[modalIndex] ?? null : null;

  const formattedCurrent = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(total).padStart(2, "0");

  return (
    <section
      id="works"
      aria-labelledby="selected-works-heading"
      className="relative scroll-mt-[76px] border-t border-[#1F1F1F] bg-[#050505] text-[#F5F5F5]"
    >
      <div
        ref={outerRef}
        style={
          isPinnedMode && outerHeight
            ? { height: `${outerHeight}px` }
            : undefined
        }
        className="relative w-full"
      >
        <div
          ref={viewportRef}
          className={
            isPinnedMode
              ? "sticky top-0 flex h-screen w-full flex-col justify-between gap-3 overflow-hidden pt-[calc(var(--header-h,76px)+0.85rem)] pb-5"
              : "mx-auto w-full max-w-[var(--container,1400px)] px-[var(--gutter,clamp(1.25rem,4vw,3.5rem))] py-20 sm:py-28"
          }
        >
          {/* Top Controls */}
          <div
            className={
              isPinnedMode
                ? "mx-auto flex w-full max-w-[var(--container,1400px)] shrink-0 items-end justify-between gap-6 px-[var(--gutter,clamp(1.25rem,4vw,3.5rem))]"
                : "mb-10 flex flex-wrap items-end justify-between gap-6"
            }
          >
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#787878]">
                02 / Selected Works
              </p>
              <h2
                id="selected-works-heading"
                className="mt-1 font-display text-[clamp(1.75rem,3.4vw,2.75rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[#FFFFFF]"
              >
                Selected Works
              </h2>
            </div>

            <div className="flex items-center gap-4 sm:gap-6">
              <div
                aria-live="polite"
                className="font-mono text-sm tabular-nums tracking-[0.1em] text-[#A6A6A6]"
              >
                <span className="text-[#FFFFFF]">{formattedCurrent}</span>
                <span className="mx-1.5 text-[#4A4A4A]">/</span>
                <span>{formattedTotal}</span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  ref={prevMag.outerRef}
                  type="button"
                  onClick={() => scrollToProject(activeIndex - 1)}
                  onMouseEnter={playHoverTick}
                  disabled={activeIndex === 0}
                  aria-label="Previous project"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#2E2E2E] bg-[#0B0B0B] text-[#FFFFFF] transition-colors duration-200 hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#050505] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#2E2E2E] disabled:hover:bg-[#0B0B0B] disabled:hover:text-[#FFFFFF]"
                >
                  <span ref={prevMag.innerRef} className="inline-flex">
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
                <button
                  ref={nextMag.outerRef}
                  type="button"
                  onClick={() => scrollToProject(activeIndex + 1)}
                  onMouseEnter={playHoverTick}
                  disabled={activeIndex === total - 1}
                  aria-label="Next project"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#2E2E2E] bg-[#0B0B0B] text-[#FFFFFF] transition-colors duration-200 hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#050505] disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[#2E2E2E] disabled:hover:bg-[#0B0B0B] disabled:hover:text-[#FFFFFF]"
                >
                  <span ref={nextMag.innerRef} className="inline-flex">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Project Track / Grid */}
          <div
            className={
              isPinnedMode
                ? "flex min-h-0 w-full flex-1 items-center overflow-visible"
                : ""
            }
          >
            <motion.div
              ref={trackRef}
              style={isPinnedMode ? { x: trackX } : undefined}
              className={
                isPinnedMode
                  ? "flex w-max items-stretch gap-7 px-[var(--gutter,clamp(1.25rem,4vw,3.5rem))] will-change-transform"
                  : isReducedMotionDesktop
                    ? "grid grid-cols-2 gap-7"
                    : "flex flex-col gap-8"
              }
            >
              {PROJECTS.map((project, idx) => (
                <article
                  key={project.index + project.title}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  data-project-index={idx}
                  data-cursor="view"
                  onClick={(event) => {
                    const target = event.target as HTMLElement;
                    if (target.closest("a, button")) return;
                    openModal(idx, event.currentTarget);
                  }}
                  className={`group flex flex-col border border-[#1F1F1F] bg-[#0B0B0B] transition-colors duration-300 hover:border-[#4A4A4A] ${
                    isPinnedMode
                      ? "w-[clamp(500px,52vw,720px)] shrink-0 cursor-pointer"
                      : "w-full cursor-pointer"
                  }`}
                >
                  {/* 16 / 9.2 Preview Frame */}
                  <div
                    className={`relative aspect-[16/9.2] w-full overflow-hidden border-b border-[#1F1F1F] bg-[#121212] ${
                      isPinnedMode ? "max-h-[39vh]" : ""
                    }`}
                  >
                    <Image
                      src={project.image}
                      alt={`${project.title} preview screenshot`}
                      fill
                      sizes="(max-width: 900px) 94vw, 720px"
                      priority={idx === 0}
                      className="object-cover object-top transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050505]/25 via-transparent to-[#050505]/20" />

                    {/* Corner Badges */}
                    <div className="pointer-events-none absolute inset-x-3 top-3 flex items-start justify-between gap-2 sm:inset-x-3.5 sm:top-3.5">
                      <span className="min-w-0 truncate border border-[#2E2E2E] bg-[#050505]/85 px-2 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#F5F5F5] backdrop-blur-sm sm:px-2.5 sm:text-[11px] sm:tracking-[0.12em]">
                        {project.category}
                      </span>
                      <span className="shrink-0 border border-[#2E2E2E] bg-[#050505]/85 px-2 py-1 font-mono text-[10px] tabular-nums tracking-[0.08em] text-[#A6A6A6] backdrop-blur-sm sm:px-2.5 sm:text-[11px] sm:tracking-[0.12em]">
                        {project.year}
                      </span>
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#FFFFFF] sm:text-[1.6rem]">
                          {project.title}
                        </h3>
                        <span className="font-mono text-xs tabular-nums tracking-[0.14em] text-[#787878]">
                          {project.index}
                        </span>
                      </div>

                      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#A6A6A6]">
                        {project.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#1F1F1F] pt-3.5">
                      <ul className="flex flex-wrap gap-1.5">
                        {project.tags.slice(0, 3).map((tag) => (
                          <li
                            key={tag}
                            className="border border-[#2E2E2E] bg-[#121212] px-2.5 py-1 font-mono text-[11px] text-[#A6A6A6]"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>

                      <button
                        type="button"
                        data-cursor="open"
                        onClick={(event) => openModal(idx, event.currentTarget)}
                        onMouseEnter={playHoverTick}
                        className="inline-flex items-center gap-2 border border-[#4A4A4A] bg-transparent px-3.5 py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#FFFFFF] transition-colors duration-200 hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#050505]"
                      >
                        <span>Case Study</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </motion.div>
          </div>

          {/* Bottom Progress Bar & Project Jump Buttons */}
          <div
            className={
              isPinnedMode
                ? "mx-auto w-full max-w-[var(--container,1400px)] shrink-0 px-[var(--gutter,clamp(1.25rem,4vw,3.5rem))]"
                : "mt-10"
            }
          >
            <div className="relative h-px w-full bg-[#1F1F1F]">
              {isPinnedMode ? (
                <motion.div
                  style={{ scaleX: scrollYProgress }}
                  className="h-px w-full origin-left bg-[#FFFFFF]"
                />
              ) : (
                <div
                  style={{
                    width: `${total > 0 ? ((activeIndex + 1) / total) * 100 : 100}%`,
                  }}
                  className="h-px bg-[#FFFFFF] transition-[width] duration-300"
                />
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                {PROJECTS.map((project, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={project.index + project.title}
                      type="button"
                      onClick={() => scrollToProject(idx)}
                      onMouseEnter={playHoverTick}
                      aria-current={isActive ? "true" : undefined}
                      className={`inline-flex items-center gap-2 border px-3 py-1.5 font-mono text-xs transition-colors duration-200 ${
                        isActive
                          ? "border-[#FFFFFF] bg-[#FFFFFF] text-[#050505]"
                          : "border-[#2E2E2E] bg-[#0B0B0B] text-[#A6A6A6] hover:border-[#4A4A4A] hover:text-[#FFFFFF]"
                      }`}
                    >
                      <span className="tabular-nums opacity-75">
                        {project.index}
                      </span>
                      <span>{project.title}</span>
                    </button>
                  );
                })}
              </div>

              <p className="hidden font-mono text-[11px] uppercase tracking-[0.14em] text-[#787878] md:block">
                Click any project for full case study
              </p>
            </div>
          </div>
        </div>
      </div>

      <CaseStudyModal
        project={activeProject}
        projectIndex={modalIndex ?? 0}
        projects={PROJECTS}
        onClose={() => setModalIndex(null)}
        onSelectIndex={(nextIdx) => setModalIndex(nextIdx)}
        returnFocusRef={modalTriggerRef}
      />
    </section>
  );
}
