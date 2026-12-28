import questionnaireRaw from '../data/questionnaire.json';
import sheepTypesRaw from '../data/sheep_types_16.json';
import type {
  DimensionKey,
  DimensionScore,
  QuestionnaireData,
  QuizResult,
  SheepType,
} from '../types';

export const questionnaire = questionnaireRaw as QuestionnaireData;
export const sheepTypes = sheepTypesRaw as SheepType[];

const PRIMARY_ORDER: DimensionKey[] = ['E', 'O', 'A', 'C'];
const ALL_ORDER: DimensionKey[] = ['E', 'O', 'A', 'C', 'N'];

export const DIM_SHORT_LABELS: Record<
  DimensionKey,
  { high: string; low: string; title: string }
> = {
  E: { high: '聚群 H', low: '独行 L', title: '社交能量' },
  O: { high: '探索 Q', low: '守土 R', title: '视野倾向' },
  A: { high: '温润 M', low: '锋芒 K', title: '协作风格' },
  C: { high: '笃律 D', low: '灵变 F', title: '行动节奏' },
  N: { high: '警觉 -A', low: '沉稳 -C', title: '情绪底色' },
};

export function getSpeciesImageUrl(code: string): string {
  return `./images/${code}.webp`;
}

export interface ConservationBadgeInfo {
  iucnTier: 'CR' | 'EN' | 'VU' | 'NT';
  iucnLabel: string;
  chinaTier: 'L1' | 'L2' | 'NATIVE' | 'GLOBAL';
  chinaLabel: string;
}

export function getConservationBadges(species: SheepType): ConservationBadgeInfo {
  const status = species.iucnStatus;
  let iucnTier: 'CR' | 'EN' | 'VU' | 'NT' = 'NT';
  if (status.startsWith('CR')) iucnTier = 'CR';
  else if (status.startsWith('EN')) iucnTier = 'EN';
  else if (status.startsWith('VU')) iucnTier = 'VU';

  const cp = species.chinaProtection;
  let chinaTier: 'L1' | 'L2' | 'NATIVE' | 'GLOBAL' = 'GLOBAL';
  let chinaLabel = '全球珍稀保护';
  if (cp.includes('国家一级')) {
    chinaTier = 'L1';
    chinaLabel = '国家一级保护';
  } else if (cp.includes('国家二级')) {
    chinaTier = 'L2';
    chinaLabel = '国家二级保护';
  } else if (species.chinaNative) {
    chinaTier = 'NATIVE';
    chinaLabel = '中国原生分布';
  } else if (cp.includes('CITES')) {
    chinaTier = 'GLOBAL';
    chinaLabel = 'CITES 附录 I';
  } else {
    chinaLabel = '海外特有受胁';
  }

  return {
    iucnTier,
    iucnLabel: `IUCN ${status}`,
    chinaTier,
    chinaLabel,
  };
}

export function calculateResult(
  answers: Record<number, number>,
  isPreview = false
): QuizResult {
  const dimScores: DimensionScore[] = ALL_ORDER.map((key) => {
    const meta = questionnaire.dimensions.find((d) => d.key === key)!;
    const items = questionnaire.items.filter((it) => it.dimension === key);

    let sum = 0;
    let anchorSum = 0;

    for (const item of items) {
      const raw = answers[item.id] ?? 3;
      const effective = item.reverse ? 6 - raw : raw;
      sum += effective;
      if (item.anchor) {
        anchorSum += effective;
      }
    }

    const highPct = Math.round(((sum - 8) / 32) * 100);
    const lowPct = 100 - highPct;

    let isHigh: boolean;
    let isBoundaryTie = false;

    if (sum > 24) {
      isHigh = true;
    } else if (sum < 24) {
      isHigh = false;
    } else {
      if (anchorSum > 6) {
        isHigh = true;
      } else if (anchorSum < 6) {
        isHigh = false;
      } else {
        isHigh = true;
        isBoundaryTie = true;
      }
    }

    const chosenCode = isHigh ? meta.highCode : meta.lowCode;
    const chosenName = isHigh ? meta.highName : meta.lowName;

    return {
      key,
      meta,
      sum,
      highPct,
      lowPct,
      chosenCode,
      chosenName,
      isHigh,
      isBoundaryTie,
    };
  });

  const code = PRIMARY_ORDER.map(
    (k) => dimScores.find((d) => d.key === k)!.chosenCode
  ).join('');

  const subScore = dimScores.find((d) => d.key === 'N')!;
  const subCode = (subScore.chosenCode === 'A' ? 'A' : 'C') as 'A' | 'C';
  const fullCode = `${code}-${subCode}`;

  const species =
    sheepTypes.find((s) => s.code === code) ?? sheepTypes[0];

  return {
    code,
    subCode,
    fullCode,
    species,
    dimensions: dimScores,
    isPreview,
  };
}

/**
 * 生成一组带自然倾向的随机答案，方便快速体验结果页
 */
export function generateRandomAnswers(targetCode?: string): Record<number, number> {
  const target = targetCode
    ? sheepTypes.find((s) => s.code === targetCode)
    : sheepTypes[Math.floor(Math.random() * sheepTypes.length)];

  const targetNHigh = Math.random() > 0.5;
  const answers: Record<number, number> = {};

  for (const item of questionnaire.items) {
    let wantHigh: boolean;
    if (item.dimension === 'N') {
      wantHigh = targetNHigh;
    } else {
      wantHigh = target
        ? target.bigFiveProfile[item.dimension] === 'High'
        : Math.random() > 0.5;
    }

    // Generate effective score biased toward wantHigh (4-5 vs 1-2, with occasional 3)
    const pool = wantHigh ? [3, 4, 4, 5, 5] : [1, 1, 2, 2, 3];
    const effective = pool[Math.floor(Math.random() * pool.length)];
    answers[item.id] = item.reverse ? 6 - effective : effective;
  }

  return answers;
}
