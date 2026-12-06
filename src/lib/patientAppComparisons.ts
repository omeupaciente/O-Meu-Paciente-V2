import {
  HomeCareCardId,
  InsulinPatientRecord,
  PatientAppRecord,
  PatientGlucoseMoment,
  PatientMobileConfig,
  PatientMobileTargets,
  TargetComparisonResult,
} from '../types/patientMobileApp';
import { PATIENT_GLUCOSE_MOMENTS, SYMPTOM_OPTIONS } from '../data/patientAppMockData';

// ============================================================================
// Pure functions for the patient mobile app (v16).
// Targets ALWAYS come from PatientMobileConfig (mockData), never hardcoded.
// ============================================================================

export function compareGlucoseToTarget(
  value: number | 'HI' | 'LO',
  moment: PatientGlucoseMoment,
  targets: PatientMobileTargets,
  dateTimeSuffix?: string
): TargetComparisonResult {
  const meta = PATIENT_GLUCOSE_MOMENTS.find((m) => m.id === moment);
  const suffix = dateTimeSuffix ? ` · ${dateTimeSuffix}` : '';

  if (moment === 'outro_horario' || !meta || meta.isBeforeMeal === null) {
    return {
      status: 'no_comparison',
      label: 'Registrado sem comparação',
      shortLabel: 'Sem meta',
      symbol: 'neutral',
      metaDescription: `Outro horário fica registrado sem comparação com a meta${suffix}`,
    };
  }

  const isBefore = meta.isBeforeMeal;
  const metaDescription = isBefore
    ? `Meta da médica (exemplo): ${targets.glucoseBeforeMin} a ${targets.glucoseBeforeMax}${suffix}`
    : `Meta da médica (exemplo): menor que ${targets.glucoseAfterMax}${suffix}`;

  if (value === 'HI') {
    return {
      status: 'above',
      label: 'Acima da meta',
      shortLabel: 'Acima',
      symbol: 'up',
      metaDescription,
    };
  }

  if (value === 'LO' || value < targets.glucoseLowThreshold) {
    return {
      status: 'below',
      label: 'Abaixo da meta',
      shortLabel: 'Abaixo',
      symbol: 'down',
      metaDescription,
    };
  }

  if (isBefore) {
    if (value < targets.glucoseBeforeMin) {
      return {
        status: 'below',
        label: 'Abaixo da meta',
        shortLabel: 'Abaixo',
        symbol: 'down',
        metaDescription,
      };
    }
    if (value > targets.glucoseBeforeMax) {
      return {
        status: 'above',
        label: 'Acima da meta',
        shortLabel: 'Acima',
        symbol: 'up',
        metaDescription,
      };
    }
    return {
      status: 'within',
      label: 'Dentro da meta',
      shortLabel: 'Dentro',
      symbol: 'check',
      metaDescription,
    };
  }

  if (value >= targets.glucoseAfterMax) {
    return {
      status: 'above',
      label: 'Acima da meta',
      shortLabel: 'Acima',
      symbol: 'up',
      metaDescription,
    };
  }

  return {
    status: 'within',
    label: 'Dentro da meta',
    shortLabel: 'Dentro',
    symbol: 'check',
    metaDescription,
  };
}

export function comparePressureToTarget(
  systolic: number,
  diastolic: number,
  targets: PatientMobileTargets,
  dateTimeSuffix?: string
): TargetComparisonResult {
  const suffix = dateTimeSuffix ? ` · ${dateTimeSuffix}` : '';
  const metaDescription = `Meta da médica (exemplo): menor que ${targets.pressureSystolicMax}/${targets.pressureDiastolicMax}${suffix}`;

  if (systolic >= targets.pressureSystolicMax || diastolic >= targets.pressureDiastolicMax) {
    return {
      status: 'above',
      label: 'Acima da meta',
      shortLabel: 'Acima',
      symbol: 'up',
      metaDescription,
    };
  }

  if (systolic < 90 || diastolic < 60) {
    return {
      status: 'below',
      label: 'Abaixo da meta',
      shortLabel: 'Abaixo',
      symbol: 'down',
      metaDescription,
    };
  }

  return {
    status: 'within',
    label: 'Dentro da meta',
    shortLabel: 'Dentro',
    symbol: 'check',
    metaDescription,
  };
}

