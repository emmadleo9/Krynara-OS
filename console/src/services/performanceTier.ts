export type PerformanceTier = "lite" | "standard" | "full";

export function usePerformanceTier() {
  return { tier: "full" as PerformanceTier, pollingIntervalMs: 5000 };
}
