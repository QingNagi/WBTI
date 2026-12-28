export type DimensionKey = 'E' | 'O' | 'A' | 'C' | 'N';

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

export interface QuizItem {
  id: number;
  dimension: DimensionKey;
  poleHigh: string;
  poleLow: string;
  reverse: boolean;
  anchor: boolean;
  text: string;
}

export interface QuestionnaireData {
  meta: {
    title: string;
    version: string;
    theoreticalBasis: string;
    scale: ScaleOption[];
    scoringRules: {
      reverseFormula: string;
      dimensionRange: { min: number; max: number; midpoint: number };
      percentageFormula: string;
      highThreshold: string;
      lowThreshold: string;
      tieBreaker: string;
    };
    ethicsDisclaimer: string;
  };
  dimensions: DimensionMeta[];
  items: QuizItem[];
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
