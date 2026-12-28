import { BookOpen, ArrowLeft, Mountain } from 'lucide-react';
import { BRAND } from '../config/brand';

export type AppView = 'quiz' | 'result' | 'atlas';

interface HeaderProps {
  view: AppView;
  hasResult: boolean;
  onGoAtlas: () => void;
  onGoQuiz: () => void;
  onGoResult: () => void;
}

export function Header({
  view,
  hasResult,
  onGoAtlas,
  onGoQuiz,
  onGoResult,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 backdrop-blur-md bg-alpine-bg/85 border-b border-alpine-line/70 pt-[env(safe-area-inset-top)]">
      <div className="max-w-4xl mx-auto px-3 sm:px-4 py-2.5 sm:py-3 flex items-center justify-between gap-2 sm:gap-3">
        <button
          type="button"
          onClick={view === 'atlas' ? (hasResult ? onGoResult : onGoQuiz) : onGoQuiz}
          className="flex items-center gap-2.5 text-left group min-w-0"
        >
          <div className="w-9 h-9 rounded-xl bg-alpine-forest text-white flex items-center justify-center shrink-0 shadow-sm group-hover:bg-alpine-forest-dark transition-colors">
            <Mountain className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="font-extrabold text-lg tracking-tight text-alpine-forest">
                {BRAND.shortName}
              </span>
              <span className="text-xs font-medium text-alpine-muted hidden sm:inline">
                {BRAND.zhTitle}
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-alpine-muted truncate">
              {BRAND.headerSubtitle}
            </p>
          </div>
        </button>

        <div className="flex items-center gap-2 shrink-0">
          {view === 'atlas' ? (
            <button
              type="button"
              onClick={hasResult ? onGoResult : onGoQuiz}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white border border-alpine-line text-alpine-forest hover:bg-alpine-soft transition-colors shadow-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{hasResult ? '返回报告' : '返回答题'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onGoAtlas}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3 sm:px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-white border border-alpine-line text-alpine-forest hover:bg-alpine-soft transition-colors shadow-sm"
            >
              <BookOpen className="w-4 h-4" />
              <span>16 羊图鉴</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
