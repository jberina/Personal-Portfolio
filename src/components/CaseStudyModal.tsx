"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Eye,
  Github,
  X,
} from "lucide-react";
import type { ProjectItem } from "@/data/projects";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useSound } from "@/components/SoundProvider";

interface CaseStudyModalProps {
  project: ProjectItem | null;
  projectIndex: number;
  projects: ProjectItem[];
  onClose: () => void;
  onSelectIndex: (nextIndex: number) => void;
  returnFocusRef: React.RefObject<HTMLElement | null>;
}

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

export function CaseStudyModal({
  project,
  projectIndex,
  projects,
  onClose,
  onSelectIndex,
  returnFocusRef,
}: CaseStudyModalProps) {
  const { stop, start } = useSmoothScroll();
  const { playClickPop, playHoverTick } = useSound();

  const dialogRef = useRef<HTMLDivElement | null>(null);
  const scrollBodyRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [crispPreview, setCrispPreview] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const isOpen = Boolean(project);

  useEffect(() => {
    if (!isOpen) return;

    const returnFocusEl = returnFocusRef.current;
    stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus();
    }, 40);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        playClickPop();
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusable = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((el) => el.offsetParent !== null);

        if (focusable.length === 0) return;

        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey) {
          if (
            document.activeElement === first ||
            !dialogRef.current.contains(document.activeElement)
          ) {
            event.preventDefault();
            last.focus();
          }
        } else if (
          document.activeElement === last ||
          !dialogRef.current.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      start();
      returnFocusEl?.focus();
    };
  }, [isOpen, onClose, playClickPop, returnFocusRef, start, stop]);

  useEffect(() => {
    if (!project) return;
    setCrispPreview(false);
    scrollBodyRef.current?.scrollTo({ top: 0, behavior: "instant" });
  }, [project]);

  const total = projects.length;
  const prevIndex = total > 0 ? (projectIndex - 1 + total) % total : 0;
  const nextIndex = total > 0 ? (projectIndex + 1) % total : 0;
  const prevProject = projects[prevIndex];
  const nextProject = projects[nextIndex];

  const handleStep = useCallback(
    (targetIndex: number) => {
      playClickPop();
      onSelectIndex(targetIndex);
    },
    [onSelectIndex, playClickPop],
  );

  return (
    <AnimatePresence>
      {project ? (
        <motion.div
          key="case-study-overlay"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="case-study-title"
          initial={
            reducedMotion
              ? { opacity: 0 }
              : { clipPath: "inset(100% 0% 0% 0%)", opacity: 1 }
          }
          animate={
            reducedMotion
              ? { opacity: 1 }
              : { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 }
          }
          exit={
            reducedMotion
              ? { opacity: 0 }
              : { clipPath: "inset(0% 0% 100% 0%)", opacity: 1 }
          }
          transition={{
            duration: reducedMotion ? 0.18 : 0.62,
            ease: [0.76, 0, 0.24, 1],
          }}
          className="fixed inset-0 z-[120] bg-[#050505] text-[#F5F5F5]"
        >
          <div
            ref={scrollBodyRef}
            data-lenis-prevent
            className="h-full w-full overflow-y-auto overscroll-contain"
          >
            {/* Sticky top bar */}
            <div className="sticky top-0 z-20 border-b border-[#1F1F1F] bg-[#050505]/92 backdrop-blur-md">
              <div className="mx-auto flex h-[72px] w-full max-w-[var(--container,1400px)] items-center justify-between px-[var(--gutter,clamp(1.25rem,4vw,3.5rem))]">
                <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-[0.14em] text-[#A6A6A6]">
                  <span className="tabular-nums text-[#FFFFFF]">
                    {project.index} / {String(total).padStart(2, "0")}
                  </span>
                  <span aria-hidden="true" className="text-[#4A4A4A]">
                    ·
                  </span>
                  <span className="truncate">{project.category}</span>
                </div>

                <button
                  ref={closeBtnRef}
                  type="button"
                  onClick={() => {
                    playClickPop();
                    onClose();
                  }}
                  onMouseEnter={playHoverTick}
                  className="inline-flex items-center gap-2 border border-[#2E2E2E] bg-[#0B0B0B] px-3.5 py-2 font-mono text-xs uppercase tracking-[0.12em] text-[#F5F5F5] transition-colors duration-200 hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#050505]"
                >
                  <span>Close</span>
                  <span className="hidden text-[#787878] sm:inline">[ESC]</span>
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="mx-auto w-full max-w-[var(--container,1400px)] px-[var(--gutter,clamp(1.25rem,4vw,3.5rem))] py-12 sm:py-16">
              {/* Heading + Summary */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
                <div>
                  <p className="mb-3 font-mono text-xs uppercase tracking-[0.16em] text-[#787878]">
                    Case Study · {project.index}
                  </p>
                  <h2
                    id="case-study-title"
                    className="font-display text-[clamp(2.25rem,6vw,4.75rem)] font-medium leading-[0.96] tracking-[-0.035em] text-[#FFFFFF]"
                  >
                    {project.title}
                  </h2>
                </div>
                <p className="text-base leading-relaxed text-[#A6A6A6] sm:text-lg">
                  {project.summary}
                </p>
              </div>

              {/* 16:9 Full Preview Frame */}
              <div className="mt-10 border border-[#2E2E2E] bg-[#0B0B0B]">
                <div className="group relative aspect-video w-full overflow-hidden bg-[#0B0B0B]">
                  <Image
                    src={project.image}
                    alt={`${project.title} desktop interface preview`}
                    fill
                    sizes="(max-width: 1400px) 92vw, 1280px"
                    priority
                    className={`object-cover object-top grayscale transition-all duration-500 ${
                      crispPreview
                        ? "contrast-100 brightness-105"
                        : "contrast-[1.08] brightness-[0.94] group-hover:contrast-100 group-hover:brightness-100"
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050505]/70 to-transparent" />
                  <button
                    type="button"
                    onClick={() => {
                      playClickPop();
                      setCrispPreview((prev) => !prev);
                    }}
                    onMouseEnter={playHoverTick}
                    aria-pressed={crispPreview}
                    className="absolute bottom-4 right-4 inline-flex items-center gap-2 border border-[#4A4A4A] bg-[#050505]/90 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-[#F5F5F5] backdrop-blur-sm transition-colors duration-200 hover:border-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#050505]"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {crispPreview ? "Editorial Tone" : "Inspect Clarity"}
                    </span>
                  </button>
                </div>
              </div>

              {/* 3-Column Metadata Strip */}
              <dl className="mt-8 grid grid-cols-1 border border-[#1F1F1F] bg-[#0B0B0B] sm:grid-cols-3">
                <div className="border-b border-[#1F1F1F] p-5 sm:border-b-0 sm:border-r">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#787878]">
                    Role
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-[#FFFFFF] sm:text-base">
                    {project.role}
                  </dd>
                </div>
                <div className="border-b border-[#1F1F1F] p-5 sm:border-b-0 sm:border-r">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#787878]">
                    Category
                  </dt>
                  <dd className="mt-2 text-sm font-medium text-[#FFFFFF] sm:text-base">
                    {project.category}
                  </dd>
                </div>
                <div className="p-5">
                  <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#787878]">
                    Year
                  </dt>
                  <dd className="mt-2 font-mono text-sm tabular-nums text-[#FFFFFF] sm:text-base">
                    {project.year}
                  </dd>
                </div>
              </dl>

              {/* Problem, Highlights, Stack & External Links */}
              <div className="mt-12 grid grid-cols-1 gap-12 lg:grid-cols-[1.25fr_0.75fr]">
                <div className="space-y-10">
                  <section aria-labelledby="case-problem-heading">
                    <h3
                      id="case-problem-heading"
                      className="font-mono text-xs uppercase tracking-[0.16em] text-[#787878]"
                    >
                      Problem &amp; Context
                    </h3>
                    <p className="mt-4 text-base leading-relaxed text-[#F5F5F5]/90 sm:text-[1.0625rem]">
                      {project.problem}
                    </p>
                  </section>

                  <section aria-labelledby="case-highlights-heading">
                    <h3
                      id="case-highlights-heading"
                      className="font-mono text-xs uppercase tracking-[0.16em] text-[#787878]"
                    >
                      Key Engineering Highlights
                    </h3>
                    <ol className="mt-5 divide-y divide-[#1F1F1F] border-y border-[#1F1F1F]">
                      {project.highlights.map((item, idx) => (
                        <li
                          key={item}
                          className="flex gap-4 py-4 text-sm leading-relaxed text-[#F5F5F5]/90 sm:text-base"
                        >
                          <span className="font-mono text-xs tabular-nums text-[#787878] pt-1">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ol>
                  </section>
                </div>

                <aside className="space-y-8">
                  <div className="border border-[#1F1F1F] bg-[#0B0B0B] p-6">
                    <h3 className="font-mono text-xs uppercase tracking-[0.16em] text-[#787878]">
                      Stack &amp; Architecture
                    </h3>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {project.stack.map((tech) => (
                        <li
                          key={tech}
                          className="border border-[#2E2E2E] bg-[#121212] px-3 py-1.5 font-mono text-xs text-[#F5F5F5]"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="flex flex-col gap-3">
                    {project.liveUrl ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={playHoverTick}
                        onClick={playClickPop}
                        data-cursor="open"
                        className="inline-flex items-center justify-between border border-[#FFFFFF] bg-[#FFFFFF] px-5 py-3.5 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#050505] transition-colors duration-200 hover:bg-[#E5E5E5]"
                      >
                        <span>Live Demo</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : null}

                    {project.sourceUrl ? (
                      <a
                        href={project.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onMouseEnter={playHoverTick}
                        onClick={playClickPop}
                        data-cursor="open"
                        className="inline-flex items-center justify-between border border-[#4A4A4A] bg-transparent px-5 py-3.5 font-mono text-xs uppercase tracking-[0.14em] text-[#FFFFFF] transition-colors duration-200 hover:border-[#FFFFFF] hover:bg-[#121212]"
                      >
                        <span className="inline-flex items-center gap-2">
                          <Github className="h-4 w-4" aria-hidden="true" />
                          <span>Source Code</span>
                        </span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </aside>
              </div>

              {/* Previous / Next Project Steppers */}
              {total > 1 ? (
                <nav
                  aria-label="Project case study navigation"
                  className="mt-16 grid grid-cols-1 gap-4 border-t border-[#1F1F1F] pt-8 sm:grid-cols-2"
                >
                  <button
                    type="button"
                    onClick={() => handleStep(prevIndex)}
                    onMouseEnter={playHoverTick}
                    className="group flex items-center justify-between border border-[#1F1F1F] bg-[#0B0B0B] p-5 text-left transition-colors duration-200 hover:border-[#FFFFFF] hover:bg-[#121212]"
                  >
                    <div>
                      <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#787878] group-hover:text-[#A6A6A6]">
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        Previous Project
                      </span>
                      <p className="mt-2 font-display text-lg font-medium text-[#FFFFFF]">
                        {prevProject.index} — {prevProject.title}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStep(nextIndex)}
                    onMouseEnter={playHoverTick}
                    className="group flex items-center justify-between border border-[#1F1F1F] bg-[#0B0B0B] p-5 text-right transition-colors duration-200 hover:border-[#FFFFFF] hover:bg-[#121212] sm:justify-end"
                  >
                    <div>
                      <span className="inline-flex items-center justify-end gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#787878] group-hover:text-[#A6A6A6]">
                        Next Project
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <p className="mt-2 font-display text-lg font-medium text-[#FFFFFF]">
                        {nextProject.index} — {nextProject.title}
                      </p>
                    </div>
                  </button>
                </nav>
              ) : null}
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
