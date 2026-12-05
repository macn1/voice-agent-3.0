import { useSyncExternalStore } from "react";
// v2: drops tiers saved by the old monitor, which could strand a machine on "low" (no animation).
const KEY = "aurlynn-tier-v2";
const listeners = /* @__PURE__ */ new Set();
let current = null;
function detect() {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved === "high" || saved === "medium" || saved === "low") return saved;
  } catch {
    /* storage blocked: detect from the device */
  }
  const nav = navigator;
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 8;
  if (nav.connection?.saveData || cores <= 2 || mem <= 2) return "low";
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  if (cores <= 4 || mem <= 4 || coarse || window.innerWidth < 768) return "medium";
  return "high";
}
function get() {
  if (current === null) current = detect();
  return current;
}
function getTier() {
  return get();
}
function setTier(next) {
  if (next === current) return;
  current = next;
  try {
    sessionStorage.setItem(KEY, next);
  } catch {
    /* storage blocked: tier lasts for this page load */
  }
  listeners.forEach((l) => l());
}
function downgradeTier() {
  // The frame-rate monitor may only step high -> medium. "low" (static art, no waves) is
  // reserved for devices that report it up front (save-data, <=2 cores, <=2GB).
  if (get() === "high") setTier("medium");
}
function useTier() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    get,
    () => "high"
  );
}
export {
  downgradeTier,
  getTier,
  setTier,
  useTier
};

/* Ported from website: src/lib/quality.js */
