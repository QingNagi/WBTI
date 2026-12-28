import { useState } from 'react';
import { Header, type AppView } from './components/Header';
import { QuizView } from './components/QuizView';
import { ResultView } from './components/ResultView';
import { AtlasView } from './components/AtlasView';
import type { QuizResult } from './types';
import { calculateResult, generateRandomAnswers } from './utils/scoring';

export function App() {
  const [view, setView] = useState<AppView>('quiz');
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);

  const handleSelectAnswer = (itemId: number, value: number) => {
    setAnswers((prev) => ({ ...prev, [itemId]: value }));
  };

  const handleSubmit = () => {
    const computed = calculateResult(answers, false);
    setResult(computed);
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleQuickPreview = (targetCode?: string) => {
    const fakeAnswers = generateRandomAnswers(targetCode);
    const computed = calculateResult(fakeAnswers, true);
    setResult(computed);
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    setAnswers({});
    setCurrentIndex(0);
    setResult(null);
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        view={view}
        hasResult={result !== null}
        onGoAtlas={() => {
          setView('atlas');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoQuiz={() => {
          setView('quiz');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onGoResult={() => {
          if (result) {
            setView('result');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        }}
      />

      <div className="flex-1">
        {view === 'quiz' && (
          <QuizView
            answers={answers}
            currentIndex={currentIndex}
            onSelectAnswer={handleSelectAnswer}
            onChangeIndex={setCurrentIndex}
            onSubmit={handleSubmit}
            onQuickPreview={() => handleQuickPreview()}
          />
        )}

        {view === 'result' && result && (
          <ResultView
            result={result}
            onRestart={handleRestart}
            onOpenAtlas={() => {
              setView('atlas');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'atlas' && (
          <AtlasView
            onPreviewSpeciesReport={(code) => handleQuickPreview(code)}
          />
        )}
      </div>
    </div>
  );
}

export default App;