export function validatePressureNumbers(
  systolicRaw: string,
  diastolicRaw: string
): {
  canContinue: boolean;
  isSwapped: boolean;
  systolic: number | null;
  diastolic: number | null;
} {
  const systolic = systolicRaw.trim() ? Number(systolicRaw) : null;
  const diastolic = diastolicRaw.trim() ? Number(diastolicRaw) : null;

  if (
    systolic === null ||
    diastolic === null ||
    Number.isNaN(systolic) ||
    Number.isNaN(diastolic) ||
    systolic <= 0 ||
    diastolic <= 0
  ) {
    return {
      canContinue: false,
      isSwapped: false,
      systolic,
      diastolic,
    };
  }

  if (diastolic > systolic) {
    return {
      canContinue: false,
      isSwapped: true,
      systolic,
      diastolic,
    };
  }

  return {
    canContinue: true,
    isSwapped: false,
    systolic,
    diastolic,
  };
}

export interface HomeCareState {
  nextCardId: HomeCareCardId;
  glucoseSubtitle: string;
  pressureSubtitle: string;
  insulinSubtitle: string;
  medicationsSubtitle: string;
  suggestedGlucoseMoment: PatientGlucoseMoment;
  latestInsulinToday: InsulinPatientRecord | null;
}

export function computeHomeCareState(
  records: PatientAppRecord[],
  config: PatientMobileConfig
): HomeCareState {
  const todayRecords = records.filter((r) => r.dateLabel === 'Hoje');

  const hasBeforeLunchGlucose = todayRecords.some(
    (r) => r.kind === 'glucose' && r.moment === 'antes_almoco'
  );
  const hasBeforeDinnerGlucose = todayRecords.some(
    (r) => r.kind === 'glucose' && r.moment === 'antes_jantar'
  );

  const todayInsulins = todayRecords.filter(
    (r): r is InsulinPatientRecord => r.kind === 'insulin'
  );
  const latestInsulinToday =
    todayInsulins.length > 0 ? todayInsulins[todayInsulins.length - 1] : null;
  const hasLunchInsulin = todayInsulins.length > 0;

  const takenMedNames = new Set(
    todayRecords
      .filter((r) => r.kind === 'medication' && !r.isExtra)
      .flatMap((r) => (r.kind === 'medication' ? r.medicationsTaken : []))
  );
  const remainingScheduledMeds = config.dailyMedications.filter(
    (m) => !takenMedNames.has(m.name)
  );

  const pressureCountToday = todayRecords.filter((r) => r.kind === 'pressure').length;

  let glucoseSubtitle = 'Antes do almoço · 11h30';
  let suggestedGlucoseMoment: PatientGlucoseMoment = config.defaultClockMoment;

  if (hasBeforeLunchGlucose && !hasBeforeDinnerGlucose) {
    glucoseSubtitle = 'Antes do jantar';
    suggestedGlucoseMoment = 'antes_jantar';
  } else if (hasBeforeDinnerGlucose) {
    glucoseSubtitle = 'Depois do jantar';
    suggestedGlucoseMoment = 'depois_jantar';
  }

  const pressureSubtitle =
    pressureCountToday >= 3 ? 'Registrada hoje · 3 medições' : 'Antes do jantar · 18h30';

  const insulinSubtitle = hasLunchInsulin
    ? `${config.insulinPlan.slotLabel} · registrada`
    : config.insulinPlan.shortSchedule;

  const medicationsSubtitle =
    remainingScheduledMeds.length === 0
      ? 'Todos tomados hoje'
      : remainingScheduledMeds.length === 1
      ? `${remainingScheduledMeds[0].slotLabel} · 1 remédio`
      : `${remainingScheduledMeds.length} remédios hoje`;

  let nextCardId: HomeCareCardId = 'glucose';
  if (!hasBeforeLunchGlucose && config.enabledCareModules.glucose) {
    nextCardId = 'glucose';
  } else if (!hasLunchInsulin && config.enabledCareModules.insulin) {
    nextCardId = 'insulin';
  } else if (remainingScheduledMeds.length > 0 && config.enabledCareModules.medications) {
    nextCardId = 'medications';
  } else if (config.enabledCareModules.pressure) {
    nextCardId = 'pressure';
  }

  return {
    nextCardId,
    glucoseSubtitle,
    pressureSubtitle,
    insulinSubtitle,
    medicationsSubtitle,
    suggestedGlucoseMoment,
    latestInsulinToday,
  };
}

