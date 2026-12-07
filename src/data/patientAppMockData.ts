import {
  MonthlyGlucoseRangeBucket,
  PatientAppRecord,
  PatientGlucoseMoment,
  PatientMobileConfig,
  SymptomId,
  WeeklyGlucoseSummaryItem,
  WeeklyPressureSummaryItem,
} from '../types/patientMobileApp';

// ============================================================================
// Dados fictícios (PROPOSTA v16) — exclusivamente locais, sem rede/Supabase.
// Metas são exemplos da configuração da paciente, nunca fixas nos componentes.
// ============================================================================

export const PATIENT_MOBILE_CONFIG: PatientMobileConfig = {
  patientFullName: 'Carmen Lúcia Prado',
  preferredName: 'dona Carmen',
  doctorName: 'Dra. Carolina Ziliotto',
  doctorShortName: 'Dra. Carolina',
  caregiverName: 'Ana (filha)',
  dateDisplay: 'Terça-feira, 24 de novembro',
  currentTimeDisplay: '12h40',
  greetingPrefix: 'Bom dia',
  defaultClockMoment: 'antes_almoco',
  targets: {
    glucoseBeforeMin: 80,
    glucoseBeforeMax: 130,
    glucoseAfterMax: 180,
    glucoseLowThreshold: 70,
    pressureSystolicMax: 130,
    pressureDiastolicMax: 80,
  },
  insulinPlan: {
    id: 'ins-nph-almoco',
    name: 'NPH',
    orientedDose: 12,
    slotLabel: 'Almoço',
    scheduleTime: '12h00',
    shortSchedule: 'Almoço · NPH 12 UI',
    agreedDateDisplay: '25/10',
  },
  dailyMedications: [
    {
      id: 'med-losartana',
      name: 'Losartana Potássica',
      dose: '50 mg · café da manhã',
      slotLabel: 'Café da manhã',
      takenByDefault: true,
      defaultTakenTime: '7h30',
      photoUrl: null,
    },
    {
      id: 'med-metformina',
      name: 'Metformina',
      dose: '500 mg · jantar · 19h00',
      slotLabel: 'Jantar',
      scheduleTime: '19h00',
      takenByDefault: false,
      photoUrl: null,
    },
  ],
  enabledCareModules: {
    glucose: true,
    pressure: true,
    insulin: true,
    medications: true,
  },
};

export interface GlucoseMomentMeta {
  id: PatientGlucoseMoment;
  label: string;
  listLabel: string;
  iconGroup: 'sun' | 'meal' | 'moon' | 'clock';
  isBeforeMeal: boolean | null;
}

export const PATIENT_GLUCOSE_MOMENTS: GlucoseMomentMeta[] = [
  {
    id: 'antes_cafe',
    label: 'Antes do café',
    listLabel: 'Antes do café',
    iconGroup: 'sun',
    isBeforeMeal: true,
  },
  {
    id: 'depois_cafe',
    label: 'Depois do café',
    listLabel: 'Depois do café',
    iconGroup: 'sun',
    isBeforeMeal: false,
  },
  {
    id: 'antes_almoco',
    label: 'Antes do almoço',
    listLabel: 'Antes do almoço',
    iconGroup: 'meal',
    isBeforeMeal: true,
  },
  {
    id: 'depois_almoco',
    label: 'Depois do almoço',
    listLabel: 'Depois do almoço',
    iconGroup: 'meal',
    isBeforeMeal: false,
  },
  {
    id: 'antes_jantar',
    label: 'Antes do jantar',
    listLabel: 'Antes do jantar',
    iconGroup: 'moon',
    isBeforeMeal: true,
  },
  {
    id: 'depois_jantar',
    label: 'Depois do jantar',
    listLabel: 'Depois do jantar',
    iconGroup: 'moon',
    isBeforeMeal: false,
  },
  {
    id: 'outro_horario',
    label: 'Outro horário',
    listLabel: 'Outro horário',
    iconGroup: 'clock',
    isBeforeMeal: null,
  },
];

export interface SymptomOptionMeta {
  id: SymptomId;
  label: string;
}

export const SYMPTOM_OPTIONS: SymptomOptionMeta[] = [
  { id: 'me_sinto_bem', label: 'Me sinto bem' },
  { id: 'tremor', label: 'Tremor' },
  { id: 'suor_frio', label: 'Suor frio' },
  { id: 'coracao_acelerado', label: 'Coração acelerado' },
  { id: 'tontura', label: 'Tontura' },
  { id: 'fome_forte', label: 'Fome forte' },
  { id: 'muita_sede', label: 'Muita sede' },
  { id: 'urinando_muito', label: 'Urinando muito' },
  { id: 'visao_embacada', label: 'Visão embaçada' },
  { id: 'dor_de_cabeca', label: 'Dor de cabeça' },
  { id: 'cansaco_fraqueza', label: 'Cansaço ou fraqueza' },
  { id: 'outro', label: 'Outro' },
];

