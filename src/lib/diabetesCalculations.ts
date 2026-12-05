import {
  GlucoseMoment,
  GlucoseReading,
  GlucoseTargets,
  InsulinRecord,
  PatientDiabetesConfig,
  PeriodOption,
  PressurePeriod,
  PressureReading,
  PressureTargets,
} from '../types/diabetesApp';
import { ALL_GLUCOSE_MOMENTS, MOMENT_LABELS } from '../data/diabetesMockData';

// ============================================================================
// Pure functions for App Diabetes metrics, classifications, and signals.
// Designed to be moved cleanly to the backend/server later.
//
// Rules strictly enforced:
// - Targets and signal thresholds always come from PatientDiabetesConfig.
// - Never compute daily glucose mean, standard deviation, CV, or estimated HbA1c.
// - Keep all generated copy strictly neutral and descriptive (no subjective clinical labels).
// ============================================================================

export type RangeStatus = 'below' | 'within' | 'above';

export interface PeriodBounds {
  period: PeriodOption;
  label: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  prevStartDate: string; // YYYY-MM-DD
  prevEndDate: string; // YYYY-MM-DD
  daysCount: number;
  rangeDisplay: string; // DD/MM a DD/MM/YYYY
  currShortRange: string; // DD/MM–DD/MM
  prevShortRange: string; // DD/MM–DD/MM
}

export function formatIsoToShortBr(iso: string): string {
  const [, month, day] = iso.split('-');
  return `${day}/${month}`;
}

export function formatIsoToFullBr(iso: string): string {
  const [year, month, day] = iso.split('-');
  return `${day}/${month}/${year}`;
}

function shiftDays(iso: string, deltaDays: number): string {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + deltaDays);
  return d.toISOString().slice(0, 10);
}

function diffDaysInclusive(startIso: string, endIso: string): number {
  const a = new Date(`${startIso}T12:00:00`).getTime();
  const b = new Date(`${endIso}T12:00:00`).getTime();
  return Math.max(1, Math.round((b - a) / (1000 * 60 * 60 * 24)));
}

export function getPeriodBounds(
  period: PeriodOption,
  referenceToday: string,
  lastVisitDate: string
): PeriodBounds {
  let startDate: string;
  let daysCount: number;
  let label: string;

  if (period === '7d') {
    daysCount = 7;
    startDate = shiftDays(referenceToday, -6);
    label = '7 dias';
  } else if (period === '14d') {
    daysCount = 14;
    startDate = shiftDays(referenceToday, -13);
    label = '14 dias';
  } else if (period === '30d') {
    daysCount = 30;
    startDate = shiftDays(referenceToday, -29);
    label = '30 dias';
  } else {
    startDate = lastVisitDate;
    daysCount = diffDaysInclusive(lastVisitDate, referenceToday);
    label = 'Desde a última consulta';
  }

  const prevEndDate = shiftDays(startDate, -1);
  const prevStartDate = shiftDays(prevEndDate, -(daysCount - 1));

  return {
    period,
    label,
    startDate,
    endDate: referenceToday,
    prevStartDate,
    prevEndDate,
    daysCount,
    rangeDisplay: `${formatIsoToShortBr(startDate)} a ${formatIsoToFullBr(referenceToday)}`,
    currShortRange: `${formatIsoToShortBr(startDate)}–${formatIsoToShortBr(referenceToday)}`,
    prevShortRange: `${formatIsoToShortBr(prevStartDate)}–${formatIsoToShortBr(prevEndDate)}`,
  };
}

export function filterByDateRange<T extends { date: string }>(
  items: T[],
  startDate: string,
  endDate: string
): T[] {
  return items.filter((item) => item.date >= startDate && item.date <= endDate);
}

export function computeMedian(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) {
    return sorted[mid];
  }
  return Math.round((sorted[mid - 1] + sorted[mid]) / 2);
}

