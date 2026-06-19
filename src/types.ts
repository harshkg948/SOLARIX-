export interface DatasetRow {
  timestamp: string;
  softFlux: number; // Soft X-Ray flux (SoLEXS)
  hardFlux: number; // Hard X-Ray flux (HEL1OS)
  softMa: number; // Moving average
  hardMa: number; 
  softSdev: number; // Rolling standard deviation
  rateOfChange: number; // Flux gradient
  softHardRatio: number; // Ratio of Soft to Hard X-Ray
  crossCorr: number; // Cross correlation
  energyTrend: number; // General energy trend
  isPeak: boolean;
  isSpike: boolean;
  forecastFlux?: number; // Predicted future values
}

export type ThreatLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'EXTREME';

export interface ThreatIntelligence {
  score: number; // 0 - 100
  threatLevel: ThreatLevel;
  flareProbability: number; // %
  forecastConfidence: number; // %
  aiSummary: string;
  timestamp: string;
}

export interface HistoricalMatch {
  similarity: number; // %
  name: string; // e.g. "SOL2017-09-06"
  class: string; // e.g. "X8.2"
  peakFlux: number;
  date: string;
  details: string;
}

export interface AlertItem {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARNING' | 'CRITICAL' | 'SUCCESS';
  source: 'SoLEXS' | 'HEL1OS' | 'ALERT_ENGINE' | 'AI_FORECASTER';
  message: string;
  value: string | number;
}

export interface ModelMetrics {
  accuracy: number;
  precision: number;
  recall: number;
  f1: number;
  auc: number;
  confusionMatrix: {
    tp: number;
    fp: number;
    fn: number;
    tn: number;
  };
}

export interface FeatureImportance {
  name: string;
  value: number;
  impactType: 'positive' | 'negative' | 'neutral';
}

export interface ExplainableAI {
  featureImportance: FeatureImportance[];
  shapExplanation: string;
  topPredictors: string[];
}

export interface ScientificReport {
  id: string;
  timestamp: string;
  scientist: string;
  datasetSummary: string;
  activityTrends: string;
  threatAssessment: string;
  modelFindings: string;
  forecastResults: string;
}
