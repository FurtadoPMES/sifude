import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Shield, ChevronRight, ChevronLeft, Target, Clock, CalendarDays } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { useAppState, WEEKDAYS, type Goal, type OnboardingData, type Weekday } from "@/lib/mentor/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/onboarding")({
  component: OnboardingPage,
  head: () => ({ meta: [{ title: "Onboarding · Mentor PMES" }] }),
});

const defaultHours: Record<Weekday, number> = {
  seg: 2, ter: 2, qua: 2, qui: 2, sex: 2, sab: 4, dom: 4,
};

const defaultData: OnboardingData = {
  examDate: "",
  hours: defaultHours,
  routine: { trabalho: false, faculdade: false, academia: false, outros: "" },
  goal: "fechar",
  concurso: "CFSD PMES",
  nivel: "intermediario",
  dayStart: "09:00",
  restDays: [],
  redacaoDays: ["sab"],
  weeklyHoursGoal: 20,
  redacoesPorSemana: 1,
  questoesDiarias: 20,
};

function OnboardingPage() {
  const { state, setOnboarding } = useAppState();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [data, setData] = useState<OnboardingData>(state.onboarding ?? defaultData);

  useEffect(() => {
    if (state.onboarding) setData(state.onboarding);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.onboarding?.examDate]);

  const totalSteps = 4;
  const progress = ((step + 1) / totalSteps) * 100;

  const next = () => setStep((s) => Math.min(totalSteps - 1, s + 1));
  const prev = () => setStep((s) => Math.max(0, s - 1));

  const finish = () => {
    setOnboarding(data);
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border">
        <div className="max-w-3xl mx-auto px-6 py-5 flex items-center gap-3">
          <div
            className="h-9 w-9 rounded-md flex items-center justify-center text-primary-foreground"
            style={{ background: "var(--gradient-premium)", boxShadow: "var(--shadow-gold)" }}
          >
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <div className="font-bold tracking-wider">MENTOR PMES</div>
            <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              Configuração Operacional
            </div>
          </div>
        </div>
        <div className="h-1 bg-muted">
          <div
            className="h-full transition-all"
            style={{ width: `${progress}%`, background: "var(--gradient-premium)" }}
          />
        </div>
      </header>

      <main className="flex-1 px-6 py-10">
        <div className="max-w-3xl mx-auto">
          <div className="text-xs uppercase tracking-[0.2em] text-primary mb-2">
            Etapa {step + 1} de {totalSteps}
          </div>

          {step === 0 && (
            <Section
              icon={<CalendarDays className="h-5 w-5" />}
              title="Quando é a sua prova?"
              subtitle="Definimos o cronograma operacional até o dia da batalha."
            >
              <div className="grid sm:grid-cols-2 gap-4 max-w-2xl">
                <div className="space-y-2">
                  <Label>Data da prova</Label>
                  <Input
                    type="date"
                    value={data.examDate}
                    onChange={(e) => setData({ ...data, examDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Concurso</Label>
                  <Input
                    value={data.concurso}
                    onChange={(e) => setData({ ...data, concurso: e.target.value })}
                    placeholder="CFSD PMES"
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Seu nível atual</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {(["iniciante", "intermediario", "avancado"] as const).map((n) => (
                      <button
                        key={n}
                        onClick={() => setData({ ...data, nivel: n })}
                        className={cn(
                          "rounded-md border px-3 py-2 text-sm capitalize transition-colors",
                          data.nivel === n
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-card hover:border-primary/40",
                        )}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </Section>
          )}

          {step === 1 && (
            <Section
              icon={<Clock className="h-5 w-5" />}
              title="Quantas horas você pode estudar?"
              subtitle="Distribua suas horas disponíveis por dia da semana."
            >
              <div className="grid sm:grid-cols-[1fr_auto] gap-4 mb-6 max-w-lg">
                <div className="space-y-2">
                  <Label>Horário inicial padrão</Label>
                  <Input
                    type="time"
                    value={data.dayStart}
                    onChange={(e) => setData({ ...data, dayStart: e.target.value || "09:00" })}
                  />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {WEEKDAYS.map((d) => (
                  <div
                    key={d.key}
                    className="flex items-center justify-between rounded-md border border-border bg-card px-4 py-3"
                  >
                    <div className="flex items-center gap-3">
                      <Checkbox
                        checked={!data.restDays.includes(d.key)}
                        onCheckedChange={(v) => {
                          const active = !!v;
                          setData({
                            ...data,
                            restDays: active
                              ? data.restDays.filter((x) => x !== d.key)
                              : [...data.restDays, d.key],
                          });
                        }}
                      />
                      <span className="text-sm font-medium">{d.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        min={0}
                        max={12}
                        className="w-20 text-right"
                        value={data.hours[d.key]}
                        disabled={data.restDays.includes(d.key)}
                        onChange={(e) =>
                          setData({
                            ...data,
                            hours: { ...data.hours, [d.key]: Number(e.target.value) || 0 },
                          })
                        }
                      />
                      <span className="text-xs text-muted-foreground">h</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-lg border border-border bg-card p-4 mt-6">
                <div className="text-sm font-semibold mb-2">Dias preferidos para redação</div>
                <div className="grid grid-cols-4 gap-2">
                  {WEEKDAYS.map((d) => (
                    <button
                      key={d.key}
                      type="button"
                      onClick={() => {
                        const selected = data.redacaoDays.includes(d.key);
                        setData({
                          ...data,
                          redacaoDays: selected
                            ? data.redacaoDays.filter((day) => day !== d.key)
                            : [...data.redacaoDays, d.key],
                        });
                      }}
                      className={cn(
                        "rounded-md border px-3 py-2 text-sm transition-all",
                        data.redacaoDays.includes(d.key)
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-card text-muted-foreground hover:border-primary/40",
                      )}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  Selecione os dias em que prefere trabalhar redações. O plano vai respeitar essa preferência sempre que possível.
                </p>
              </div>
              <p className="text-xs text-muted-foreground mt-4">
                Desmarque dias de descanso. O sistema respeita a capacidade real: até 2h → 1 conteúdo · 2–4h → 2 · 4–6h → 3 · 6–8h → 4 · mais de 8h → 5.
              </p>
            </Section>
          )}

          {step === 3 && (
            <Section
              icon={<Target className="h-5 w-5" />}
              title="Qual é o seu objetivo agora?"
              subtitle="Ajustamos o foco do cronograma de acordo com a sua fase."
            >
              <div className="grid sm:grid-cols-3 gap-3">
                {(
                  [
                    ["fechar", "Fechar edital", "Cobrir todo o conteúdo."],
                    ["revisar", "Revisar", "Reforçar o que já estudou."],
                    ["manutencao", "Manutenção", "Manter o nível até a prova."],
                  ] as const
                ).map(([val, title, desc]) => (
                  <button
                    key={val}
                    onClick={() => setData({ ...data, goal: val as Goal })}
                    className={cn(
                      "text-left rounded-md border bg-card p-4 transition-all",
                      data.goal === val
                        ? "border-primary shadow-[var(--shadow-gold)]"
                        : "border-border hover:border-primary/40",
                    )}
                  >
                    <div className="font-semibold">{title}</div>
                    <div className="text-xs text-muted-foreground mt-1">{desc}</div>
                  </button>
                ))}
              </div>
              <div className="grid sm:grid-cols-3 gap-4 mt-8">
                <div className="space-y-2">
                  <Label>Meta semanal (horas)</Label>
                  <Input
                    type="number"
                    min={1}
                    max={80}
                    value={data.weeklyHoursGoal}
                    onChange={(e) =>
                      setData({ ...data, weeklyHoursGoal: Number(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Questões por dia (alvo)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={200}
                    value={data.questoesDiarias}
                    onChange={(e) =>
                      setData({ ...data, questoesDiarias: Number(e.target.value) || 0 })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Redações por semana</Label>
                  <Input
                    type="number"
                    min={0}
                    max={5}
                    value={data.redacoesPorSemana}
                    onChange={(e) =>
                      setData({ ...data, redacoesPorSemana: Number(e.target.value) || 0 })
                    }
                  />
                </div>
              </div>
            </Section>
          )}

          <div className="flex justify-between mt-10">
            <Button variant="outline" onClick={prev} disabled={step === 0}>
              <ChevronLeft className="h-4 w-4 mr-1" /> Voltar
            </Button>
            {step < totalSteps - 1 ? (
              <Button
                onClick={next}
                disabled={step === 0 && !data.examDate}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Avançar <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            ) : (
              <Button
                onClick={finish}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
              >
                Iniciar operação
              </Button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

function Section({
  icon,
  title,
  subtitle,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center gap-2 text-primary">{icon}</div>
      <h1 className="text-2xl sm:text-3xl font-bold mt-2 tracking-tight">{title}</h1>
      <p className="text-muted-foreground mt-1 mb-8">{subtitle}</p>
      {children}
    </div>
  );
}