import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PROVIDER_META, PROVIDER_ORDER } from "@/_data/certifications";
import { InProgressBanner } from "@/components/simulados/in-progress-banner";
import { SimuladoTable } from "@/components/simulados/simulado-table";
import { getSession } from "@/lib/auth/dal";
import { simuladosForProvider } from "@/lib/certifications/catalog";
import { getBestScores } from "@/lib/dynamodb/exam-history";
import { getSimuladoMeta } from "@/lib/dynamodb/simulados";
import { getPassingScore } from "@/lib/exam/constants";
import type { Certification } from "@/types/certification";
import type { SimuladoListing } from "@/types/simulado-listing";

export const metadata: Metadata = {
  title: "Simulados — AWS Approve",
};

async function toListing(
  certification: Certification,
  bestScores: Record<string, number>
): Promise<SimuladoListing | null> {
  const simulado = await getSimuladoMeta(certification.simuladoSlug!);
  if (!simulado) return null;

  return {
    slug: simulado.simuladoSlug,
    href: `/simulados/${certification.provider}/${certification.id}`,
    provider: certification.provider,
    code: certification.code || simulado.examCode,
    title: certification.title,
    examQuestionCount: simulado.examQuestionCount,
    examDurationMinutes: simulado.examDurationMinutes,
    passingScore: getPassingScore(simulado),
    savedScore: bestScores[simulado.simuladoSlug],
  };
}

export default async function SimuladosPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const bestScores = await getBestScores(session.userId);
  const certifications = PROVIDER_ORDER.flatMap(simuladosForProvider);
  const listings = (
    await Promise.all(certifications.map((certification) => toListing(certification, bestScores)))
  ).filter((listing) => listing !== null);
  const providers = PROVIDER_ORDER.filter((provider) =>
    listings.some((listing) => listing.provider === provider)
  ).map((provider) => ({ id: provider, label: PROVIDER_META[provider].label }));

  return (
    <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-12">
      <InProgressBanner listings={listings} />
      <SimuladoTable listings={listings} providers={providers} />
    </div>
  );
}
