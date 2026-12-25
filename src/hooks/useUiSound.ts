"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const STORAGE_KEY = "james-berina-sfx";
const HOVER_THROTTLE_MS = 48;

export interface UiSoundController {
  enabled: boolean;
  toggle: () => void;
  playHoverTick: () => void;
  playClickPop: () => void;
  playEnableChime: () => void;
}

type WindowWithWebkitAudio = Window & {
  webkitAudioContext?: typeof AudioContext;
};

export function useUiSound(): UiSoundController {
  const [enabled, setEnabled] = useState(false);
  const enabledRef = useRef(false);
  const ctxRef = useRef<AudioContext | null>(null);
  const lastHoverAtRef = useRef(0);

  const getOrCreateContext = useCallback((): AudioContext | null => {
    if (typeof window === "undefined") return null;
    if (!ctxRef.current) {
      const AudioCtx =
        window.AudioContext ??
        (window as WindowWithWebkitAudio).webkitAudioContext;
      if (!AudioCtx) return null;
      ctxRef.current = new AudioCtx();
    }
    if (ctxRef.current.state === "suspended") {
      ctxRef.current.resume().catch(() => {
        // Autoplay policy will unlock on next gesture
      });
    }
    return ctxRef.current;
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "on" || stored === "true") {
        enabledRef.current = true;
        setEnabled(true);
      }
    } catch {
      // Ignore storage restrictions
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const unlockAudio = () => {
      if (ctxRef.current && ctxRef.current.state === "suspended") {
        ctxRef.current.resume().catch(() => {
          // Ignore resume errors
        });
      } else if (enabledRef.current && !ctxRef.current) {
        getOrCreateContext();
      }
    };

    window.addEventListener("pointerdown", unlockAudio, {
      passive: true,
      capture: true,
    });
    window.addEventListener("keydown", unlockAudio, {
      passive: true,
      capture: true,
    });

    return () => {
      window.removeEventListener("pointerdown", unlockAudio, { capture: true });
      window.removeEventListener("keydown", unlockAudio, { capture: true });
    };
  }, [getOrCreateContext]);

  useEffect(() => {
    return () => {
      if (ctxRef.current && ctxRef.current.state !== "closed") {
        ctxRef.current.close().catch(() => {
          // Ignore close errors
        });
      }
    };
  }, []);

  const playHoverTick = useCallback(() => {
    if (!enabledRef.current) return;

    const nowMs = performance.now();
    if (nowMs - lastHoverAtRef.current < HOVER_THROTTLE_MS) return;
    lastHoverAtRef.current = nowMs;

    const ctx = getOrCreateContext();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(1680, now);
    osc.frequency.exponentialRampToValueAtTime(860, now + 0.02);

    gain.gain.setValueAtTime(0.024, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.022);
  }, [getOrCreateContext]);

  const playClickPop = useCallback(() => {
    if (!enabledRef.current) return;

    const ctx = getOrCreateContext();
    if (!ctx || ctx.state !== "running") return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(155, now + 0.038);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.042);
  }, [getOrCreateContext]);

  const playEnableChime = useCallback(() => {
    const ctx = getOrCreateContext();
    if (!ctx) return;

    const scheduleNotes = () => {
      const now = ctx.currentTime;
      const notes = [
        { freq: 587.33, offset: 0, duration: 0.11, peak: 0.042 },
        { freq: 880, offset: 0.075, duration: 0.16, peak: 0.048 },
      ];

      for (const note of notes) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const start = now + note.offset;

        osc.type = "sine";
        osc.frequency.setValueAtTime(note.freq, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(note.peak, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + note.duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(start);
        osc.stop(start + note.duration + 0.01);
      }
    };

    if (ctx.state === "suspended") {
      ctx
        .resume()
        .then(scheduleNotes)
        .catch(() => {
          // Ignore resume failure
        });
    } else {
      scheduleNotes();
    }
  }, [getOrCreateContext]);

  const toggle = useCallback(() => {
    setEnabled((prev) => {
      const next = !prev;
      enabledRef.current = next;
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "on" : "off");
      } catch {
        // Ignore storage restrictions
      }
      if (next) {
        playEnableChime();
      }
      return next;
    });
  }, [playEnableChime]);

  return {
    enabled,
    toggle,
    playHoverTick,
    playClickPop,
    playEnableChime,
  };
}
