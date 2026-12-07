import React, { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Check,
  MessageSquare,
  PlusCircle,
  ExternalLink,
  ChevronDown,
  UserPlus,
  Smartphone,
  Share2,
} from 'lucide-react';
import {
  getActivePatient,
  loadDiabetesStore,
  setActivePatientId,
  buildPatientShareInfo,
  saveDiabetesStore,
  StoredDiabetesPatient,
} from '../../../lib/diabetesStore';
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
import { AddMeasurementModal } from './AddMeasurementModal';
import { NewPatientModal } from './NewPatientModal';

interface AppDiabetesViewProps {
  onSignalCountChange?: (count: number) => void;
  patientId?: string;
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
  patientId,
}) => {
  const [storeData, setStoreData] = useState(() => loadDiabetesStore());
  const [activePatient, setActivePatient] = useState<StoredDiabetesPatient>(() => getActivePatient(patientId));
  const [subTab, setSubTab] = useState<DiabetesSubTab>('resumo');
  const [period, setPeriod] = useState<PeriodOption>('since_last_visit');

  // Modals & UI states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isNewPatientModalOpen, setIsNewPatientModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isPatientDropdownOpen, setIsPatientDropdownOpen] = useState(false);

  useEffect(() => {
    if (patientId) {
      const p = getActivePatient(patientId);
      setActivePatient(p);
    }
  }, [patientId]);

  // Sync listener: re-renders instantly when Carmen or patient submits from their phone
  useEffect(() => {
    const handleSync = () => {
      const freshStore = loadDiabetesStore();
      setStoreData(freshStore);
      const freshPatient = getActivePatient(patientId || freshStore.activePatientId);
      setActivePatient(freshPatient);
    };

    window.addEventListener('omp_diabetes_sync_event', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('omp_diabetes_sync_event', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [patientId]);

  const handleSelectPatient = (id: string) => {
    setActivePatientId(id);
    const freshPatient = getActivePatient(id);
    setActivePatient(freshPatient);
    setIsPatientDropdownOpen(false);
  };

  const config = activePatient.config;
  const treatment = activePatient.treatment;
  const treatmentHistory = activePatient.treatmentHistory;

  // Filters triggered when clicking "Ver registros" on a signal card
  const [glucoseFilter, setGlucoseFilter] = useState<'all' | 'above' | 'low'>('all');
  const [pressureAboveOnly, setPressureAboveOnly] = useState(false);
  const [cadernetaFilter, setCadernetaFilter] = useState<'all' | 'low_glucose'>('all');

  const bounds = useMemo(
    () =>
      getPeriodBounds(
        period,
        activePatient.profile.referenceToday || new Date().toISOString().split('T')[0],
        activePatient.profile.lastVisitDate
      ),
    [period, activePatient.profile.referenceToday, activePatient.profile.lastVisitDate]
  );

  const last7Bounds = useMemo(
    () =>
      getPeriodBounds(
        '7d',
        activePatient.profile.referenceToday || new Date().toISOString().split('T')[0],
        activePatient.profile.lastVisitDate
      ),
    [activePatient.profile.referenceToday, activePatient.profile.lastVisitDate]
  );

  // Real readings from patient (including entries from mobile app)
  const currentGlucose = useMemo(
    () => filterByDateRange(activePatient.glucoseReadings, bounds.startDate, bounds.endDate),
    [activePatient.glucoseReadings, bounds]
  );
  const previousGlucose = useMemo(
    () => filterByDateRange(activePatient.glucoseReadings, bounds.prevStartDate, bounds.prevEndDate),
    [activePatient.glucoseReadings, bounds]
  );

  const currentPressure = useMemo(
    () => filterByDateRange(activePatient.pressureReadings, bounds.startDate, bounds.endDate),
    [activePatient.pressureReadings, bounds]
  );
  const previousPressure = useMemo(
    () => filterByDateRange(activePatient.pressureReadings, bounds.prevStartDate, bounds.prevEndDate),
    [activePatient.pressureReadings, bounds]
  );

  const currentInsulin = useMemo(
    () => filterByDateRange(activePatient.insulinRecords, bounds.startDate, bounds.endDate),
    [activePatient.insulinRecords, bounds]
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
        activePatient.glucoseReadings,
        activePatient.pressureReadings,
        activePatient.insulinRecords,
        config
      ),
    [last7Bounds, activePatient.glucoseReadings, activePatient.pressureReadings, activePatient.insulinRecords, config]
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
    const store = loadDiabetesStore();
    const p = store.patients.find((x) => x.id === activePatient.id);
    if (!p) return;

    p.treatment = updated;
    const summaryParts = [
      ...updated.insulins.map(
        (i) =>
          `${i.type} ${/ui/i.test(i.dose) ? i.dose : `${i.dose} UI`} ${i.scheduleInApp.toLowerCase()}`
      ),
      ...updated.medications
        .slice(0, 1)
        .map((m) => `${m.name} ${m.dose} ${m.schedule.toLowerCase()}`),
    ].join(' · ');

    const newHistoryEntry: TreatmentHistoryEntry = {
      id: `hist-${Date.now()}`,
      date: updated.lastUpdatedAt,
      author: 'Dra. Carolina',
      summary: summaryParts || 'Tratamento atualizado',
      isCurrent: true,
    };

    p.treatmentHistory = [
      newHistoryEntry,
      ...p.treatmentHistory.map((entry) => ({ ...entry, isCurrent: false })),
    ];

    saveDiabetesStore(store);
    setActivePatient({ ...p });
  };

  const handleSaveConfig = (newConfig: PatientDiabetesConfig) => {
    const store = loadDiabetesStore();
    const p = store.patients.find((x) => x.id === activePatient.id);
    if (!p) return;
    p.config = newConfig;
    saveDiabetesStore(store);
    setActivePatient({ ...p });
  };

  const shareInfo = useMemo(() => {
    return buildPatientShareInfo(activePatient);
  }, [activePatient]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareInfo.appUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const showPeriodSelector =
    subTab === 'resumo' ||
    subTab === 'glicemia' ||
    subTab === 'pressao' ||
    subTab === 'caderneta';

  const patientInitials = activePatient.profile.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-4 sm:p-6 space-y-5 font-dm text-[#172A30]">
      {/* Top Patient Header & Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#E0DFDA]">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#0F3A45] text-white flex items-center justify-center font-bold text-base font-jakarta shrink-0 shadow-xs border border-[#184855]">
            {patientInitials}
          </div>

          <div className="space-y-0.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl font-bold font-jakarta text-[#0F3A45] tracking-tight">
                {activePatient.profile.name}
              </h1>

              {/* Patient Switcher Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsPatientDropdownOpen(!isPatientDropdownOpen)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#586870] hover:text-[#0F3A45] px-2 py-0.5 rounded-md hover:bg-[#EBEAE5] transition-colors cursor-pointer border border-[#E0DFDA]"
                >
                  <span>Trocar paciente</span>
                  <ChevronDown className="w-3 h-3" />
                </button>

                {isPatientDropdownOpen && (
                  <div className="absolute left-0 mt-1.5 w-64 rounded-xl bg-white border border-[#E0DFDA] shadow-xl z-30 p-2 space-y-1">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#586870] px-2 py-1">
                      Pacientes de Diabetes
                    </div>
                    {storeData.patients.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectPatient(p.id)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between cursor-pointer ${
                          p.id === activePatient.id
                            ? 'bg-[#E5ECEF] text-[#0F3A45] font-bold'
                            : 'text-[#172A30] hover:bg-[#F3F2EE]'
                        }`}
                      >
                        <span className="truncate">{p.profile.name}</span>
                        {p.id === activePatient.id && (
                          <Check className="w-3.5 h-3.5 text-[#0F3A45]" />
                        )}
                      </button>
                    ))}
                    <div className="pt-1.5 border-t border-[#E0DFDA]">
                      <button
                        type="button"
                        onClick={() => {
                          setIsPatientDropdownOpen(false);
                          setIsNewPatientModalOpen(true);
                        }}
                        className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-[#3B5C51] hover:bg-[#EAEFEA] transition-colors flex items-center gap-1.5 cursor-pointer"
                      >
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Cadastrar novo paciente</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#586870]">
              <span className="font-semibold text-[#172A30]">
                CPF: {activePatient.cpf || '056.447.489-44'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#172A30]">
                WhatsApp: {activePatient.phone || '(44) 99987-4993'}
              </span>
              <span aria-hidden="true">·</span>
              <span>{activePatient.profile.cityUf || 'Maringá/PR'}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 text-[#3B5C51] font-semibold bg-[#EAEFEA] px-2 py-0.5 rounded-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3B5C51] animate-pulse" />
                Sincronizado com o App
              </span>
            </div>
          </div>
        </div>

        {/* Quick Actions Bar */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Copy Patient Link */}
          <button
            type="button"
            onClick={handleCopyLink}
            className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold font-jakarta transition-all flex items-center gap-1.5 cursor-pointer ${
              copiedLink
                ? 'bg-[#3B5C51] text-white'
                : 'bg-white border border-[#C5D5D2] text-[#0F3A45] hover:bg-[#F3F2EE] shadow-2xs'
            }`}
            title="Copiar link individual para a paciente instalar o aplicativo no celular"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Link Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-[#0F3A45]" />
                <span>Copiar link do App</span>
              </>
            )}
          </button>

          {/* Open / Send WhatsApp */}
          <a
            href={shareInfo.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold font-jakarta bg-[#25D366]/15 text-[#136C34] hover:bg-[#25D366]/25 border border-[#25D366]/40 transition-colors flex items-center gap-1.5 shadow-2xs"
            title="Enviar mensagem com instruções e link de instalação no WhatsApp da paciente"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Enviar no WhatsApp</span>
          </a>

          {/* Direct Medical Measurement Registration */}
          <button
            type="button"
            onClick={() => setIsAddModalOpen(true)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold font-jakarta bg-[#0F3A45] hover:bg-[#164653] text-white transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
            title="Registrar glicemia, pressão ou insulina medida no consultório"
          >
            <PlusCircle className="w-3.5 h-3.5 text-[#7BD4C2]" />
            <span>+ Registrar Medição</span>
          </button>
        </div>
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
          profile={activePatient.profile}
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
          profile={activePatient.profile}
          treatment={treatment}
          history={treatmentHistory}
          onSaveTreatment={handleSaveTreatment}
        />
      )}

      {subTab === 'configurar' && (
        <DiabetesConfigurarTab
          config={config}
          treatment={treatment}
          onSaveConfig={handleSaveConfig}
        />
      )}

      {/* MODALS */}
      {isAddModalOpen && (
        <AddMeasurementModal
          patientId={activePatient.id}
          patientName={activePatient.profile.name}
          onClose={() => setIsAddModalOpen(false)}
          onSuccess={() => {
            const freshPatient = getActivePatient(activePatient.id);
            setActivePatient(freshPatient);
          }}
        />
      )}

      {isNewPatientModalOpen && (
        <NewPatientModal
          onClose={() => setIsNewPatientModalOpen(false)}
          onPatientCreated={(newP) => {
            const freshStore = loadDiabetesStore();
            setStoreData(freshStore);
            setActivePatient(newP);
          }}
        />
      )}
    </div>
  );
};
