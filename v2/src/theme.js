import { useSyncExternalStore } from "react";

// The theme lives on <html data-theme="light|dark"> (set before first paint in
// index.html, flipped by the nav toggle). SVG art that animates colours needs
// real hex values (framer can't tween var()), so it reads a palette from here.
const read = () => document.documentElement.dataset.theme === "dark" ? "dark" : "light";
const subscribe = (cb) => {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => mo.disconnect();
};

export function useTheme() {
  return useSyncExternalStore(subscribe, read, () => "light");
}

const PALETTES = {
  light: { ink: "#111111", muted: "#6b665f", line: "#e4e0d9", card: "#ffffff", soft: "#f4f2ee", tint: "#fff3ea", night: "#1b1b1b", onNight: "#ffffff", warn: "#b45309" },
  dark: { ink: "#e6edf3", muted: "#9ba6b4", line: "#2f3742", card: "#151b23", soft: "#1c2430", tint: "#3a2416", night: "#262d37", onNight: "#ffffff", warn: "#f0a35c" },
};

export function usePalette() {
  return PALETTES[useTheme()];
}
