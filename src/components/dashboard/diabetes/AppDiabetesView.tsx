import React, { useEffect, useMemo, useState } from 'react';
import {
  DIABETES_PATIENT_PROFILE,
  INITIAL_DIABETES_CONFIG,
  INITIAL_TREATMENT_HISTORY,
  INITIAL_TREATMENT_PLAN,
  MOCK_GLUCOSE_READINGS,
  MOCK_INSULIN_RECORDS,
  MOCK_PRESSURE_READINGS,
} from '../../../data/diabetesMockData';
import {
  buildClinicalSummaryText,
  buildLogbookRows,
  computeAdherenceSummary,
  computeAttentionSignals,
  computeGlucoseSummary,
  computeInsulinSummary,
  computePressureSummary,
  extractSymptomAnnotations,
  filterByDateRange,
  getPeriodBounds,
} from '../../../lib/diabetesCalculations';
import {
  DiabetesSubTab,
  PatientDiabetesConfig,
  PeriodOption,
  SignalFilterTarget,
  TreatmentHistoryEntry,
  TreatmentPlan,
} from '../../../types/diabetesApp';
import { DiabetesResumoTab } from './DiabetesResumoTab';
import { DiabetesGlicemiaTab } from './DiabetesGlicemiaTab';
import { DiabetesPressaoTab } from './DiabetesPressaoTab';
import { DiabetesCadernetaTab } from './DiabetesCadernetaTab';
import { DiabetesTratamentoTab } from './DiabetesTratamentoTab';
import { DiabetesConfigurarTab } from './DiabetesConfigurarTab';

interface AppDiabetesViewProps {
  onSignalCountChange?: (count: number) => void;
}

const SUB_TABS: { id: DiabetesSubTab; label: string }[] = [
  { id: 'resumo', label: 'Resumo' },
  { id: 'glicemia', label: 'Glicemia' },
  { id: 'pressao', label: 'Pressão' },
  { id: 'caderneta', label: 'Caderneta' },
  { id: 'tratamento', label: 'Tratamento' },
  { id: 'configurar', label: 'Configurar' },
];

const PERIOD_OPTIONS: { id: PeriodOption; label: string }[] = [
  { id: '7d', label: '7 dias' },
  { id: '14d', label: '14 dias' },
  { id: '30d', label: '30 dias' },
  { id: 'since_last_visit', label: 'Desde a última consulta' },
];

