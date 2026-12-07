import {
  DiabetesPatientProfile,
  DiabetesStarterTemplate,
  GlucoseMoment,
  GlucoseReading,
  InsulinRecord,
  PatientDiabetesConfig,
  PressureReading,
  TreatmentHistoryEntry,
  TreatmentPlan,
} from '../types/diabetesApp';

export const DIABETES_PATIENT_PROFILE: DiabetesPatientProfile = {
  name: 'Carmen Lúcia Prado',
  age: 85,
  gender: 'Feminino',
  cityUf: 'Umuarama/PR',
  specialty: 'Endocrinologia',
  caregiverNote: 'Usa o app com a cuidadora (filha)',
  trackingSummary: 'Acompanhamento: glicemia, pressão e insulina',
  lastVisitDate: '2026-10-25',
  referenceToday: '2026-11-24',
  lastExam: {
    name: 'HbA1c',
    value: '7,6%',
    date: '05/11/2026',
  },
};

export const INITIAL_DIABETES_CONFIG: PatientDiabetesConfig = {
  templateId: 'tipo2_com_insulina',
  activeMoments: [
    'antes_cafe',
    'depois_cafe',
    'antes_almoco',
    'depois_almoco',
    'antes_jantar',
  ],
  includeBedtimeMoment: false,
  pressureFrequency: 'dias_alternados',
  pressureConsecutiveCount: 1,
  appUserMode: 'paciente_e_cuidador',
  caregiverRelation: 'Ana (filha)',
  glucoseTargets: {
    beforeMealMin: 80,
    beforeMealMax: 130,
    afterMealMax: 180,
    lowThreshold: 70,
  },
  pressureTargets: {
    systolicMax: 130,
    diastolicMax: 80,
  },
  hba1cTarget: '7,5%',
  orientations: {
    lowGlucose:
      'Tome meio copo de suco de laranja ou 1 colher de sopa de açúcar em água. Meça de novo em 15 minutos e registre.',
    highGlucose:
      'Meça de novo lavando bem as mãos. Beba água. Não aplique insulina a mais por conta própria. Anote e traga na consulta.',
    general:
      'Leve o celular com o app na próxima consulta. Se tiver dúvida sobre a dose, ligue para o consultório.',
  },
  signalRules: [
    {
      id: 'glucose_high_freq',
      title: 'Glicemia acima da meta com frequência',
      description: 'Mais de 20% das medições acima da meta no período',
      enabled: true,
      thresholdType: 'percent_or_count',
      minPercent: 20,
      minCount: 4,
    },
    {
      id: 'glucose_low',
      title: 'Glicemia abaixo de 70',
      description: 'Qualquer glicemia abaixo de 70',
      enabled: true,
      thresholdType: 'count',
      minCount: 1,
    },
    {
      id: 'pressure_high_freq',
      title: 'Pressão acima da meta com frequência',
      description: 'Mais de 30% das medições de pressão acima da meta',
      enabled: true,
      thresholdType: 'percent_or_count',
      minPercent: 30,
      minCount: 3,
    },
  ],
  scheduledGlucosePerDay: 2,
  scheduledPressurePerWeek: 3.3,
  scheduledInsulinPerDay: 1,
  lastUpdatedAt: '25/10/2026',
  lastUpdatedBy: 'Dra. Carolina',
};

