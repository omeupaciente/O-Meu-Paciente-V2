export type MobileTabId = 'hoje' | 'historico' | 'consulta' | 'perfil';

export type ActiveSheetType =
  | null
  | 'glucose'
  | 'pressure'
  | 'insulin'
  | 'medications'
  | 'register_menu'
  | 'how_i_feel'
  | 'extra_medication'
  | 'notebook_photo';

export type PatientGlucoseMoment =
  | 'antes_cafe'
  | 'depois_cafe'
  | 'antes_almoco'
  | 'depois_almoco'
  | 'antes_jantar'
  | 'depois_jantar'
  | 'outro_horario';

export type RecorderType = 'paciente' | 'cuidador';

export type SymptomId =
  | 'me_sinto_bem'
  | 'tremor'
  | 'suor_frio'
  | 'coracao_acelerado'
  | 'tontura'
  | 'fome_forte'
  | 'muita_sede'
  | 'urinando_muito'
  | 'visao_embacada'
  | 'dor_de_cabeca'
  | 'cansaco_fraqueza'
  | 'outro';

export interface PatientMobileTargets {
  glucoseBeforeMin: number;
  glucoseBeforeMax: number;
  glucoseAfterMax: number;
  glucoseLowThreshold: number;
  pressureSystolicMax: number;
  pressureDiastolicMax: number;
}

export interface ScheduledMedicationItem {
  id: string;
  name: string;
  dose: string;
  slotLabel: string;
  scheduleTime?: string;
  takenByDefault?: boolean;
  defaultTakenTime?: string;
  photoUrl?: string | null;
}

export interface ScheduledInsulinPlan {
  id: string;
  name: string;
  orientedDose: number; // UI
  slotLabel: string; // e.g., "Almoço"
  scheduleTime: string; // e.g., "12h00"
  shortSchedule: string; // e.g., "Almoço · NPH 12 UI"
  agreedDateDisplay: string; // e.g., "25/10"
}

export interface PatientMobileConfig {
  patientFullName: string;
  preferredName: string;
  doctorName: string;
  doctorShortName: string;
  caregiverName: string;
  dateDisplay: string;
  currentTimeDisplay: string;
  greetingPrefix: string;
  defaultClockMoment: PatientGlucoseMoment;
  targets: PatientMobileTargets;
  insulinPlan: ScheduledInsulinPlan;
  dailyMedications: ScheduledMedicationItem[];
  /** Which care cards are enabled by the doctor's configured plan */
  enabledCareModules: {
    glucose: boolean;
    pressure: boolean;
    insulin: boolean;
    medications: boolean;
  };
}

export type ComparisonStatus = 'within' | 'above' | 'below' | 'no_comparison';

export interface TargetComparisonResult {
  status: ComparisonStatus;
  label: string;
  shortLabel: string;
  symbol: 'check' | 'up' | 'down' | 'neutral';
  metaDescription: string;
}

export interface BasePatientRecord {
  id: string;
  dateLabel: 'Hoje' | 'Ontem';
  time: string; // e.g., "7h12" or "12h40"
  recordedBy: RecorderType;
  recordedByName: string;
  symptoms: SymptomId[];
  otherSymptomText?: string;
  note?: string;
}

export interface GlucosePatientRecord extends BasePatientRecord {
  kind: 'glucose';
  moment: PatientGlucoseMoment;
  momentDisplayLabel: string;
  value: number | 'HI' | 'LO';
}

export interface PressurePatientRecord extends BasePatientRecord {
  kind: 'pressure';
  periodLabel: string; // e.g., "Manhã" | "Tarde" | "Noite"
  systolic: number;
  diastolic: number;
  pulse?: number;
}

export interface InsulinPatientRecord extends BasePatientRecord {
  kind: 'insulin';
  insulinName: string;
  orientedDose: number;
  appliedDose: number | null; // null if not applied
  status: 'orientada' | 'outra_dose' | 'nao_aplicada';
  timingLabel: string;
}

export interface MedicationPatientRecord extends BasePatientRecord {
  kind: 'medication';
  medicationId?: string;
  medicationName: string;
  slotLabel: string;
  medicationsTaken: string[];
  isExtra?: boolean;
}

export interface SymptomOnlyPatientRecord extends BasePatientRecord {
  kind: 'symptom_only';
}

export interface NotebookPhotoPatientRecord extends BasePatientRecord {
  kind: 'notebook_photo';
  photoUrl: string;
  photoCaption?: string;
}

export type PatientAppRecord =
  | GlucosePatientRecord
  | PressurePatientRecord
  | InsulinPatientRecord
  | MedicationPatientRecord
  | SymptomOnlyPatientRecord
  | NotebookPhotoPatientRecord;

export type HomeCareCardId = 'glucose' | 'pressure' | 'insulin' | 'medications';

export interface WeeklyGlucoseSummaryItem {
  id: string;
  dayLabel: string; // e.g., "Seg 23/11"
  min: number;
  max: number;
  count: number;
  outOfTargetCount: number;
}

export interface WeeklyPressureSummaryItem {
  id: string;
  dayLabel: string;
  systolic: number;
  diastolic: number;
  periodLabel: string;
}

export interface MonthlyGlucoseRangeBucket {
  id: string;
  startLabel: string; // e.g., "18/11"
  endLabel: string; // e.g., "a 24/11"
  fullRangeLabel: string; // e.g., "18/11 a 24/11"
  min: number;
  max: number;
  count: number;
  outOfTargetCount: number;
}