export function formatRecordCardDisplay(record: PatientAppRecord): {
  title: string;
  subtitle: string;
  statusText: string;
} {
  if (record.kind === 'glucose') {
    const valStr =
      record.value === 'HI' || record.value === 'LO'
        ? record.value
        : `${record.value} mg/dL`;
    return {
      title: `Glicemia · ${valStr}`,
      subtitle: `${record.momentDisplayLabel} · ${record.time}`,
      statusText: 'Registrado',
    };
  }
  if (record.kind === 'pressure') {
    return {
      title: `Pressão · ${record.systolic}/${record.diastolic}`,
      subtitle: `${record.periodLabel} · ${record.time}`,
      statusText: 'Registrado',
    };
  }
  if (record.kind === 'insulin') {
    if (record.status === 'nao_aplicada') {
      return {
        title: `Insulina ${record.insulinName} · não aplicada`,
        subtitle: `${record.time}`,
        statusText: 'Registrado',
      };
    }
    return {
      title: `Insulina ${record.insulinName} · ${record.appliedDose} UI`,
      subtitle: `${record.timingLabel} · ${record.time}`,
      statusText: 'Registrado',
    };
  }
  if (record.kind === 'medication') {
    if (record.isExtra) {
      return {
        title: record.medicationName,
        subtitle: `Fora do horário · ${record.time}`,
        statusText: 'Tomado',
      };
    }
    return {
      title: record.medicationName,
      subtitle: `${record.slotLabel} · ${record.time}`,
      statusText: 'Tomado',
    };
  }
  if (record.kind === 'notebook_photo') {
    return {
      title: 'Caderneta física (Foto)',
      subtitle: `${record.photoCaption || 'Foto da página'} · ${record.time}`,
      statusText: 'Salvo',
    };
  }

  const labels = record.symptoms
    .map((id) => {
      if (id === 'outro' && record.otherSymptomText?.trim()) {
        return record.otherSymptomText.trim();
      }
      return SYMPTOM_OPTIONS.find((s) => s.id === id)?.label ?? id;
    })
    .filter(Boolean);

  return {
    title: labels.length > 0 ? `Como me sinto · ${labels[0]}` : 'Como me sinto',
    subtitle: `${record.time}`,
    statusText: 'Registrado',
  };
}

export function getPeriodLabelFromTime(timeStr: string): string {
  const match = timeStr.match(/^(\d{1,2})h/);
  const hour = match ? Number(match[1]) : 12;
  if (hour < 12) return 'Manhã';
  if (hour < 18) return 'Tarde';
  return 'Noite';
}

export function parseTimeToDecimalHours(timeStr: string): number {
  const match = timeStr.match(/^(\d{1,2})h(\d{2})?/);
  if (!match) return 12;
  const h = Number(match[1]);
  const m = match[2] ? Number(match[2]) : 0;
  return h + m / 60;
}

export function getCurrentTimeBr(offsetMinutes = 0): string {
  // For predictable prototype timestamps anchored to 12h40 unless offset is applied
  if (offsetMinutes === 0) {
    return '12h40';
  }
  const baseMinutes = 12 * 60 + 40 + offsetMinutes;
  const clamped = ((baseMinutes % (24 * 60)) + 24 * 60) % (24 * 60);
  const h = Math.floor(clamped / 60);
  const m = String(clamped % 60).padStart(2, '0');
  return `${h}h${m}`;
}

export function timeBrToInputValue(timeBr: string): string {
  const match = timeBr.match(/^(\d{1,2})h(\d{2})?/);
  if (!match) return '12:40';
  return `${String(Number(match[1])).padStart(2, '0')}:${match[2] ?? '00'}`;
}

export function inputValueToTimeBr(inputVal: string): string {
  const [hStr, mStr] = inputVal.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return '12h40';
  return `${h}h${mStr || '00'}`;
}

export function buildHomeSpeechText(
  config: PatientMobileConfig,
  careState: HomeCareState,
  records: PatientAppRecord[],
  recorderName: string
): string {
  const nextLabelMap: Record<HomeCareCardId, string> = {
    glucose: `Medir glicemia, ${careState.glucoseSubtitle}`,
    pressure: `Medir pressão, ${careState.pressureSubtitle}`,
    insulin: `Insulina, ${careState.insulinSubtitle}`,
    medications: `Remédios, ${careState.medicationsSubtitle}`,
  };

  const todayCount = records.filter((r) => r.dateLabel === 'Hoje').length;
  const todayCountText =
    todayCount === 1
      ? 'Hoje já tem 1 registro salvo.'
      : `Hoje já tem ${todayCount} registros salvos.`;

  return `${config.greetingPrefix}, ${config.preferredName}. ${config.dateDisplay}, ${config.currentTimeDisplay}. Registrando como ${recorderName}. Nosso plano para hoje tem 4 opções: Medir glicemia, Medir pressão, Insulina e Remédios. O próximo cuidado é: ${nextLabelMap[careState.nextCardId]}. ${todayCountText}`;
}