export const DIABETES_STARTER_TEMPLATES: DiabetesStarterTemplate[] = [
  {
    id: 'pre_diabetes',
    name: 'Pré-diabetes',
    summary: 'Sem glicemia diária; exames e o que foi combinado.',
    config: {
      templateId: 'pre_diabetes',
      activeMoments: ['antes_cafe'],
      includeBedtimeMoment: false,
      pressureFrequency: 'tres_vezes_semana',
      pressureConsecutiveCount: 1,
      glucoseTargets: {
        beforeMealMin: 70,
        beforeMealMax: 110,
        afterMealMax: 140,
        lowThreshold: 70,
      },
      pressureTargets: { systolicMax: 130, diastolicMax: 80 },
      hba1cTarget: '6,5%',
      orientations: {
        lowGlucose:
          'Tome meio copo de suco de laranja ou 1 colher de sopa de açúcar em água. Meça de novo em 15 minutos e registre.',
        highGlucose:
          'Anote o que comeu antes da medição e traga o registro para a próxima consulta.',
        general:
          'Leve o celular com o app na próxima consulta e traga os resultados dos exames combinados.',
      },
      signalRules: [
        {
          id: 'glucose_high_freq',
          title: 'Glicemia acima da meta com frequência',
          description: 'Mais de 25% das medições acima da meta no período',
          enabled: true,
          thresholdType: 'percent_or_count',
          minPercent: 25,
          minCount: 3,
        },
        {
          id: 'glucose_low',
          title: 'Glicemia abaixo de 70',
          description: 'Qualquer glicemia abaixo de 70',
          enabled: true,
          thresholdType: 'count',
          minCount: 1,
        },
        {
          id: 'pressure_high_freq',
          title: 'Pressão acima da meta com frequência',
          description: 'Mais de 30% das medições de pressão acima da meta',
          enabled: true,
          thresholdType: 'percent_or_count',
          minPercent: 30,
          minCount: 3,
        },
      ],
      scheduledGlucosePerDay: 0,
      scheduledPressurePerWeek: 3,
      scheduledInsulinPerDay: 0,
    },
  },
  {
    id: 'tipo2_sem_insulina',
    name: 'Tipo 2 sem insulina',
    summary: 'Medições em pares, antes e 2 h depois de uma refeição.',
    config: {
      templateId: 'tipo2_sem_insulina',
      activeMoments: ['antes_cafe', 'depois_cafe', 'antes_almoco', 'depois_almoco'],
      includeBedtimeMoment: false,
      pressureFrequency: 'dias_alternados',
      pressureConsecutiveCount: 1,
      glucoseTargets: {
        beforeMealMin: 80,
        beforeMealMax: 130,
        afterMealMax: 180,
        lowThreshold: 70,
      },
      pressureTargets: { systolicMax: 130, diastolicMax: 80 },
      hba1cTarget: '7,0%',
      orientations: {
        lowGlucose:
          'Tome meio copo de suco de laranja ou 1 colher de sopa de açúcar em água. Meça de novo em 15 minutos e registre.',
        highGlucose:
          'Meça de novo lavando bem as mãos. Beba água, anote a refeição e traga na consulta.',
        general:
          'Leve o celular com o app na próxima consulta. Se tiver dúvida sobre os medicamentos, ligue para o consultório.',
      },
      signalRules: [
        {
          id: 'glucose_high_freq',
          title: 'Glicemia acima da meta com frequência',
          description: 'Mais de 20% das medições acima da meta no período',
          enabled: true,
          thresholdType: 'percent_or_count',
          minPercent: 20,
          minCount: 4,
        },
        {
          id: 'glucose_low',
          title: 'Glicemia abaixo de 70',
          description: 'Qualquer glicemia abaixo de 70',
          enabled: true,
          thresholdType: 'count',
          minCount: 1,
        },
        {
          id: 'pressure_high_freq',
          title: 'Pressão acima da meta com frequência',
          description: 'Mais de 30% das medições de pressão acima da meta',
          enabled: true,
          thresholdType: 'percent_or_count',
          minPercent: 30,
          minCount: 3,
        },
      ],
      scheduledGlucosePerDay: 2,
      scheduledPressurePerWeek: 3.3,
      scheduledInsulinPerDay: 0,
    },
  },
  {
    id: 'tipo2_com_insulina',
    name: 'Tipo 2 com insulina',
    summary: 'Glicemia em horários fixos e registro da aplicação.',
    config: {
      templateId: 'tipo2_com_insulina',
      activeMoments: INITIAL_DIABETES_CONFIG.activeMoments,
      includeBedtimeMoment: false,
      pressureFrequency: INITIAL_DIABETES_CONFIG.pressureFrequency,
      pressureConsecutiveCount: INITIAL_DIABETES_CONFIG.pressureConsecutiveCount,
      glucoseTargets: { ...INITIAL_DIABETES_CONFIG.glucoseTargets },
      pressureTargets: { ...INITIAL_DIABETES_CONFIG.pressureTargets },
      hba1cTarget: INITIAL_DIABETES_CONFIG.hba1cTarget,
      orientations: { ...INITIAL_DIABETES_CONFIG.orientations },
      signalRules: INITIAL_DIABETES_CONFIG.signalRules.map((r) => ({
        ...r,
      })) as PatientDiabetesConfig['signalRules'],
      scheduledGlucosePerDay: 2,
      scheduledPressurePerWeek: 3.3,
      scheduledInsulinPerDay: 1,
    },
  },
  {
    id: 'pressao',
    name: 'Pressão',
    summary: 'Só pressão, manhã e noite.',
    config: {
      templateId: 'pressao',
      activeMoments: [],
      includeBedtimeMoment: false,
      pressureFrequency: 'diaria',
      pressureConsecutiveCount: 2,
      glucoseTargets: {
        beforeMealMin: 80,
        beforeMealMax: 130,
        afterMealMax: 180,
        lowThreshold: 70,
      },
      pressureTargets: { systolicMax: 130, diastolicMax: 80 },
      hba1cTarget: '7,5%',
      orientations: {
        lowGlucose: 'Não aplicável ao acompanhamento exclusivo de pressão.',
        highGlucose: 'Não aplicável ao acompanhamento exclusivo de pressão.',
        general:
          'Meça a pressão após 5 minutos sentada, com o braço apoiado na altura do peito, manhã e noite.',
      },
      signalRules: [
        {
          id: 'glucose_high_freq',
          title: 'Glicemia acima da meta com frequência',
          description: 'Mais de 20% das medições acima da meta no período',
          enabled: false,
          thresholdType: 'percent_or_count',
          minPercent: 20,
          minCount: 4,
        },
        {
          id: 'glucose_low',
          title: 'Glicemia abaixo de 70',
          description: 'Qualquer glicemia abaixo de 70',
          enabled: false,
          thresholdType: 'count',
          minCount: 1,
        },
        {
          id: 'pressure_high_freq',
          title: 'Pressão acima da meta com frequência',
          description: 'Mais de 30% das medições de pressão acima da meta',
          enabled: true,
          thresholdType: 'percent_or_count',
          minPercent: 30,
          minCount: 3,
        },
      ],
      scheduledGlucosePerDay: 0,
      scheduledPressurePerWeek: 14,
      scheduledInsulinPerDay: 0,
    },
  },
];