export function classifyGlucoseReading(
  value: number,
  moment: GlucoseMoment,
  targets: GlucoseTargets
): RangeStatus {
  const isBefore = MOMENT_LABELS[moment].isBeforeMeal;
  if (value < targets.lowThreshold) return 'below';
  if (isBefore) {
    if (value < targets.beforeMealMin) return 'below';
    if (value > targets.beforeMealMax) return 'above';
    return 'within';
  } else {
    if (value >= targets.afterMealMax) return 'above';
    return 'within';
  }
}

export function isLowGlucose(value: number, targets: GlucoseTargets): boolean {
  return value < targets.lowThreshold;
}

export function classifyPressureReading(
  systolic: number,
  diastolic: number,
  targets: PressureTargets
): RangeStatus {
  if (systolic >= targets.systolicMax || diastolic >= targets.diastolicMax) {
    return 'above';
  }
  if (systolic < 90 || diastolic < 60) {
    return 'below';
  }
  return 'within';
}

export interface MomentBreakdown {
  moment: GlucoseMoment;
  shortLabel: string;
  fullLabel: string;
  isBeforeMeal: boolean;
  targetMin: number;
  targetMax: number;
  readings: (GlucoseReading & { status: RangeStatus; isLow: boolean })[];
  median: number | null;
  prevMedian: number | null;
  count: number;
  belowCount: number;
  withinCount: number;
  aboveCount: number;
}

export interface GlucoseSummary {
  total: number;
  beforeMealMedian: number | null;
  afterMealMedian: number | null;
  min: number | null;
  max: number | null;
  belowCount: number;
  withinCount: number;
  aboveCount: number;
  lowReadings: GlucoseReading[];
  aboveReadings: GlucoseReading[];
  byMoment: MomentBreakdown[];
  mostFrequentAboveMoment: MomentBreakdown | null;
}

export function computeGlucoseSummary(
  currentReadings: GlucoseReading[],
  previousReadings: GlucoseReading[],
  targets: GlucoseTargets
): GlucoseSummary {
  const enriched = currentReadings.map((r) => ({
    ...r,
    status: classifyGlucoseReading(r.value, r.moment, targets),
    isLow: isLowGlucose(r.value, targets),
  }));

  const beforeValues = enriched
    .filter((r) => MOMENT_LABELS[r.moment].isBeforeMeal)
    .map((r) => r.value);
  const afterValues = enriched
    .filter((r) => !MOMENT_LABELS[r.moment].isBeforeMeal)
    .map((r) => r.value);
  const allValues = enriched.map((r) => r.value);

  const belowCount = enriched.filter((r) => r.status === 'below').length;
  const withinCount = enriched.filter((r) => r.status === 'within').length;
  const aboveCount = enriched.filter((r) => r.status === 'above').length;

  const byMoment: MomentBreakdown[] = ALL_GLUCOSE_MOMENTS.map((moment) => {
    const meta = MOMENT_LABELS[moment];
    const momentReadings = enriched.filter((r) => r.moment === moment);
    const prevMomentReadings = previousReadings.filter((r) => r.moment === moment);
    return {
      moment,
      shortLabel: meta.short,
      fullLabel: meta.full,
      isBeforeMeal: meta.isBeforeMeal,
      targetMin: meta.isBeforeMeal ? targets.beforeMealMin : targets.lowThreshold,
      targetMax: meta.isBeforeMeal ? targets.beforeMealMax : targets.afterMealMax,
      readings: momentReadings,
      median: computeMedian(momentReadings.map((r) => r.value)),
      prevMedian: computeMedian(prevMomentReadings.map((r) => r.value)),
      count: momentReadings.length,
      belowCount: momentReadings.filter((r) => r.status === 'below').length,
      withinCount: momentReadings.filter((r) => r.status === 'within').length,
      aboveCount: momentReadings.filter((r) => r.status === 'above').length,
    };
  });

  const sortedByAbove = [...byMoment]
    .filter((m) => m.aboveCount > 0)
    .sort((a, b) => b.aboveCount - a.aboveCount);

  return {
    total: enriched.length,
    beforeMealMedian: computeMedian(beforeValues),
    afterMealMedian: computeMedian(afterValues),
    min: allValues.length > 0 ? Math.min(...allValues) : null,
    max: allValues.length > 0 ? Math.max(...allValues) : null,
    belowCount,
    withinCount,
    aboveCount,
    lowReadings: enriched.filter((r) => r.isLow),
    aboveReadings: enriched.filter((r) => r.status === 'above'),
    byMoment,
    mostFrequentAboveMoment: sortedByAbove[0] ?? null,
  };
}

