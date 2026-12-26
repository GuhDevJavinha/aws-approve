import type { ReactNode } from "react";
import { groupByTier, isSimuladoAvailable } from "@/lib/certifications/catalog";
import { LABEL_CLASS } from "@/lib/styles";
import type { Certification } from "@/types/certification";
import { CertificationCard } from "./certification-card";

export function CertificationGrid({
  certifications,
  showStudyLink,
  bestScores,
  emptyState,
}: {
  certifications: Certification[];
  showStudyLink: boolean;
  bestScores: Record<string, number>;
  emptyState: ReactNode;
}) {
  if (certifications.length === 0) return <>{emptyState}</>;

  const groups = groupByTier(certifications);
  const sections = groups.map((group, position) => ({
    ...group,
    firstIndex: groups
      .slice(0, position)
      .reduce((count, previous) => count + previous.certifications.length, 0),
  }));

  return (
    <div className="flex flex-col gap-10">
      {sections.map((section) => (
        <section key={section.tier} className="flex flex-col gap-4">
          <div className="flex items-center gap-4">
            <h2 className="text-lg font-bold text-foreground">{section.label}</h2>
            <span aria-hidden className="h-px flex-1 bg-border" />
            <span className={LABEL_CLASS}>{section.certifications.length}</span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {section.certifications.map((certification, indexInSection) => (
              <CertificationCard
                key={certification.id}
                certification={certification}
                href={`/simulados/${certification.provider}/${certification.id}`}
                isAvailable={isSimuladoAvailable(certification)}
                showStudyLink={showStudyLink}
                savedScore={certification.simuladoSlug ? bestScores[certification.simuladoSlug] : undefined}
                index={section.firstIndex + indexInSection}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
