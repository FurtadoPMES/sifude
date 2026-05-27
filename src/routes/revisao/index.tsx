import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useAppState } from "@/lib/mentor/store";
import { getFlashcardsDueToday } from "@/lib/mentor/flashcards";
import { CreateFlashcardDialog } from "@/components/mentor/CreateFlashcardDialog";
import { DailyQueue } from "@/components/mentor/DailyQueue";

function RevisaoPage() {
  const { state, hydrated, createFlashcard, deleteFlashcard } = useAppState();
  const [open, setOpen] = useState(false);

  const flashcardsDueToday = useMemo(() => {
    if (!state.flashcards) return [];
    return getFlashcardsDueToday(state.flashcards);
  }, [state.flashcards]);

  const disciplines = useMemo(() => {
    const unique = new Set(state.flashcards.map((f) => f.discipline));
    const fromDisciplines = state.disciplines.map((d) => d.nome);
    return Array.from(new Set([...unique, ...fromDisciplines])).sort();
  }, [state.flashcards, state.disciplines]);

  if (!hydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Revisão</h1>
          <p className="text-gray-600">
            Sistema de revisão baseado em repetição espaçada
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <p className="text-gray-600 text-sm font-medium">Total de Flashcards</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {state.flashcards.length}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <p className="text-gray-600 text-sm font-medium">Para Revisar Hoje</p>
            <p className="text-3xl font-bold text-indigo-600 mt-2">
              {flashcardsDueToday.length}
            </p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <p className="text-gray-600 text-sm font-medium">Disciplinas</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              {disciplines.length}
            </p>
          </div>
        </div>

        {/* Action Button */}
        <div className="mb-8">
          <Button
            size="lg"
            className="bg-indigo-600 hover:bg-indigo-700"
            onClick={() => setOpen(true)}
          >
            + Criar Flashcard
          </Button>
        </div>

        {/* Daily Queue */}
        <DailyQueue
          flashcards={flashcardsDueToday}
          onDeleteFlashcard={deleteFlashcard}
        />
      </div>

      {/* Create Flashcard Dialog */}
      <CreateFlashcardDialog
        open={open}
        onOpenChange={setOpen}
        disciplines={disciplines}
        onCreate={(data) => {
          createFlashcard(
            data.front,
            data.back,
            data.discipline,
            data.topic,
            data.difficulty
          );
        }}
      />
    </div>
  );
}

export const Route = createFileRoute("/revisao/")({
  component: RevisaoPage,
});