export interface PressurePeriodStats {
  period: PressurePeriod;
  label: string;
  count: number;
  avgSystolic: number | null;
  avgDiastolic: number | null;
  prevAvgSystolic: number | null;
  prevAvgDiastolic: number | null;
  aboveCount: number;
  withinCount: number;
}

export interface PressureSummary {
  total: number;
  morning: PressurePeriodStats;
  night: PressurePeriodStats;
  highestReading: PressureReading | null;
  belowCount: number;
  withinCount: number;
  aboveCount: number;
  enrichedReadings: (PressureReading & { status: RangeStatus })[];
}

function computeRoundedMean(values: number[]): number | null {
  if (values.length === 0) return null;
  const sum = values.reduce((acc, v) => acc + v, 0);
  return Math.round(sum / values.length);
}

export function computePressureSummary(
  currentReadings: PressureReading[],
  previousReadings: PressureReading[],
  targets: PressureTargets
): PressureSummary {
  const enriched = currentReadings.map((r) => ({
    ...r,
    status: classifyPressureReading(r.systolic, r.diastolic, targets),
  }));

  const buildPeriodStats = (period: PressurePeriod, label: string): PressurePeriodStats => {
    const curr = enriched.filter((r) => r.period === period);
    const prev = previousReadings.filter((r) => r.period === period);
    return {
      period,
      label,
      count: curr.length,
      avgSystolic: computeRoundedMean(curr.map((r) => r.systolic)),
      avgDiastolic: computeRoundedMean(curr.map((r) => r.diastolic)),
      prevAvgSystolic: computeRoundedMean(prev.map((r) => r.systolic)),
      prevAvgDiastolic: computeRoundedMean(prev.map((r) => r.diastolic)),
      aboveCount: curr.filter((r) => r.status === 'above').length,
      withinCount: curr.filter((r) => r.status === 'within').length,
    };
  };

  const highestReading =
    enriched.length > 0
      ? [...enriched].sort((a, b) =>
          b.systolic !== a.systolic ? b.systolic - a.systolic : b.diastolic - a.diastolic
        )[0]
      : null;

  return {
    total: enriched.length,
    morning: buildPeriodStats('manha', 'Manhã'),
    night: buildPeriodStats('noite', 'Noite'),
    highestReading,
    belowCount: 0,
    withinCount: enriched.filter((r) => r.status === 'within').length,
    aboveCount: enriched.filter((r) => r.status === 'above').length,
    enrichedReadings: enriched,
  };
}

export interface InsulinSummary {
  totalDays: number;
  informedAppliedCount: number; // aplicada + dose_diferente
  orientedCount: number;
  differentDoseCount: number;
  notAppliedCount: number;
  unrecordedCount: number;
  records: InsulinRecord[];
}

export function computeInsulinSummary(records: InsulinRecord[]): InsulinSummary {
  const orientedCount = records.filter((r) => r.status === 'aplicada').length;
  const differentDoseCount = records.filter((r) => r.status === 'dose_diferente').length;
  const notAppliedCount = records.filter((r) => r.status === 'nao_aplicada').length;
  const unrecordedCount = records.filter((r) => r.status === 'sem_registro').length;

  return {
    totalDays: records.length,
    informedAppliedCount: orientedCount + differentDoseCount,
    orientedCount,
    differentDoseCount,
    notAppliedCount,
    unrecordedCount,
    records,
  };
}

