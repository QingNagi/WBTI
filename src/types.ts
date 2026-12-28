export type DimensionKey = 'E' | 'O' | 'A' | 'C' | 'N';
export type AdaptiveStage = 'routing' | 'adaptive';
export type AdaptiveBranch = 'core' | 'high' | 'mid' | 'low';
export type Stage2Branch = 'high' | 'mid' | 'low';

export interface ScaleOption {
  value: number;
  label: string;
}

export interface DimensionMeta {
  key: DimensionKey;
  bigFive: string;
  highCode: string;
  highName: string;
  lowCode: string;
  lowName: string;
}

export interface AdaptiveQuizItem {
  id: number;
  dimension: DimensionKey;
  stage: AdaptiveStage;
  branch: AdaptiveBranch;
  facet: string;
  reverse: boolean;
  weight: number;
  text: string;
}

export interface AdaptiveBankData {
  meta: {
    title: string;
    version: string;
    theoreticalBasis: string;
    totalPoolSize: number;
    testLength: number;
    stage1Length: number;
    stage2Length: number;
    scale: ScaleOption[];
    branchThresholds: {
      highGt: number;
      lowLt: number;
    };
    ethicsDisclaimer: string;
  };
  dimensions: DimensionMeta[];
  items: AdaptiveQuizItem[];
}

export interface AdaptiveSessionState {
  stage1Items: AdaptiveQuizItem[];
  stage2Items: AdaptiveQuizItem[];
  branches: Partial<Record<DimensionKey, Stage2Branch>>;
  stage1ForwardCounts: Record<DimensionKey, number>;
}

export interface SheepType {
  code: string;
  bigFiveProfile: {
    E: 'High' | 'Low';
    O: 'High' | 'Low';
    A: 'High' | 'Low';
    C: 'High' | 'Low';
  };
  chineseName: string;
  englishName: string;
  scientificName: string;
  chinaNative: boolean;
  iucnStatus: string;
  chinaProtection: string;
  archetype: string;
  memeTitle: string;
  humorousTagline: string;
  humorousProfile: string;
  personalityExplanation: string;
  strengths: string[];
  blindSpots: string[];
  stressNote: string;
  distribution: string;
  habitat: string;
  ecologyAndBehavior: string;
  dimensionFit: string;
  conservationFacts: string;
  conservationCallout: string;
  animeVisualAnchors: {
    horns: string;
    coatAndMarkings: string;
    bodyVibe: string;
    signatureProps: string;
  };
  compatibleTypes: {
    code: string;
    relation: '灵魂同频' | '互补王炸';
    reason: string;
  }[];
  sourceUrl: string;
}

export interface DimensionScore {
  key: DimensionKey;
  meta: DimensionMeta;
  sum: number;
  highPct: number;
  lowPct: number;
  chosenCode: string;
  chosenName: string;
  isHigh: boolean;
  isBoundaryTie: boolean;
}

export interface QuizResult {
  code: string;
  subCode: 'A' | 'C';
  fullCode: string;
  species: SheepType;
  dimensions: DimensionScore[];
  isPreview?: boolean;
}
