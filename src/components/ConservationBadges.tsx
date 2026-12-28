import type { SheepType } from '../types';
import { getConservationBadges } from '../utils/scoring';

const IUCN_STYLES: Record<string, string> = {
  CR: 'bg-red-100 text-red-800 border-red-200',
  EN: 'bg-orange-100 text-orange-800 border-orange-200',
  VU: 'bg-amber-100 text-amber-800 border-amber-200',
  NT: 'bg-emerald-100 text-emerald-800 border-emerald-200',
};

const CHINA_STYLES: Record<string, string> = {
  L1: 'bg-yellow-100 text-yellow-900 border-yellow-300',
  L2: 'bg-teal-100 text-teal-900 border-teal-200',
  NATIVE: 'bg-alpine-soft text-alpine-forest border-alpine-line',
  GLOBAL: 'bg-slate-100 text-slate-700 border-slate-200',
};

export function ConservationBadges({
  species,
  compact = false,
}: {
  species: SheepType;
  compact?: boolean;
}) {
  const b = getConservationBadges(species);
  const sizeClass = compact
    ? 'text-[11px] px-2 py-0.5'
    : 'text-xs px-2.5 py-1';

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span
        className={`inline-flex items-center font-semibold rounded-full border ${sizeClass} ${IUCN_STYLES[b.iucnTier]}`}
      >
        {b.iucnLabel}
      </span>
      <span
        className={`inline-flex items-center font-semibold rounded-full border ${sizeClass} ${CHINA_STYLES[b.chinaTier]}`}
      >
        {b.chinaLabel}
      </span>
    </div>
  );
}