export interface AttentionSignalItem {
  number: 1 | 2 | 3;
  ruleId: 'glucose_high_freq' | 'glucose_low' | 'pressure_high_freq';
  title: string;
  active: boolean;
  count: number;
  detailText: string;
  targetTab: 'glicemia' | 'pressao' | 'caderneta';
  targetFilter: 'above' | 'low';
}

export function computeAttentionSignals(
  glucose: GlucoseSummary,
  pressure: PressureSummary,
  config: PatientDiabetesConfig
): AttentionSignalItem[] {
  const [ruleHighG, ruleLowG, ruleHighP] = config.signalRules;

  // 1. Glicemia acima da meta com frequência
  const highGlucosePct =
    glucose.total > 0 ? Math.round((glucose.aboveCount / glucose.total) * 100) : 0;
  const isHighGlucoseActive =
    ruleHighG.enabled &&
    glucose.total > 0 &&
    glucose.aboveCount >= ruleHighG.minCount &&
    (ruleHighG.minPercent === undefined || highGlucosePct >= ruleHighG.minPercent);

  const topMomentText = glucose.mostFrequentAboveMoment
    ? `; ${glucose.mostFrequentAboveMoment.aboveCount} delas ${glucose.mostFrequentAboveMoment.fullLabel.toLowerCase()}`
    : '';
  const highGlucoseDetail =
    glucose.aboveCount > 0
      ? `${glucose.aboveCount} de ${glucose.total} medições acima da meta${topMomentText}.`
      : `0 de ${glucose.total} medições acima da meta no período.`;

  // 2. Glicemia abaixo de 70 (or configured lowThreshold)
  const isLowGlucoseActive =
    ruleLowG.enabled && glucose.lowReadings.length >= ruleLowG.minCount;
  const lowDates = glucose.lowReadings.map((r) => formatIsoToShortBr(r.date)).join(' e ');
  const lowWithSymptoms = glucose.lowReadings.filter(
    (r) => r.symptoms && r.symptoms.length > 0
  );
  const symptomSuffix =
    lowWithSymptoms.length > 0
      ? `; ${lowWithSymptoms.length} com ${lowWithSymptoms[0].symptoms!.join(' e ').toLowerCase()}`
      : '';
  const lowMomentLabel =
    glucose.lowReadings.length > 0
      ? `, ${MOMENT_LABELS[glucose.lowReadings[0].moment].full.toLowerCase()}`
      : '';
  const lowGlucoseDetail =
    glucose.lowReadings.length > 0
      ? `${glucose.lowReadings.length} ${glucose.lowReadings.length === 1 ? 'registro' : 'registros'} (${lowDates})${lowMomentLabel}${symptomSuffix}.`
      : `Nenhum registro abaixo de ${config.glucoseTargets.lowThreshold} mg/dL no período.`;

  // 3. Pressão acima da meta com frequência
  const highPressurePct =
    pressure.total > 0 ? Math.round((pressure.aboveCount / pressure.total) * 100) : 0;
  const isHighPressureActive =
    ruleHighP.enabled &&
    pressure.total > 0 &&
    pressure.aboveCount >= ruleHighP.minCount &&
    (ruleHighP.minPercent === undefined || highPressurePct >= ruleHighP.minPercent);

  const nightSuffix =
    pressure.night.aboveCount > 0
      ? `; ${pressure.night.aboveCount} delas à noite`
      : pressure.morning.aboveCount > 0
      ? `; ${pressure.morning.aboveCount} delas pela manhã`
      : '';
  const highPressureDetail =
    pressure.aboveCount > 0
      ? `${pressure.aboveCount} de ${pressure.total} medições acima de ${config.pressureTargets.systolicMax}/${config.pressureTargets.diastolicMax}${nightSuffix}.`
      : `0 de ${pressure.total} medições acima de ${config.pressureTargets.systolicMax}/${config.pressureTargets.diastolicMax} no período.`;

  return [
    {
      number: 1,
      ruleId: 'glucose_high_freq',
      title: ruleHighG.title,
      active: isHighGlucoseActive,
      count: glucose.aboveCount,
      detailText: highGlucoseDetail,
      targetTab: 'glicemia',
      targetFilter: 'above',
    },
    {
      number: 2,
      ruleId: 'glucose_low',
      title: `Glicemia abaixo de ${config.glucoseTargets.lowThreshold}`,
      active: isLowGlucoseActive,
      count: glucose.lowReadings.length,
      detailText: lowGlucoseDetail,
      targetTab: 'caderneta',
      targetFilter: 'low',
    },
    {
      number: 3,
      ruleId: 'pressure_high_freq',
      title: ruleHighP.title,
      active: isHighPressureActive,
      count: pressure.aboveCount,
      detailText: highPressureDetail,
      targetTab: 'pressao',
      targetFilter: 'above',
    },
  ];
}

