import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  ClipboardList,
  Home,
  Plus,
  Smile,
  TrendingUp,
  User,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import {
  INITIAL_TODAY_RECORDS,
  PATIENT_MOBILE_CONFIG,
} from '../../data/patientAppMockData';
import {
  buildHomeSpeechText,
  computeHomeCareState,
  formatRecordCardDisplay,
} from '../../lib/patientAppComparisons';
import {
  getActivePatient,
  loadDiabetesStore,
  addPatientRecordFromMobile,
  StoredDiabetesPatient,
} from '../../lib/diabetesStore';
import { PWAInstallButton } from '../common/PWAInstallButton';
import {
  ActiveSheetType,
  GlucosePatientRecord,
  HomeCareCardId,
  InsulinPatientRecord,
  MedicationPatientRecord,
  MobileTabId,
  PatientAppRecord,
  PressurePatientRecord,
  RecorderType,
  SymptomOnlyPatientRecord,
} from '../../types/patientMobileApp';
import { HowIFeelSheet, RegisterMenuSheet, NotebookPhotoSheet } from './ExtraSheets';
import { GlucoseSheet } from './GlucoseSheet';
import { InsulinSheet } from './InsulinSheet';
import { ExtraMedicationSheet, MedicationsSheet } from './MedicationsSheet';
import {
  DropletOutlineIcon,
  PatientTopBar,
  PillOutlineIcon,
  PulseOutlineIcon,
  SyringeOutlineIcon,
} from './PatientAppBrand';
import { PressureSheet } from './PressureSheet';
import { ComoEstouTab, ConsultaTab, PerfilTab } from './SecondaryTabs';

interface PatientMobileAppProps {
  /** When true, fills parent 390x844 container (e.g. inside /telas mobile frame). */
  embedded?: boolean;
}

function getRecordIconDisplay(record: PatientAppRecord): {
  bgClass: string;
  icon: React.ReactNode;
} {
  if (record.kind === 'glucose') {
    return {
      bgClass: 'bg-[#E5ECEF] text-[#0F3A45]',
      icon: <DropletOutlineIcon className="w-5 h-5" />,
    };
  }
  if (record.kind === 'pressure') {
    return {
      bgClass: 'bg-[#E3ECE8] text-[#3B5C51]',
      icon: <PulseOutlineIcon className="w-5 h-5" />,
    };
  }
  if (record.kind === 'insulin') {
    return {
      bgClass: 'bg-[#E5ECEF] text-[#0F3A45]',
      icon: <SyringeOutlineIcon className="w-5 h-5" />,
    };
  }
  if (record.kind === 'medication') {
    return {
      bgClass: 'bg-[#F4E6DF] text-[#7B4A37]',
      icon: <PillOutlineIcon className="w-5 h-5" />,
    };
  }
  if (record.kind === 'notebook_photo') {
    return {
      bgClass: 'bg-[#E3ECE8] text-[#3B5C51]',
      icon: <span className="font-bold text-sm">📷</span>,
    };
  }
  return {
    bgClass: 'bg-[#F4E6DF] text-[#7B4A37]',
    icon: <Smile className="w-5 h-5" aria-hidden="true" />,
  };
}

