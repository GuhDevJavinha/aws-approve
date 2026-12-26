import { useSyncExternalStore } from "react";
import { getBestScore } from "@/lib/storage/attempt-storage";

const emptySubscribe = () => () => {};

export function useBestScore(simuladoSlug: string | undefined, savedScore: number | undefined): number | null {
  const localScore = useSyncExternalStore(
    emptySubscribe,
    () => (simuladoSlug ? getBestScore(simuladoSlug) : null),
    () => null
  );
  const scores = [localScore, savedScore].filter((score) => typeof score === "number");
  return scores.length === 0 ? null : Math.max(...scores);
}