export interface AdherenceSummary {
  registered: number;
  programmed: number;
  missing: number;
}

export function computeAdherenceSummary(
  glucose: GlucoseSummary,
  pressure: PressureSummary,
  insulin: InsulinSummary,
  bounds: PeriodBounds,
  config: PatientDiabetesConfig
): AdherenceSummary {
  // Expected programmed entries for the selected window
  const expectedGlucose = Math.max(
    glucose.total,
    Math.round(bounds.daysCount * config.scheduledGlucosePerDay)
  );
  const expectedPressure = Math.max(
    pressure.total,
    Math.round((bounds.daysCount / 7) * config.scheduledPressurePerWeek)
  );
  const expectedInsulin = config.scheduledInsulinPerDay > 0 ? insulin.totalDays : 0;

  const registeredInsulin = insulin.informedAppliedCount + insulin.notAppliedCount;

  const registered = glucose.total + pressure.total + registeredInsulin;
  const programmed = expectedGlucose + expectedPressure + expectedInsulin;
  const missing = Math.max(0, programmed - registered);

  return { registered, programmed, missing };
}

export function buildClinicalSummaryText(
  bounds: PeriodBounds,
  glucose: GlucoseSummary,
  pressure: PressureSummary,
  insulin: InsulinSummary,
  adherence: AdherenceSummary,
  config: PatientDiabetesConfig
): string {
  const lowDatesText =
    glucose.lowReadings.length > 0
      ? ` (${glucose.lowReadings.map((r) => formatIsoToShortBr(r.date)).join(', ')})`
      : '';

  const glucoseLine =
    glucose.total > 0
      ? `Glicemia: ${glucose.total} medições; mediana antes de comer ${glucose.beforeMealMedian ?? '—'} mg/dL e depois ${glucose.afterMealMedian ?? '—'} mg/dL; menor ${glucose.min ?? '—'}, maior ${glucose.max ?? '—'}; ${glucose.lowReadings.length} ${glucose.lowReadings.length === 1 ? 'registro' : 'registros'} abaixo de ${config.glucoseTargets.lowThreshold}${lowDatesText}.`
      : 'Glicemia: sem medições registradas no período.';

  const pressureLine =
    pressure.total > 0
      ? `Pressão: ${pressure.total} medições; média manhã ${pressure.morning.avgSystolic ?? '—'}/${pressure.morning.avgDiastolic ?? '—'} e noite ${pressure.night.avgSystolic ?? '—'}/${pressure.night.avgDiastolic ?? '—'} mmHg.`
      : 'Pressão: sem medições registradas no período.';

  const insulinLine =
    insulin.totalDays > 0
      ? `Insulina NPH (almoço): ${insulin.informedAppliedCount} de ${insulin.totalDays} informadas; ${insulin.notAppliedCount} não aplicada; ${insulin.differentDoseCount} com dose diferente.`
      : 'Insulina: sem acompanhamento programado no período.';

  return [
    `App O Meu Paciente, ${bounds.rangeDisplay}.`,
    glucoseLine,
    pressureLine,
    insulinLine,
    `${adherence.registered} de ${adherence.programmed} medições programadas registradas.`,
  ].join('\n');
}

