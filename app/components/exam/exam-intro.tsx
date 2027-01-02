"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { countMatchAndOrderQuestions, officialQuestionCount } from "@/lib/exam/build-attempt";
import { getPassingScore } from "@/lib/exam/constants";
import type { ExamConfig, Simulado } from "@/types/simulado";

const DEFAULT_CONFIG: ExamConfig = {
  questionSource: "all",
  timerEnabled: false,
  immediateFeedback: false,
  excludeMatchAndOrder: false,
  shuffleQuestions: false,
  shuffleOptions: false,
};

export function ExamIntro({
  simulado,
  onStart,
}: {
  simulado: Simulado;
  onStart: (config: ExamConfig) => void;
}) {
  const [config, setConfig] = useState<ExamConfig>(DEFAULT_CONFIG);

  const matchAndOrderCount = countMatchAndOrderQuestions(simulado.questions);
  const availableCount = simulado.questions.length - (config.excludeMatchAndOrder ? matchAndOrderCount : 0);
  const officialCount = officialQuestionCount(simulado, config, availableCount);

  function applyRealExamPreset() {
    setConfig((c) => ({
      ...c,
      questionSource: "official",
      timerEnabled: true,
      immediateFeedback: false,
      shuffleQuestions: true,
      shuffleOptions: true,
    }));
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="w-full max-w-2xl mx-auto px-4 py-10 sm:py-14"
    >
      <div className="flex flex-col gap-8">
        <header className="flex flex-col gap-3">
          <h1 className="text-3xl leading-tight font-bold tracking-[-0.03em] text-foreground sm:text-[2.75rem]">
            {simulado.title}
          </h1>
          <p className="text-base text-muted-foreground">
            A prova oficial tem {simulado.examQuestionCount} questões em {simulado.examDurationMinutes} min, com nota
            de aprovação de {getPassingScore(simulado)}%. O banco tem {simulado.questions.length} questões.
          </p>
        </header>
        <div className="flex flex-col gap-6">
          <Button type="button" variant="outline" size="lg" onClick={applyRealExamPreset}>
            Simular prova real
          </Button>

          <div className="flex flex-col divide-y divide-border border-y border-border">
            <ToggleRow
              label="Quantidade oficial de questões"
              description={`Usa ${officialCount} de ${availableCount} questões, sorteadas.`}
              checked={config.questionSource === "official"}
              onCheckedChange={(checked) =>
                setConfig((c) => ({ ...c, questionSource: checked ? "official" : "all" }))
              }
            />
            {config.questionSource === "official" ? (
              <QuestionCountRow
                value={config.questionCount ?? simulado.examQuestionCount}
                max={availableCount}
                onChange={(questionCount) => setConfig((c) => ({ ...c, questionCount }))}
              />
            ) : null}
            {matchAndOrderCount > 0 ? (
              <ToggleRow
                label="Sem questões de correspondência/ordenação"
                description={`Remove ${matchAndOrderCount} ${matchAndOrderCount === 1 ? "questão" : "questões"} de correspondência/ordenação.`}
                checked={config.excludeMatchAndOrder}
                onCheckedChange={(checked) => setConfig((c) => ({ ...c, excludeMatchAndOrder: checked }))}
              />
            ) : null}
            <ToggleRow
              label="Cronômetro"
              description="Ao zerar, o simulado é finalizado automaticamente."
              checked={config.timerEnabled}
              onCheckedChange={(checked) => setConfig((c) => ({ ...c, timerEnabled: checked }))}
            />
            <ToggleRow
              label="Feedback imediato"
              description="Confirme cada resposta para ver o gabarito na hora. A questão fica travada."
              checked={config.immediateFeedback}
              onCheckedChange={(checked) => setConfig((c) => ({ ...c, immediateFeedback: checked }))}
            />
            <ToggleRow
              label="Embaralhar questões"
              description="A ordem muda a cada tentativa."
              checked={config.shuffleQuestions}
              onCheckedChange={(checked) => setConfig((c) => ({ ...c, shuffleQuestions: checked }))}
            />
            <ToggleRow
              label="Embaralhar alternativas"
              description="Vale para múltipla escolha e resposta múltipla."
              checked={config.shuffleOptions}
              onCheckedChange={(checked) => setConfig((c) => ({ ...c, shuffleOptions: checked }))}
            />
          </div>

          <Button type="button" size="lg" onClick={() => onStart(config)} className="w-full">
            Iniciar exame
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

function QuestionCountRow({
  value,
  max,
  onChange,
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 px-1 py-4">
      <span>
        <span className="block font-semibold text-foreground">Número de questões</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">Escolha de 1 a {max}.</span>
      </span>
      <Input
        type="number"
        min={1}
        max={max}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-24 text-right"
        aria-label="Número de questões"
      />
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onCheckedChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 px-1 py-4 transition-colors hover:bg-secondary/60">
      <span>
        <span className="block font-semibold text-foreground">{label}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">{description}</span>
      </span>
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
    </label>
  );
}
