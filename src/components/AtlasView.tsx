import { useEffect, useMemo, useState } from 'react';
import { X, ExternalLink, Sparkles, MapPin, HeartHandshake, Users, ChevronRight } from 'lucide-react';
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
  initialCode?: string | null;
  onClearInitialCode?: () => void;
  onPreviewSpeciesReport: (code: string) => void;
}

export function AtlasView({
  initialCode,
  onClearInitialCode,
  onPreviewSpeciesReport,
}: AtlasViewProps) {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selected, setSelected] = useState<SheepType | null>(() =>
    initialCode ? sheepTypes.find((s) => s.code === initialCode) ?? null : null
  );

  useEffect(() => {
    if (initialCode) {
      const found = sheepTypes.find((s) => s.code === initialCode) ?? null;
      setSelected(found);
      onClearInitialCode?.();
    }
  }, [initialCode, onClearInitialCode]);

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
    <>
    <main className="w-full max-w-5xl mx-auto px-3 sm:px-4 pt-5 sm:pt-6 pb-[max(4rem,env(safe-area-inset-bottom))] animate-fade-slide overflow-x-hidden">
      <div className="mb-6">
        <h1 className="text-xl sm:text-3xl font-extrabold text-alpine-ink tracking-tight">
          16 种珍稀野生羊亚科图鉴
        </h1>
        <p className="mt-1.5 text-sm text-alpine-muted leading-relaxed">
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
                className={`min-h-[40px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-semibold border transition-all ${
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
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {filtered.map((s) => (
          <button
            key={s.code}
            type="button"
            onClick={() => setSelected(s)}
            className="group w-full text-left bg-white border border-alpine-line rounded-2xl overflow-hidden shadow-sm hover:shadow-card-hover transition-all flex flex-col"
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
              <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5 sm:gap-2 min-w-0">
                <h2 className="font-extrabold text-base text-alpine-ink truncate">
                  {s.chineseName}
                </h2>
                <span className="text-[11px] text-alpine-sage font-semibold sm:shrink-0 truncate">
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
    </main>

      {/* Detail Modal: rendered outside the animated main so position:fixed stays on the viewport */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-alpine-ink/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 overflow-y-auto"
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white border border-alpine-line rounded-t-[24px] sm:rounded-[26px] shadow-2xl max-w-2xl w-full max-h-[100dvh] sm:max-h-[90vh] overflow-y-auto animate-fade-slide"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-alpine-line px-4 sm:px-5 py-3 flex items-center justify-between gap-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-2.5 py-0.5 rounded-full bg-alpine-forest text-white text-xs font-extrabold shrink-0">
                  {selected.code}
                </span>
                <span className="font-extrabold text-alpine-ink truncate">
                  {selected.chineseName}
                </span>
                <span className="text-xs text-alpine-muted italic hidden sm:inline truncate">
                  {selected.scientificName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="关闭"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg hover:bg-alpine-soft text-alpine-muted hover:text-alpine-ink transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 sm:p-6 space-y-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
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

              {selected.compatibleTypes && selected.compatibleTypes.length > 0 && (
                <div className="rounded-2xl bg-white border border-alpine-line p-4 space-y-2.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-alpine-forest">
                    <Users className="w-3.5 h-3.5" />
                    <span>契合拍档（点击切换查看）</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {selected.compatibleTypes.map((partner) => {
                      const target = sheepTypes.find((s) => s.code === partner.code);
                      if (!target) return null;
                      const isSoulmate = partner.relation === '灵魂同频';
                      return (
                        <button
                          key={partner.code}
                          type="button"
                          onClick={() => setSelected(target)}
                          className="group w-full min-h-[48px] text-left rounded-xl border border-alpine-line bg-alpine-soft/40 hover:bg-alpine-soft/90 hover:border-alpine-sage p-3 transition-all flex items-start gap-2.5"
                        >
                          <img
                            src={getSpeciesImageUrl(target.code)}
                            alt={target.chineseName}
                            className="w-12 h-12 rounded-lg object-cover border border-alpine-line shrink-0 bg-white"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1.5">
                              <span
                                className={`inline-flex items-center px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                                  isSoulmate
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {partner.relation}
                              </span>
                              <span className="text-[10px] font-extrabold text-alpine-forest tabular-nums">
                                {target.code}
                              </span>
                            </div>
                            <div className="mt-1 flex items-center gap-0.5 text-xs font-extrabold text-alpine-ink group-hover:text-alpine-forest">
                              <span className="truncate">{target.chineseName}</span>
                              <ChevronRight className="w-3.5 h-3.5 shrink-0 text-alpine-muted" />
                            </div>
                            <p className="mt-0.5 text-[11px] text-alpine-ink/75 leading-relaxed">
                              {partner.reason}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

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

              <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 pt-1">
                <a
                  href={selected.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-0 text-xs font-semibold text-alpine-forest hover:underline"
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
                  className="inline-flex items-center justify-center gap-1.5 min-h-[48px] px-4 py-2 rounded-xl bg-alpine-forest hover:bg-alpine-forest-dark text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>预览此物种完整报告与海报</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
