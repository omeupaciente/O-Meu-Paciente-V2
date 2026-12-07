import React, { useMemo, useState } from 'react';
import { Info } from 'lucide-react';
import {
  MONTH_GLUCOSE_BUCKETS,
  MONTH_PRESSURE_TOTAL,
  PAST_WEEK_GLUCOSE_DAYS,
  PAST_WEEK_PRESSURE_DAYS,
} from '../../data/patientAppMockData';
import {
  compareGlucoseToTarget,
  comparePressureToTarget,
  parseTimeToDecimalHours,
} from '../../lib/patientAppComparisons';
import {
  GlucosePatientRecord,
  MonthlyGlucoseRangeBucket,
  PatientAppRecord,
  PatientMobileConfig,
  PressurePatientRecord,
  TargetComparisonResult,
  WeeklyGlucoseSummaryItem,
} from '../../types/patientMobileApp';
import { TreatmentPlan } from '../../types/diabetesApp';
import { DropletOutlineIcon, PulseOutlineIcon } from './PatientAppBrand';

type ComoEstouPeriod = 'hoje' | 'semana' | 'mes';
type GlucoseViewMode = 'grafico' | 'lista';

interface ComoEstouTabProps {
  config: PatientMobileConfig;
  records: PatientAppRecord[];
  onEditRecord: (record: PatientAppRecord) => void;
}

const CHART_MIN_Y = 60;
const CHART_MAX_Y = 240;
const Y_TICKS = [240, 180, 120, 60];
const X_TICKS = [6, 10, 14, 18, 22];

function valueToYPercent(val: number): number {
  const clamped = Math.max(CHART_MIN_Y, Math.min(CHART_MAX_Y, val));
  return ((CHART_MAX_Y - clamped) / (CHART_MAX_Y - CHART_MIN_Y)) * 100;
}

function glucoseValueToNumeric(val: number | 'HI' | 'LO'): number {
  if (val === 'HI') return CHART_MAX_Y;
  if (val === 'LO') return CHART_MIN_Y;
  return val;
}

function formatGlucoseDisplay(val: number | 'HI' | 'LO'): string {
  if (val === 'HI' || val === 'LO') return val;
  return `${val} mg/dL`;
}

function renderStatusBadge(comp: TargetComparisonResult) {
  if (comp.status === 'within') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E3ECE8] text-[#3B5C51] text-[14px] font-bold font-jakarta whitespace-nowrap shrink-0">
        <span aria-hidden="true">✓</span>
        <span>Dentro</span>
      </span>
    );
  }
  if (comp.status === 'above') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F4EAD2] text-[#7A500C] text-[14px] font-bold font-jakarta whitespace-nowrap shrink-0">
        <span aria-hidden="true">▲</span>
        <span>Acima</span>
      </span>
    );
  }
  if (comp.status === 'below') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#F4EAD2] text-[#7A500C] text-[14px] font-bold font-jakarta whitespace-nowrap shrink-0">
        <span aria-hidden="true">▼</span>
        <span>Abaixo</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EBEAE5] text-[#586870] text-[14px] font-bold font-jakarta whitespace-nowrap shrink-0">
      <span aria-hidden="true">•</span>
      <span>Sem meta</span>
    </span>
  );
}

