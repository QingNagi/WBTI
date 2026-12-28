import { useState } from 'react';
import {
  Download,
  RotateCcw,
  BookOpen,
  ShieldAlert,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  Compass,
  ExternalLink,
  HeartHandshake,
  ChevronDown,
} from 'lucide-react';
import { BRAND } from '../config/brand';
import type { QuizResult } from '../types';
import {
  DIM_SHORT_LABELS,
  getSpeciesImageUrl,
  questionnaire,
} from '../utils/scoring';
import { downloadResultPoster } from '../utils/poster';
import { ConservationBadges } from './ConservationBadges';

interface ResultViewProps {
  result: QuizResult;
  onRestart: () => void;
  onOpenAtlas: () => void;
}

export function ResultView({
  result,
  onRestart,
  onOpenAtlas,
}: ResultViewProps) {
  const { species, dimensions, fullCode, subCode, isPreview } = result;
  const [downloading, setDownloading] = useState(false);
  const [downloadMsg, setDownloadMsg] = useState<string | null>(null);

  const handleDownloadPoster = async () => {
    setDownloading(true);
    setDownloadMsg(null);
    try {
      await downloadResultPoster(result);
      setDownloadMsg('海报已生成并开始下载');
      window.setTimeout(() => setDownloadMsg(null), 3000);
    } catch (err) {
      console.error(err);
      setDownloadMsg('生成海报时遇到问题，请重试');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <main className="max-w-4xl mx-auto px-4 pt-6 pb-16 space-y-5 animate-fade-slide">
      {isPreview && (
        <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs sm:text-sm text-amber-900 flex items-center justify-between gap-2">
          <span>当前为快速预览结果（随机样本），想测出你真实的本命野生羊可随时重测。</span>
          <button
            type="button"
            onClick={onRestart}
            className="font-bold underline underline-offset-2 shrink-0 hover:text-amber-700"
          >
            去认真答题
          </button>
        </div>
      )}

      {/* 1. Hero Visual Card */}
      <section className="bg-white border border-alpine-line rounded-[26px] shadow-card overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Habitat Geometric Artwork */}
          <div className="md:col-span-5 bg-alpine-soft/60 p-5 sm:p-6 flex items-center justify-center">
            <div className="relative w-full max-w-[340px] aspect-square rounded-2xl overflow-hidden border border-alpine-line shadow-sm bg-white">
              <img
                src={getSpeciesImageUrl(species.code)}
                alt={`${species.chineseName} 几何切面栖息地插画`}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-alpine-ink/75 backdrop-blur-sm text-white text-xs font-extrabold tracking-wider">
                {fullCode}
              </div>
            </div>
          </div>

          {/* Species Identity + SBTI Meme Spotlight */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-extrabold tracking-wider bg-alpine-forest text-white">
                {fullCode}
              </span>
              <span className="text-xs font-semibold text-alpine-sage bg-alpine-soft px-2.5 py-1 rounded-full border border-alpine-line/70">
                {species.archetype}
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-alpine-ink tracking-tight">
              {species.chineseName}
            </h1>
            <p className="mt-1 text-sm text-alpine-muted">
              <span>{species.englishName}</span>
              <span className="mx-1.5">·</span>
              <span className="italic">{species.scientificName}</span>
            </p>

            <div className="mt-3.5">
              <ConservationBadges species={species} />
            </div>

            {/* SBTI Meme Title & Tagline */}
            <div className="mt-5 rounded-2xl bg-gradient-to-br from-[#eff6ef] to-[#f7faf6] border border-alpine-line p-4 sm:p-5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-alpine-sage mb-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>你的山野性格梗代号</span>
              </div>
              <div className="text-lg sm:text-xl font-extrabold text-alpine-forest leading-snug">
                「{species.memeTitle}」
              </div>
              <blockquote className="mt-2.5 pl-3 border-l-3 border-l-[3px] border-alpine-forest/60 text-sm sm:text-base font-medium text-alpine-ink leading-relaxed">
                “{species.humorousTagline}”
              </blockquote>
            </div>

            {/* Action Buttons right in hero for instant sharing */}
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={downloading}
                onClick={handleDownloadPoster}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-alpine-forest hover:bg-alpine-forest-dark text-white text-sm font-bold shadow-md transition-all disabled:opacity-60"
              >
                <Download className="w-4 h-4" />
                <span>{downloading ? '正在绘制海报…' : '一键生成晒图海报 (PNG)'}</span>
              </button>
              <button
                type="button"
                onClick={onRestart}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-alpine-soft text-alpine-forest border border-alpine-line text-sm font-semibold transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>重测一次</span>
              </button>
              {downloadMsg && (
                <span className="text-xs font-medium text-emerald-700">
                  {downloadMsg}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. Humorous Profile (SBTI 吐槽素描) */}
      <section className="bg-white border border-alpine-line rounded-[22px] shadow-card p-6 sm:p-7">
        <h2 className="text-base sm:text-lg font-extrabold text-alpine-ink flex items-center gap-2 mb-3">
          <span className="w-2 h-5 rounded-full bg-alpine-forest inline-block" />
          现代人类生活吐槽素描
        </h2>
        <p className="text-sm sm:text-base text-alpine-ink/90 leading-8">
          {species.humorousProfile}
        </p>
      </section>

      {/* 3. 5-Dimension Percentage Bars */}
      <section className="bg-white border border-alpine-line rounded-[22px] shadow-card p-6 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-5">
          <h2 className="text-base sm:text-lg font-extrabold text-alpine-ink flex items-center gap-2">
            <span className="w-2 h-5 rounded-full bg-alpine-forest inline-block" />
            五维性格倾向百分比
          </h2>
          <span className="text-xs text-alpine-muted">
            4 主维（定型）+ 1 副维（情绪底色）
          </span>
        </div>

        <div className="space-y-4">
          {dimensions.map((dim) => {
            const labels = DIM_SHORT_LABELS[dim.key];
            const isSub = dim.key === 'N';
            const fillPct = dim.isHigh ? dim.highPct : dim.lowPct;
            return (
              <div key={dim.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-sm">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={
                        dim.isHigh
                          ? 'font-extrabold text-alpine-forest'
                          : 'font-medium text-alpine-muted'
                      }
                    >
                      {labels.high} {dim.highPct}%
                    </span>
                    {dim.isBoundaryTie && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                        边界双倾向
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] text-alpine-muted hidden sm:inline">
                    {labels.title}
                  </span>
                  <span
                    className={
                      !dim.isHigh
                        ? 'font-extrabold text-alpine-forest'
                        : 'font-medium text-alpine-muted'
                    }
                  >
                    {dim.lowPct}% {labels.low}
                  </span>
                </div>

                <div className="relative h-3 w-full rounded-full bg-alpine-soft overflow-hidden border border-alpine-line/60">
                  <div
                    className={`absolute top-0 bottom-0 rounded-full transition-all duration-500 ${
                      dim.isHigh ? 'left-0' : 'right-0'
                    } ${
                      isSub
                        ? dim.isHigh
                          ? 'bg-amber-500'
                          : 'bg-teal-600'
                        : dim.isHigh
                          ? 'bg-alpine-forest'
                          : 'bg-alpine-sage'
                    }`}
                    style={{ width: `${Math.max(4, fillPct)}%` }}
                  />
                  {/* Center midpoint divider */}
                  <div className="absolute top-0 bottom-0 left-1/2 w-0.5 -ml-[1px] bg-white/90" />
                </div>
              </div>
            );
          })}
        </div>

        <p className="mt-5 pt-4 border-t border-alpine-line/70 text-xs text-alpine-muted leading-relaxed">
          {BRAND.calibrationNote}
        </p>
      </section>

      {/* 4. Scientific Personality Manual + Strengths & Blind Spots + -C/-A Note */}
      <section className="bg-white border border-alpine-line rounded-[22px] shadow-card p-6 sm:p-7 space-y-5">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-alpine-ink flex items-center gap-2 mb-3">
            <span className="w-2 h-5 rounded-full bg-alpine-forest inline-block" />
            科学性格说明书 · 与{species.chineseName}的生态共鸣
          </h2>
          <p className="text-sm sm:text-base text-alpine-ink/90 leading-8">
            {species.personalityExplanation}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="rounded-2xl bg-emerald-50/60 border border-emerald-200/80 p-4 sm:p-5">
            <h3 className="text-sm font-extrabold text-emerald-900 flex items-center gap-1.5 mb-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-700" />
              高光优势
            </h3>
            <ul className="space-y-2 text-sm text-emerald-950/90 leading-relaxed">
              {species.strengths.map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-amber-50/60 border border-amber-200/80 p-4 sm:p-5">
            <h3 className="text-sm font-extrabold text-amber-900 flex items-center gap-1.5 mb-2.5">
              <AlertTriangle className="w-4 h-4 text-amber-700" />
              小心盲区
            </h3>
            <ul className="space-y-2 text-sm text-amber-950/90 leading-relaxed">
              {species.blindSpots.map((b, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-2 w-1.5 h-1.5 rounded-full bg-amber-600 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* -C / -A State Interpretation */}
        <div className="rounded-2xl bg-alpine-soft/70 border border-alpine-line p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <Compass className="w-4 h-4 text-alpine-forest" />
            <h3 className="text-sm font-extrabold text-alpine-ink">
              压力与情绪底色解读
            </h3>
            <span
              className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                subCode === 'A'
                  ? 'bg-amber-100 text-amber-900 border border-amber-200'
                  : 'bg-teal-100 text-teal-900 border border-teal-200'
              }`}
            >
              你当前偏向：{subCode === 'A' ? '警觉哨兵 (-A)' : '沉稳山脊 (-C)'}
            </span>
          </div>
          <p className="text-sm text-alpine-ink/90 leading-relaxed">
            {species.stressNote}
          </p>
        </div>

        {/* Collapsible Ecological Dossier */}
        <details className="group rounded-2xl border border-alpine-line bg-white overflow-hidden">
          <summary className="px-4 sm:px-5 py-3.5 cursor-pointer list-none flex items-center justify-between text-sm font-bold text-alpine-forest hover:bg-alpine-soft/50 transition-colors">
            <span>展开物种真实生态档案（分布 · 栖息地 · 维度对照）</span>
            <ChevronDown className="w-4 h-4 transition-transform group-open:rotate-180" />
          </summary>
          <div className="px-4 sm:px-5 pb-4 pt-1 text-sm text-alpine-ink/85 space-y-2.5 border-t border-alpine-line/60 leading-relaxed">
            <p>
              <strong className="text-alpine-ink">分布区域：</strong>
              {species.distribution}
            </p>
            <p>
              <strong className="text-alpine-ink">原生栖息地：</strong>
              {species.habitat}
            </p>
            <p>
              <strong className="text-alpine-ink">生态与行为特征：</strong>
              {species.ecologyAndBehavior}
            </p>
            <p>
              <strong className="text-alpine-ink">四维生态对应：</strong>
              {species.dimensionFit}
            </p>
          </div>
        </details>
      </section>

      {/* 5. Wildlife Conservation Charity Card */}
      <section className="rounded-[24px] bg-gradient-to-br from-[#1f4433] via-[#285340] to-[#1e3d2f] text-white shadow-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="inline-flex items-center gap-2 text-xs font-bold tracking-wider uppercase text-emerald-200">
            <HeartHandshake className="w-4 h-4" />
            <span>野生动物保护公益卡片</span>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-white/15 text-emerald-100 font-semibold">
            {species.chinaProtection}
          </span>
        </div>

        <h2 className="text-xl sm:text-2xl font-extrabold leading-snug mb-3">
          认识你的本命野生羊，也请一起守护它的山野家园
        </h2>

        <p className="text-sm sm:text-base text-emerald-50/90 leading-relaxed mb-4">
          <ShieldAlert className="w-4 h-4 inline-block mr-1.5 -mt-0.5 text-amber-300" />
          {species.conservationFacts}
        </p>

        <div className="rounded-2xl bg-white/10 border border-white/15 p-4 text-sm sm:text-base font-medium text-white leading-relaxed">
          “{species.conservationCallout}”
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-emerald-100/85">
          <span>栖息地：{species.habitat}</span>
          <a
            href={species.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-emerald-200 hover:text-white underline underline-offset-4 font-semibold"
          >
            <span>查看 IUCN 红色名录官方档案</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </section>

      {/* Bottom Action Bar */}
      <section className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <button
          type="button"
          disabled={downloading}
          onClick={handleDownloadPoster}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-alpine-forest hover:bg-alpine-forest-dark text-white text-sm font-bold shadow-md transition-all"
        >
          <Download className="w-4 h-4" />
          <span>{downloading ? '正在绘制海报…' : '下载竖版晒图海报 (PNG)'}</span>
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-white hover:bg-alpine-soft text-alpine-forest border border-alpine-line text-sm font-semibold transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          <span>重测一次</span>
        </button>
        <button
          type="button"
          onClick={onOpenAtlas}
          className="inline-flex items-center gap-1.5 px-5 py-3 rounded-xl bg-white hover:bg-alpine-soft text-alpine-forest border border-alpine-line text-sm font-semibold transition-colors"
        >
          <BookOpen className="w-4 h-4" />
          <span>查看全部 16 种珍稀野生羊图鉴</span>
        </button>
      </section>

      <footer className="text-center text-xs text-alpine-muted leading-relaxed pt-2 max-w-2xl mx-auto">
        {questionnaire.meta.ethicsDisclaimer}
      </footer>
    </main>
  );
}
