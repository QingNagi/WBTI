import { useState } from 'react';
import { Header, type AppView } from './components/Header';
import { QuizView } from './components/QuizView';
import { ResultView } from './components/ResultView';
import { AtlasView } from './components/AtlasView';
import type { AdaptiveSessionState, QuizResult } from './types';
import {
  STAGE1_LENGTH,
  calculateAdaptiveResult,
  createSpeciesPreviewResult,
  createStage1Session,
  syncStage2Session,
} from './utils/scoring';

export function App() {
  const [view, setView] = useState<AppView>('quiz');
  const [session, setSession] = useState<AdaptiveSessionState>(() =>
    createStage1Session()
  );
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [stage2Notice, setStage2Notice] = useState<string | null>(null);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [atlasInitialCode, setAtlasInitialCode] = useState<string | null>(null);

  const activeItems = [...session.stage1Items, ...session.stage2Items];

  const handleSelectAnswer = (itemId: number, value: number) => {
    setAnswers((prev) => ({ ...prev, [itemId]: value }));
  };

  const handleNavigateIndex = (
    nextIndex: number,
    overrideAnswers?: Record<number, number>
  ) => {
    const effectiveAnswers = overrideAnswers ?? answers;

    // Crossing from Stage 1 (index <= 14) into Stage 2 (index >= 15)
    if (nextIndex >= STAGE1_LENGTH && currentIndex < STAGE1_LENGTH) {
      const synced = syncStage2Session(session, effectiveAnswers);
      setSession(synced.session);

      if (synced.clearedItemIds.length > 0) {
        setAnswers((prev) => {
          const next = { ...prev, ...(overrideAnswers ?? {}) };
          for (const id of synced.clearedItemIds) {
            delete next[id];
          }
          return next;
        });
      }

      if (synced.isFirstInit) {
        setStage2Notice('已完成初步画像 · 已根据你的回答进入深度追问阶段');
      } else if (synced.branchChanged) {
        setStage2Notice('已根据你的修改动态更新对应维度的深度追问题');
      }
    } else if (nextIndex < STAGE1_LENGTH) {
      setStage2Notice(null);
    }

    setCurrentIndex(nextIndex);
  };

  const handleSubmit = (overrideAnswers?: Record<number, number>) => {
    const finalAnswers = overrideAnswers ?? answers;
    const synced = syncStage2Session(session, finalAnswers);
    const fullItems = [
      ...synced.session.stage1Items,
      ...synced.session.stage2Items,
    ];
    const computed = calculateAdaptiveResult(fullItems, finalAnswers);
    setResult(computed);
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePreviewSpeciesReport = (targetCode: string) => {
    const computed = createSpeciesPreviewResult(targetCode);
    setResult(computed);
    setView('result');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    setSession(createStage1Session());
    setAnswers({});
    setCurrentIndex(0);
    setStage2Notice(null);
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
          setAtlasInitialCode(null);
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
            items={activeItems}
            answers={answers}
            currentIndex={currentIndex}
            stage2Notice={stage2Notice}
            onSelectAnswer={handleSelectAnswer}
            onChangeIndex={handleNavigateIndex}
            onSubmit={handleSubmit}
          />
        )}

        {view === 'result' && result && (
          <ResultView
            result={result}
            onRestart={handleRestart}
            onOpenAtlas={(code?: string) => {
              setAtlasInitialCode(code ?? null);
              setView('atlas');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {view === 'atlas' && (
          <AtlasView
            initialCode={atlasInitialCode}
            onClearInitialCode={() => setAtlasInitialCode(null)}
            onPreviewSpeciesReport={handlePreviewSpeciesReport}
          />
        )}
      </div>
    </div>
  );
}

export default App;
