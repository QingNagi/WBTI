import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Sparkles, Keyboard } from 'lucide-react';
import type { AdaptiveQuizItem } from '../types';
import {
  STAGE1_LENGTH,
  TOTAL_QUESTIONS,
  adaptiveBank,
} from '../utils/scoring';

interface QuizViewProps {
  items: AdaptiveQuizItem[];
  answers: Record<number, number>;
  currentIndex: number;
  stage2Notice: string | null;
  onSelectAnswer: (itemId: number, value: number) => void;
  onChangeIndex: (index: number, overrideAnswers?: Record<number, number>) => void;
  onSubmit: (overrideAnswers?: Record<number, number>) => void;
}

const SCALE_TONES = [
  'hover:border-rose-300 hover:bg-rose-50/50',
  'hover:border-amber-300 hover:bg-amber-50/50',
  'hover:border-slate-300 hover:bg-slate-50',
  'hover:border-emerald-300 hover:bg-emerald-50/50',
  'hover:border-alpine-forest hover:bg-emerald-50/80',
];

export function QuizView({
  items,
  answers,
  currentIndex,
  stage2Notice,
  onSelectAnswer,
  onChangeIndex,
  onSubmit,
}: QuizViewProps) {
  const total = TOTAL_QUESTIONS;
  const item = items[currentIndex];
  const progressPct = Math.round(((currentIndex + 1) / total) * 100);
  const currentValue = item ? answers[item.id] : undefined;
  const isStage2 = currentIndex >= STAGE1_LENGTH;
  const stageLabel = isStage2
    ? '第 2 阶段 · 深度追问'
    : '第 1 阶段 · 初步画像';

  const answeredInActive = items.filter((it) => answers[it.id] !== undefined).length;
  const allAnswered = items.length === total && answeredInActive === total;

  const timerRef = useRef<number | null>(null);
  const [justSelected, setJustSelected] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  if (!item) return null;

  const handleChoose = (val: number) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const nextAnswers = { ...answers, [item.id]: val };
    onSelectAnswer(item.id, val);
    setJustSelected(val);

    const willCompleteAll =
      items.length === total &&
      items.every((it) => nextAnswers[it.id] !== undefined);

    timerRef.current = window.setTimeout(() => {
      setJustSelected(null);
      if (currentIndex < total - 1) {
        onChangeIndex(currentIndex + 1, nextAnswers);
      } else if (willCompleteAll) {
        onSubmit(nextAnswers);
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
    <main className="w-full max-w-2xl mx-auto px-3 sm:px-4 pt-5 sm:pt-10 pb-[max(3.5rem,env(safe-area-inset-bottom))] overflow-x-hidden">
      {/* Progress Card (Neutral Stage Label — No Dimension Leakage) */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-alpine-forest tabular-nums">
              {currentIndex + 1} / {total}
            </span>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-alpine-soft text-alpine-forest border border-alpine-line/80">
              {stageLabel}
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

      {/* Subtle Stage 2 Transition Micro-Notice */}
      {isStage2 && stage2Notice && currentIndex === STAGE1_LENGTH && (
        <div className="mb-3.5 px-3.5 py-2 rounded-2xl bg-alpine-soft/80 border border-alpine-line/90 text-xs text-alpine-forest flex items-center gap-2 animate-fade-slide">
          <Sparkles className="w-3.5 h-3.5 shrink-0 text-alpine-sage" />
          <span>{stage2Notice}</span>
        </div>
      )}

      {/* Main Question Card */}
      <section
        key={`${currentIndex}-${item.id}`}
        className="bg-white border border-alpine-line rounded-[22px] sm:rounded-[24px] shadow-card p-4 sm:p-9 animate-fade-slide"
      >
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-bold tracking-wider uppercase text-alpine-sage">
            Question {String(currentIndex + 1).padStart(2, '0')}
          </span>
          {currentValue !== undefined && (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
              已选
            </span>
          )}
        </div>

        <h1 className="text-lg sm:text-2xl font-bold leading-relaxed text-alpine-ink min-h-[4.2rem] sm:min-h-[4.8rem] break-words">
          {item.text}
        </h1>

        <div className="mt-6 space-y-2.5" role="radiogroup" aria-label={item.text}>
          {adaptiveBank.meta.scale.map((opt, idx) => {
            const isSelected = currentValue === opt.value || justSelected === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => handleChoose(opt.value)}
                className={`w-full min-h-[48px] flex items-center justify-between px-3.5 sm:px-5 py-3 sm:py-4 rounded-2xl border text-left transition-all duration-150 ${
                  isSelected
                    ? 'bg-alpine-forest text-white border-alpine-forest shadow-md'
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
            className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-3.5 py-2 rounded-xl text-sm font-semibold text-alpine-forest bg-alpine-soft/80 hover:bg-alpine-soft disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>上一题</span>
          </button>

          {allAnswered ? (
            <button
              type="button"
              onClick={() => onSubmit()}
              className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-alpine-forest hover:bg-alpine-forest-dark shadow-md transition-all"
            >
              <Sparkles className="w-4 h-4" />
              <span>揭晓我的野生羊报告</span>
            </button>
          ) : (
            <div className="hidden sm:inline-flex items-center gap-1.5 text-xs text-alpine-muted">
              <Keyboard className="w-3.5 h-3.5" />
              <span>按键盘 1–5 快捷作答 · Backspace 返回</span>
            </div>
          )}
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="mt-6 text-center text-xs text-alpine-muted/80 px-1">
        <span>按直觉作答即可，没有对错，约 1.5–2 分钟完成。</span>
      </footer>
    </main>
  );
}
