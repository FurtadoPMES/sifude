import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface ResultSearchParams {
  reviewed?: number;
}

function ResultadoPage() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/revisao/resultado" }) as ResultSearchParams;
  const reviewed = search.reviewed ?? 0;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="text-6xl mb-4">✅</div>
          <CardTitle className="text-3xl">Revisão Concluída!</CardTitle>
          <CardDescription>Parabéns pelo seu empenho</CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Stats */}
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-lg border border-green-200">
            <p className="text-sm text-gray-600 font-medium mb-2">Flashcards Revisados</p>
            <p className="text-4xl font-bold text-green-600">{reviewed}</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
              <span className="text-2xl">🧠</span>
              <div>
                <p className="text-sm font-medium text-gray-900">Memória fortalecida</p>
                <p className="text-xs text-gray-600">Seus cartões foram atualizados</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
              <span className="text-2xl">📅</span>
              <div>
                <p className="text-sm font-medium text-gray-900">Próximas revisões agendadas</p>
                <p className="text-xs text-gray-600">Com base na dificuldade</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded">
              <span className="text-2xl">🔄</span>
              <div>
                <p className="text-sm font-medium text-gray-900">Repetição espaçada ativa</p>
                <p className="text-xs text-gray-600">Sistema SM-2 aplicado</p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2 pt-4">
            <Button
              className="w-full bg-indigo-600 hover:bg-indigo-700"
              onClick={() => navigate({ to: "/revisao" })}
            >
              Voltar para Revisão
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => navigate({ to: "/dashboard" })}
            >
              Ir para Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export const Route = createFileRoute("/revisao/resultado")({
  component: ResultadoPage,
  validateSearch: (search: Record<string, unknown>): ResultSearchParams => ({
    reviewed: typeof search.reviewed === "number" ? search.reviewed : 0,
  }),
});
