import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { HistoryTable } from "@/components/history/history-table";
import { PageHeader } from "@/components/page-header";
import { buttonVariants } from "@/components/ui/button";
import { getSession } from "@/lib/auth/dal";
import { listSavedExams } from "@/lib/dynamodb/exam-history";
import type { SavedExamSummary } from "@/types/exam-history";

export const metadata: Metadata = {
  title: "Histórico — AWS Approve",
};

async function loadExams(userId: string): Promise<SavedExamSummary[] | null> {
  try {
    return await listSavedExams(userId);
  } catch (error) {
    console.error("Falha ao ler o histórico de provas", error);
    return null;
  }
}

export default async function HistoricoPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const exams = await loadExams(session.userId);

  return (
    <div className="mx-auto flex w-full max-w-[84rem] flex-col gap-10">
      <PageHeader title="Histórico">Suas provas concluídas, da mais recente à mais antiga.</PageHeader>
      <HistoryContent exams={exams} />
    </div>
  );
}

function HistoryContent({ exams }: { exams: SavedExamSummary[] | null }) {
  if (exams === null) {
    return (
      <p role="alert" className="text-destructive">
        O histórico não carregou. Atualize a página para tentar de novo.
      </p>
    );
  }

  if (exams.length === 0) {
    return (
      <div className="flex flex-col items-start gap-5 bg-secondary px-5 py-8 sm:px-10">
        <p className="text-lg text-foreground">Quando você finalizar uma prova, ela aparece aqui com todas as respostas.</p>
        <Link href="/simulados" className={buttonVariants({ size: "lg" })}>
          Escolher um simulado
        </Link>
      </div>
    );
  }

  return <HistoryTable exams={exams} />;
}
