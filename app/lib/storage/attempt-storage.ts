import type { Attempt, CompletedResult } from "@/types/simulado";

const inProgressKey = (slug: string) => `aws-approve:attempt:${slug}`;
const historyKey = (slug: string) => `aws-approve:history:${slug}`;

export function saveInProgressAttempt(attempt: Attempt): void {
  localStorage.setItem(inProgressKey(attempt.simuladoSlug), JSON.stringify(attempt));
}

export function loadInProgressAttempt(slug: string): Attempt | null {
  const raw = localStorage.getItem(inProgressKey(slug));
  if (!raw) return null;
  try {
    return withNewFieldDefaults(JSON.parse(raw) as Attempt);
  } catch {
    return null;
  }
}

function withNewFieldDefaults(attempt: Attempt): Attempt {
  return {
    ...attempt,
    config: {
      ...attempt.config,
      immediateFeedback: attempt.config.immediateFeedback ?? false,
      excludeMatchAndOrder: attempt.config.excludeMatchAndOrder ?? false,
    },
    states: attempt.states.map((state) => ({ ...state, locked: state.locked ?? false })),
  };
}

export function latestInProgressSlug(slugs: readonly string[]): string | null {
  const attempts = slugs.map(loadInProgressAttempt).filter((attempt) => attempt !== null);
  attempts.sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  return attempts[0]?.simuladoSlug ?? null;
}

export function clearInProgressAttempt(slug: string): void {
  localStorage.removeItem(inProgressKey(slug));
}

export function saveCompletedResult(result: CompletedResult): void {
  const history = loadHistory(result.simuladoSlug);
  history.push(result);
  localStorage.setItem(historyKey(result.simuladoSlug), JSON.stringify(history));
}

export function loadHistory(slug: string): CompletedResult[] {
  const raw = localStorage.getItem(historyKey(slug));
  if (!raw) return [];
  try {
    return JSON.parse(raw) as CompletedResult[];
  } catch {
    return [];
  }
}

export function getBestScore(slug: string): number | null {
  const history = loadHistory(slug);
  if (history.length === 0) return null;
  return Math.max(...history.map((entry) => entry.scorePercent));
}