// Estado inicial da Home v16 (3 registros já feitos hoje)
export const INITIAL_TODAY_RECORDS: PatientAppRecord[] = [
  {
    id: 'rec-init-g1',
    kind: 'glucose',
    moment: 'antes_cafe',
    momentDisplayLabel: 'Antes do café',
    value: 142,
    dateLabel: 'Hoje',
    time: '7h12',
    recordedBy: 'cuidador',
    recordedByName: 'Ana (filha)',
    symptoms: [],
  },
  {
    id: 'rec-init-p1',
    kind: 'pressure',
    periodLabel: 'Manhã',
    systolic: 132,
    diastolic: 84,
    pulse: 76,
    dateLabel: 'Hoje',
    time: '7h15',
    recordedBy: 'cuidador',
    recordedByName: 'Ana (filha)',
    symptoms: [],
  },
  {
    id: 'rec-init-m1',
    kind: 'medication',
    medicationId: 'med-losartana',
    medicationName: 'Losartana Potássica 50 mg',
    slotLabel: 'Café da manhã',
    medicationsTaken: ['Losartana Potássica', 'Losartana'],
    dateLabel: 'Hoje',
    time: '7h30',
    recordedBy: 'paciente',
    recordedByName: 'dona Carmen',
    symptoms: [],
  },
];

// Histórico fictício de 6 dias anteriores (para compor "Semana" com o dia de hoje na aba Como estou)
export const PAST_WEEK_GLUCOSE_DAYS: WeeklyGlucoseSummaryItem[] = [
  { id: 'wk-23', dayLabel: 'Seg 23/11', min: 99, max: 165, count: 4, outOfTargetCount: 0 },
  { id: 'wk-22', dayLabel: 'Dom 22/11', min: 104, max: 174, count: 4, outOfTargetCount: 0 },
  { id: 'wk-21', dayLabel: 'Sáb 21/11', min: 115, max: 138, count: 2, outOfTargetCount: 1 },
  { id: 'wk-20', dayLabel: 'Sex 20/11', min: 109, max: 188, count: 4, outOfTargetCount: 1 },
  { id: 'wk-19', dayLabel: 'Qui 19/11', min: 64, max: 142, count: 5, outOfTargetCount: 1 },
  { id: 'wk-18', dayLabel: 'Qua 18/11', min: 118, max: 196, count: 4, outOfTargetCount: 2 },
];

export const PAST_WEEK_PRESSURE_DAYS: WeeklyPressureSummaryItem[] = [
  { id: 'pwk-23', dayLabel: 'Seg 23/11', systolic: 124, diastolic: 78, periodLabel: 'Manhã' },
  { id: 'pwk-22', dayLabel: 'Dom 22/11', systolic: 138, diastolic: 84, periodLabel: 'Noite' },
  { id: 'pwk-20', dayLabel: 'Sex 20/11', systolic: 126, diastolic: 76, periodLabel: 'Manhã' },
  { id: 'pwk-18', dayLabel: 'Qua 18/11', systolic: 128, diastolic: 78, periodLabel: 'Manhã' },
];

// Blocos semanais do mês (25/10 a 24/11 · 56 medições — fiel ao print v16 Mês Gráfico)
export const MONTH_GLUCOSE_BUCKETS: MonthlyGlucoseRangeBucket[] = [
  {
    id: 'm-1',
    startLabel: '25/10',
    endLabel: 'a 03/11',
    fullRangeLabel: '25/10 a 03/11',
    min: 94,
    max: 210,
    count: 10,
    outOfTargetCount: 3,
  },
  {
    id: 'm-2',
    startLabel: '04/11',
    endLabel: 'a 10/11',
    fullRangeLabel: '04/11 a 10/11',
    min: 68,
    max: 231,
    count: 12,
    outOfTargetCount: 4,
  },
  {
    id: 'm-3',
    startLabel: '11/11',
    endLabel: 'a 17/11',
    fullRangeLabel: '11/11 a 17/11',
    min: 96,
    max: 202,
    count: 10,
    outOfTargetCount: 2,
  },
  {
    id: 'm-4',
    startLabel: '18/11',
    endLabel: 'a 24/11',
    fullRangeLabel: '18/11 a 24/11',
    min: 64,
    max: 196,
    count: 24,
    outOfTargetCount: 6,
  },
];

export const MONTH_PRESSURE_TOTAL = 14;
