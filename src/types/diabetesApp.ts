export type DiabetesSubTab =
  | 'resumo'
  | 'glicemia'
  | 'pressao'
  | 'caderneta'
  | 'tratamento'
  | 'configurar';

export type PeriodOption = '7d' | '14d' | '30d' | 'since_last_visit';

export type GlucoseMoment =
  | 'antes_cafe'
  | 'depois_cafe'
  | 'antes_almoco'
  | 'depois_almoco'
  | 'antes_jantar'
  | 'depois_jantar';

export type PressurePeriod = 'manha' | 'noite';

export type InsulinStatus =
  | 'aplicada'
  | 'dose_diferente'
  | 'nao_aplicada'
  | 'sem_registro';

export type RecorderRole = 'paciente' | 'cuidadora';

export interface GlucoseReading {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  moment: GlucoseMoment;
  value: number; // mg/dL
  symptoms?: string[];
  note?: string;
  recordedBy: RecorderRole;
  recordedByLabel: string;
}

export interface PressureReading {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  period: PressurePeriod;
  systolic: number; // mmHg
  diastolic: number; // mmHg
  symptoms?: string[];
  note?: string;
  recordedBy: RecorderRole;
  recordedByLabel: string;
}

export interface InsulinRecord {
  id: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  name: string;
  prescribedDose: number; // UI
  appliedDose?: number; // UI
  status: InsulinStatus;
  note?: string;
  recordedBy?: RecorderRole;
  recordedByLabel?: string;
}

export interface GlucoseTargets {
  beforeMealMin: number;
  beforeMealMax: number;
  afterMealMax: number;
  lowThreshold: number;
}

export interface PressureTargets {
  systolicMax: number;
  diastolicMax: number;
}

export interface SignalRuleConfig {
  id: 'glucose_high_freq' | 'glucose_low' | 'pressure_high_freq';
  title: string;
  description: string;
  enabled: boolean;
  /** For frequency rules: minimum percentage (0-100); for low glucose: minimum count */
  thresholdType: 'percent_or_count' | 'count';
  minPercent?: number;
  minCount: number;
}

export interface PatientOrientations {
  lowGlucose: string;
  highGlucose: string;
  general: string;
}

export interface PatientDiabetesConfig {
  templateId: 'pre_diabetes' | 'tipo2_sem_insulina' | 'tipo2_com_insulina' | 'pressao';
  activeMoments: GlucoseMoment[];
  includeBedtimeMoment: boolean;
  pressureFrequency: 'diaria' | 'dias_alternados' | 'tres_vezes_semana' | 'nao_acompanhar';
  pressureConsecutiveCount: 1 | 2 | 3;
  appUserMode: 'paciente' | 'paciente_e_cuidador' | 'cuidador';
  caregiverRelation: string;
  glucoseTargets: GlucoseTargets;
  pressureTargets: PressureTargets;
  hba1cTarget: string;
  orientations: PatientOrientations;
  signalRules: [SignalRuleConfig, SignalRuleConfig, SignalRuleConfig];
  /** Expected scheduled entries per day for adherence counting */
  scheduledGlucosePerDay: number;
  scheduledPressurePerWeek: number;
  scheduledInsulinPerDay: number;
  lastUpdatedAt: string;
  lastUpdatedBy: string;
}

export interface InsulinRegimenItem {
  id: string;
  type: string;
  dose: string;
  scheduleInApp: string;
}

export interface MedicationRegimenItem {
  id: string;
  name: string;
  dose: string;
  schedule: string;
}

export interface TreatmentPlan {
  insulins: InsulinRegimenItem[];
  medications: MedicationRegimenItem[];
  agreedPlan: string;
  requestedExamsText: string;
  nextAppointmentDisplay: string; // DD/MM/YYYY
  lastUpdatedAt: string; // DD/MM/YYYY
}

export interface TreatmentHistoryEntry {
  id: string;
  date: string; // DD/MM/YYYY
  author: string;
  summary: string;
  isCurrent?: boolean;
}

export interface LastLabExam {
  name: string;
  value: string;
  date: string; // DD/MM/YYYY
}

export interface DiabetesPatientProfile {
  name: string;
  age: number;
  gender: string;
  cityUf: string;
  specialty: string;
  caregiverNote: string;
  trackingSummary: string;
  lastVisitDate: string; // YYYY-MM-DD
  referenceToday: string; // YYYY-MM-DD
  lastExam: LastLabExam;
}

export interface DiabetesStarterTemplate {
  id: PatientDiabetesConfig['templateId'];
  name: string;
  summary: string;
  config: Omit<
    PatientDiabetesConfig,
    'appUserMode' | 'caregiverRelation' | 'lastUpdatedAt' | 'lastUpdatedBy'
  >;
}

export type SignalFilterTarget =
  | { tab: 'glicemia'; filter: 'above' | 'low' }
  | { tab: 'pressao'; filter: 'above' }
  | { tab: 'caderneta'; filter: 'all' | 'above_glucose' | 'low_glucose' | 'above_pressure' };
