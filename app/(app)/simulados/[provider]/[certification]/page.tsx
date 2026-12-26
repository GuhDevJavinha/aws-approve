import { notFound, redirect } from "next/navigation";
import { PROVIDER_META } from "@/_data/certifications";
import { Breadcrumb } from "@/components/nav/breadcrumb";
import { NoSimulado } from "@/components/simulados/no-simulado";
import { SimuladoSummary } from "@/components/simulados/simulado-summary";
import { getSession } from "@/lib/auth/dal";
import { findCertification, isCertificationProvider } from "@/lib/certifications/catalog";
import { getBestScores } from "@/lib/dynamodb/exam-history";
import { getSimuladoMeta } from "@/lib/dynamodb/simulados";
import { getPassingScore } from "@/lib/exam/constants";

export default async function SimuladoPage(
  props: PageProps<"/simulados/[provider]/[certification]">
) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { provider, certification: certificationId } = await props.params;
  if (!isCertificationProvider(provider)) notFound();

  const certification = findCertification(provider, certificationId);
  if (!certification) notFound();

  const meta = PROVIDER_META[provider];
  const simulado = certification.simuladoSlug
    ? await getSimuladoMeta(certification.simuladoSlug)
    : undefined;
  const bestScores = simulado ? await getBestScores(session.userId) : {};

  return (
    <div className="mx-auto max-w-6xl flex flex-col gap-8">
      <Breadcrumb
        crumbs={[
          { label: "Simulados", href: "/simulados" },
          { label: meta.label, href: `/simulados/${provider}` },
          { label: certification.code || certification.title },
        ]}
      />

      {simulado ? (
        <SimuladoSummary
          certification={certification}
          simuladoSlug={simulado.simuladoSlug}
          bankSize={simulado.questionCount}
          examQuestionCount={simulado.examQuestionCount}
          examDurationMinutes={simulado.examDurationMinutes}
          passingScore={getPassingScore(simulado)}
          savedScore={bestScores[simulado.simuladoSlug]}
        />
      ) : (
        <NoSimulado certification={certification} providerLabel={meta.label} />
      )}
    </div>
  );
}
