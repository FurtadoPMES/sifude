import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { useAppState } from "@/lib/mentor/store";
import { getFlashcardsDueToday } from "@/lib/mentor/flashcards";
import { FlashcardReview } from "@/components/mentor/FlashcardReview";

function RevisarPage() {
  const navigate = useNavigate();
  const { state, hydrated, reviewFlashcard } = useAppState();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [reviewedCount, setReviewedCount] = useState(0);

  const flashcardsDueToday = useMemo(() => {
    if (!state.flashcards) return [];
    return getFlashcardsDueToday(state.flashcards);
  }, [state.flashcards]);

  const currentFlashcard = flashcardsDueToday[currentIndex];

  const handleReview = (difficulty: "fácil" | "médio" | "difícil") => {
    if (currentFlashcard) {
      reviewFlashcard(currentFlashcard.id, difficulty);
      setReviewedCount(reviewedCount + 1);
      
      if (currentIndex < flashcardsDueToday.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        handleComplete();
      }
    }
  };

  const handleSkip = () => {
    if (currentIndex < flashcardsDueToday.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      handleComplete();
    }
  };

  const handleComplete = () => {
    navigate({ to: "/revisao/resultado", search: { reviewed: reviewedCount } });
  };

  if (!hydrated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-gray-600">Carregando...</p>
      </div>
    );
  }

  if (flashcardsDueToday.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <p className="text-6xl mb-4">🎉</p>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Parabéns!</h1>
          <p className="text-gray-600 mb-8">
            Você está em dia com as revisões. Crie novos flashcards para continuar estudando.
          </p>
          <Button onClick={() => navigate({ to: "/revisao" })}>
            Voltar para Revisão
          </Button>
        </div>
      </div>
    );
  }

  if (!currentFlashcard) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <Button variant="ghost" onClick={() => navigate({ to: "/revisao" })}>
            ← Voltar
          </Button>
          <div className="text-center">
            <p className="text-sm text-gray-600">
              {currentIndex + 1} de {flashcardsDueToday.length} cartões
            </p>
            <p className="text-sm font-medium text-gray-900">
              {reviewedCount} revisados
            </p>
          </div>
          <div className="w-12" />
        </div>

        {/* Flashcard */}
        <FlashcardReview
          flashcard={currentFlashcard}
          index={currentIndex}
          total={flashcardsDueToday.length}
          onReview={handleReview}
          onSkip={handleSkip}
        />
      </div>
    </div>
  );
}

export const Route = createFileRoute("/revisao/revisar")({
  component: RevisarPage,
});
