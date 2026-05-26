import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo } from "react";
import { AppShell } from "@/components/mentor/AppShell";
import { useAppState } from "@/lib/mentor/store";

export const Route = createFileRoute("/mes")({
  component: MesPage,
  head: () => ({ meta: [{ title: "Mês · Mentor PMES OS" }] }),
});

function MesPage() {
  const { state } = useAppState();
  const navigate = useNavigate();
  useEffect(() => {
    if (!state.onboarding) navigate({ to: "/onboarding" });
  }, [state.onboarding, navigate]);

  const monthStart = useMemo(() => {
    const d = new Date();
    d.setDate(1);
    d.setHours(0, 0, 0, 0);
    return d.toISOString().slice(0, 10);
  }, []);

  const sessions = state.sessions.filter((s) => s.date.slice(0, 10) >= monthStart);
  const horas = sessions.reduce((s, x) => s + x.durationMin, 0) / 60;
  const dias = new Set(sessions.map((s) => s.date.slice(0, 10))).size;
  const questoes = sessions.reduce((s, x) => s + x.questions, 0);
  const acertos = sessions.reduce((s, x) => s + x.correct, 0);
  const taxa = questoes ? Math.round((acertos / questoes) * 100) : 0;

  const ranking = state.disciplines
    .map((d) => {
      const ss = sessions.filter((s) => s.disciplineId === d.id);
      const h = ss.reduce((sum, x) => sum + x.durationMin, 0) / 60;
      const q = ss.reduce((sum, x) => sum + x.questions, 0);
      const a = ss.reduce((sum, x) => sum + x.correct, 0);
      return { id: d.id, name: d.name, color: d.color, h, q, taxa: q ? Math.round((a / q) * 100) : 0 };
    })
    .sort((a, b) => b.h - a.h);

  const maxH = Math.max(0.1, ...ranking.map((r) => r.h));

  if (!state.onboarding) return null;

  return (
    <AppShell>
      <div className="px-6 lg:px-10 py-8 max-w-6xl mx-auto">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-[0.2em] text-primary mb-1.5">
            Controle mensal
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Visão do mês</h1>
          <p className="text-muted-foreground mt-1">Sua operação acumulada desde o dia 1.</p>
        </div>

        <div className="grid sm:grid-cols-4 gap-4 mb-8">
          <Stat label="Horas" value={horas.toFixed(1)} />
          <Stat label="Dias ativos" value={dias} />
          <Stat label="Questões" value={questoes} />
          <Stat label="Acertos" value={`${acertos}`} sub={`${taxa}% taxa`} />
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h2 className="font-semibold mb-4">Ranking de disciplinas</h2>
          <div className="space-y-3">
            {ranking.map((r) => (
              <div key={r.id}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="font-medium">{r.name}</span>
                  <span className="text-muted-foreground tabular-nums">
                    {r.h.toFixed(1)}h · {r.q}q · {r.taxa}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full"
                    style={{ width: `${(r.h / maxH) * 100}%`, backgroundColor: r.color }}
                  />
                </div>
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