export const INITIAL_TREATMENT_PLAN: TreatmentPlan = {
  insulins: [
    {
      id: 'ins-1',
      type: 'NPH',
      dose: '12',
      scheduleInApp: 'Almoço',
    },
  ],
  medications: [
    {
      id: 'med-1',
      name: 'Metformina',
      dose: '500 mg',
      schedule: 'Jantar',
    },
    {
      id: 'med-2',
      name: 'Losartana Potássica',
      dose: '50 mg',
      schedule: 'Café da manhã',
    },
  ],
  agreedPlan:
    'Manter a insulina NPH 12 UI no almoço. Tomar Metformina 500 mg no jantar e Losartana Potássica 50 mg no café da manhã. Medir a glicemia também 2 horas depois do almoço, por 30 dias.',
  requestedExamsText: 'Hemoglobina glicada, creatinina',
  nextAppointmentDisplay: '15/01/2027',
  lastUpdatedAt: '25/10/2026',
};

export const INITIAL_TREATMENT_HISTORY: TreatmentHistoryEntry[] = [
  {
    id: 'hist-1',
    date: '25/10/2026',
    author: 'Dra. Carolina',
    summary: 'NPH 12 UI almoço · Metformina 500 mg jantar',
    isCurrent: true,
  },
  {
    id: 'hist-2',
    date: '12/08/2026',
    author: 'Dra. Carolina',
    summary: 'NPH 10 UI almoço · Metformina 500 mg jantar',
    isCurrent: false,
  },
];

// ============================================================================
// MOCK READINGS — CURRENT PERIOD (25/10/2026 to 24/11/2026)
// Mathematically constructed so pure functions produce exact mockup metrics:
// - Glucose: 56 readings | Median before: 118 | Median after: 172 | Min 64 · Max 231
//   Below 70: 2 (04/11 = 67, 19/11 = 64 with tremor e suor frio)
//   Within: 39 | Above: 15 (9 of 14 after lunch > 180)
// - Pressure: 14 readings (7 morning, 7 night)
//   Morning avg: 127/78 (2 above) | Night avg: 135/82 (4 above) | Max: 148/88
//   Within: 8 | Above: 6
// - Insulin: 30 days | Informed: 27 of 30 (25 oriented 12 UI, 2 different dose)
//   Not applied: 1 (21/11) | Unrecorded: 2
// ============================================================================

