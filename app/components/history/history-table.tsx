import Link from "next/link";
import { formatDuration } from "@/lib/format-time";
import { cn } from "@/lib/utils";
import type { SavedExamSummary } from "@/types/exam-history";

const TIME_ZONE = "America/Sao_Paulo";
const DATE_FORMAT = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeZone: TIME_ZONE });
const TIME_FORMAT = new Intl.DateTimeFormat("pt-BR", { timeStyle: "short", timeZone: TIME_ZONE });

export function HistoryTable({ exams }: { exams: SavedExamSummary[] }) {
  return (
    <table className="w-full text-left">
      <thead>
        <tr className="border-b border-border text-[0.9375rem] text-form [&>th]:pb-3 [&>th]:font-medium">
          <th className="w-44 max-md:hidden">Data</th>
          <th>Prova</th>
          <th className="w-28 max-lg:hidden">Acertos</th>
          <th className="w-32 max-lg:hidden">Tempo</th>
          <th className="w-32 max-sm:hidden">Resultado</th>
          <th className="w-20">Nota</th>
          <th className="w-14">
            <span className="sr-only">Ação</span>
          </th>
        </tr>
      </thead>
      <tbody>
        {exams.map((exam) => (
          <HistoryRow key={exam.id} exam={exam} />
        ))}
      </tbody>
    </table>
  );
}

function HistoryRow({ exam }: { exam: SavedExamSummary }) {
  const completedAt = new Date(exam.completedAt);
  const resultClass = exam.passed ? "text-success" : "text-destructive";

  return (
    <tr className="relative border-b border-border transition-colors hover:bg-secondary/60 [&>td]:py-4">
      <td className="max-md:hidden">
        <time dateTime={exam.completedAt}>
          {DATE_FORMAT.format(completedAt)}
          <span className="block text-sm text-muted-foreground">
            {TIME_FORMAT.format(completedAt)}
          </span>
        </time>
      </td>
      <td className="pr-4 text-lg font-medium text-foreground">
        {exam.title}
        <span className="block text-sm font-normal text-muted-foreground md:hidden">
          {DATE_FORMAT.format(completedAt)}
        </span>
      </td>
      <td className="max-lg:hidden">
        {exam.correctCount} de {exam.totalCount}
      </td>
      <td className="max-lg:hidden">{formatDuration(exam.elapsedSeconds)}</td>
      <td className={cn("font-semibold max-sm:hidden", resultClass)}>{exam.passed ? "Aprovado" : "Reprovado"}</td>
      <td className={cn("text-lg font-bold", resultClass)}>{exam.scorePercent}%</td>
      <td className="text-right">
        <Link
          href={`/historico/${exam.id}`}
          aria-label={`Rever ${exam.title}`}
          className="font-semibold text-primary outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ring"
        >
          Rever
        </Link>
      </td>
    </tr>
  );
}
