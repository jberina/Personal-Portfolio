"use client";

import { COURSEWORK, SKILL_GROUPS } from "@/data/skills";
import { BlurFade } from "@/components/ui/blur-fade";
import { useSound } from "@/components/SoundProvider";

export function SkillsSection() {
  const { playHoverTick } = useSound();

  return (
    <section
      id="skills"
      data-surface="light"
      aria-labelledby="skills-heading"
      className="relative scroll-mt-[76px] border-y border-[#141414] bg-[#F4F4F4] py-24 text-[#080808] sm:py-32"
    >
      <div className="mx-auto w-full max-w-[var(--container,1400px)] px-[var(--gutter,clamp(1.25rem,4vw,3.5rem))]">
        {/* Header Split */}
        <BlurFade inView delay={0.04}>
          <div className="grid grid-cols-1 gap-6 pb-12 lg:grid-cols-[1fr_0.9fr] lg:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#525252]">
                03 / Capabilities
              </p>
              <h2
                id="skills-heading"
                className="mt-2 font-display text-[clamp(2rem,4.5vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.03em] text-[#080808]"
              >
                Skills &amp; Tools
              </h2>
            </div>

            <p className="max-w-xl text-base leading-relaxed text-[#404040] lg:justify-self-end">
              Production-tested technologies across full-stack web engineering,
              relational and local-first databases, interface systems, and
              everyday delivery tooling.
            </p>
          </div>
        </BlurFade>

        {/* 4 Numbered Rows */}
        <div className="border-b border-[#D4D4D4]">
          {SKILL_GROUPS.map((group, idx) => (
            <BlurFade key={group.index + group.title} inView delay={0.06 + idx * 0.05}>
              <div className="group grid grid-cols-1 gap-6 border-t border-[#D4D4D4] px-3 py-8 transition-colors duration-200 hover:border-[#141414] hover:bg-[#FFFFFF] sm:px-5 lg:grid-cols-[0.3fr_0.9fr_1.8fr] lg:items-start">
                <div className="font-mono text-xs tabular-nums tracking-[0.16em] text-[#525252] group-hover:text-[#080808]">
                  {group.index}
                </div>

                <div>
                  <h3 className="font-display text-xl font-medium tracking-[-0.02em] text-[#080808] sm:text-2xl">
                    {group.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#525252]">
                    {group.summary}
                  </p>
                </div>

                <ul className="flex flex-wrap gap-2">
                  {group.items.map((skill) => (
                    <li key={skill}>
                      <span
                        onMouseEnter={playHoverTick}
                        className="inline-block border border-[#141414]/35 bg-transparent px-3 py-1.5 font-mono text-xs tracking-[0.02em] text-[#080808] transition-colors duration-150 hover:border-[#080808] hover:bg-[#080808] hover:text-[#FFFFFF]"
                      >
                        {skill}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </BlurFade>
          ))}
        </div>

        {/* Relevant BSIT Coursework Grid */}
        <BlurFade inView delay={0.14}>
          <div className="mt-20">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-[0.16em] text-[#525252]">
                  Academic Foundation
                </p>
                <h3 className="mt-2 font-display text-2xl font-medium tracking-[-0.025em] text-[#080808] sm:text-3xl">
                  Relevant BSIT Coursework
                </h3>
              </div>
              <p className="font-mono text-xs uppercase tracking-[0.12em] text-[#525252]">
                Mapúa University, Makati
              </p>
            </div>

            <div className="grid grid-cols-1 border-l border-t border-[#141414]/25 min-[560px]:grid-cols-2 min-[1080px]:grid-cols-3">
              {COURSEWORK.map((course) => (
                <article
                  key={course.code}
                  onMouseEnter={playHoverTick}
                  className="group border-b border-r border-[#141414]/25 bg-[#F4F4F4] p-6 transition-colors duration-200 hover:bg-[#FFFFFF]"
                >
                  <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#525252] group-hover:text-[#080808]">
                    {course.code}
                  </p>
                  <h4 className="mt-2.5 font-display text-lg font-medium leading-snug tracking-[-0.015em] text-[#080808]">
                    {course.title}
                  </h4>
                  <p className="mt-2 text-sm leading-relaxed text-[#525252]">
                    {course.focus}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </BlurFade>
      </div>
    </section>
  );
}
