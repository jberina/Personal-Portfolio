"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useUiSound, type UiSoundController } from "@/hooks/useUiSound";

const defaultSoundContext: UiSoundController = {
  enabled: false,
  toggle: () => {},
  playHoverTick: () => {},
  playClickPop: () => {},
  playEnableChime: () => {},
};

const SoundContext = createContext<UiSoundController>(defaultSoundContext);

export function SoundProvider({ children }: { children: ReactNode }) {
  const controller = useUiSound();
  return (
    <SoundContext.Provider value={controller}>{children}</SoundContext.Provider>
  );
}

export function useSound(): UiSoundController {
  return useContext(SoundContext);
}