export const ComoEstouTab: React.FC<ComoEstouTabProps> = ({
  config,
  records,
  onEditRecord,
}) => {
  const [period, setPeriod] = useState<ComoEstouPeriod>('hoje');
  const [glucoseView, setGlucoseView] = useState<GlucoseViewMode>('grafico');
  const [selectedTodayGlucoseId, setSelectedTodayGlucoseId] = useState<string | null>(null);
  const [selectedWeekDayId, setSelectedWeekDayId] = useState<string>('wk-today');
  const [selectedMonthBucketId, setSelectedMonthBucketId] = useState<string>('m-4');

  const todayGlucoseRecords = useMemo(
    () =>
      records.filter(
        (r): r is GlucosePatientRecord => r.kind === 'glucose' && r.dateLabel === 'Hoje'
      ),
    [records]
  );

  const todayPressureRecords = useMemo(
    () =>
      records.filter(
        (r): r is PressurePatientRecord => r.kind === 'pressure' && r.dateLabel === 'Hoje'
      ),
    [records]
  );

  // Build "Ter 24/11" summary dynamically from today's glucose records
  const weekGlucoseDays: WeeklyGlucoseSummaryItem[] = useMemo(() => {
    const numericVals = todayGlucoseRecords.map((r) => glucoseValueToNumeric(r.value));
    const todayOutCount = todayGlucoseRecords.filter((r) => {
      const st = compareGlucoseToTarget(r.value, r.moment, config.targets).status;
      return st === 'above' || st === 'below';
    }).length;

    const todayRow: WeeklyGlucoseSummaryItem = {
      id: 'wk-today',
      dayLabel: 'Ter 24/11',
      min: numericVals.length > 0 ? Math.min(...numericVals) : 0,
      max: numericVals.length > 0 ? Math.max(...numericVals) : 0,
      count: todayGlucoseRecords.length,
      outOfTargetCount: todayOutCount,
    };

    return [todayRow, ...PAST_WEEK_GLUCOSE_DAYS];
  }, [todayGlucoseRecords, config.targets]);

  const weekGlucoseTotal = useMemo(
    () => weekGlucoseDays.reduce((acc, d) => acc + d.count, 0),
    [weekGlucoseDays]
  );

  // Dynamically reflect additional readings recorded today in the latest month bucket (18/11 a 24/11)
  const monthBuckets: MonthlyGlucoseRangeBucket[] = useMemo(() => {
    const extraTodayCount = Math.max(0, todayGlucoseRecords.length - 1);
    const todayNumerics = todayGlucoseRecords.map((r) => glucoseValueToNumeric(r.value));
    const extraOut = Math.max(
      0,
      todayGlucoseRecords.filter((r) => {
        const st = compareGlucoseToTarget(r.value, r.moment, config.targets).status;
        return st === 'above' || st === 'below';
      }).length - 1
    );

    return MONTH_GLUCOSE_BUCKETS.map((b) => {
      if (b.id !== 'm-4') return b;
      return {
        ...b,
        min: todayNumerics.length > 0 ? Math.min(b.min, ...todayNumerics) : b.min,
        max: todayNumerics.length > 0 ? Math.max(b.max, ...todayNumerics) : b.max,
        count: b.count + extraTodayCount,
        outOfTargetCount: b.outOfTargetCount + extraOut,
      };
    });
  }, [todayGlucoseRecords, config.targets]);

  const monthGlucoseTotal = useMemo(
    () => monthBuckets.reduce((acc, b) => acc + b.count, 0),
    [monthBuckets]
  );

  const selectedTodayGlucose = useMemo(() => {
    if (todayGlucoseRecords.length === 0) return null;
    const found = todayGlucoseRecords.find((r) => r.id === selectedTodayGlucoseId);
    return found ?? todayGlucoseRecords[todayGlucoseRecords.length - 1];
  }, [todayGlucoseRecords, selectedTodayGlucoseId]);

  const selectedMonthBucket = useMemo(() => {
    return (
      monthBuckets.find((b) => b.id === selectedMonthBucketId) ??
      monthBuckets[monthBuckets.length - 1]
    );
  }, [monthBuckets, selectedMonthBucketId]);

  const selectedWeekDay = useMemo(() => {
    return (
      weekGlucoseDays.find((d) => d.id === selectedWeekDayId) ?? weekGlucoseDays[0]
    );
  }, [weekGlucoseDays, selectedWeekDayId]);

  const glucoseCardSubtitle = useMemo(() => {
    if (period === 'hoje') {
      const c = todayGlucoseRecords.length;
      return `Hoje · ${c} ${c === 1 ? 'medição' : 'medições'}`;
    }
    if (period === 'semana') {
      return `18 a 24/11 · ${weekGlucoseTotal} ${weekGlucoseTotal === 1 ? 'medição' : 'medições'}`;
    }
    return `25/10 a 24/11 · ${monthGlucoseTotal} medições`;
  }, [period, todayGlucoseRecords.length, weekGlucoseTotal, monthGlucoseTotal]);

  const weekPressureTotal = todayPressureRecords.length + PAST_WEEK_PRESSURE_DAYS.length;
  const monthPressureTotal =
    MONTH_PRESSURE_TOTAL + Math.max(0, todayPressureRecords.length - 1);

  const pressureCardSubtitle = useMemo(() => {
    if (period === 'hoje') {
      const c = todayPressureRecords.length;
      return `Hoje · ${c} ${c === 1 ? 'medição' : 'medições'}`;
    }
    if (period === 'semana') {
      return `18 a 24/11 · ${weekPressureTotal} medições`;
    }
    return `25/10 a 24/11 · ${monthPressureTotal} medições`;
  }, [period, todayPressureRecords.length, weekPressureTotal, monthPressureTotal]);

  const handleSelectPeriod = (nextPeriod: ComoEstouPeriod) => {
    setPeriod(nextPeriod);
    if (nextPeriod === 'semana') {
      setGlucoseView('lista');
    } else {
      setGlucoseView('grafico');
    }
  };

  return (
    <div className="px-4 pt-2 pb-32">
      {/* Cabeçalho */}
      <h1 className="text-[28px] font-bold font-jakarta text-[#0F3A45] tracking-[-0.02em] leading-[1.15]">
        Histórico
      </h1>
      <p className="text-[15px] font-dm text-[#586870] mt-1.5 leading-snug">
        Seus registros anteriores, organizados para você acompanhar.
      </p>

      {/* Seletor de período: Hoje | Semana | Mês */}
      <div
        role="tablist"
        aria-label="Período de visualização"
        className="mt-4 bg-[#E5E4DF] p-1 rounded-full grid grid-cols-3 gap-1"
      >
        {(
          [
            { id: 'hoje', label: 'Hoje' },
            { id: 'semana', label: 'Semana' },
            { id: 'mes', label: 'Mês' },
          ] as Array<{ id: ComoEstouPeriod; label: string }>
        ).map((tab) => {
          const isActive = period === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectPeriod(tab.id)}
              className={`min-h-[44px] rounded-full text-[15px] font-jakarta transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#FBFBF9] text-[#0F3A45] font-bold shadow-[0_2px_6px_rgba(15,58,69,0.08)]'
                  : 'text-[#4D5D65] font-semibold active:text-[#0F3A45]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Cartão de Glicemia */}
      <section
        aria-label="Registros de glicemia"
        className="mt-4 bg-[#FBFBF9] border border-[#E0DFDA]/60 rounded-[24px] p-4 shadow-[0_2px_8px_rgba(15,58,69,0.03)]"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-11 h-11 rounded-full bg-[#E5ECEF] text-[#0F3A45] flex items-center justify-center shrink-0">
              <DropletOutlineIcon className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-[19px] font-bold font-jakarta text-[#0F3A45] leading-tight">
                Glicemia
              </h2>
              <p className="text-[14px] font-dm text-[#586870] leading-snug mt-0.5">
                {glucoseCardSubtitle}
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Modo de visualização de glicemia"
            className="bg-[#EFEFE9] p-1 rounded-[16px] flex items-center shrink-0"
          >
            <button
              type="button"
              onClick={() => setGlucoseView('grafico')}
              aria-pressed={glucoseView === 'grafico'}
              className={`min-h-[44px] px-3 rounded-[12px] text-[14px] font-bold font-jakarta transition-colors cursor-pointer ${
                glucoseView === 'grafico'
                  ? 'bg-[#0F3A45] text-[#FBFBF9]'
                  : 'text-[#0F3A45] active:bg-[#E0DFDA]/60'
              }`}
            >
              Gráfico
            </button>
            <button
              type="button"
              onClick={() => setGlucoseView('lista')}
              aria-pressed={glucoseView === 'lista'}
              className={`min-h-[44px] px-3 rounded-[12px] text-[14px] font-bold font-jakarta transition-colors cursor-pointer ${
                glucoseView === 'lista'
                  ? 'bg-[#0F3A45] text-[#FBFBF9]'
                  : 'text-[#0F3A45] active:bg-[#E0DFDA]/60'
              }`}
            >
              Lista
            </button>
          </div>
        </div>

        {/* HOJE · GRÁFICO */}
        {period === 'hoje' && glucoseView === 'grafico' && (
          <div className="mt-5">
            {todayGlucoseRecords.length === 0 ? (
              <p className="text-[15px] font-dm text-[#586870] py-6 text-center">
                Nenhuma medição de glicemia registrada hoje.
              </p>
            ) : (
              <div>
                <div className="relative h-[168px] flex">
                  {/* Eixo Y */}
                  <div className="w-10 pr-2 flex flex-col justify-between text-right text-[14px] font-dm text-[#586870] tabular-nums leading-none py-0.5 shrink-0">
                    {Y_TICKS.map((tick) => (
                      <span key={tick}>{tick}</span>
                    ))}
                  </div>

                  {/* Área do gráfico */}
                  <div className="relative flex-1 my-1.5">
                    {/* Linhas horizontais tracejadas */}
                    {Y_TICKS.map((tick) => (
                      <div
                        key={tick}
                        className="absolute left-0 right-0 border-t border-dashed border-[#E0DFDA]"
                        style={{ top: `${valueToYPercent(tick)}%` }}
                      />
                    ))}

                    {/* Pontos de medição */}
                    {todayGlucoseRecords.map((rec) => {
                      const numVal = glucoseValueToNumeric(rec.value);
                      const yPct = valueToYPercent(numVal);
                      const hour = parseTimeToDecimalHours(rec.time);
                      const clampedHour = Math.max(6, Math.min(22, hour));
                      const xPct = ((clampedHour - 6) / (22 - 6)) * 100;
                      const comp = compareGlucoseToTarget(
                        rec.value,
                        rec.moment,
                        config.targets
                      );
                      const isSelected = selectedTodayGlucose?.id === rec.id;

                      const calloutClass =
                        comp.status === 'within'
                          ? 'bg-[#E3ECE8] text-[#3B5C51]'
                          : comp.status === 'no_comparison'
                          ? 'bg-[#EBEAE5] text-[#586870]'
                          : 'bg-[#F4EAD2] text-[#7A500C]';

                      const symbolChar =
                        comp.symbol === 'up'
                          ? ' ▲'
                          : comp.symbol === 'down'
                          ? ' ▼'
                          : comp.symbol === 'check'
                          ? ' ✓'
                          : '';

                      // Keep pill inside chart horizontal bounds
                      const pillTranslateX =
                        xPct < 24
                          ? '-16%'
                          : xPct > 76
                          ? '-84%'
                          : '-50%';

                      return (
                        <button
                          key={rec.id}
                          type="button"
                          onClick={() => setSelectedTodayGlucoseId(rec.id)}
                          aria-label={`Glicemia ${formatGlucoseDisplay(rec.value)} às ${rec.time}, ${comp.label}`}
                          className="absolute -translate-x-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center cursor-pointer"
                          style={{ left: `${xPct}%`, top: `${yPct}%` }}
                        >
                          {isSelected && (
                            <span
                              className={`absolute bottom-[32px] left-1/2 px-2.5 py-1 rounded-[10px] text-[14px] font-bold font-jakarta whitespace-nowrap shadow-[0_2px_6px_rgba(15,58,69,0.08)] ${calloutClass}`}
                              style={{ transform: `translateX(${pillTranslateX})` }}
                            >
                              {rec.value} · {rec.time}
                              {symbolChar}
                            </span>
                          )}
                          <span
                            className={`w-[16px] h-[16px] rounded-full transition-transform ${
                              isSelected
                                ? 'bg-[#0F3A45] ring-[4px] ring-[#DDE6E9] scale-110'
                                : 'bg-[#4B6B60] ring-[3px] ring-[#E3ECE8]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Eixo X */}
                <div className="pl-10 mt-3 flex items-center justify-between text-[14px] font-dm text-[#586870] tabular-nums">
                  {X_TICKS.map((h) => (
                    <span key={h}>{h}h</span>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-4 text-[14px] font-dm text-[#586870] leading-snug">
              Meta da médica (exemplo): {config.targets.glucoseBeforeMin} a{' '}
              {config.targets.glucoseBeforeMax} antes de comer; menor que{' '}
              {config.targets.glucoseAfterMax} depois. ▲ acima · ▼ abaixo.
            </p>
          </div>
        )}

        {/* HOJE · LISTA */}
        {period === 'hoje' && glucoseView === 'lista' && (
          <div className="mt-3 pt-1 border-t border-[#EBEAE5]">
            {todayGlucoseRecords.length === 0 ? (
              <p className="text-[15px] font-dm text-[#586870] py-5 text-center">
                Nenhuma medição de glicemia registrada hoje.
              </p>
            ) : (
              <div className="divide-y divide-[#EBEAE5]">
                {todayGlucoseRecords.map((rec) => {
                  const comp = compareGlucoseToTarget(
                    rec.value,
                    rec.moment,
                    config.targets
                  );
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => onEditRecord(rec)}
                      aria-label={`${formatGlucoseDisplay(rec.value)} às ${rec.time}, ${comp.label}. Toque para corrigir.`}
                      className="w-full min-h-[60px] py-3 flex items-center justify-between gap-2.5 text-left active:bg-[#F3F2EE] rounded-[12px] transition-colors cursor-pointer"
                    >
                      <span className="w-[50px] text-[15px] font-bold font-jakarta text-[#0F3A45] tabular-nums shrink-0">
                        {rec.time}
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="text-[16px] font-bold font-jakarta text-[#0F3A45] leading-snug">
                          {formatGlucoseDisplay(rec.value)}
                        </div>
                        <div className="text-[14px] font-dm text-[#586870] leading-snug">
                          {rec.momentDisplayLabel} · por {rec.recordedByName}
                        </div>
                      </div>

                      {renderStatusBadge(comp)}
                    </button>
                  );
                })}
              </div>
            )}

            <p className="mt-3 text-[14px] font-dm text-[#586870] leading-snug">
              Meta da médica (exemplo): {config.targets.glucoseBeforeMin} a{' '}
              {config.targets.glucoseBeforeMax} antes de comer; menor que{' '}
              {config.targets.glucoseAfterMax} depois. ▲ acima · ▼ abaixo.
            </p>
          </div>
        )}

        {/* SEMANA · LISTA */}
        {period === 'semana' && glucoseView === 'lista' && (
          <div className="mt-3 pt-1 border-t border-[#EBEAE5]">
            <div className="divide-y divide-[#EBEAE5]">
              {weekGlucoseDays.map((day) => {
                const rangeText =
                  day.count === 0
                    ? 'Sem medição'
                    : day.min === day.max
                    ? `${day.min}`
                    : `${day.min} a ${day.max}`;
                return (
                  <div
                    key={day.id}
                    className="py-3 flex items-center justify-between gap-2.5"
                  >
                    <span className="w-[82px] text-[15px] font-bold font-jakarta text-[#0F3A45] shrink-0">
                      {day.dayLabel}
                    </span>

                    <div className="flex-1 min-w-0">
                      <div className="text-[16px] font-bold font-jakarta text-[#0F3A45] tabular-nums leading-snug">
                        {rangeText}
                      </div>
                      <div className="text-[14px] font-dm text-[#586870] leading-snug">
                        {day.count} {day.count === 1 ? 'medição' : 'medições'} · menor e maior
                      </div>
                    </div>

                    {day.count > 0 &&
                      (day.outOfTargetCount > 0 ? (
                        <span className="px-2.5 py-1 rounded-full bg-[#F4EAD2] text-[#7A500C] text-[14px] font-bold font-jakarta whitespace-nowrap shrink-0">
                          {day.outOfTargetCount} fora da meta
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full bg-[#E3ECE8] text-[#3B5C51] text-[14px] font-bold font-jakarta whitespace-nowrap shrink-0">
                          Todas dentro
                        </span>
                      ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SEMANA · GRÁFICO */}
        {period === 'semana' && glucoseView === 'grafico' && (
          <div className="mt-5">
            <div className="relative h-[168px] flex">
              <div className="w-10 pr-2 flex flex-col justify-between text-right text-[14px] font-dm text-[#586870] tabular-nums leading-none py-0.5 shrink-0">
                {Y_TICKS.map((tick) => (
                  <span key={tick}>{tick}</span>
                ))}
              </div>

              <div className="relative flex-1 my-1.5">
                {Y_TICKS.map((tick) => (
                  <div
                    key={tick}
                    className="absolute left-0 right-0 border-t border-dashed border-[#E0DFDA]"
                    style={{ top: `${valueToYPercent(tick)}%` }}
                  />
                ))}

                <div className="absolute inset-0 grid grid-cols-7 items-stretch px-1">
                  {[...weekGlucoseDays].reverse().map((day) => {
                    const isSelected = selectedWeekDay.id === day.id;
                    const topPct = valueToYPercent(day.max || 120);
                    const bottomPct = valueToYPercent(day.min || 120);
                    const barHeightPct = Math.max(8, bottomPct - topPct);

                    return (
                      <button
                        key={day.id}
                        type="button"
                        onClick={() => setSelectedWeekDayId(day.id)}
                        aria-label={`${day.dayLabel}: menor ${day.min}, maior ${day.max}`}
                        className="relative h-full flex items-center justify-center cursor-pointer"
                      >
                        <div
                          className={`absolute w-[14px] rounded-full transition-colors ${
                            isSelected ? 'bg-[#0F3A45]' : 'bg-[#C4CFCC]'
                          }`}
                          style={{
                            top: `${topPct}%`,
                            height: `${barHeightPct}%`,
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="pl-10 mt-3 grid grid-cols-7 text-center text-[14px] font-dm text-[#586870]">
              {[...weekGlucoseDays].reverse().map((day) => {
                const isSelected = selectedWeekDay.id === day.id;
                const shortDay = day.dayLabel.split(' ')[0];
                return (
                  <button
                    key={day.id}
                    type="button"
                    onClick={() => setSelectedWeekDayId(day.id)}
                    className={`min-h-[36px] cursor-pointer ${
                      isSelected ? 'font-bold text-[#0F3A45]' : 'text-[#586870]'
                    }`}
                  >
                    {shortDay}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 bg-[#EFEFE9] rounded-[16px] p-3.5">
              <div className="text-[15px] font-bold font-jakarta text-[#0F3A45]">
                {selectedWeekDay.dayLabel}
              </div>
              <p className="text-[14px] font-dm text-[#586870] mt-0.5 leading-snug">
                Menor {selectedWeekDay.min} · maior {selectedWeekDay.max} mg/dL ·{' '}
                {selectedWeekDay.count}{' '}
                {selectedWeekDay.count === 1 ? 'medição' : 'medições'} ·{' '}
                {selectedWeekDay.outOfTargetCount === 0
                  ? 'todas dentro da meta'
                  : `${selectedWeekDay.outOfTargetCount} fora da meta`}
              </p>
            </div>

            <p className="mt-3 text-[14px] font-dm text-[#586870] leading-snug">
              Meta da médica (exemplo): {config.targets.glucoseBeforeMin} a{' '}
              {config.targets.glucoseBeforeMax} antes de comer; menor que{' '}
              {config.targets.glucoseAfterMax} depois. ▲ acima · ▼ abaixo.
            </p>
          </div>
        )}

        {/* MÊS · GRÁFICO */}
        {period === 'mes' && glucoseView === 'grafico' && (
          <div className="mt-5">
            <div className="relative h-[176px] flex">
              {/* Eixo Y */}
              <div className="w-10 pr-2 flex flex-col justify-between text-right text-[14px] font-dm text-[#586870] tabular-nums leading-none py-0.5 shrink-0">
                {Y_TICKS.map((tick) => (
                  <span key={tick}>{tick}</span>
                ))}
              </div>

              {/* Barras verticais de faixa (menor a maior por bloco) */}
              <div className="relative flex-1 my-1.5">
                {Y_TICKS.map((tick) => (
                  <div
                    key={tick}
                    className="absolute left-0 right-0 border-t border-dashed border-[#E0DFDA]"
                    style={{ top: `${valueToYPercent(tick)}%` }}
                  />
                ))}

                <div className="absolute inset-0 grid grid-cols-4 items-stretch">
                  {monthBuckets.map((bucket) => {
                    const isSelected = selectedMonthBucket.id === bucket.id;
                    const topPct = valueToYPercent(bucket.max);
                    const bottomPct = valueToYPercent(bucket.min);
                    const barHeightPct = Math.max(12, bottomPct - topPct);

                    return (
                      <button
                        key={bucket.id}
                        type="button"
                        onClick={() => setSelectedMonthBucketId(bucket.id)}
                        aria-label={`${bucket.fullRangeLabel}: menor ${bucket.min}, maior ${bucket.max} mg/dL`}
                        className="relative h-full flex items-center justify-center cursor-pointer"
                      >
                        {isSelected && (
                          <span
                            className="absolute left-1/2 -translate-x-1/2 -translate-y-full px-2 py-0.5 rounded-[8px] bg-[#E5ECEF] text-[#0F3A45] text-[14px] font-bold font-jakarta tabular-nums leading-tight"
                            style={{ top: `calc(${topPct}% - 6px)` }}
                          >
                            {bucket.max}
                          </span>
                        )}

                        <div
                          className={`absolute w-[20px] rounded-full transition-colors ${
                            isSelected ? 'bg-[#0F3A45]' : 'bg-[#C4CFCC]'
                          }`}
                          style={{
                            top: `${topPct}%`,
                            height: `${barHeightPct}%`,
                          }}
                        />

                        {isSelected && (
                          <span
                            className="absolute left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-[8px] bg-[#E5ECEF] text-[#0F3A45] text-[14px] font-bold font-jakarta tabular-nums leading-tight"
                            style={{ top: `calc(${bottomPct}% + 6px)` }}
                          >
                            {bucket.min}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Rótulos do eixo X em 2 linhas */}
            <div className="pl-10 mt-6 grid grid-cols-4 gap-1 text-center">
              {monthBuckets.map((bucket) => {
                const isSelected = selectedMonthBucket.id === bucket.id;
                return (
                  <button
                    key={bucket.id}
                    type="button"
                    onClick={() => setSelectedMonthBucketId(bucket.id)}
                    className="min-h-[44px] flex flex-col items-center justify-center leading-tight cursor-pointer"
                  >
                    <span
                      className={`text-[14px] font-jakarta tabular-nums ${
                        isSelected
                          ? 'font-bold text-[#0F3A45]'
                          : 'font-semibold text-[#172A30]'
                      }`}
                    >
                      {bucket.startLabel}
                    </span>
                    <span className="text-[14px] font-dm text-[#586870] tabular-nums">
                      {bucket.endLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Quadro de detalhes do bloco selecionado */}
            <div className="mt-3 bg-[#EFEFE9] rounded-[16px] p-3.5">
              <div className="text-[15px] font-bold font-jakarta text-[#0F3A45]">
                {selectedMonthBucket.fullRangeLabel}
              </div>
              <p className="text-[14px] font-dm text-[#586870] mt-0.5 leading-snug">
                Menor {selectedMonthBucket.min} · maior {selectedMonthBucket.max} mg/dL ·{' '}
                {selectedMonthBucket.count} medições · {selectedMonthBucket.outOfTargetCount}{' '}
                fora da meta
              </p>
            </div>

            <p className="mt-3 text-[14px] font-dm text-[#586870] leading-snug">
              Meta da médica (exemplo): {config.targets.glucoseBeforeMin} a{' '}
              {config.targets.glucoseBeforeMax} antes de comer; menor que{' '}
              {config.targets.glucoseAfterMax} depois. ▲ acima · ▼ abaixo.
            </p>
          </div>
        )}

        {/* MÊS · LISTA */}
        {period === 'mes' && glucoseView === 'lista' && (
          <div className="mt-3 pt-1 border-t border-[#EBEAE5]">
            <div className="divide-y divide-[#EBEAE5]">
              {[...monthBuckets].reverse().map((bucket) => (
                <div
                  key={bucket.id}
                  className="py-3 flex items-center justify-between gap-2.5"
                >
                  <div className="min-w-0">
                    <div className="text-[15px] font-bold font-jakarta text-[#0F3A45]">
                      {bucket.fullRangeLabel}
                    </div>
                    <div className="text-[14px] font-dm text-[#586870] leading-snug">
                      {bucket.min} a {bucket.max} mg/dL · {bucket.count} medições
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#F4EAD2] text-[#7A500C] text-[14px] font-bold font-jakarta whitespace-nowrap shrink-0">
                    {bucket.outOfTargetCount} fora da meta
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Cartão de Pressão */}
      <section
        aria-label="Registros de pressão"
        className="mt-3.5 bg-[#FBFBF9] border border-[#E0DFDA]/60 rounded-[24px] p-4 shadow-[0_2px_8px_rgba(15,58,69,0.03)]"
      >
        <div className="flex items-center gap-2.5">
          <span className="w-11 h-11 rounded-full bg-[#E3ECE8] text-[#3B5C51] flex items-center justify-center shrink-0">
            <PulseOutlineIcon className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h2 className="text-[19px] font-bold font-jakarta text-[#0F3A45] leading-tight">
              Pressão
            </h2>
            <p className="text-[14px] font-dm text-[#586870] leading-snug mt-0.5">
              {pressureCardSubtitle}
            </p>
          </div>
        </div>

        {/* Pressão · Hoje */}
        {period === 'hoje' && (
          <div className="mt-3 pt-1 border-t border-[#EBEAE5]">
            {todayPressureRecords.length === 0 ? (
              <p className="text-[15px] font-dm text-[#586870] py-4 text-center">
                Nenhuma medição de pressão registrada hoje.
              </p>
            ) : (
              <div className="divide-y divide-[#EBEAE5]">
                {todayPressureRecords.map((rec) => {
                  const comp = comparePressureToTarget(
                    rec.systolic,
                    rec.diastolic,
                    config.targets
                  );
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => onEditRecord(rec)}
                      aria-label={`Pressão ${rec.systolic}/${rec.diastolic} às ${rec.time}, ${comp.label}. Toque para corrigir.`}
                      className="w-full min-h-[60px] py-3 flex items-center justify-between gap-2.5 text-left active:bg-[#F3F2EE] rounded-[12px] transition-colors cursor-pointer"
                    >
                      <span className="w-[50px] text-[15px] font-bold font-jakarta text-[#0F3A45] tabular-nums shrink-0">
                        {rec.time}
                      </span>

                      <div className="flex-1 min-w-0">
                        <div className="text-[16px] font-bold font-jakarta text-[#0F3A45] tabular-nums leading-snug">
                          {rec.systolic}/{rec.diastolic}
                        </div>
                        <div className="text-[14px] font-dm text-[#586870] leading-snug">
                          {rec.periodLabel}
                          {rec.pulse ? ` · pulso ${rec.pulse}` : ''} · por{' '}
                          {rec.recordedByName}
                        </div>
                      </div>

                      {renderStatusBadge(comp)}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Pressão · Semana */}
        {period === 'semana' && (
          <div className="mt-3 pt-1 border-t border-[#EBEAE5] divide-y divide-[#EBEAE5]">
            {todayPressureRecords.map((rec) => {
              const comp = comparePressureToTarget(
                rec.systolic,
                rec.diastolic,
                config.targets
              );
              return (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onEditRecord(rec)}
                  className="w-full min-h-[56px] py-2.5 flex items-center justify-between gap-2 text-left active:bg-[#F3F2EE] rounded-[12px] cursor-pointer"
                >
                  <span className="w-[82px] text-[15px] font-bold font-jakarta text-[#0F3A45] shrink-0">
                    Ter 24/11
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[16px] font-bold font-jakarta text-[#0F3A45] tabular-nums">
                      {rec.systolic}/{rec.diastolic}
                    </div>
                    <div className="text-[14px] font-dm text-[#586870]">
                      {rec.periodLabel} · {rec.time}
                    </div>
                  </div>
                  {renderStatusBadge(comp)}
                </button>
              );
            })}
            {PAST_WEEK_PRESSURE_DAYS.map((item) => {
              const comp = comparePressureToTarget(
                item.systolic,
                item.diastolic,
                config.targets
              );
              return (
                <div
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <span className="w-[82px] text-[15px] font-bold font-jakarta text-[#0F3A45] shrink-0">
                    {item.dayLabel}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[16px] font-bold font-jakarta text-[#0F3A45] tabular-nums">
                      {item.systolic}/{item.diastolic}
                    </div>
                    <div className="text-[14px] font-dm text-[#586870]">
                      {item.periodLabel}
                    </div>
                  </div>
                  {renderStatusBadge(comp)}
                </div>
              );
            })}
          </div>
        )}

        {/* Pressão · Mês */}
        {period === 'mes' && (
          <div className="mt-3 pt-3 border-t border-[#EBEAE5]">
            <div className="bg-[#EFEFE9] rounded-[16px] p-3.5">
              <div className="text-[15px] font-bold font-jakarta text-[#0F3A45]">
                25/10 a 24/11
              </div>
              <p className="text-[14px] font-dm text-[#586870] mt-0.5 leading-snug">
                {monthPressureTotal} medições registradas no mês · maior medição: 138/84
              </p>
            </div>
          </div>
        )}

        <p className="mt-3 text-[14px] font-dm text-[#586870] leading-snug">
          Meta da médica (exemplo): menor que {config.targets.pressureSystolicMax}/
          {config.targets.pressureDiastolicMax}.
        </p>
      </section>

      {/* Aviso informativo (sem alertas de urgência ou envio automático) */}
      <div className="mt-3.5 bg-[#E4ECEF] rounded-[18px] p-4 flex items-start gap-3">
        <Info className="w-5 h-5 text-[#0F3A45] shrink-0 mt-0.5" aria-hidden="true" />
        <p className="text-[14px] font-dm text-[#172A30] leading-snug">
          Esta tela só mostra o que foi registrado. O aplicativo não avisa a médica nem o
          cuidador.
        </p>
      </div>
    </div>
  );
};

interface SecondaryTabProps {
  config: PatientMobileConfig;
  treatment?: TreatmentPlan;
}

export const ConsultaTab: React.FC<SecondaryTabProps> = ({ config, treatment }) => {
  const [consultaDate, setConsultaDate] = useState(treatment?.nextAppointmentDisplay || '15/01/2027');
  const [consultaTime, setConsultaTime] = useState('14:30');
  const [isEditingAppointment, setIsEditingAppointment] = useState(false);

  const [patientNotes, setPatientNotes] = useState<string[]>([
    'Tontura leve ao levantar rápido pela manhã',
    'Conferir horário da medicação nos fins de semana',
  ]);
  const [newNote, setNewNote] = useState('');

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;
    setPatientNotes((prev) => [...prev, newNote.trim()]);
    setNewNote('');
  };

  const handleRemoveNote = (idx: number) => {
    setPatientNotes((prev) => prev.filter((_, i) => i !== idx));
  };

  const insulinsList = treatment?.insulins || [];
  const medsList = treatment?.medications || [];

  return (
    <div className="px-4 pt-2 pb-32 space-y-4 font-dm">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-[27px] font-bold font-jakarta text-[#0F3A45] tracking-[-0.02em] leading-[1.15]">
          Consulta · O que combinamos
        </h1>
        <p className="text-[15px] font-dm text-[#586870] mt-1">
          Informações do seu atendimento com {config.doctorName}.
        </p>
      </div>

      {/* Aviso legal obrigatório */}
      <div className="p-3.5 rounded-xl bg-[#FEF6E7] border border-[#E8D4B0] text-[#7A500C] text-[14px] font-medium leading-relaxed">
        Não é prescrição: este resumo organiza o que combinamos em consulta. A receita continua sendo a do prontuário.
      </div>

      {/* Insulina */}
      <div className="bg-[#FFFFFF] border border-[#E0DFDA]/70 rounded-[24px] p-5 shadow-[0_2px_8px_rgba(15,58,69,0.03)] space-y-2">
        <h3 className="text-[17px] font-bold font-jakarta text-[#0F3A45]">Insulina</h3>
        {insulinsList.length === 0 ? (
          <p className="text-[14px] text-[#586870]">Nenhuma insulina cadastrada.</p>
        ) : (
          insulinsList.map((i) => (
            <div key={i.id} className="text-[15px] text-[#172A30]">
              <strong>{i.type}</strong> · {/ui/i.test(i.dose) ? i.dose : `${i.dose} UI`} · {i.scheduleInApp}
            </div>
          ))
        )}
      </div>

      {/* Medicamentos */}
      <div className="bg-[#FFFFFF] border border-[#E0DFDA]/70 rounded-[24px] p-5 shadow-[0_2px_8px_rgba(15,58,69,0.03)] space-y-2">
        <h3 className="text-[17px] font-bold font-jakarta text-[#0F3A45]">Medicamentos</h3>
        {medsList.length === 0 ? (
          <p className="text-[14px] text-[#586870]">Nenhum medicamento cadastrado.</p>
        ) : (
          medsList.map((m) => (
            <div key={m.id} className="text-[15px] text-[#172A30]">
              <strong>{m.name}</strong> · {m.dose} · {m.schedule}
            </div>
          ))
        )}
      </div>

      {/* O que combinamos */}
      {treatment?.agreedPlan && (
        <div className="bg-[#FFFFFF] border border-[#E0DFDA]/70 rounded-[24px] p-5 shadow-[0_2px_8px_rgba(15,58,69,0.03)] space-y-2">
          <h3 className="text-[17px] font-bold font-jakarta text-[#0F3A45]">O que combinamos</h3>
          <p className="text-[15px] text-[#172A30] leading-relaxed">{treatment.agreedPlan}</p>
        </div>
      )}

      {/* Exames pedidos */}
      {treatment?.requestedExamsText && (
        <div className="bg-[#FFFFFF] border border-[#E0DFDA]/70 rounded-[24px] p-5 shadow-[0_2px_8px_rgba(15,58,69,0.03)] space-y-2">
          <h3 className="text-[17px] font-bold font-jakarta text-[#0F3A45]">Exames pedidos</h3>
          <p className="text-[15px] text-[#172A30]">{treatment.requestedExamsText}</p>
        </div>
      )}

      {/* Cartão: Próxima consulta */}
      <div className="bg-[#0F3A45] text-[#FBFBF9] rounded-[24px] p-5 shadow-[0_4px_16px_rgba(15,58,69,0.15)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[13px] text-[#A6C4CC] font-dm uppercase tracking-wider">
            Agendamento
          </div>
          <button
            type="button"
            onClick={() => setIsEditingAppointment(!isEditingAppointment)}
            className="text-xs text-[#A6C4CC] hover:text-white underline cursor-pointer"
          >
            {isEditingAppointment ? 'Salvar' : 'Editar'}
          </button>
        </div>

        {isEditingAppointment ? (
          <div className="space-y-3 pt-1">
            <div>
              <label className="block text-xs text-[#A6C4CC] mb-1">Data</label>
              <input
                type="text"
                value={consultaDate}
                onChange={(e) => setConsultaDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-[#A6C4CC] mb-1">Horário</label>
              <input
                type="text"
                value={consultaTime}
                onChange={(e) => setConsultaTime(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-white/10 border border-white/20 text-sm text-white focus:outline-none"
              />
            </div>
          </div>
        ) : (
          <div className="space-y-1.5">
            <div className="text-[15px] font-dm text-[#FBFBF9]">
              Sua próxima consulta é:
            </div>
            <div className="text-[22px] font-bold font-jakarta leading-snug pt-1">
              Dia {treatment?.nextAppointmentDisplay || consultaDate} às {consultaTime}
            </div>
          </div>
        )}
      </div>

      {/* Cartão 2: Lembrar de: / Dúvidas */}
      <div className="bg-[#FFFFFF] border border-[#E0DFDA]/70 rounded-[24px] p-5 shadow-[0_2px_8px_rgba(15,58,69,0.03)] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-[18px] font-bold font-jakarta text-[#0F3A45]">
            Lembrar de:
          </h2>
          <span className="text-[13px] font-dm text-[#586870]">
            {patientNotes.length} salvas
          </span>
        </div>

        <p className="text-[15px] font-bold font-jakarta text-[#0F3A45]">
          Anote aqui suas dúvidas para a consulta
        </p>

        <form onSubmit={handleAddNote} className="flex gap-2">
          <input
            type="text"
            value={newNote}
            onChange={(e) => setNewNote(e.target.value)}
            placeholder="Ex: dúvida sobre a dose..."
            className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#C9CCC8] bg-[#FBFBF9] text-[14px] font-dm text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
          />
          <button
            type="submit"
            className="min-h-[44px] px-4 rounded-xl bg-[#0F3A45] text-white text-[14px] font-bold font-jakarta cursor-pointer active:bg-[#1A4D5B]"
          >
            Adicionar
          </button>
        </form>

        <div className="divide-y divide-[#EBEAE5] pt-1">
          {patientNotes.map((note, idx) => (
            <div key={idx} className="py-2.5 flex items-center justify-between gap-3 text-left">
              <span className="text-[14px] font-dm text-[#172A30] leading-snug">
                • {note}
              </span>
              <button
                type="button"
                onClick={() => handleRemoveNote(idx)}
                className="text-xs font-bold text-[#A84A3B] hover:underline p-1 cursor-pointer shrink-0"
                aria-label={`Remover anotação: ${note}`}
              >
                Remover
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const PerfilTab: React.FC<SecondaryTabProps> = ({ config }) => {
  return (
    <div className="px-4 pt-2 pb-32 space-y-4">
      {/* Cabeçalho */}
      <div>
        <h1 className="text-[27px] font-bold font-jakarta text-[#0F3A45] tracking-[-0.02em] leading-[1.15]">
          Perfil
        </h1>
      </div>

      {/* Cartão do Paciente */}
      <div className="bg-[#FFFFFF] border border-[#E0DFDA]/70 rounded-[24px] p-5 shadow-[0_2px_8px_rgba(15,58,69,0.03)] space-y-3">
        <div>
          <h2 className="text-[20px] font-bold font-jakarta text-[#0F3A45] leading-snug">
            {config.patientFullName}
          </h2>
        </div>

        <div className="pt-2 border-t border-[#EBEAE5] space-y-1.5 text-[15px] font-dm">
          <div className="text-[#586870]">Acompanhamento:</div>
          <div className="font-bold text-[#172A30]">Diabetes e hipertensão</div>
        </div>
      </div>

      {/* Acessos */}
      <div className="bg-[#FFFFFF] border border-[#E0DFDA]/70 rounded-[24px] p-5 shadow-[0_2px_8px_rgba(15,58,69,0.03)] space-y-3">
        <h3 className="text-[17px] font-bold font-jakarta text-[#0F3A45]">
          Acessos
        </h3>
        <div className="space-y-2 text-[15px] font-dm text-[#172A30]">
          <div className="bg-[#F3F2EE] rounded-xl px-4 py-3 font-semibold">
            {config.preferredName}
          </div>
          <div className="bg-[#F3F2EE] rounded-xl px-4 py-3 font-semibold">
            {config.caregiverName}
          </div>
        </div>
      </div>

      {/* Nossas metas */}
      <div className="bg-[#FFFFFF] border border-[#E0DFDA]/70 rounded-[24px] p-5 shadow-[0_2px_8px_rgba(15,58,69,0.03)] space-y-3">
        <h3 className="text-[17px] font-bold font-jakarta text-[#0F3A45]">
          Nossas metas
        </h3>

        <div className="space-y-3 text-[14px] font-dm text-[#586870]">
          <div className="space-y-1">
            <div className="font-bold text-[#0F3A45] text-[15px]">Glicemia</div>
            <ul className="list-disc pl-5 space-y-1">
              <li>Jejum: {config.targets.glucoseBeforeMin} a {config.targets.glucoseBeforeMax} mg/dL</li>
              <li>Antes de comer: {config.targets.glucoseBeforeMin} a {config.targets.glucoseBeforeMax} mg/dL</li>
              <li>Depois de comer: menor que {config.targets.glucoseAfterMax} mg/dL</li>
            </ul>
          </div>

          <div className="space-y-1 pt-2 border-t border-[#EBEAE5]">
            <div className="font-bold text-[#0F3A45] text-[15px]">Pressão</div>
            <div>Menor que {config.targets.pressureSystolicMax}/{config.targets.pressureDiastolicMax} mmHg</div>
          </div>
        </div>
      </div>
    </div>
  );
};

