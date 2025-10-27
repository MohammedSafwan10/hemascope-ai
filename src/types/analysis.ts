export type DiseaseType =
  | 'Malaria'
  | 'Anemia'
  | 'Sickle Cell Disease'
  | 'Leukemia'
  | 'RBC Abnormalities';

export type SeverityLevel = 'Low' | 'Moderate' | 'High';

export interface DiseaseFinding {
  disease: DiseaseType;
  detected: boolean;
  confidence: number;
  severity: SeverityLevel;
  cellCount?: number;
  notes: string;
  highlightedRegions?: string[];
}

export interface BloodGroupResult {
  bloodGroup: string;
  confidence: number;
  reagentObservations: Array<{
    reagent: string;
    observation: string;
  }>;
}

export interface QuantitativeSummary {
  totalCells: number;
  healthyCells: number;
  infectedCells: number;
  infectionPercentage: number;
  cellsByType: Array<{
    label: string;
    count: number;
  }>;
}

export interface PatientInfo {
  name: string;
  age: string;
  gender: string;
  patientId: string;
  referringDoctor: string;
  sampleType: string;
  collectedAt: string;
}

export interface AnalysisSummary {
  patient: PatientInfo;
  durationMs: number;
  summaryText: string;
  diseaseFindings: DiseaseFinding[];
  bloodGroup: BloodGroupResult;
  quantitative: QuantitativeSummary;
  eligibility: string;
  recommendations: string[];
  qualityFlags: string[];
  annotatedImageUrl?: string;
  disclaimers: string[];
}

export interface AnalysisRequestPayload {
  patient: PatientInfo;
  smearImage?: File | string;
  reagentImages: Array<File | string>;
  preprocessingSteps: string[];
  additionalNotes?: string;
}
