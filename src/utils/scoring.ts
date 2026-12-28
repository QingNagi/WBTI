import { adaptiveBank } from '../data/adaptiveBank';
import sheepTypesRaw from '../data/sheep_types_16.json';
import type {
  AdaptiveQuizItem,
  AdaptiveSessionState,
  DimensionKey,
  DimensionScore,
  QuizResult,
  SheepType,
  Stage2Branch,
} from '../types';

export { adaptiveBank };
export const sheepTypes = sheepTypesRaw as SheepType[];

export const PRIMARY_ORDER: DimensionKey[] = ['E', 'O', 'A', 'C'];
export const ALL_ORDER: DimensionKey[] = ['E', 'O', 'A', 'C', 'N'];
export const STAGE1_LENGTH = 15;
export const STAGE2_LENGTH = 15;
export const TOTAL_QUESTIONS = STAGE1_LENGTH + STAGE2_LENGTH;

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

function shuffle<T>(arr: readonly T[], rng: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * 五维交错随机排序：保证相邻两题绝不来自同一维度，且可避开衔接处（如第 15 -> 16 题）的同维重复
 */
export function interleaveByDimension(
  buckets: Record<DimensionKey, AdaptiveQuizItem[]>,
  avoidFirstDim?: DimensionKey,
  rng: () => number = Math.random
): AdaptiveQuizItem[] {
  const queues: Record<DimensionKey, AdaptiveQuizItem[]> = {
    E: shuffle(buckets.E, rng),
    O: shuffle(buckets.O, rng),
    A: shuffle(buckets.A, rng),
    C: shuffle(buckets.C, rng),
    N: shuffle(buckets.N, rng),
  };

  const rounds = queues.E.length;
  const result: AdaptiveQuizItem[] = [];
  let lastDim: DimensionKey | undefined = avoidFirstDim;

  for (let r = 0; r < rounds; r++) {
    const order = shuffle(ALL_ORDER, rng);
    if (lastDim && order[0] === lastDim) {
      const swapIdx = 1 + Math.floor(rng() * (order.length - 1));
      [order[0], order[swapIdx]] = [order[swapIdx], order[0]];
    }
    for (const dim of order) {
      const next = queues[dim].shift();
      if (next) {
        result.push(next);
        lastDim = dim;
      }
    }
  }

  return result;
}

/**
 * 生成 Stage 1 路由题集（15 题：5 维 × 3 题，各维随机 2正1反 或 1正2反，覆盖 3 个不同子分面，五维交错）
 */
export function createStage1Session(
  rng: () => number = Math.random
): AdaptiveSessionState {
  const buckets = {} as Record<DimensionKey, AdaptiveQuizItem[]>;
  const stage1ForwardCounts = {} as Record<DimensionKey, number>;

  for (const dim of ALL_ORDER) {
    const pool = adaptiveBank.items.filter(
      (it) => it.dimension === dim && it.stage === 'routing' && it.branch === 'core'
    );
    // Group by facet so we cover 3 distinct facets
    const facets = Array.from(new Set(pool.map((it) => it.facet)));
    const chosenFacets = shuffle(facets, rng).slice(0, 3);
    const fwdCount = rng() < 0.5 ? 2 : 1;
    stage1ForwardCounts[dim] = fwdCount;

    const picked: AdaptiveQuizItem[] = [];
    for (let i = 0; i < chosenFacets.length; i++) {
      const wantReverse = i >= fwdCount;
      const candidate = pool.find(
        (it) => it.facet === chosenFacets[i] && it.reverse === wantReverse
      );
      if (candidate) {
        picked.push(candidate);
      }
    }
    buckets[dim] = picked;
  }

  const stage1Items = interleaveByDimension(buckets, undefined, rng);
  return {
    stage1Items,
    stage2Items: [],
    branches: {},
    stage1ForwardCounts,
  };
}

/**
 * 根据 Stage 1 该维的 3 道作答计算标准化得分 [0, 1]，路由至 high / mid / low 分支
 */
export function computeStage1Branch(
  dim: DimensionKey,
  stage1Items: AdaptiveQuizItem[],
  answers: Record<number, number>
): Stage2Branch {
  const dimItems = stage1Items.filter((it) => it.dimension === dim);
  let sum = 0;
  for (const item of dimItems) {
    const raw = answers[item.id] ?? 3;
    sum += item.reverse ? 6 - raw : raw;
  }
  const minSum = dimItems.length * 1;
  const maxSum = dimItems.length * 5;
  const norm = maxSum > minSum ? (sum - minSum) / (maxSum - minSum) : 0.5;

  const { highGt, lowLt } = adaptiveBank.meta.branchThresholds;
  if (norm > highGt) return 'high';
  if (norm < lowLt) return 'low';
  return 'mid';
}

function sampleComplementaryBranchItems(
  dim: DimensionKey,
  branch: Stage2Branch,
  stage1ForwardCount: number,
  rng: () => number
): AdaptiveQuizItem[] {
  const pool = adaptiveBank.items.filter(
    (it) => it.dimension === dim && it.stage === 'adaptive' && it.branch === branch
  );
  const fwdPool = shuffle(pool.filter((it) => !it.reverse), rng);
  const revPool = shuffle(pool.filter((it) => it.reverse), rng);

  // Complementary polarity so Stage 1 + Stage 2 = strictly 3 forward + 3 reverse per dimension
  const needFwd = Math.max(0, Math.min(2, 3 - stage1ForwardCount));
  const needRev = 3 - needFwd;

  return [...fwdPool.slice(0, needFwd), ...revPool.slice(0, needRev)];
}

/**
 * 答完第 15 题或回改后再次跨过第 15 题时调用：
 * - 分支未变的维度：保留原有 Stage 2 题目与已答记录
 * - 分支发生变化的维度：切换为新分支互补题目，并仅清理该维失效的 Stage 2 答案
 */
export function syncStage2Session(
  session: AdaptiveSessionState,
  answers: Record<number, number>,
  rng: () => number = Math.random
): {
  session: AdaptiveSessionState;
  clearedItemIds: number[];
  branchChanged: boolean;
  isFirstInit: boolean;
} {
  const isFirstInit = session.stage2Items.length === 0;
  const nextBranches: Partial<Record<DimensionKey, Stage2Branch>> = {};
  const buckets = {} as Record<DimensionKey, AdaptiveQuizItem[]>;
  const clearedItemIds: number[] = [];
  let branchChanged = isFirstInit;

  for (const dim of ALL_ORDER) {
    const newBranch = computeStage1Branch(dim, session.stage1Items, answers);
    nextBranches[dim] = newBranch;
    const prevBranch = session.branches[dim];
    const existingDimItems = session.stage2Items.filter((it) => it.dimension === dim);

    if (!isFirstInit && prevBranch === newBranch && existingDimItems.length === 3) {
      buckets[dim] = existingDimItems;
    } else {
      branchChanged = true;
      for (const old of existingDimItems) {
        clearedItemIds.push(old.id);
      }
      buckets[dim] = sampleComplementaryBranchItems(
        dim,
        newBranch,
        session.stage1ForwardCounts[dim],
        rng
      );
    }
  }

  if (!branchChanged) {
    return {
      session,
      clearedItemIds: [],
      branchChanged: false,
      isFirstInit: false,
    };
  }

  const lastStage1Dim =
    session.stage1Items[session.stage1Items.length - 1]?.dimension;
  const stage2Items = interleaveByDimension(buckets, lastStage1Dim, rng);

  return {
    session: {
      ...session,
      stage2Items,
      branches: nextBranches,
    },
    clearedItemIds,
    branchChanged: true,
    isFirstInit,
  };
}

/**
 * 基于用户实际作答的 30 题（每维 3 路由 + 3 互补自适应）计算加权连续维度分与最终物种判定
 */
export function calculateAdaptiveResult(
  activeItems: AdaptiveQuizItem[],
  answers: Record<number, number>
): QuizResult {
  const dimScores: DimensionScore[] = ALL_ORDER.map((key) => {
    const meta = adaptiveBank.dimensions.find((d) => d.key === key)!;
    const items = activeItems.filter((it) => it.dimension === key);

    let weightedSum = 0;
    let totalWeight = 0;
    let adaptiveWeightedSum = 0;
    let adaptiveWeight = 0;

    for (const item of items) {
      const raw = answers[item.id] ?? 3;
      const effective = item.reverse ? 6 - raw : raw;
      const w = item.weight ?? 1.0;
      weightedSum += effective * w;
      totalWeight += w;
      if (item.stage === 'adaptive') {
        adaptiveWeightedSum += effective * w;
        adaptiveWeight += w;
      }
    }

    const safeWeight = totalWeight > 0 ? totalWeight : 1;
    const weightedMin = 1 * safeWeight;
    const weightedMax = 5 * safeWeight;
    const weightedMidpoint = 3 * safeWeight;

    const rawPct =
      weightedMax > weightedMin
        ? ((weightedSum - weightedMin) / (weightedMax - weightedMin)) * 100
        : 50;
    const highPct = Math.max(0, Math.min(100, Math.round(rawPct)));
    const lowPct = 100 - highPct;

    let isHigh: boolean;
    let isBoundaryTie = false;
    const eps = 1e-9;

    if (weightedSum > weightedMidpoint + eps) {
      isHigh = true;
    } else if (weightedSum < weightedMidpoint - eps) {
      isHigh = false;
    } else {
      // Exact tie: break with Stage 2 adaptive items (higher discrimination)
      const adaptiveMid = 3 * adaptiveWeight;
      if (adaptiveWeightedSum > adaptiveMid + eps) {
        isHigh = true;
      } else if (adaptiveWeightedSum < adaptiveMid - eps) {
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
      sum: Number(weightedSum.toFixed(2)),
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

  const species = sheepTypes.find((s) => s.code === code) ?? sheepTypes[0];

  return {
    code,
    subCode,
    fullCode,
    species,
    dimensions: dimScores,
    isPreview: false,
  };
}

/**
 * 供「16 羊图鉴」查看单物种完整参考报告使用（确定性典型剖面，非答题随机跳过）
 */
export function createSpeciesPreviewResult(targetCode: string): QuizResult {
  const species = sheepTypes.find((s) => s.code === targetCode) ?? sheepTypes[0];
  const dimScores: DimensionScore[] = ALL_ORDER.map((key) => {
    const meta = adaptiveBank.dimensions.find((d) => d.key === key)!;
    const isHigh =
      key === 'N' ? false : species.bigFiveProfile[key] === 'High';
    const highPct = isHigh ? 74 : 26;
    const lowPct = 100 - highPct;
    return {
      key,
      meta,
      sum: isHigh ? 24 : 12,
      highPct,
      lowPct,
      chosenCode: isHigh ? meta.highCode : meta.lowCode,
      chosenName: isHigh ? meta.highName : meta.lowName,
      isHigh,
      isBoundaryTie: false,
    };
  });

  return {
    code: species.code,
    subCode: 'C',
    fullCode: `${species.code}-C`,
    species,
    dimensions: dimScores,
    isPreview: true,
  };
}