export const AppDiabetesView: React.FC<AppDiabetesViewProps> = ({
  onSignalCountChange,
}) => {
  const [subTab, setSubTab] = useState<DiabetesSubTab>('resumo');
  const [period, setPeriod] = useState<PeriodOption>('since_last_visit');
  const [config, setConfig] = useState<PatientDiabetesConfig>(INITIAL_DIABETES_CONFIG);
  const [treatment, setTreatment] = useState<TreatmentPlan>(INITIAL_TREATMENT_PLAN);
  const [treatmentHistory, setTreatmentHistory] = useState<TreatmentHistoryEntry[]>(
    INITIAL_TREATMENT_HISTORY
  );

  // Filters triggered when clicking "Ver registros" on a signal card
  const [glucoseFilter, setGlucoseFilter] = useState<'all' | 'above' | 'low'>('all');
  const [pressureAboveOnly, setPressureAboveOnly] = useState(false);
  const [cadernetaFilter, setCadernetaFilter] = useState<'all' | 'low_glucose'>('all');

  const bounds = useMemo(
    () =>
      getPeriodBounds(
        period,
        DIABETES_PATIENT_PROFILE.referenceToday,
        DIABETES_PATIENT_PROFILE.lastVisitDate
      ),
    [period]
  );

  const last7Bounds = useMemo(
    () =>
      getPeriodBounds(
        '7d',
        DIABETES_PATIENT_PROFILE.referenceToday,
        DIABETES_PATIENT_PROFILE.lastVisitDate
      ),
    []
  );

  const currentGlucose = useMemo(
    () => filterByDateRange(MOCK_GLUCOSE_READINGS, bounds.startDate, bounds.endDate),
    [bounds]
  );
  const previousGlucose = useMemo(
    () => filterByDateRange(MOCK_GLUCOSE_READINGS, bounds.prevStartDate, bounds.prevEndDate),
    [bounds]
  );

  const currentPressure = useMemo(
    () => filterByDateRange(MOCK_PRESSURE_READINGS, bounds.startDate, bounds.endDate),
    [bounds]
  );
  const previousPressure = useMemo(
    () => filterByDateRange(MOCK_PRESSURE_READINGS, bounds.prevStartDate, bounds.prevEndDate),
    [bounds]
  );

  const currentInsulin = useMemo(
    () => filterByDateRange(MOCK_INSULIN_RECORDS, bounds.startDate, bounds.endDate),
    [bounds]
  );

  const glucoseSummary = useMemo(
    () => computeGlucoseSummary(currentGlucose, previousGlucose, config.glucoseTargets),
    [currentGlucose, previousGlucose, config.glucoseTargets]
  );

  const pressureSummary = useMemo(
    () => computePressureSummary(currentPressure, previousPressure, config.pressureTargets),
    [currentPressure, previousPressure, config.pressureTargets]
  );

  const insulinSummary = useMemo(
    () => computeInsulinSummary(currentInsulin),
    [currentInsulin]
  );

  const signals = useMemo(
    () => computeAttentionSignals(glucoseSummary, pressureSummary, config),
    [glucoseSummary, pressureSummary, config]
  );

  const adherence = useMemo(
    () => computeAdherenceSummary(glucoseSummary, pressureSummary, insulinSummary, bounds, config),
    [glucoseSummary, pressureSummary, insulinSummary, bounds, config]
  );

  const summaryText = useMemo(
    () =>
      buildClinicalSummaryText(
        bounds,
        glucoseSummary,
        pressureSummary,
        insulinSummary,
        adherence,
        config
      ),
    [bounds, glucoseSummary, pressureSummary, insulinSummary, adherence, config]
  );

  const last7LogbookRows = useMemo(
    () =>
      buildLogbookRows(
        last7Bounds.startDate,
        last7Bounds.endDate,
        MOCK_GLUCOSE_READINGS,
        MOCK_PRESSURE_READINGS,
        MOCK_INSULIN_RECORDS,
        config
      ),
    [last7Bounds, config]
  );

  const fullPeriodLogbookRows = useMemo(
    () =>
      buildLogbookRows(
        bounds.startDate,
        bounds.endDate,
        currentGlucose,
        currentPressure,
        currentInsulin,
        config
      ),
    [bounds, currentGlucose, currentPressure, currentInsulin, config]
  );

  const annotations = useMemo(
    () => extractSymptomAnnotations(currentGlucose, currentPressure, currentInsulin, config),
    [currentGlucose, currentPressure, currentInsulin, config]
  );

  const activeSignalsCount = signals.filter((s) => s.active).length;

  useEffect(() => {
    onSignalCountChange?.(activeSignalsCount);
  }, [activeSignalsCount, onSignalCountChange]);

  const handleNavigateFromSignal = (target: SignalFilterTarget) => {
    if (target.tab === 'glicemia') {
      setGlucoseFilter(target.filter);
      setSubTab('glicemia');
    } else if (target.tab === 'pressao') {
      setPressureAboveOnly(true);
      setSubTab('pressao');
    } else {
      setCadernetaFilter(target.filter === 'low_glucose' ? 'low_glucose' : 'all');
      setSubTab('caderneta');
    }
  };

  const handleSaveTreatment = (updated: TreatmentPlan) => {
    setTreatment(updated);
    const summaryParts = [
      ...updated.insulins.map(
        (i) =>
          `${i.type} ${/ui/i.test(i.dose) ? i.dose : `${i.dose} UI`} ${i.scheduleInApp.toLowerCase()}`
      ),
      ...updated.medications
        .slice(0, 1)
        .map((m) => `${m.name} ${m.dose} ${m.schedule.toLowerCase()}`),
    ].join(' · ');

    setTreatmentHistory((prev) => [
      {
        id: `hist-${Date.now()}`,
        date: updated.lastUpdatedAt,
        author: 'Dra. Carolina',
        summary: summaryParts || 'Tratamento atualizado',
        isCurrent: true,
      },
      ...prev.map((entry) => ({ ...entry, isCurrent: false })),
    ]);
  };

  const showPeriodSelector =
    subTab === 'resumo' ||
    subTab === 'glicemia' ||
    subTab === 'pressao' ||
    subTab === 'caderneta';

  return (
    <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-5 sm:p-6 space-y-5 font-dm text-[#172A30]">
      {/* Identificação resumida do protótipo (dados fictícios) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E0DFDA] text-[14px] text-[#586870]">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="font-semibold text-[#172A30]">{DIABETES_PATIENT_PROFILE.name}</span>
          <span aria-hidden="true">·</span>
          <span>
            {DIABETES_PATIENT_PROFILE.age} anos · {DIABETES_PATIENT_PROFILE.gender} ·{' '}
            {DIABETES_PATIENT_PROFILE.cityUf}
          </span>
          <span aria-hidden="true">·</span>
          <span>{DIABETES_PATIENT_PROFILE.caregiverNote}</span>
        </div>
        <span className="tabular-nums whitespace-nowrap">
          Última consulta: <strong className="text-[#172A30]">25/10/2026</strong> · Dados fictícios
        </span>
      </div>

      {/* 6 Sub-abas internas do App Diabetes */}
      <nav
        aria-label="Seções do App Diabetes"
        className="inline-flex max-w-full items-center gap-1 p-1.5 bg-[#EBEAE5] rounded-xl overflow-x-auto"
      >
        {SUB_TABS.map((tab) => {
          const isActive = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSubTab(tab.id);
                if (tab.id !== 'glicemia') setGlucoseFilter('all');
                if (tab.id !== 'pressao') setPressureAboveOnly(false);
                if (tab.id !== 'caderneta') setCadernetaFilter('all');
              }}
              className={`min-h-[44px] px-4 py-2 rounded-lg text-[15px] font-jakarta transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-white text-[#0F3A45] font-bold shadow-2xs'
                  : 'text-[#586870] hover:text-[#172A30] font-medium'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* Seletor de período — somente nas 4 primeiras abas */}
      {showPeriodSelector && (
        <div className="space-y-2.5">
          <div
            role="group"
            aria-label="Seletor de período"
            className="flex flex-wrap items-center gap-2"
          >
            {PERIOD_OPTIONS.map((opt) => {
              const isSelected = period === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setPeriod(opt.id)}
                  className={`min-h-[44px] px-4 py-2 rounded-full text-[14px] font-semibold font-jakarta transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#0F3A45] text-white'
                      : 'bg-white border border-[#E0DFDA] text-[#172A30] hover:bg-[#F3F2EE]'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <p className="text-[14px] text-[#586870] tabular-nums">
            {bounds.rangeDisplay} ·{' '}
            <strong className="text-[#172A30]">
              {adherence.registered} de {adherence.programmed}
            </strong>{' '}
            medições programadas registradas · {adherence.missing} não registradas
          </p>
        </div>
      )}

      {/* Conteúdo da aba ativa */}
      {subTab === 'resumo' && (
        <DiabetesResumoTab
          profile={DIABETES_PATIENT_PROFILE}
          config={config}
          treatment={treatment}
          glucose={glucoseSummary}
          pressure={pressureSummary}
          insulin={insulinSummary}
          signals={signals}
          summaryText={summaryText}
          onNavigateFromSignal={handleNavigateFromSignal}
        />
      )}

      {subTab === 'glicemia' && (
        <DiabetesGlicemiaTab
          summary={glucoseSummary}
          targets={config.glucoseTargets}
          bounds={bounds}
          activeFilter={glucoseFilter}
          onChangeFilter={setGlucoseFilter}
        />
      )}

      {subTab === 'pressao' && (
        <DiabetesPressaoTab
          summary={pressureSummary}
          targets={config.pressureTargets}
          bounds={bounds}
          highlightAboveOnly={pressureAboveOnly}
          onToggleHighlightAbove={setPressureAboveOnly}
        />
      )}

      {subTab === 'caderneta' && (
        <DiabetesCadernetaTab
          last7Rows={last7LogbookRows}
          fullPeriodRows={fullPeriodLogbookRows}
          annotations={annotations}
          periodLabel={bounds.label}
          activeFilter={cadernetaFilter}
          onClearFilter={() => setCadernetaFilter('all')}
        />
      )}

      {subTab === 'tratamento' && (
        <DiabetesTratamentoTab
          profile={DIABETES_PATIENT_PROFILE}
          treatment={treatment}
          history={treatmentHistory}
          onSaveTreatment={handleSaveTreatment}
        />
      )}

      {subTab === 'configurar' && (
        <DiabetesConfigurarTab
          config={config}
          treatment={treatment}
          onSaveConfig={setConfig}
        />
      )}
    </div>
  );
};