export interface LogbookDayRow {
  date: string;
  dateLabel: string;
  weekdayLabel: string;
  glucoseByMoment: Partial<
    Record<
      GlucoseMoment,
      GlucoseReading & {
        status: RangeStatus;
        hasAnnotation: boolean;
      }
    >
  >;
  pressures: (PressureReading & {
    status: RangeStatus;
    hasAnnotation: boolean;
  })[];
  insulin?: InsulinRecord & { hasAnnotation: boolean };
}

const WEEKDAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function buildLogbookRows(
  startDate: string,
  endDate: string,
  glucoseReadings: GlucoseReading[],
  pressureReadings: PressureReading[],
  insulinRecords: InsulinRecord[],
  config: PatientDiabetesConfig
): LogbookDayRow[] {
  const rows: LogbookDayRow[] = [];
  const start = new Date(`${startDate}T12:00:00`);
  const end = new Date(`${endDate}T12:00:00`);

  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    const dayGlucose = glucoseReadings.filter((r) => r.date === iso);
    const dayPressure = pressureReadings.filter((r) => r.date === iso);
    const dayInsulin = insulinRecords.find((r) => r.date === iso);

    const glucoseByMoment: LogbookDayRow['glucoseByMoment'] = {};
    for (const r of dayGlucose) {
      glucoseByMoment[r.moment] = {
        ...r,
        status: classifyGlucoseReading(r.value, r.moment, config.glucoseTargets),
        hasAnnotation: Boolean((r.symptoms && r.symptoms.length > 0) || r.note),
      };
    }

    rows.push({
      date: iso,
      dateLabel: formatIsoToShortBr(iso),
      weekdayLabel: WEEKDAYS_PT[d.getDay()],
      glucoseByMoment,
      pressures: dayPressure.map((p) => ({
        ...p,
        status: classifyPressureReading(p.systolic, p.diastolic, config.pressureTargets),
        hasAnnotation: Boolean((p.symptoms && p.symptoms.length > 0) || p.note),
      })),
      insulin: dayInsulin
        ? {
            ...dayInsulin,
            hasAnnotation: Boolean(dayInsulin.note),
          }
        : undefined,
    });
  }

  return rows;
}

export interface SymptomAnnotationItem {
  id: string;
  date: string;
  dateTimeLabel: string;
  category: 'Glicemia' | 'Pressão' | 'Insulina';
  headline: string;
  detailLine: string;
  contextLabel: string;
  valueLabel: string;
  isOutOfTarget: boolean;
  directionSymbol?: '▲' | '▼' | '✕' | '≠';
  symptoms: string[];
  note?: string;
  recorderSentence: string;
}

function formatTimeBr(time: string): string {
  const [h, m] = time.split(':');
  return `${h}h${m}`;
}

function formatRecorderSentence(recordedBy?: string, recordedByLabel?: string): string {
  if (recordedBy === 'paciente' || recordedByLabel === 'paciente') {
    return 'Registrado pela paciente';
  }
  return `Registrado por ${recordedByLabel || 'Ana (filha)'}`;
}