export const PatientMobileApp: React.FC<PatientMobileAppProps> = ({
  embedded = false,
}) => {
  const [searchParams] = useSearchParams();
  const paramPatientId = searchParams.get('p') || searchParams.get('patientId') || undefined;
  const [storeVersion, setStoreVersion] = useState(0);
  const [refreshNotice, setRefreshNotice] = useState<string | null>(null);

  const currentPatient = useMemo(() => {
    const store = loadDiabetesStore();
    if (paramPatientId) {
      const found = store.patients.find(
        (p: StoredDiabetesPatient) =>
          p.id === paramPatientId ||
          (paramPatientId.toLowerCase().includes('carmen') &&
            (p.id.toLowerCase().includes('carmen') || p.profile.name.toLowerCase().includes('carmen')))
      );
      if (found) return found;
    }
    const active = store.patients.find((p: StoredDiabetesPatient) => p.id === store.activePatientId);
    return active || store.patients[0];
  }, [paramPatientId, storeVersion]);

  const config = useMemo(() => {
    const isCarmen = currentPatient.profile.name.includes('Carmen');
    const doctorMeds = currentPatient.treatment && currentPatient.treatment.medications && currentPatient.treatment.medications.length > 0
      ? currentPatient.treatment.medications.map((m: { id?: string; name: string; dose: string; schedule: string }, idx: number) => ({
          id: m.id || `med-doc-${idx}`,
          name: m.name,
          dose: `${m.dose}${m.schedule ? ` · ${m.schedule.toLowerCase()}` : ''}`,
          slotLabel: m.schedule || 'Geral',
          takenByDefault: false,
        }))
      : PATIENT_MOBILE_CONFIG.dailyMedications;

    const doctorInsulins = currentPatient.treatment && currentPatient.treatment.insulins && currentPatient.treatment.insulins.length > 0
      ? currentPatient.treatment.insulins
      : [];
    const firstIns = doctorInsulins[0];
    const parsedDose = firstIns ? parseFloat(String(firstIns.dose).replace(',', '.')) || 12 : 12;
    const doctorInsulinPlan = firstIns
      ? {
          id: firstIns.id || 'ins-custom',
          name: firstIns.type || 'NPH',
          orientedDose: parsedDose,
          slotLabel: firstIns.scheduleInApp || 'Almoço',
          scheduleTime: '12h00',
          shortSchedule: `${firstIns.scheduleInApp || 'Almoço'} · ${firstIns.type || 'NPH'} ${parsedDose} UI`,
          agreedDateDisplay: currentPatient.treatment.lastUpdatedAt || 'Hoje',
        }
      : PATIENT_MOBILE_CONFIG.insulinPlan;

    return {
      ...PATIENT_MOBILE_CONFIG,
      patientFullName: currentPatient.profile.name,
      preferredName: isCarmen ? 'Dona Carmen' : currentPatient.profile.name.split(' ')[0],
      doctorName: currentPatient.config.lastUpdatedBy || 'Dra. Carolina Ziliotto',
      doctorShortName: 'Dra. Carolina',
      caregiverName: currentPatient.config.caregiverRelation || 'Ana (filha)',
      dailyMedications: doctorMeds,
      insulinPlan: doctorInsulinPlan,
      targets: {
        glucoseBeforeMin: currentPatient.config.glucoseTargets.beforeMealMin,
        glucoseBeforeMax: currentPatient.config.glucoseTargets.beforeMealMax,
        glucoseAfterMax: currentPatient.config.glucoseTargets.afterMealMax,
        glucoseLowThreshold: currentPatient.config.glucoseTargets.lowThreshold,
        pressureSystolicMax: currentPatient.config.pressureTargets.systolicMax,
        pressureDiastolicMax: currentPatient.config.pressureTargets.diastolicMax,
      },
    };
  }, [currentPatient]);

  const [records, setRecords] = useState<PatientAppRecord[]>(() => {
    return currentPatient.patientAppRecords && currentPatient.patientAppRecords.length > 0
      ? currentPatient.patientAppRecords
      : INITIAL_TODAY_RECORDS;
  });

  useEffect(() => {
    if (currentPatient && currentPatient.patientAppRecords) {
      setRecords(currentPatient.patientAppRecords);
    }
  }, [currentPatient]);

  const handleForceRefresh = () => {
    setStoreVersion((v) => v + 1);
    setRefreshNotice('Dados atualizados com sucesso do painel da médica!');
    setTimeout(() => setRefreshNotice(null), 3500);
  };

  useEffect(() => {
    const handleSync = () => {
      setStoreVersion((v) => v + 1);
    };
    window.addEventListener('omp_diabetes_sync_event', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('omp_diabetes_sync_event', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);
  const [activeTab, setActiveTab] = useState<MobileTabId>('hoje');
  const [activeSheet, setActiveSheet] = useState<ActiveSheetType>(null);
  const [editingRecord, setEditingRecord] = useState<PatientAppRecord | null>(null);
  const [recorderType, setRecorderType] = useState<RecorderType>('paciente');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechNotice, setSpeechNotice] = useState<string | null>(null);

  const recorderName =
    recorderType === 'paciente' ? config.preferredName : config.caregiverName;

  const todayRecords = useMemo(
    () => records.filter((r) => r.dateLabel === 'Hoje'),
    [records]
  );

  const careState = useMemo(
    () => computeHomeCareState(records, config),
    [records, config]
  );

  const upcomingItems = useMemo(() => {
    const list: Array<{ id: string; title: string; scheduledTime: string; countdown: string }> = [];

    const takenMedNames = new Set<string>();
    todayRecords.forEach((r) => {
      if (r.kind === 'medication') {
        (r.medicationsTaken || []).forEach((name) => takenMedNames.add(name.toLowerCase()));
        if (r.medicationName) takenMedNames.add(r.medicationName.toLowerCase());
      }
    });

    config.dailyMedications.forEach((med, idx) => {
      const medNameLower = med.name.toLowerCase().trim();
      const isTaken = Array.from(takenMedNames).some((t) => {
        const tLower = t.trim();
        return tLower.includes(medNameLower) || medNameLower.includes(tLower);
      });
      if (!isTaken) {
        const doseClean = med.dose.toLowerCase().includes(med.slotLabel.toLowerCase())
          ? med.dose
          : `${med.dose} · ${med.slotLabel}`;
        list.push({
          id: `upcoming-med-${med.id || idx}`,
          title: `${med.name} ${doseClean}`,
          scheduledTime: med.slotLabel || 'Horário programado',
          countdown: 'Sem registro ainda',
        });
      }
    });

    const hasLunchInsulin = todayRecords.some((r) => r.kind === 'insulin');
    if (!hasLunchInsulin && config.insulinPlan) {
      list.push({
        id: 'upcoming-insulin',
        title: `${config.insulinPlan.name} ${config.insulinPlan.orientedDose} UI · ${config.insulinPlan.slotLabel}`,
        scheduledTime: config.insulinPlan.scheduleTime || '12h00',
        countdown: 'Sem registro ainda',
      });
    }

    const hasBeforeLunchGlucose = todayRecords.some(
      (r) => r.kind === 'glucose' && r.moment === 'antes_almoco'
    );
    const hasAfterLunchGlucose = todayRecords.some(
      (r) => r.kind === 'glucose' && r.moment === 'depois_almoco'
    );
    const hasBeforeDinnerPressure = todayRecords.some(
      (r) => r.kind === 'pressure' && r.periodLabel.toLowerCase().includes('jantar')
    );

    if (!hasBeforeLunchGlucose && currentPatient.config.activeMoments.includes('antes_almoco')) {
      list.push({
        id: 'glic_antes_almoco',
        title: 'Glicemia antes do almoço',
        scheduledTime: '11h30',
        countdown: 'Sem registro ainda',
      });
    }
    if (!hasAfterLunchGlucose && currentPatient.config.activeMoments.includes('depois_almoco')) {
      list.push({
        id: 'glic_depois_almoco',
        title: 'Glicemia depois do almoço',
        scheduledTime: '13h30',
        countdown: 'Sem registro ainda',
      });
    }
    if (!hasBeforeDinnerPressure && currentPatient.config.pressureFrequency !== 'nao_acompanhar') {
      list.push({
        id: 'pressao_jantar',
        title: 'Pressão arterial',
        scheduledTime: '18h30',
        countdown: 'Sem registro ainda',
      });
    }
    return list;
  }, [todayRecords, config, currentPatient]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const buildCurrentScreenSpeech = (): string => {
    if (activeTab === 'hoje') {
      return buildHomeSpeechText(config, careState, records, recorderName);
    }
    if (activeTab === 'historico') {
      return `Tela Histórico. Seus registros anteriores. Hoje há ${todayRecords.length} registros salvos.`;
    }
    if (activeTab === 'consulta') {
      return 'Tela Consulta. Em breve.';
    }
    return 'Tela Perfil. Em breve.';
  };

  const handleToggleSpeak = () => {
    setSpeechNotice(null);
    if (isSpeaking) {
      stopSpeech();
      return;
    }

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechNotice('Leitura em voz alta não disponível neste navegador.');
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(buildCurrentScreenSpeech());
    utterance.lang = 'pt-BR';
    utterance.rate = 0.95;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  const handleToggleRecorder = () => {
    setRecorderType((prev) => (prev === 'paciente' ? 'cuidador' : 'paciente'));
  };

  const closeSheet = () => {
    setActiveSheet(null);
    setEditingRecord(null);
  };

  const upsertRecord = (nextRecord: PatientAppRecord) => {
    addPatientRecordFromMobile(currentPatient.id, nextRecord);
    setRecords((prev) => {
      const exists = prev.some((r) => r.id === nextRecord.id);
      if (exists) {
        return prev.map((r) => (r.id === nextRecord.id ? nextRecord : r));
      }
      return [nextRecord, ...prev];
    });
    closeSheet();
  };

  const upsertMultipleRecords = (nextRecords: MedicationPatientRecord[]) => {
    nextRecords.forEach((r) => addPatientRecordFromMobile(currentPatient.id, r));
    setRecords((prev) => {
      let updated = [...prev];
      nextRecords.forEach((nextRec) => {
        const idx = updated.findIndex((r) => r.id === nextRec.id);
        if (idx >= 0) {
          updated[idx] = nextRec;
        } else {
          updated = [nextRec, ...updated];
        }
      });
      return updated;
    });
    closeSheet();
  };

  const openEditRecord = (record: PatientAppRecord) => {
    setEditingRecord(record);
    if (record.kind === 'glucose') setActiveSheet('glucose');
    else if (record.kind === 'pressure') setActiveSheet('pressure');
    else if (record.kind === 'insulin') setActiveSheet('insulin');
    else if (record.kind === 'medication') {
      setActiveSheet(record.isExtra ? 'extra_medication' : 'medications');
    } else {
      setActiveSheet('how_i_feel');
    }
  };

  const allCareCards: Array<{
    id: HomeCareCardId;
    enabled: boolean;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    tintClass: string;
    onOpen: () => void;
  }> = [
    {
      id: 'glucose',
      enabled: config.enabledCareModules.glucose,
      title: 'Medir glicemia',
      subtitle: careState.glucoseSubtitle,
      icon: <DropletOutlineIcon className="w-6 h-6" />,
      tintClass: 'bg-[#E5ECEF] text-[#0F3A45]',
      onOpen: () => {
        setEditingRecord(null);
        setActiveSheet('glucose');
      },
    },
    {
      id: 'pressure',
      enabled: config.enabledCareModules.pressure,
      title: 'Medir pressão',
      subtitle: careState.pressureSubtitle,
      icon: <PulseOutlineIcon className="w-6 h-6" />,
      tintClass: 'bg-[#E3ECE8] text-[#3B5C51]',
      onOpen: () => {
        setEditingRecord(null);
        setActiveSheet('pressure');
      },
    },
    {
      id: 'insulin',
      enabled: config.enabledCareModules.insulin,
      title: 'Insulina',
      subtitle: careState.insulinSubtitle,
      icon: <SyringeOutlineIcon className="w-6 h-6" />,
      tintClass: 'bg-[#E5ECEF] text-[#0F3A45]',
      onOpen: () => {
        setEditingRecord(null);
        setActiveSheet('insulin');
      },
    },
    {
      id: 'medications',
      enabled: config.enabledCareModules.medications,
      title: 'Remédios',
      subtitle: careState.medicationsSubtitle,
      icon: <PillOutlineIcon className="w-6 h-6" />,
      tintClass: 'bg-[#F4E6DF] text-[#7B4A37]',
      onOpen: () => {
        setEditingRecord(null);
        setActiveSheet('medications');
      },
    },
  ];
  const careCards = allCareCards.filter((c) => c.enabled);

  const handleSelectTab = (tab: MobileTabId) => {
    stopSpeech();
    setActiveTab(tab);
  };

  // On real mobile viewports (<640px), lock to the visible viewport height (100dvh)
  // so the floating bottom navigation bar is never cut off; keep 390x844 mockup frame on desktop.
  const frameClassName = embedded
    ? 'w-full h-full bg-[#F3F2EE] text-[#172A30] font-dm flex flex-col relative overflow-hidden select-none'
    : 'w-full h-[100dvh] max-w-[430px] sm:w-[390px] sm:h-[844px] bg-[#F3F2EE] text-[#172A30] font-dm flex flex-col relative overflow-hidden select-none shrink-0 sm:rounded-[34px] sm:shadow-xl sm:border-[3px] sm:border-[#172A30]';

  return (
    <div className={frameClassName}>
      {/* Topo com logo oficial O Meu Paciente, nome da médica em 2 linhas e botão Ouvir */}
      <PatientTopBar
        doctorName={config.doctorName}
        isSpeaking={isSpeaking}
        onToggleSpeak={handleToggleSpeak}
      />

      {speechNotice && (
        <div className="px-4 pb-1 shrink-0">
          <p className="text-[14px] font-dm text-[#586870] bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] px-3 py-1.5">
            {speechNotice}
          </p>
        </div>
      )}

      {/* Área principal rolável */}
      <main className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        {activeTab === 'hoje' && (
          <div className="px-4 pt-2 pb-32">
            {refreshNotice && (
              <div className="mb-3 bg-[#E9F1EC] border border-[#C6D9CE] rounded-xl p-3 text-[13px] font-medium text-[#172A30]">
                {refreshNotice}
              </div>
            )}

            {/* Banner de Sincronização ao Consultório + Botão Atualizar e Baixar */}
            <div className="mb-3.5 bg-[#EAEFEA] border border-[#C6D8CC] rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-2 shadow-2xs">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full bg-[#3B5C51] animate-pulse shrink-0" />
                <span className="text-xs font-dm text-[#1E453A] truncate">
                  Conectado à <strong>Dra. Carolina</strong>
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleForceRefresh}
                  className="px-3 py-1.5 rounded-xl bg-[#0F3A45] hover:bg-[#174E5C] text-white text-[12px] font-bold font-jakarta transition-colors cursor-pointer"
                  title="Verificar se há novos registros de medicamentos ou planos de tratamento"
                >
                  Forçar atualização
                </button>
                <PWAInstallButton variant="compact" label="Baixar" />
              </div>
            </div>

            {/* Saudação + data e horário */}
            <div>
              <h1 className="text-[27px] font-bold font-jakarta text-[#0F3A45] tracking-[-0.02em] leading-[1.15]">
                {config.greetingPrefix}, {config.preferredName}!
              </h1>
              <p className="text-[15px] font-dm text-[#586870] mt-1">
                {config.dateDisplay} · {config.currentTimeDisplay}
              </p>
            </div>

            {/* Quem está registrando + botão Trocar */}
            <div className="mt-3 flex items-center gap-2.5 flex-wrap">
              <span className="text-[14px] font-dm text-[#586870]">
                Registrando como:{' '}
                <strong className="font-bold text-[#3B5C51]">{recorderName}</strong>
              </span>
              <button
                type="button"
                onClick={handleToggleRecorder}
                className="min-h-[44px] px-4 rounded-full bg-[#FBFBF9] border border-[#E0DFDA] text-[14px] font-bold font-jakarta text-[#0F3A45] active:bg-[#EBEAE5] transition-colors cursor-pointer"
              >
                Trocar
              </button>
            </div>

            {/* Título da grade */}
            <h2 className="text-[19px] font-bold font-jakarta text-[#0F3A45] mt-5 mb-3">
              Nosso plano para hoje é:
            </h2>

            {/* Grade 2×2 de cuidados */}
            <div className="grid grid-cols-2 gap-3">
              {careCards.map((card) => {
                const isNext = card.id === careState.nextCardId;
                return (
                  <button
                    key={card.id}
                    type="button"
                    onClick={card.onOpen}
                    className={`min-h-[156px] rounded-[24px] p-4 flex flex-col justify-between text-left transition-colors cursor-pointer shadow-[0_2px_8px_rgba(15,58,69,0.03)] ${
                      isNext
                        ? 'bg-[#0F3A45] text-[#FBFBF9] active:bg-[#2A6478]'
                        : 'bg-[#FBFBF9] text-[#172A30] border border-[#E0DFDA]/60 active:bg-[#EBEAE5]'
                    }`}
                  >
                    <div className="w-full flex items-start justify-between gap-2">
                      <div
                        className={`w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0 ${
                          isNext ? 'bg-white/14 text-[#FBFBF9]' : card.tintClass
                        }`}
                      >
                        {card.icon}
                      </div>

                      {isNext && (
                        <span className="px-2.5 py-1 rounded-full bg-[#F3F2EE] text-[#0F3A45] text-[14px] font-bold font-jakarta leading-none">
                          Próximo
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5 pt-2.5">
                      <div
                        className={`text-[17px] font-bold font-jakarta leading-snug ${
                          isNext ? 'text-[#FBFBF9]' : 'text-[#0F3A45]'
                        }`}
                      >
                        {card.title}
                      </div>
                      <div
                        className={`text-[14px] font-dm leading-snug ${
                          isNext ? 'text-[#D6E1E4]' : 'text-[#586870]'
                        }`}
                      >
                        {card.subtitle}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Hoje já: lista de registros do dia com contador e status */}
            <section
              aria-label="Registros de hoje"
              className="mt-3.5 bg-[#FBFBF9] border border-[#E0DFDA]/60 rounded-[24px] p-4 shadow-[0_2px_8px_rgba(15,58,69,0.03)]"
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <h3 className="text-[18px] font-bold font-jakarta text-[#0F3A45]">
                  Hoje já
                </h3>
                <span className="text-[14px] font-dm text-[#586870] tabular-nums">
                  {todayRecords.length}{' '}
                  {todayRecords.length === 1 ? 'registro' : 'registros'}
                </span>
              </div>

              <div className="divide-y divide-[#EBEAE5]">
                {todayRecords.map((rec) => {
                  const display = formatRecordCardDisplay(rec);
                  const iconInfo = getRecordIconDisplay(rec);
                  return (
                    <button
                      key={rec.id}
                      type="button"
                      onClick={() => openEditRecord(rec)}
                      aria-label={`${display.title}, ${display.subtitle}. Toque para corrigir.`}
                      className="w-full min-h-[60px] py-2.5 flex items-center justify-between gap-2.5 text-left active:bg-[#F3F2EE] rounded-[12px] transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${iconInfo.bgClass}`}
                          aria-hidden="true"
                        >
                          {iconInfo.icon}
                        </span>
                        <div className="min-w-0">
                          <div className="text-[15px] font-bold font-jakarta text-[#172A30] leading-snug truncate">
                            {display.title}
                          </div>
                          <div className="text-[14px] font-dm text-[#586870] leading-snug truncate">
                            {display.subtitle}
                          </div>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 text-[14px] font-bold font-jakarta text-[#3B5C51] shrink-0">
                        <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                        <span>{display.statusText}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Ainda hoje: lista das próximas tarefas planejadas pela médica */}
            {upcomingItems.length > 0 && (
              <section
                aria-label="Tarefas restantes de hoje"
                className="mt-3.5 bg-[#FFFFFF] border border-[#E0DFDA]/70 rounded-[24px] p-4 shadow-[0_2px_8px_rgba(15,58,69,0.03)]"
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-[17px] font-bold font-jakarta text-[#0F3A45]">
                    Ainda hoje
                  </h3>
                  <span className="text-[13px] font-dm text-[#586870]">
                    Planejado pela médica
                  </span>
                </div>

                <div className="divide-y divide-[#EFEEEA]">
                  {upcomingItems.map((item) => (
                    <div
                      key={item.id}
                      className="py-3 flex items-center justify-between gap-3 text-left"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className="w-9 h-9 rounded-[12px] bg-[#F3F2EE] text-[#586870] flex items-center justify-center shrink-0"
                          aria-hidden="true"
                        >
                          <Clock className="w-4 h-4 stroke-[2]" />
                        </span>
                        <div className="min-w-0">
                          <div className="text-[15px] font-bold font-jakarta text-[#172A30] leading-snug truncate">
                            {item.title}
                          </div>
                          <div className="text-[13px] font-dm text-[#586870] leading-snug">
                            {item.scheduledTime}
                          </div>
                        </div>
                      </div>

                      <span className="text-[13px] font-bold font-dm text-[#586870] whitespace-nowrap shrink-0">
                        {item.countdown}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {activeTab === 'historico' && (
          <ComoEstouTab
            config={config}
            records={records}
            onEditRecord={openEditRecord}
          />
        )}

        {activeTab === 'consulta' && (
          <ConsultaTab config={config} treatment={currentPatient.treatment} />
        )}

        {activeTab === 'perfil' && <PerfilTab config={config} />}
      </main>

      {/* Menu inferior flutuante em pílula: Hoje | Histórico | + Registrar | Consulta | Perfil */}
      <div className="absolute bottom-0 left-0 right-0 px-3 pt-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-3 pointer-events-none z-20">
        <nav
          aria-label="Navegação principal"
          className="pointer-events-auto bg-[#FBFBF9] border border-[#E0DFDA]/90 rounded-[28px] shadow-[0_8px_24px_rgba(15,58,69,0.12)] px-1.5 py-2 grid grid-cols-5 items-center"
        >
          <button
            type="button"
            onClick={() => handleSelectTab('hoje')}
            aria-current={activeTab === 'hoje' ? 'page' : undefined}
            className={`min-h-[54px] px-1 py-1.5 rounded-[20px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'hoje'
                ? 'bg-[#E5ECEF] text-[#0F3A45]'
                : 'text-[#586870] active:bg-[#F3F2EE]'
            }`}
          >
            <Home className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span
              className={`text-[14px] leading-none font-dm ${
                activeTab === 'hoje' ? 'font-bold text-[#0F3A45]' : 'font-medium'
              }`}
            >
              Hoje
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('historico')}
            aria-current={activeTab === 'historico' ? 'page' : undefined}
            className={`min-h-[54px] px-1 py-1.5 rounded-[20px] flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
              activeTab === 'historico'
                ? 'bg-[#E5ECEF] text-[#0F3A45]'
                : 'text-[#586870] active:bg-[#F3F2EE]'
            }`}
          >
            <TrendingUp className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span
              className={`text-[14px] leading-[1.08] font-dm text-center ${
                activeTab === 'historico' ? 'font-bold text-[#0F3A45]' : 'font-medium'
              }`}
            >
              Histórico
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingRecord(null);
              setActiveSheet('register_menu');
            }}
            className="min-h-[54px] flex flex-col items-center justify-end pb-0.5 gap-1 cursor-pointer"
          >
            <span className="w-[52px] h-[52px] -mt-[24px] rounded-full bg-[#0F3A45] active:bg-[#2A6478] text-[#FBFBF9] border-[3px] border-[#FBFBF9] shadow-[0_6px_14px_rgba(15,58,69,0.22)] flex items-center justify-center shrink-0">
              <Plus className="w-7 h-7 stroke-[2.4]" aria-hidden="true" />
            </span>
            <span className="text-[14px] leading-none font-bold font-jakarta text-[#0F3A45]">
              Registrar
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('consulta')}
            aria-current={activeTab === 'consulta' ? 'page' : undefined}
            className={`min-h-[54px] px-1 py-1.5 rounded-[20px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'consulta'
                ? 'bg-[#E5ECEF] text-[#0F3A45]'
                : 'text-[#586870] active:bg-[#F3F2EE]'
            }`}
          >
            <ClipboardList className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span
              className={`text-[14px] leading-none font-dm ${
                activeTab === 'consulta' ? 'font-bold text-[#0F3A45]' : 'font-medium'
              }`}
            >
              Consulta
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleSelectTab('perfil')}
            aria-current={activeTab === 'perfil' ? 'page' : undefined}
            className={`min-h-[54px] px-1 py-1.5 rounded-[20px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'perfil'
                ? 'bg-[#E5ECEF] text-[#0F3A45]'
                : 'text-[#586870] active:bg-[#F3F2EE]'
            }`}
          >
            <User className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span
              className={`text-[14px] leading-none font-dm ${
                activeTab === 'perfil' ? 'font-bold text-[#0F3A45]' : 'font-medium'
              }`}
            >
              Perfil
            </span>
          </button>
        </nav>
      </div>

      {/* Janelas que sobem de baixo (Bottom Sheets) */}
      {activeSheet === 'register_menu' && (
        <RegisterMenuSheet
          onClose={closeSheet}
          onSelectGlucose={() => setActiveSheet('glucose')}
          onSelectPressure={() => setActiveSheet('pressure')}
          onSelectHowIFeel={() => setActiveSheet('how_i_feel')}
          onSelectExtraMedication={() => setActiveSheet('extra_medication')}
          onSelectNotebookPhoto={() => setActiveSheet('notebook_photo')}
        />
      )}

      {activeSheet === 'notebook_photo' && (
        <NotebookPhotoSheet
          recorderType={recorderType}
          recorderName={recorderName}
          onClose={closeSheet}
          onSave={upsertRecord}
        />
      )}

      {activeSheet === 'glucose' && (
        <GlucoseSheet
          targets={config.targets}
          defaultMoment={careState.suggestedGlucoseMoment}
          recorderType={recorderType}
          recorderName={recorderName}
          editingRecord={
            editingRecord?.kind === 'glucose'
              ? (editingRecord as GlucosePatientRecord)
              : null
          }
          onClose={closeSheet}
          onSave={upsertRecord}
        />
      )}

      {activeSheet === 'pressure' && (
        <PressureSheet
          targets={config.targets}
          recorderType={recorderType}
          recorderName={recorderName}
          editingRecord={
            editingRecord?.kind === 'pressure'
              ? (editingRecord as PressurePatientRecord)
              : null
          }
          onClose={closeSheet}
          onSave={upsertRecord}
        />
      )}

      {activeSheet === 'insulin' && (
        <InsulinSheet
          plan={config.insulinPlan}
          doctorShortName={config.doctorShortName}
          latestInsulinToday={careState.latestInsulinToday}
          recorderType={recorderType}
          recorderName={recorderName}
          editingRecord={
            editingRecord?.kind === 'insulin'
              ? (editingRecord as InsulinPatientRecord)
              : null
          }
          onClose={closeSheet}
          onSave={upsertRecord}
        />
      )}

      {activeSheet === 'medications' && (
        <MedicationsSheet
          medications={config.dailyMedications}
          todayRecords={todayRecords}
          recorderType={recorderType}
          recorderName={recorderName}
          editingRecord={
            editingRecord?.kind === 'medication' && !editingRecord.isExtra
              ? (editingRecord as MedicationPatientRecord)
              : null
          }
          onClose={closeSheet}
          onSaveMultiple={upsertMultipleRecords}
        />
      )}

      {activeSheet === 'extra_medication' && (
        <ExtraMedicationSheet
          recorderType={recorderType}
          recorderName={recorderName}
          editingRecord={
            editingRecord?.kind === 'medication' && editingRecord.isExtra
              ? (editingRecord as MedicationPatientRecord)
              : null
          }
          onClose={closeSheet}
          onSave={upsertRecord}
        />
      )}

      {activeSheet === 'how_i_feel' && (
        <HowIFeelSheet
          recorderType={recorderType}
          recorderName={recorderName}
          editingRecord={
            editingRecord?.kind === 'symptom_only'
              ? (editingRecord as SymptomOnlyPatientRecord)
              : null
          }
          onClose={closeSheet}
          onSave={upsertRecord}
        />
      )}
    </div>
  );
};
