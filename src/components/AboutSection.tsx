"use client";

import { PROFILE } from "@/data/profile";
import { useSound } from "@/components/SoundProvider";
import { BlurFade } from "@/components/ui/blur-fade";
import { Marquee } from "@/components/ui/marquee";

export function AboutSection() {
  const { playHoverTick } = useSound();

  return (
    <>
      <section
        id="about"
        className="relative scroll-mt-[76px] border-t border-[#1F1F1F] bg-[#0B0B0B] py-[clamp(4.5rem,9vw,8.5rem)] text-[#F5F5F5]"
      >
        <div className="mx-auto w-full max-w-[1400px] px-[clamp(1.25rem,4vw,3.5rem)]">
          <div className="mb-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-b border-[#1F1F1F] pb-4 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#787878] sm:text-[0.7rem] sm:tracking-[0.14em]">
            <span className="whitespace-nowrap">01 / About</span>
            <span>{PROFILE.program}</span>
          </div>

          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
            {/* Left column: 4-row Mapua fact ledger + base metadata */}
            <BlurFade
              inView
              direction="up"
              delay={0.05}
              className="flex flex-col justify-between"
            >
              <div>
                <p className="mb-4 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#787878]">
                  Academic &amp; Base Ledger
                </p>

                <dl className="border-t border-[#1F1F1F]">
                  {PROFILE.facts.map((fact) => (
                    <div
                      key={fact.label}
                      className="border-b border-[#1F1F1F] py-5"
                    >
                      <dt className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-[#787878]">
                        {fact.label}
                      </dt>
                      <dd className="mt-1.5 text-[0.98rem] font-normal leading-[1.45] text-[#F5F5F5]">
                        {fact.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="mt-8 border border-[#1F1F1F] bg-[#121212] p-5 font-mono text-[0.7rem] leading-[1.7] tracking-[0.06em] text-[#A6A6A6]">
                <div className="flex items-center justify-between gap-4 border-b border-[#1F1F1F] pb-3 uppercase text-[#787878]">
                  <span>Base</span>
                  <span className="text-[#F5F5F5]">{PROFILE.location}</span>
                </div>
                <div className="flex items-center justify-between gap-4 border-b border-[#1F1F1F] py-3 uppercase text-[#787878]">
                  <span>Coordinates</span>
                  <span className="tabular-nums text-[#F5F5F5]">
                    {PROFILE.coordinates}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 pt-3 uppercase text-[#787878]">
                  <span>Institution</span>
                  <span className="text-right text-[#F5F5F5]">
                    {PROFILE.school}
                  </span>
                </div>
              </div>
            </BlurFade>

            {/* Right column: editorial heading, two paragraphs, 3 numbered pillars */}
            <div className="flex flex-col">
              <BlurFade inView direction="up" delay={0.1}>
                <h2 className="font-display text-[clamp(2rem,4.4vw,3.8rem)] font-medium leading-[1.06] tracking-[-0.03em] text-white">
                  Building software that holds up in{" "}
                  <em className="inline-block pr-[0.1em] font-serif font-normal italic">
                    practice.
                  </em>
                </h2>
              </BlurFade>

              <BlurFade inView direction="up" delay={0.16}>
                <div className="mt-7 max-w-[62ch] space-y-5 text-[clamp(0.98rem,1.15vw,1.1rem)] leading-[1.74] text-[#A6A6A6]">
                  {PROFILE.aboutParagraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>
              </BlurFade>

              <BlurFade inView direction="up" delay={0.22}>
                <div className="mt-12 border-t border-[#1F1F1F]">
                  {PROFILE.pillars.map((pillar) => (
                    <div
                      key={pillar.index}
                      onMouseEnter={playHoverTick}
                      className="group -mx-3 grid grid-cols-1 gap-3 border-b border-[#1F1F1F] px-3 py-6 transition-colors duration-200 hover:border-[#2E2E2E] hover:bg-[#121212] sm:grid-cols-[4rem_minmax(0,1fr)] sm:gap-6"
                    >
                      <span className="font-mono text-[0.72rem] tracking-[0.14em] text-[#787878] transition-colors duration-200 group-hover:text-white">
                        {pillar.index}
                      </span>

                      <div>
                        <h3 className="font-display text-[1.15rem] font-medium tracking-[-0.02em] text-[#F5F5F5] transition-colors duration-200 group-hover:text-white">
                          {pillar.title}
                        </h3>
                        <p className="mt-2 max-w-[54ch] text-[0.93rem] leading-[1.64] text-[#A6A6A6]">
                          {pillar.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </BlurFade>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width monochrome marquee band directly below #about */}
      <div
        aria-label="Core disciplines and credentials"
        className="w-full overflow-hidden border-y border-[#1F1F1F] bg-[#050505] py-5 text-[#F5F5F5]"
      >
        <Marquee pauseOnHover className="p-0 [--duration:34s] [--gap:2.5rem]">
          {PROFILE.marqueeItems.map((item, idx) => {
            const isSerif = idx % 2 === 1;
            return (
              <div
                key={`${item}-${idx}`}
                className="flex shrink-0 items-center gap-10"
              >
                <span
                  className={
                    isSerif
                      ? "pr-[0.1em] font-serif text-[clamp(1.35rem,2.2vw,1.95rem)] font-normal italic leading-[1.15] tracking-[-0.01em] text-[#F5F5F5]"
                      : "font-display-alt text-[clamp(1.05rem,1.7vw,1.45rem)] font-medium uppercase leading-none tracking-[0.06em] text-[#A6A6A6]"
                  }
                >
                  {item}
                </span>
                <span
                  aria-hidden="true"
                  className="inline-block h-1.5 w-1.5 rotate-45 bg-[#4A4A4A]"
                />
              </div>
            );
          })}
        </Marquee>
      </div>
    </>
  );
}

export default AboutSection;
