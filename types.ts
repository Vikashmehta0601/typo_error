
export interface TypoError {
  originalText: string;
  correctedText: string;
  context: string;
  errorType: 'spelling' | 'grammar' | 'punctuation' | 'typography' | 'design_consistency';
  explanation: string;
  severity: 'high' | 'medium' | 'low';
  page?: number;
}

export interface AnalysisResult {
  errors: TypoError[];
  summary: string;
  overallScore: number; // 0-100
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  UPLOADING = 'UPLOADING',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  FAILED = 'FAILED'
}