export function extractSymptomAnnotations(
  glucoseReadings: GlucoseReading[],
  pressureReadings: PressureReading[],
  insulinRecords: InsulinRecord[],
  config: PatientDiabetesConfig
): SymptomAnnotationItem[] {
  const items: SymptomAnnotationItem[] = [];

  for (const r of glucoseReadings) {
    if ((r.symptoms && r.symptoms.length > 0) || r.note) {
      const status = classifyGlucoseReading(r.value, r.moment, config.glucoseTargets);
      const symptomsText =
        r.symptoms && r.symptoms.length > 0
          ? `${r.symptoms[0]}${r.symptoms.length > 1 ? `, ${r.symptoms.slice(1).map((s) => s.toLowerCase()).join(', ')}` : ''}.`
          : '';
      const detailLine = [symptomsText, r.note].filter(Boolean).join(' ');

      items.push({
        id: r.id,
        date: `${r.date}T${r.time}`,
        dateTimeLabel: `${formatIsoToShortBr(r.date)} · ${formatTimeBr(r.time)}`,
        category: 'Glicemia',
        headline: `Glicemia ${r.value} · ${MOMENT_LABELS[r.moment].full.toLowerCase()}`,
        detailLine: detailLine || 'Sem anotação.',
        contextLabel: MOMENT_LABELS[r.moment].full,
        valueLabel: `${r.value} mg/dL`,
        isOutOfTarget: status !== 'within',
        directionSymbol: status === 'above' ? '▲' : status === 'below' ? '▼' : undefined,
        symptoms: r.symptoms ?? [],
        note: r.note,
        recorderSentence: formatRecorderSentence(r.recordedBy, r.recordedByLabel),
      });
    }
  }

  for (const p of pressureReadings) {
    if ((p.symptoms && p.symptoms.length > 0) || p.note) {
      const status = classifyPressureReading(p.systolic, p.diastolic, config.pressureTargets);
      const symptomsText =
        p.symptoms && p.symptoms.length > 0 ? `${p.symptoms.join(', ')}.` : '';
      const detailLine = [symptomsText, p.note].filter(Boolean).join(' ');

      items.push({
        id: p.id,
        date: `${p.date}T${p.time}`,
        dateTimeLabel: `${formatIsoToShortBr(p.date)} · ${formatTimeBr(p.time)}`,
        category: 'Pressão',
        headline: `Pressão ${p.systolic}/${p.diastolic}`,
        detailLine: detailLine || 'Sem anotação.',
        contextLabel: p.period === 'manha' ? 'Manhã' : 'Noite',
        valueLabel: `${p.systolic}/${p.diastolic} mmHg`,
        isOutOfTarget: status !== 'within',
        directionSymbol: status === 'above' ? '▲' : undefined,
        symptoms: p.symptoms ?? [],
        note: p.note,
        recorderSentence: formatRecorderSentence(p.recordedBy, p.recordedByLabel),
      });
    }
  }

  for (const ins of insulinRecords) {
    if (ins.note || ins.status === 'nao_aplicada') {
      const statusSuffix =
        ins.status === 'nao_aplicada'
          ? 'não aplicada'
          : `${ins.appliedDose ?? ins.prescribedDose} UI`;
      items.push({
        id: ins.id,
        date: `${ins.date}T${ins.time ?? '12:00'}`,
        dateTimeLabel: `${formatIsoToShortBr(ins.date)}${ins.time ? ` · ${formatTimeBr(ins.time)}` : ''}`,
        category: 'Insulina',
        headline: `${ins.name} · ${statusSuffix}`,
        detailLine: ins.note || 'Sem anotação.',
        contextLabel: ins.name,
        valueLabel:
          ins.status === 'nao_aplicada'
            ? 'Não aplicada'
            : `${ins.appliedDose ?? ins.prescribedDose} UI`,
        isOutOfTarget: ins.status === 'nao_aplicada' || ins.status === 'dose_diferente',
        directionSymbol:
          ins.status === 'nao_aplicada'
            ? '✕'
            : ins.status === 'dose_diferente'
            ? '≠'
            : undefined,
        symptoms: [],
        note: ins.note,
        recorderSentence: formatRecorderSentence(ins.recordedBy, ins.recordedByLabel),
      });
    }
  }

  return items.sort((a, b) => a.date.localeCompare(b.date));
}
