import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Sparkles, Keyboard } from 'lucide-react';
import {
  DIM_SHORT_LABELS,
  questionnaire,
} from '../utils/scoring';

interface QuizViewProps {
  answers: Record<number, number>;
  currentIndex: number;
  onSelectAnswer: (itemId: number, value: number) => void;
  onChangeIndex: (index: number) => void;
  onSubmit: () => void;
  onQuickPreview: () => void;
}

const SCALE_TONES = [
  'hover:border-rose-300 hover:bg-rose-50/50',
  'hover:border-amber-300 hover:bg-amber-50/50',
  'hover:border-slate-300 hover:bg-slate-50',
  'hover:border-emerald-300 hover:bg-emerald-50/50',
  'hover:border-alpine-forest hover:bg-emerald-50/80',
];

export function QuizView({
  answers,
  currentIndex,
  onSelectAnswer,
  onChangeIndex,
  onSubmit,
  onQuickPreview,
}: QuizViewProps) {
  const items = questionnaire.items;
  const total = items.length;
  const item = items[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const progressPct = Math.round(((currentIndex + 1) / total) * 100);
  const dimInfo = DIM_SHORT_LABELS[item.dimension];
  const currentValue = answers[item.id];
  const allAnswered = answeredCount === total;

  const timerRef = useRef<number | null>(null);
  const [justSelected, setJustSelected] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleChoose = (val: number) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    onSelectAnswer(item.id, val);
    setJustSelected(val);

    const willCompleteAll =
      answeredCount + (answers[item.id] === undefined ? 1 : 0) === total;

    timerRef.current = window.setTimeout(() => {
      setJustSelected(null);
      if (currentIndex < total - 1) {
        onChangeIndex(currentIndex + 1);
      } else if (willCompleteAll) {
        onSubmit();
      }
    }, 180);
  };

  // Keyboard shortcuts: 1-5 to answer, Backspace/ArrowLeft to go back
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key >= '1' && e.key <= '5') {
        e.preventDefault();
        handleChoose(Number(e.key));
      } else if (e.key === 'Backspace' || e.key === 'ArrowLeft') {
        if (currentIndex > 0) {
          e.preventDefault();
          onChangeIndex(currentIndex - 1);
        }
      } else if (e.key === 'ArrowRight') {
        if (currentIndex < total - 1 && answers[item.id] !== undefined) {
          e.preventDefault();
          onChangeIndex(currentIndex + 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <main className="max-w-2xl mx-auto px-4 pt-6 sm:pt-10 pb-14">
      {/* Progress Card */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-alpine-forest tabular-nums">
              {currentIndex + 1} / {total}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-alpine-soft text-alpine-forest border border-alpine-line/80">
              {dimInfo.title} · {dimInfo.high} ↔ {dimInfo.low}
            </span>
          </div>
          <span className="text-alpine-muted tabular-nums font-medium">
            {progressPct}%
          </span>
        </div>

        <div className="h-2.5 w-full bg-white/90 border border-alpine-line rounded-full overflow-hidden shadow-inner">
          <div
            className="h-full bg-gradient-to-r from-alpine-sage to-alpine-forest rounded-full transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Main Question Card */}
      <section
        key={item.id}
        className="bg-white border border-alpine-line rounded-[24px] shadow-card p-6 sm:p-9 animate-fade-slide"
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold tracking-wider uppercase text-alpine-sage">
            Question {String(item.id).padStart(2, '0')}
          </span>
          {currentValue !== undefined && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              已选
            </span>
          )}
        </div>

        <h1 className="text-xl sm:text-2xl font-bold leading-relaxed text-alpine-ink min-h-[4.2rem] sm:min-h-[4.8rem]">
          {item.text}
        </h1>

        <div className="mt-6 space-y-2.5" role="radiogroup" aria-label={item.text}>
          {questionnaire.meta.scale.map((opt, idx) => {
            const isSelected = currentValue === opt.value || justSelected === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleChoose(opt.value)}
                className={`w-full flex items-center justify-between px-4 sm:px-5 py-3.5 sm:py-4 rounded-2xl border text-left transition-all duration-150 ${
                  isSelected
                    ? 'bg-alpine-forest text-white border-alpine-forest shadow-md scale-[1.01]'
                    : `bg-white text-alpine-ink border-alpine-line ${SCALE_TONES[idx]}`
                }`}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold tabular-nums shrink-0 transition-colors ${
                      isSelected
                        ? 'bg-white/20 text-white'
                        : 'bg-alpine-soft text-alpine-forest'
                    }`}
                  >
                    {opt.value}
                  </span>
                  <span className="font-semibold text-sm sm:text-base">
                    {opt.label}
                  </span>
                </div>
                <span
                  className={`w-4 h-4 rounded-full border-2 transition-all ${
                    isSelected
                      ? 'border-white bg-white shadow-inner'
                      : 'border-alpine-line'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Navigation Footer inside Card */}
        <div className="mt-7 pt-5 border-t border-alpine-line/70 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={currentIndex === 0}
            onClick={() => onChangeIndex(currentIndex - 1)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-semibold text-alpine-forest bg-alpine-soft/80 hover:bg-alpine-soft disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>上一题</span>
          </button>

          {allAnswered ? (
            <button
              type="button"
              onClick={onSubmit}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-alpine-forest hover:bg-alpine-forest-dark shadow-md transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>揭晓我的野生羊报告</span>
            </button>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-alpine-muted">
              <Keyboard className="w-3.5 h-3.5 hidden sm:block" />
              <span>按键盘 1–5 快捷作答 · Backspace 返回</span>
            </div>
          )}
        </div>
      </section>

      {/* Subtle footer + hidden-in-plain-sight quick preview button */}
      <footer className="mt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-alpine-muted/80 px-1">
        <span>按直觉作答即可，没有对错，约 2–3 分钟完成。</span>
        <button
          type="button"
          onClick={onQuickPreview}
          className="text-alpine-muted/70 hover:text-alpine-forest underline decoration-dotted underline-offset-4 transition-colors"
        >
          快速预览随机结果
        </button>
      </footer>
    </main>
  );
}
