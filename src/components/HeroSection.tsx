"use client";

import { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { PROFILE } from "@/data/profile";
import { useSound } from "@/components/SoundProvider";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useMagnetic } from "@/hooks/useMagnetic";
import { HeroCanvas } from "@/components/HeroCanvas";
import { GazePortrait } from "@/components/GazePortrait";

interface HeroSectionProps {
  ready?: boolean;
}

function MaskedWordReveal({
  text,
  startIndex,
  ready,
  reducedMotion,
}: {
  text: string;
  startIndex: number;
  ready: boolean;
  reducedMotion: boolean;
}) {
  const words = text.split(" ");
  let cursor = startIndex;

  return (
    <span
      aria-hidden="true"
      className="inline-flex flex-wrap gap-x-[0.26em] gap-y-[0.08em]"
    >
      {words.map((word, wordIdx) => {
        const chars = Array.from(word);
        const wordStart = cursor;
        cursor += chars.length + 1;

        return (
          <span
            key={`${word}-${wordIdx}`}
            className="inline-flex whitespace-nowrap"
          >
            {chars.map((char, charIdx) => {
              const globalIdx = wordStart + charIdx;
              return (
                <span
                  key={`${char}-${globalIdx}`}
                  className="inline-block overflow-hidden -mx-[0.03em] -mb-[0.18em] -mt-[0.08em] px-[0.03em] pb-[0.18em] pt-[0.08em]"
                >
                  <span
                    className="inline-block -mx-[0.02em] px-[0.02em] will-change-transform"
                    style={
                      reducedMotion
                        ? undefined
                        : {
                            transform: ready
                              ? "translate3d(0, 0%, 0)"
                              : "translate3d(0, 112%, 0)",
                            transition:
                              "transform 760ms cubic-bezier(0.16, 1, 0.3, 1)",
                            transitionDelay: `${globalIdx * 24}ms`,
                          }
                    }
                  >
                    {char}
                  </span>
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
}

export function HeroSection({ ready = true }: HeroSectionProps) {
  const { playHoverTick, playClickPop } = useSound();
  const { scrollTo } = useSmoothScroll();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [manilaTime, setManilaTime] = useState<string>("--:--:--");

  const primaryCtaMagnetic = useMagnetic<HTMLAnchorElement>({ strength: 0.22 });
  const secondaryCtaMagnetic = useMagnetic<HTMLAnchorElement>({
    strength: 0.22,
  });

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Manila",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });

    const updateClock = () => {
      setManilaTime(formatter.format(new Date()));
    };

    updateClock();
    const intervalId = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(intervalId);
  }, []);

  const handleAnchorClick = useCallback(
    (event: React.MouseEvent<HTMLAnchorElement>, target: string) => {
      event.preventDefault();
      playClickPop();
      scrollTo(target);
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", target);
      }
    },
    [playClickPop, scrollTo]
  );

  const firstNameCharCount = Array.from(PROFILE.firstName).length;

  return (
    <section
      id="top"
      className="relative flex min-h-screen flex-col justify-between overflow-x-clip bg-[#050505] pt-[76px] text-[#F5F5F5]"
    >
      <HeroCanvas />

      <div className="relative z-10 mx-auto flex w-full max-w-[1400px] flex-1 items-center px-[clamp(1.25rem,4vw,3.5rem)] py-10 min-[820px]:py-14">
        <div className="grid w-full grid-cols-1 items-center gap-12 min-[820px]:grid-cols-[1.35fr_0.72fr] min-[820px]:gap-10">
          {/* Left column: display identity, note, intro, CTAs */}
          <div className="flex flex-col items-start">
            <h1
              aria-label={PROFILE.name}
              className="w-full font-display text-[clamp(2.35rem,7.6vw,6.4rem)] font-medium leading-[0.94] tracking-[-0.04em] text-white"
            >
              <span className="block">
                <MaskedWordReveal
                  text={PROFILE.firstName}
                  startIndex={0}
                  ready={ready}
                  reducedMotion={prefersReducedMotion}
                />
              </span>

              <span className="mt-[0.06em] flex flex-wrap items-center gap-x-6 gap-y-3 min-[820px]:flex-nowrap">
                <MaskedWordReveal
                  text={PROFILE.lastName}
                  startIndex={firstNameCharCount + 1}
                  ready={ready}
                  reducedMotion={prefersReducedMotion}
                />

                <span
                  aria-hidden="true"
                  className="inline-flex flex-col border-l border-[#2E2E2E] pl-4 font-mono text-[0.7rem] font-normal uppercase leading-[1.6] tracking-[0.1em] text-[#A6A6A6] sm:text-[0.74rem]"
                  style={
                    prefersReducedMotion
                      ? undefined
                      : {
                          opacity: ready ? 1 : 0,
                          transform: ready
                            ? "translate3d(0, 0, 0)"
                            : "translate3d(0, 12px, 0)",
                          transition:
                            "opacity 650ms cubic-bezier(0.16, 1, 0.3, 1) 340ms, transform 650ms cubic-bezier(0.16, 1, 0.3, 1) 340ms",
                        }
                  }
                >
                  <span className="text-[#F5F5F5]">3rd-Year BSIT Student</span>
                  <span>{PROFILE.school}</span>
                </span>
              </span>
            </h1>

            <p
              className="mt-7 max-w-[54ch] text-[clamp(0.96rem,1.2vw,1.1rem)] leading-[1.68] text-[#A6A6A6]"
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      opacity: ready ? 1 : 0,
                      transform: ready
                        ? "translate3d(0, 0, 0)"
                        : "translate3d(0, 14px, 0)",
                      transition:
                        "opacity 680ms cubic-bezier(0.16, 1, 0.3, 1) 420ms, transform 680ms cubic-bezier(0.16, 1, 0.3, 1) 420ms",
                    }
              }
            >
              {PROFILE.heroIntro}
            </p>

            <div
              className="mt-8 flex max-w-full flex-row flex-wrap items-center gap-2 min-[340px]:flex-nowrap min-[400px]:gap-2.5 sm:gap-4"
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      opacity: ready ? 1 : 0,
                      transform: ready
                        ? "translate3d(0, 0, 0)"
                        : "translate3d(0, 14px, 0)",
                      transition:
                        "opacity 680ms cubic-bezier(0.16, 1, 0.3, 1) 500ms, transform 680ms cubic-bezier(0.16, 1, 0.3, 1) 500ms",
                    }
              }
            >
              <a
                ref={primaryCtaMagnetic.outerRef}
                href="#works"
                onMouseEnter={playHoverTick}
                onClick={(event) => handleAnchorClick(event, "#works")}
                className="group inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-white bg-white px-2.5 py-2.5 font-mono text-[0.6rem] font-medium uppercase tracking-[0.03em] text-[#050505] transition-colors duration-200 hover:bg-[#E5E5E5] min-[400px]:px-3.5 min-[400px]:py-3 min-[400px]:text-[0.65rem] min-[400px]:tracking-[0.06em] sm:px-6 sm:py-3.5 sm:text-[0.74rem] sm:tracking-[0.12em]"
              >
                <span
                  ref={primaryCtaMagnetic.innerRef}
                  className="inline-flex items-center gap-1 will-change-transform min-[400px]:gap-1.5 sm:gap-2"
                >
                  <span>Explore Selected Works</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:h-3.5 sm:w-3.5"
                  />
                </span>
              </a>

              <a
                ref={secondaryCtaMagnetic.outerRef}
                href="#contact"
                onMouseEnter={playHoverTick}
                onClick={(event) => handleAnchorClick(event, "#contact")}
                className="group inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-full border border-[#4A4A4A] bg-transparent px-2.5 py-2.5 font-mono text-[0.6rem] uppercase tracking-[0.03em] text-[#F5F5F5] transition-colors duration-200 hover:border-white hover:bg-white/[0.05] min-[400px]:px-3.5 min-[400px]:py-3 min-[400px]:text-[0.65rem] min-[400px]:tracking-[0.06em] sm:px-6 sm:py-3.5 sm:text-[0.74rem] sm:tracking-[0.12em]"
              >
                <span
                  ref={secondaryCtaMagnetic.innerRef}
                  className="inline-flex items-center will-change-transform"
                >
                  Get in Touch
                </span>
              </a>
            </div>
          </div>

          {/* Right column: borderless gaze-tracking portrait with curtain unmask */}
          <div className="w-full">
            <div
              className="will-change-[clip-path,opacity]"
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      clipPath: ready
                        ? "inset(0% 0% 0% 0%)"
                        : "inset(100% 0% 0% 0%)",
                      opacity: ready ? 1 : 0.01,
                      transition:
                        "clip-path 920ms cubic-bezier(0.76, 0, 0.24, 1) 180ms, opacity 500ms ease 180ms",
                    }
              }
            >
              <GazePortrait />
            </div>
          </div>
        </div>
      </div>

      {/* Hero footer telemetry bar */}
      <div className="relative z-10 border-t border-[#1F1F1F]">
        <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-[clamp(1.25rem,4vw,3.5rem)] py-4 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-[#A6A6A6]">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
            <span className="text-[#F5F5F5]">{PROFILE.location}</span>
            <span aria-hidden="true" className="text-[#2E2E2E]">
              /
            </span>
            <span className="tabular-nums text-[#A6A6A6]">
              PHT {manilaTime}
            </span>
          </div>

          <div className="hidden text-[#787878] md:block">
            Web Dev / Systems &amp; DB / UI &amp; UX
          </div>

          <a
            href="#about"
            onMouseEnter={playHoverTick}
            onClick={(event) => handleAnchorClick(event, "#about")}
            className="group inline-flex items-center gap-2 text-[#F5F5F5] transition-colors duration-200 hover:text-white"
          >
            <span>Scroll</span>
            <span
              aria-hidden="true"
              className="relative inline-flex h-5 w-5 items-center justify-center overflow-hidden rounded-full border border-[#2E2E2E] transition-colors duration-200 group-hover:border-white"
            >
              <ArrowDown className="h-3 w-3 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0.5 motion-reduce:transition-none" />
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;
