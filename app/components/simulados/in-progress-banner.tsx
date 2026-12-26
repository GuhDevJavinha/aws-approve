"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { latestInProgressSlug, loadInProgressAttempt } from "@/lib/storage/attempt-storage";
import { cn } from "@/lib/utils";
import type { QuestionState } from "@/types/simulado";
import type { SimuladoListing } from "@/types/simulado-listing";

const emptySubscribe = () => () => {};

function hasAnswer(state: QuestionState): boolean {
  return state.picked.length > 0 || (state.slots.length > 0 && state.slots.every((slot) => slot !== null));
}

export function InProgressBanner({ listings }: { listings: SimuladoListing[] }) {
  const slug = useSyncExternalStore(
    emptySubscribe,
    () => latestInProgressSlug(listings.map((listing) => listing.slug)),
    () => null
  );
  const attempt = slug ? loadInProgressAttempt(slug) : null;
  const listing = listings.find((candidate) => candidate.slug === slug);
  if (!attempt || !listing) return null;

  const answeredCount = attempt.states.filter(hasAnswer).length;
  const minutesLeft = Math.ceil(attempt.secondsRemaining / 60);

  return (
    <section
      aria-label="Prova em andamento"
      className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 bg-secondary px-5 py-7 sm:px-10 sm:py-9"
    >
      <div className="flex min-w-0 flex-1 basis-80 flex-col gap-4">
        <h2 className="text-2xl leading-tight font-bold tracking-[-0.02em] text-foreground sm:text-[1.75rem]">
          Continue: {listing.title}
        </h2>
        <div aria-hidden className="flex max-h-24 max-w-3xl flex-wrap gap-[5px] overflow-hidden">
          {attempt.states.map((state, position) => (
            <span
              key={position}
              className={cn(
                "size-4 rounded-full border border-border bg-background",
                hasAnswer(state) && "border-primary bg-primary"
              )}
            />
          ))}
        </div>
        <p className="text-muted-foreground">
          {answeredCount} de {attempt.states.length} respondidas
          {attempt.config.timerEnabled ? `, ${minutesLeft} min restantes` : ""}
        </p>
      </div>
      <Link href={`/exam/${listing.slug}`} className={cn(buttonVariants({ size: "lg" }), "text-base font-semibold")}>
        Continuar a prova
      </Link>
    </section>
  );
}
