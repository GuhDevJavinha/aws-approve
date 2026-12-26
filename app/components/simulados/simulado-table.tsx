"use client";

import { useState } from "react";
import Link from "next/link";
import { useBestScore } from "@/hooks/use-best-score";
import { cn } from "@/lib/utils";
import type { CertificationProvider } from "@/types/certification";
import type { SimuladoListing } from "@/types/simulado-listing";

export interface ProviderOption {
  id: CertificationProvider;
  label: string;
}

type Filter = CertificationProvider | "all";

export function SimuladoTable({ listings, providers }: { listings: SimuladoListing[]; providers: ProviderOption[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = listings.filter((listing) => filter === "all" || listing.provider === filter);
  const options: { id: Filter; label: string; count: number }[] = [
    { id: "all", label: "Todos", count: listings.length },
    ...providers.map((provider) => ({
      ...provider,
      count: listings.filter((listing) => listing.provider === provider.id).length,
    })),
  ];

  return (
    <section className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-4">
        <h1 className="text-3xl leading-tight font-bold tracking-[-0.03em] text-foreground sm:text-[2.75rem]">
          Escolha um simulado
        </h1>
        <div role="group" aria-label="Filtrar por provedor" className="flex flex-wrap gap-x-6 gap-y-2">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={filter === option.id}
              onClick={() => setFilter(option.id)}
              className={cn(
                "flex h-9 cursor-pointer items-center gap-2 rounded-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring",
                filter === option.id && "font-semibold"
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "size-[1.125rem] rounded-full border border-border",
                  filter === option.id && "border-primary bg-primary"
                )}
              />
              {option.label} ({option.count})
            </button>
          ))}
        </div>
      </div>

      <table className="w-full text-left">
        <thead>
          <tr className="border-b border-border text-[0.9375rem] text-form [&>th]:pb-3 [&>th]:font-medium">
            <th className="w-32 max-md:hidden">Código</th>
            <th>Prova</th>
            <th className="w-28 max-lg:hidden">Questões</th>
            <th className="w-28 max-lg:hidden">Tempo</th>
            <th className="w-24 max-lg:hidden">Corte</th>
            <th className="w-32 max-sm:hidden">Melhor nota</th>
            <th className="w-16">
              <span className="sr-only">Ação</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {visible.map((listing) => (
            <SimuladoRow key={listing.slug} listing={listing} />
          ))}
        </tbody>
      </table>
    </section>
  );
}

function SimuladoRow({ listing }: { listing: SimuladoListing }) {
  const bestScore = useBestScore(listing.slug, listing.savedScore);
  const passed = bestScore !== null && bestScore >= listing.passingScore;

  return (
    <tr className="relative border-b border-border transition-colors hover:bg-secondary/60 [&>td]:py-4">
      <td className="font-bold text-primary max-md:hidden">{listing.code}</td>
      <td className="pr-4 text-lg font-medium text-foreground">
        {listing.title}
        <span className="block text-sm font-normal text-muted-foreground lg:hidden">
          {listing.examQuestionCount} questões, {listing.examDurationMinutes} min
        </span>
      </td>
      <td className="max-lg:hidden">{listing.examQuestionCount}</td>
      <td className="max-lg:hidden">{listing.examDurationMinutes} min</td>
      <td className="max-lg:hidden">{listing.passingScore}%</td>
      <td className={cn("font-semibold max-sm:hidden", passed ? "text-success" : "text-foreground")}>
        {bestScore === null ? null : `${bestScore}%`}
      </td>
      <td className="text-right">
        <Link
          href={listing.href}
          aria-label={`Iniciar ${listing.title}`}
          className="font-semibold text-primary outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          Iniciar
        </Link>
      </td>
    </tr>
  );
}
