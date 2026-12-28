import { useMemo, useState } from 'react';
import { X, ExternalLink, Sparkles, MapPin, HeartHandshake } from 'lucide-react';
import type { SheepType } from '../types';
import { getSpeciesImageUrl, sheepTypes } from '../utils/scoring';
import { ConservationBadges } from './ConservationBadges';

type FilterKey = 'all' | 'cr_en' | 'vu' | 'china' | 'level1';

const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: '全部 16 种' },
  { key: 'cr_en', label: 'CR·EN 极危濒危' },
  { key: 'vu', label: 'VU 易危' },
  { key: 'china', label: '中国原生' },
  { key: 'level1', label: '国家一级' },
];

interface AtlasViewProps {
  onPreviewSpeciesReport: (code: string) => void;
}

export function AtlasView({ onPreviewSpeciesReport }: AtlasViewProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selected, setSelected] = useState<SheepType | null>(null);

  const filtered = useMemo(() => {
    return sheepTypes.filter((s) => {
      if (filter === 'cr_en') {
        return s.iucnStatus.startsWith('CR') || s.iucnStatus.startsWith('EN');
      }
      if (filter === 'vu') {
        return s.iucnStatus.startsWith('VU');
      }
      if (filter === 'china') {
        return s.chinaNative;
      }
      if (filter === 'level1') {
        return s.chinaProtection.includes('国家一级');
      }
      return true;
    });
  }, [filter]);

  return (
    <main className="max-w-5xl mx-auto px-4 pt-6 pb-16 animate-fade-slide">
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-alpine-ink tracking-tight">
          16 种珍稀野生羊亚科图鉴
        </h1>
        <p className="mt-1.5 text-sm text-alpine-muted">
          全部 16 种人格原型均对应真实受胁或受保护的野生羊亚科物种（1 CR · 4 EN · 6 VU · 5 NT）。点击任意卡片查看完整栖息地档案。
        </p>

        {/* Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-2">
          {FILTERS.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
                  active
                    ? 'bg-alpine-forest text-white border-alpine-forest shadow-sm'
                    : 'bg-white text-alpine-forest border-alpine-line hover:bg-alpine-soft'
                }`}
              >
                {f.label}
              </button>
            );
          })}
          <span className="self-center text-xs text-alpine-muted ml-1">
            共 {filtered.length} 种
          </span>
        </div>
      </div>

      {/* Responsive Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((s) => (
          <button
            key={s.code}
            type="button"
            onClick={() => setSelected(s)}
            className="group text-left bg-white border border-alpine-line rounded-2xl overflow-hidden shadow-sm hover:shadow-card-hover hover:-translate-y-0.5 transition-all flex flex-col"
          >
            <div className="relative aspect-square w-full bg-alpine-soft overflow-hidden">
              <img
                src={getSpeciesImageUrl(s.code)}
                alt={s.chineseName}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
              />
              <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-alpine-ink/75 backdrop-blur-sm text-white text-[11px] font-extrabold tracking-wider">
                {s.code}
              </span>
            </div>
            <div className="p-3.5 flex-1 flex flex-col">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-extrabold text-base text-alpine-ink truncate">
                  {s.chineseName}
                </h2>
                <span className="text-[11px] text-alpine-sage font-semibold shrink-0">
                  {s.archetype}
                </span>
              </div>
              <p className="mt-1 text-xs text-alpine-muted line-clamp-2 leading-relaxed">
                「{s.memeTitle}」
              </p>
              <div className="mt-auto pt-3">
                <ConservationBadges species={s} compact />
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-alpine-ink/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white border border-alpine-line rounded-[26px] shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-fade-slide"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-alpine-line px-5 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-alpine-forest text-white text-xs font-extrabold">
                  {selected.code}
                </span>
                <span className="font-extrabold text-alpine-ink">
                  {selected.chineseName}
                </span>
                <span className="text-xs text-alpine-muted italic hidden sm:inline">
                  {selected.scientificName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="关闭"
                className="p-1.5 rounded-lg hover:bg-alpine-soft text-alpine-muted hover:text-alpine-ink transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-5">
                  <div className="aspect-square rounded-2xl overflow-hidden border border-alpine-line bg-alpine-soft">
                    <img
                      src={getSpeciesImageUrl(selected.code)}
                      alt={selected.chineseName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="sm:col-span-7 space-y-2.5">
                  <ConservationBadges species={selected} />
                  <h3 className="text-xl font-extrabold text-alpine-forest leading-snug">
                    「{selected.memeTitle}」
                  </h3>
                  <p className="text-sm font-medium text-alpine-ink leading-relaxed border-l-2 border-alpine-forest pl-3">
                    “{selected.humorousTagline}”
                  </p>
                  <p className="text-xs text-alpine-muted flex items-start gap-1.5 pt-1">
                    <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-alpine-sage" />
                    <span>{selected.distribution}</span>
                  </p>
                </div>
              </div>

              <div className="rounded-2xl bg-alpine-soft/60 border border-alpine-line p-4 text-sm text-alpine-ink/90 leading-relaxed space-y-2">
                <p>{selected.humorousProfile}</p>
                <p className="pt-2 border-t border-alpine-line/70">
                  <strong className="text-alpine-ink">生态与性格：</strong>
                  {selected.personalityExplanation}
                </p>
              </div>

              <div className="rounded-2xl bg-[#224736] text-white p-4 space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-200">
                  <HeartHandshake className="w-4 h-4" />
                  <span>保护现状与呼吁</span>
                </div>
                <p className="text-xs sm:text-sm text-emerald-50/90 leading-relaxed">
                  {selected.conservationFacts}
                </p>
                <p className="text-sm font-medium text-white pt-1">
                  “{selected.conservationCallout}”
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <a
                  href={selected.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-alpine-forest hover:underline"
                >
                  <span>IUCN 官方资料</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const code = selected.code;
                    setSelected(null);
                    onPreviewSpeciesReport(code);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-alpine-forest hover:bg-alpine-forest-dark text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>预览此物种完整报告与海报</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
