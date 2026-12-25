"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { PROFILE } from "@/data/profile";
import { BlurFade } from "@/components/ui/blur-fade";

export function TimelineSection() {
  const spineRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: spineRef,
    offset: ["start 75%", "end 70%"],
  });

  const spineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="relative scroll-mt-[76px] bg-[#050505] py-24 text-[#F5F5F5] sm:py-32"
    >
      <div className="mx-auto w-full max-w-[var(--container,1400px)] px-[var(--gutter,clamp(1.25rem,4vw,3.5rem))]">
        <div className="grid grid-cols-1 gap-14 min-[1080px]:grid-cols-[0.85fr_1.25fr] min-[1080px]:gap-16">
          {/* Left Sticky Column */}
          <div className="self-start min-[1080px]:sticky min-[1080px]:top-[calc(var(--header-h,76px)+2.5rem)]">
            <BlurFade inView delay={0.04}>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#787878]">
                04 / Journey &amp; Availability
              </p>
              <h2
                id="timeline-heading"
                className="mt-2 font-display text-[clamp(2rem,4.2vw,3.4rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[#FFFFFF]"
              >
                Academic Track &amp;{" "}
                <em className="pr-[0.06em] font-serif font-normal italic">
                  OJT Readiness
                </em>
              </h2>
              <p className="mt-5 max-w-md text-base leading-relaxed text-[#A6A6A6]">
                A timeline of coursework, full-stack systems built from scratch,
                and current availability for software engineering and IT
                internship teams.
              </p>

              {/* Bordered OJT / Internship Readiness Callout */}
              <div className="mt-8 border border-[#2E2E2E] bg-[#0B0B0B] p-6">
                <div className="flex items-center gap-2.5">
                  <span
                    aria-hidden="true"
                    className="inline-block h-2 w-2 bg-[#FFFFFF]"
                  />
                  <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#FFFFFF]">
                    OJT / Internship Readiness
                  </p>
                </div>

                <dl className="mt-5 divide-y divide-[#1F1F1F] border-t border-[#1F1F1F]">
                  <div className="flex items-baseline justify-between gap-4 py-3.5">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#787878]">
                      Required Hours
                    </dt>
                    <dd className="font-mono text-sm tabular-nums text-[#FFFFFF]">
                      {PROFILE.ojtHours}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#787878]">
                      Availability
                    </dt>
                    <dd className="text-sm text-[#F5F5F5] sm:text-right">
                      {PROFILE.ojtTargetStart}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1 pt-3.5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4">
                    <dt className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#787878]">
                      Institution
                    </dt>
                    <dd className="text-sm text-[#A6A6A6] sm:text-right">
                      {PROFILE.school}
                    </dd>
                  </div>
                </dl>
              </div>
            </BlurFade>
          </div>

          {/* Right Vertical Spine + 4 Timeline Articles */}
          <div ref={spineRef} className="relative pl-8 sm:pl-11">
            {/* Static Spine Track */}
            <div
              aria-hidden="true"
              className="absolute bottom-2 left-[5px] top-2 w-px bg-[#2E2E2E]"
            />
            {/* Scroll-scrubbed Pure White Inner Bar */}
            <motion.div
              aria-hidden="true"
              style={{ scaleY: spineScaleY }}
              className="absolute bottom-2 left-[5px] top-2 w-px origin-top bg-[#FFFFFF]"
            />

            <div className="space-y-10 sm:space-y-12">
              {PROFILE.timeline.map((item, idx) => (
                <article
                  key={item.period + item.title}
                  className="relative border border-[#1F1F1F] bg-[#0B0B0B] p-6 transition-colors duration-200 hover:border-[#4A4A4A] sm:p-7"
                >
                  {/* Square Node aligned on spine */}
                  <motion.span
                    aria-hidden="true"
                    initial={{ backgroundColor: "#050505", borderColor: "#4A4A4A" }}
                    whileInView={{
                      backgroundColor: "#FFFFFF",
                      borderColor: "#FFFFFF",
                    }}
                    viewport={{ once: true, amount: 0.45 }}
                    transition={{ duration: 0.4, delay: idx * 0.06 }}
                    className="absolute -left-[32px] top-7 h-[11px] w-[11px] border sm:-left-[44px]"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#A6A6A6]">
                      {item.period}
                    </p>
                    <span className="font-mono text-[11px] tabular-nums tracking-[0.14em] text-[#787878]">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <h3 className="mt-3 font-display text-xl font-medium tracking-[-0.02em] text-[#FFFFFF] sm:text-2xl">
                    {item.title}
                  </h3>

                  <p className="mt-1 font-mono text-xs text-[#A6A6A6]">
                    {item.organization}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-[#A6A6A6] sm:text-[0.95rem]">
                    {item.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
