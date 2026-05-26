import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { AppShell } from "@/components/mentor/AppShell";
import { useAppState } from "@/lib/mentor/store";
import { generateSchedule, groupIntoWeeks } from "@/lib/mentor/schedule";
import { CheckCircle2, Circle } from "lucide-react";

export const Route = createFileRoute("/semana")({
  component: SemanaPage,
  head: () => ({ meta: [{ title: "Semana · Mentor PMES OS" }] }),
});

function SemanaPage() {
  const { state } = useAppState();
  const navigate = useNavigate();
  useEffect(() => {
    if (!state.onboarding) navigate({ to: "/onboarding" });
  }, [state.onboarding, navigate]);

  const week = useMemo(() => {
    if (!state.onboarding) return null;
    const days = generateSchedule(state.onboarding, state.disciplines, 7);
    return groupIntoWeeks(days)[0] ?? null;
  }, [state.onboarding, state.disciplines]);

  const weekSessions = useMemo(() => {
    if (!week) return [];
    return state.sessions.filter(
      (s) => s.date.slice(0, 10) >= week.startDate && s.date.slice(0, 10) <= week.endDate,
    );
  }, [state.sessions, week]);

  if (!state.onboarding || !week) return null;

  const horas = weekSessions.reduce((s, x) => s + x.durationMin, 0) / 60;
  const questoes = weekSessions.reduce((s, x) => s + x.questions, 0);
  const acertos = weekSessions.reduce((s, x) => s + x.correct, 0);
  const taxa = questoes ? Math.round((acertos / questoes) * 100) : 0;
  const diasAtivos = new Set(weekSessions.map((s) => s.date.slice(0, 10))).size;

  const completedKeys = new Set(weekSessions.map((s) => `${s.topicId}-${s.kind}`));
  const totalTarefas = week.days.reduce((s, d) => s + d.blocks.length, 0);
  const tarefasFeitas = week.days.reduce(
    (s, d) => s + d.blocks.filter((b) => completedKeys.has(`${b.topicId}-${b.kind}`)).length,
    0,
  );

  return (
    <AppShell>
      <div className="px-6 lg:px-10 py-8 max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-[0.2em] text-primary mb-1.5">
            Controle semanal
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Semana em curso</h1>
          <p className="text-muted-foreground mt-1">{week.objective}</p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <Stat label="Tarefas" value={`${tarefasFeitas}/${totalTarefas}`} />
          <Stat label="Horas" value={horas.toFixed(1)} sub={`Meta ${state.onboarding.weeklyHoursGoal}h`} />
          <Stat label="Dias ativos" value={`${diasAtivos}/7`} />
          <Stat label="Questões" value={questoes} />
          <Stat label="Acertos" value={`${acertos}`} sub={`${taxa}% taxa`} />
        </div>

        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="px-5 py-3 border-b border-border font-semibold">Checklist da semana</div>
          <div className="divide-y divide-border">
            {week.days.map((d) => (
              <div key={d.date} className="px-5 py-3">
                <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">
                  {d.label} · {d.totalHours}h
                </div>
                {d.blocks.length === 0 ? (
                  <div className="text-xs text-muted-foreground">Descanso</div>
                ) : (
                  <div className="space-y-1">
                    {d.blocks.map((b) => {
                      const done = completedKeys.has(`${b.topicId}-${b.kind}`);
                      return (
                        <div key={`${b.topicId}-${b.kind}`} className="flex items-center gap-2 text-sm">
                          {done ? (
                            <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                          ) : (
                            <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                          )}
                          <span className={done ? "line-through text-muted-foreground" : ""}>
                            {b.disciplineName} · {b.topicName}
                          </span>
                          <span className="text-[10px] text-muted-foreground ml-auto">
                            {b.kind === "novo" ? "Novo" : "Revisão"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ label, value, sub }: { label: string; value: React.ReactNode; sub?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="text-[10px] uppercase tracking-widest text-muted-foreground">{label}</div>
      <div className="mt-2 text-2xl font-bold tabular-nums">{value}</div>
      {sub && <div className="text-xs text-muted-foreground mt-0.5">{sub}</div>}
    </div>
  );
}