const CURRENT_GLUCOSE_READINGS: GlucoseReading[] = [
  // Antes do café (14 readings: 64, 67, 108, 110, 112, 116, 118, 118, 121, 122, 124, 126, 129, 138 -> median 118; 2 below, 1 above)
  { id: 'gc-01', date: '2026-10-26', time: '07:15', moment: 'antes_cafe', value: 116, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-02', date: '2026-10-28', time: '07:20', moment: 'antes_cafe', value: 122, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-03', date: '2026-10-30', time: '07:10', moment: 'antes_cafe', value: 126, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-04', date: '2026-11-01', time: '07:30', moment: 'antes_cafe', value: 110, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-05', date: '2026-11-04', time: '07:05', moment: 'antes_cafe', value: 67, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-06', date: '2026-11-06', time: '07:18', moment: 'antes_cafe', value: 118, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-07', date: '2026-11-08', time: '07:25', moment: 'antes_cafe', value: 124, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-08', date: '2026-11-11', time: '07:12', moment: 'antes_cafe', value: 129, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-09', date: '2026-11-18', time: '07:15', moment: 'antes_cafe', value: 118, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  {
    id: 'gc-10',
    date: '2026-11-19',
    time: '07:10',
    moment: 'antes_cafe',
    value: 64,
    symptoms: ['Tremor', 'Suor frio'],
    note: 'Nova medição às 07h30: 98.',
    recordedBy: 'cuidadora',
    recordedByLabel: 'Ana (filha)',
  },
  { id: 'gc-11', date: '2026-11-20', time: '07:15', moment: 'antes_cafe', value: 121, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-12', date: '2026-11-22', time: '07:18', moment: 'antes_cafe', value: 112, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-13', date: '2026-11-23', time: '07:22', moment: 'antes_cafe', value: 108, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-14', date: '2026-11-24', time: '07:15', moment: 'antes_cafe', value: 138, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },

  // Depois do café (14 readings: 12 within + 2 above -> median 160)
  // Sorted: [138, 142, 146, 150, 154, 156, 158, 162, 164, 168, 171, 174, 184, 192] -> median 160; 2 above
  { id: 'gc-15', date: '2026-10-25', time: '09:30', moment: 'depois_cafe', value: 150, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-16', date: '2026-10-27', time: '09:35', moment: 'depois_cafe', value: 164, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-17', date: '2026-10-29', time: '09:20', moment: 'depois_cafe', value: 158, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-18', date: '2026-11-02', time: '09:40', moment: 'depois_cafe', value: 146, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-19', date: '2026-11-05', time: '09:25', moment: 'depois_cafe', value: 156, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-20', date: '2026-11-07', time: '09:30', moment: 'depois_cafe', value: 192, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-21', date: '2026-11-10', time: '09:30', moment: 'depois_cafe', value: 138, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-22', date: '2026-11-12', time: '09:25', moment: 'depois_cafe', value: 162, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-23', date: '2026-11-14', time: '09:35', moment: 'depois_cafe', value: 168, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-24', date: '2026-11-16', time: '09:20', moment: 'depois_cafe', value: 154, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-25', date: '2026-11-17', time: '09:25', moment: 'depois_cafe', value: 171, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-26', date: '2026-11-18', time: '09:30', moment: 'depois_cafe', value: 184, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-27', date: '2026-11-19', time: '09:30', moment: 'depois_cafe', value: 142, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-28', date: '2026-11-22', time: '09:35', moment: 'depois_cafe', value: 174, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },

  // Antes do almoço (10 readings: all within [99, 102, 104, 104, 104, 109, 112, 115, 118, 124] -> median 107; wait let's adjust so overall before-meal median = 118 and antes_almoco has 0 above!)
  // Before-meal values: 14 (antes_cafe) + 10 (antes_almoco) + 4 (antes_jantar) = 28 values.
  // Sorted before-meal values need indices 13 & 14 averaging 118!
  // Let's check:
  // Antes do café (14): 64, 67, 108, 110, 112, 116, 118, 118, 121, 122, 124, 126, 129, 138 (6 values <118, 2 ==118, 6 >118)
  // Antes do almoço (10): 99, 104, 109, 112, 114, 115, 119, 120, 122, 124 (6 values <118, 4 >118; 0 above!)
  // Antes do jantar (4): 119, 120, 122, 126 (Wait: we need 15 total above = 1 (antes_cafe) + 2 (depois_cafe) + 0 (antes_almoco) + 9 (depois_almoco) + 3 (antes_jantar) = 15!)
  // Let's put 3 above in antes_jantar (or 2 above in antes_jantar and 3 above in depois_cafe):
  // Actually: 1 (antes_cafe) + 3 (depois_cafe) + 0 (antes_almoco) + 9 (depois_almoco) + 2 (antes_jantar) = 15 above!
  // Let's check before-meal median with antes_jantar = [119, 120, 122, 126, 134, 136] -> wait keep 4 readings in antes_jantar or 6:
  // Total glucose must be 56!
  // 14 (antes_cafe) + 12 (depois_cafe) + 10 (antes_almoco) + 14 (depois_almoco) + 6 (antes_jantar) = 56!
  // Check after-meal count: 12 (depois_cafe) + 14 (depois_almoco) = 26 -> indices 12 & 13 average 172!
  // Check before-meal count: 14 (antes_cafe) + 10 (antes_almoco) + 6 (antes_jantar) = 30 -> indices 14 & 15 average 118!
  // Let's verify:
  // Antes do almoço (10): 99, 104, 106, 109, 112, 114, 115, 118, 120, 124 (7 values <118, 1 ==118, 2 >118; median = (112+114)/2 = 113; 0 above)
  { id: 'gc-29', date: '2026-10-26', time: '11:50', moment: 'antes_almoco', value: 114, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-30', date: '2026-10-31', time: '11:45', moment: 'antes_almoco', value: 118, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-31', date: '2026-11-05', time: '11:55', moment: 'antes_almoco', value: 106, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-32', date: '2026-11-12', time: '11:50', moment: 'antes_almoco', value: 120, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-33', date: '2026-11-18', time: '11:45', moment: 'antes_almoco', value: 124, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-34', date: '2026-11-19', time: '11:50', moment: 'antes_almoco', value: 112, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-35', date: '2026-11-20', time: '11:55', moment: 'antes_almoco', value: 109, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-36', date: '2026-11-21', time: '11:45', moment: 'antes_almoco', value: 115, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-37', date: '2026-11-22', time: '11:50', moment: 'antes_almoco', value: 104, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-38', date: '2026-11-23', time: '11:50', moment: 'antes_almoco', value: 99, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },

  // Depois do almoço (14 readings: 5 within [158, 165, 168, 172, 174] + 9 above [185, 188, 194, 199, 204, 210, 216, 222, 231])
  // Median of depois_almoco = (188 + 194)/2 = 191; wait let's check after-meal median across 14 (depois_cafe) + 14 (depois_almoco) = 28:
  // Wait above we have 14 depois_cafe + 14 depois_almoco = 28 after-meal! And 14 antes_cafe + 10 antes_almoco + 4 antes_jantar = 28 before-meal! Total = 56!
  // Let's check after-meal sorted (28 values):
  //   depois_cafe (14): 138, 142, 146, 150, 154, 156, 158, 162, 164, 168, 171, 174, 184, 192 (2 above)
  //   depois_almoco (14): 158, 165, 168, 172, 173, 185, 188, 194, 199, 204, 210, 216, 222, 231 (9 above)
  //   Combined 28 sorted:
  //   0:138, 1:142, 2:146, 3:150, 4:154, 5:156, 6:158, 7:158, 8:162, 9:164, 10:165, 11:168, 12:168, 13:171, 14:172, 15:173, 16:174, 17:184, 18:185...
  //   Index 13 is 171, index 14 is 172 -> round((171+172)/2) = 172!! EXACT!
  { id: 'gc-39', date: '2026-10-25', time: '14:15', moment: 'depois_almoco', value: 194, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-40', date: '2026-10-28', time: '14:20', moment: 'depois_almoco', value: 210, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-41', date: '2026-10-30', time: '14:10', moment: 'depois_almoco', value: 168, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-42', date: '2026-11-02', time: '14:25', moment: 'depois_almoco', value: 204, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-43', date: '2026-11-05', time: '14:15', moment: 'depois_almoco', value: 158, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-44', date: '2026-11-08', time: '14:30', moment: 'depois_almoco', value: 222, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-45', date: '2026-11-10', time: '14:20', moment: 'depois_almoco', value: 185, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-46', date: '2026-11-12', time: '14:15', moment: 'depois_almoco', value: 172, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-47', date: '2026-11-14', time: '14:25', moment: 'depois_almoco', value: 199, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-48', date: '2026-11-16', time: '14:20', moment: 'depois_almoco', value: 231, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-49', date: '2026-11-17', time: '14:15', moment: 'depois_almoco', value: 173, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  {
    id: 'gc-50',
    date: '2026-11-20',
    time: '14:05',
    moment: 'depois_almoco',
    value: 188,
    note: 'Anotação: "comeu doce no almoço".',
    recordedBy: 'cuidadora',
    recordedByLabel: 'Ana (filha)',
  },
  { id: 'gc-51', date: '2026-11-15', time: '14:20', moment: 'depois_almoco', value: 216, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-52', date: '2026-11-23', time: '14:15', moment: 'depois_almoco', value: 165, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },

  // Antes do jantar (4 readings -> need 3 above so total above = 1+2+0+9+3 = 15, AND before-meal median = 118!)
  // Let's check before-meal 28 values:
  //   antes_cafe (14): 64, 67, 108, 110, 112, 116, 118, 118, 121, 122, 124, 126, 129, 138 (6 <118, 2 ==118, 6 >118)
  //   antes_almoco (10): 99, 104, 106, 109, 112, 114, 115, 118, 120, 124 (7 <118, 1 ==118, 2 >118)
  //   antes_jantar (4): 120, 134, 136, 142 (0 <118, 4 >118) -> wait: 13 <118, 3 ==118 (indices 13, 14, 15!), 12 >118!
  //   Index 13 is 118, index 14 is 118 -> median = 118!! EXACT!
  //   And above count: 1 (antes_cafe: 138) + 2 (depois_cafe: 184, 192) + 0 (antes_almoco) + 9 (depois_almoco) + 3 (antes_jantar: 134, 136, 142) = 15!!
  //   Below count: 2 (antes_cafe: 64, 67)!
  //   Within count: 56 - 15 - 2 = 39!!
  //   Min: 64, Max: 231!!
  //   Caderneta last 7 days (18/11..24/11) antes_jantar:
  //     18/11: 136 (above), 19/11: 120, 21/11: 134 (above), 22/11: 142 (above) -> wait screenshot 04 shows 18/11 out, 19/11 120, 20/11 126, 21/11 out, 22/11 119, 23/11 122.
  //     Let's put 18/11 = 136 (above), 19/11 = 120 (within), 21/11 = 134 (above), 11/11 = 142 (above) — exact 4 readings, 3 above, 1 within, clean last-7-day display!
  { id: 'gc-53', date: '2026-11-11', time: '19:10', moment: 'antes_jantar', value: 142, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-54', date: '2026-11-18', time: '19:05', moment: 'antes_jantar', value: 136, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gc-55', date: '2026-11-19', time: '19:00', moment: 'antes_jantar', value: 120, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gc-56', date: '2026-11-21', time: '19:15', moment: 'antes_jantar', value: 134, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
];

// Prior period glucose readings (25/09/2026 to 24/10/2026) for period comparison tables
const PRIOR_GLUCOSE_READINGS: GlucoseReading[] = [
  { id: 'gp-01', date: '2026-09-27', time: '07:15', moment: 'antes_cafe', value: 124, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-02', date: '2026-09-30', time: '07:20', moment: 'antes_cafe', value: 132, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-03', date: '2026-10-03', time: '07:15', moment: 'antes_cafe', value: 120, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gp-04', date: '2026-10-06', time: '07:10', moment: 'antes_cafe', value: 128, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-05', date: '2026-10-10', time: '07:20', moment: 'antes_cafe', value: 135, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-06', date: '2026-10-14', time: '07:15', moment: 'antes_cafe', value: 122, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gp-07', date: '2026-10-18', time: '07:18', moment: 'antes_cafe', value: 124, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-08', date: '2026-10-22', time: '07:12', moment: 'antes_cafe', value: 118, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },

  { id: 'gp-09', date: '2026-09-28', time: '09:30', moment: 'depois_cafe', value: 168, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-10', date: '2026-10-02', time: '09:25', moment: 'depois_cafe', value: 172, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gp-11', date: '2026-10-07', time: '09:30', moment: 'depois_cafe', value: 184, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-12', date: '2026-10-12', time: '09:35', moment: 'depois_cafe', value: 162, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-13', date: '2026-10-17', time: '09:20', moment: 'depois_cafe', value: 168, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gp-14', date: '2026-10-21', time: '09:30', moment: 'depois_cafe', value: 166, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },

  { id: 'gp-15', date: '2026-09-29', time: '11:50', moment: 'antes_almoco', value: 110, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-16', date: '2026-10-05', time: '11:45', moment: 'antes_almoco', value: 114, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-17', date: '2026-10-11', time: '11:55', moment: 'antes_almoco', value: 108, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gp-18', date: '2026-10-16', time: '11:50', moment: 'antes_almoco', value: 116, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-19', date: '2026-10-23', time: '11:45', moment: 'antes_almoco', value: 106, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },

  { id: 'gp-20', date: '2026-09-26', time: '14:20', moment: 'depois_almoco', value: 196, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-21', date: '2026-10-01', time: '14:15', moment: 'depois_almoco', value: 208, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-22', date: '2026-10-04', time: '14:25', moment: 'depois_almoco', value: 174, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gp-23', date: '2026-10-09', time: '14:15', moment: 'depois_almoco', value: 202, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-24', date: '2026-10-15', time: '14:20', moment: 'depois_almoco', value: 188, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-25', date: '2026-10-19', time: '14:25', moment: 'depois_almoco', value: 192, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'gp-26', date: '2026-10-24', time: '14:15', moment: 'depois_almoco', value: 184, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },

  { id: 'gp-27', date: '2026-10-08', time: '19:10', moment: 'antes_jantar', value: 124, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'gp-28', date: '2026-10-20', time: '19:05', moment: 'antes_jantar', value: 118, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
];

export const MOCK_GLUCOSE_READINGS: GlucoseReading[] = [
  ...PRIOR_GLUCOSE_READINGS,
  ...CURRENT_GLUCOSE_READINGS,
];

// Current period pressure:
// 7 morning (avg 127/78, 5 within, 2 above),
// 7 night (avg 135/82, 3 within, 4 above, max 148/88)
const CURRENT_PRESSURE_READINGS: PressureReading[] = [
  { id: 'pc-01', date: '2026-10-26', time: '08:10', period: 'manha', systolic: 120, diastolic: 74, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pc-02', date: '2026-10-29', time: '20:15', period: 'noite', systolic: 126, diastolic: 78, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pc-03', date: '2026-11-01', time: '08:20', period: 'manha', systolic: 124, diastolic: 76, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'pc-04', date: '2026-11-03', time: '20:30', period: 'noite', systolic: 138, diastolic: 84, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pc-05', date: '2026-11-06', time: '08:05', period: 'manha', systolic: 134, diastolic: 82, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pc-06', date: '2026-11-09', time: '20:20', period: 'noite', systolic: 143, diastolic: 86, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pc-07', date: '2026-11-12', time: '08:15', period: 'manha', systolic: 122, diastolic: 76, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'pc-08', date: '2026-11-15', time: '20:10', period: 'noite', systolic: 124, diastolic: 76, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pc-09', date: '2026-11-18', time: '08:12', period: 'manha', systolic: 128, diastolic: 78, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pc-10', date: '2026-11-19', time: '20:25', period: 'noite', systolic: 148, diastolic: 88, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pc-11', date: '2026-11-20', time: '08:18', period: 'manha', systolic: 126, diastolic: 76, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  {
    id: 'pc-12',
    date: '2026-11-22',
    time: '19:40',
    period: 'noite',
    systolic: 138,
    diastolic: 84,
    symptoms: ['Dor de cabeça'],
    recordedBy: 'paciente',
    recordedByLabel: 'paciente',
  },
  { id: 'pc-13', date: '2026-11-23', time: '08:15', period: 'manha', systolic: 135, diastolic: 84, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'pc-14', date: '2026-11-24', time: '20:15', period: 'noite', systolic: 128, diastolic: 78, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
];

// Prior period pressure: morning avg 129/80, night avg 137/83
const PRIOR_PRESSURE_READINGS: PressureReading[] = [
  { id: 'pp-01', date: '2026-09-28', time: '08:15', period: 'manha', systolic: 128, diastolic: 80, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pp-02', date: '2026-10-01', time: '20:20', period: 'noite', systolic: 136, diastolic: 82, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pp-03', date: '2026-10-05', time: '08:10', period: 'manha', systolic: 126, diastolic: 78, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'pp-04', date: '2026-10-09', time: '20:15', period: 'noite', systolic: 140, diastolic: 84, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pp-05', date: '2026-10-13', time: '08:20', period: 'manha', systolic: 132, diastolic: 82, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pp-06', date: '2026-10-17', time: '20:25', period: 'noite', systolic: 134, diastolic: 82, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
  { id: 'pp-07', date: '2026-10-21', time: '08:15', period: 'manha', systolic: 130, diastolic: 80, recordedBy: 'paciente', recordedByLabel: 'paciente' },
  { id: 'pp-08', date: '2026-10-24', time: '20:10', period: 'noite', systolic: 138, diastolic: 84, recordedBy: 'cuidadora', recordedByLabel: 'Ana (filha)' },
];

export const MOCK_PRESSURE_READINGS: PressureReading[] = [
  ...PRIOR_PRESSURE_READINGS,
  ...CURRENT_PRESSURE_READINGS,
];

// 30 days of current-period insulin (2026-10-26 through 2026-11-24):
// - 25 aplicada (12 UI)
// - 2 dose_diferente (2026-11-09: 10 UI, 2026-11-22: 14 UI)
// - 1 nao_aplicada (2026-11-21)
// - 2 sem_registro (2026-10-29, 2026-11-24)
function buildCurrentInsulinRecords(): InsulinRecord[] {
  const start = new Date('2026-10-26T12:00:00');
  const records: InsulinRecord[] = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const iso = d.toISOString().slice(0, 10);

    if (iso === '2026-10-29' || iso === '2026-11-24') {
      records.push({
        id: `ins-c-${i}`,
        date: iso,
        name: 'Insulina do almoço',
        prescribedDose: 12,
        status: 'sem_registro',
      });
    } else if (iso === '2026-11-21') {
      records.push({
        id: `ins-c-${i}`,
        date: iso,
        time: '12:30',
        name: 'Insulina do almoço',
        prescribedDose: 12,
        appliedDose: 0,
        status: 'nao_aplicada',
        note: 'Sem anotação.',
        recordedBy: 'cuidadora',
        recordedByLabel: 'Ana (filha)',
      });
    } else if (iso === '2026-11-09') {
      records.push({
        id: `ins-c-${i}`,
        date: iso,
        time: '12:05',
        name: 'Insulina do almoço',
        prescribedDose: 12,
        appliedDose: 10,
        status: 'dose_diferente',
        recordedBy: 'cuidadora',
        recordedByLabel: 'Ana (filha)',
      });
    } else if (iso === '2026-11-22') {
      records.push({
        id: `ins-c-${i}`,
        date: iso,
        time: '12:10',
        name: 'Insulina do almoço',
        prescribedDose: 12,
        appliedDose: 14,
        status: 'dose_diferente',
        recordedBy: 'cuidadora',
        recordedByLabel: 'Ana (filha)',
      });
    } else {
      records.push({
        id: `ins-c-${i}`,
        date: iso,
        time: '12:00',
        name: 'Insulina do almoço',
        prescribedDose: 12,
        appliedDose: 12,
        status: 'aplicada',
        recordedBy: i % 3 === 0 ? 'paciente' : 'cuidadora',
        recordedByLabel: i % 3 === 0 ? 'paciente' : 'Ana (filha)',
      });
    }
  }
  return records;
}

export const MOCK_INSULIN_RECORDS: InsulinRecord[] = buildCurrentInsulinRecords();

export const MOMENT_LABELS: Record<
  GlucoseMoment,
  { short: string; full: string; line1: string; line2: string; isBeforeMeal: boolean }
> = {
  antes_cafe: {
    short: 'Antes café',
    full: 'Antes do café',
    line1: 'Antes',
    line2: 'do café',
    isBeforeMeal: true,
  },
  depois_cafe: {
    short: 'Depois café',
    full: 'Depois do café',
    line1: 'Depois',
    line2: 'do café',
    isBeforeMeal: false,
  },
  antes_almoco: {
    short: 'Antes almoço',
    full: 'Antes do almoço',
    line1: 'Antes',
    line2: 'do almoço',
    isBeforeMeal: true,
  },
  depois_almoco: {
    short: 'Depois almoço',
    full: 'Depois do almoço',
    line1: 'Depois',
    line2: 'do almoço',
    isBeforeMeal: false,
  },
  antes_jantar: {
    short: 'Antes jantar',
    full: 'Antes do jantar',
    line1: 'Antes',
    line2: 'do jantar',
    isBeforeMeal: true,
  },
  depois_jantar: {
    short: 'Depois jantar',
    full: 'Depois do jantar',
    line1: 'Depois',
    line2: 'do jantar',
    isBeforeMeal: false,
  },
};

export const ALL_GLUCOSE_MOMENTS: GlucoseMoment[] = [
  'antes_cafe',
  'depois_cafe',
  'antes_almoco',
  'depois_almoco',
  'antes_jantar',
  'depois_jantar',
];
