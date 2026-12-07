import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowLeft,
  FileText,
  Copy,
  Check,
  Eye,
  AlertTriangle,
  Pill,
  Paperclip,
  UserCheck,
  RotateCw,
  Archive,
  ArchiveRestore,
  Trash2,
  Download,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Stethoscope,
  Activity,
  Zap,
  Utensils,
  Coffee,
  HeartPulse,
  Target,
  Sparkles,
  Info,
  X,
} from 'lucide-react';
import { Doctor, FullPatientRecord, AttachedExam } from '../../types/patient';
import { ExamPreviewModal } from '../modals/ExamPreviewModal';
import { EfcaEvaluationView } from './EfcaEvaluationView';
import { calcularEfca } from '../../lib/efca';
import { AppDiabetesView } from './diabetes/AppDiabetesView';
import {
  DIABETES_PATIENT_PROFILE,
  INITIAL_DIABETES_CONFIG,
  MOCK_GLUCOSE_READINGS,
  MOCK_PRESSURE_READINGS,
} from '../../data/diabetesMockData';
import {
  computeAttentionSignals,
  computeGlucoseSummary,
  computePressureSummary,
  filterByDateRange,
  getPeriodBounds,
} from '../../lib/diabetesCalculations';
import {
  HELENA_SECTIONS_DATA,
  DetailedSectionConfig,
} from '../../data/mockData';
import { EscalasComparisonView } from './EscalasComparisonView';

interface PatientFichaViewProps {
  record: FullPatientRecord;
  submissionHistory?: FullPatientRecord[];
  onSelectHistoryRecord?: (record: FullPatientRecord) => void;
  doctor?: Doctor;
  initialTab?: 'resumo' | 'completas' | 'avaliacoes' | 'diabetes';
  onBack: () => void;
  onOpenPdfModal?: () => void;
  onToggleViewed: () => void;
  onResendRecord?: (record: FullPatientRecord) => void;
  onToggleArchiveRecord?: (recordId: string) => void;
  onDiscardRecord?: (recordId: string) => void;
}

export const PatientFichaView: React.FC<PatientFichaViewProps> = ({
  record,
  submissionHistory,
  onSelectHistoryRecord,
  doctor: _doctor,
  initialTab = 'resumo',
  onBack,
  onOpenPdfModal: _onOpenPdfModal,
  onToggleViewed,
  onResendRecord,
  onToggleArchiveRecord,
  onDiscardRecord,
}) => {
  const [activeTab, setActiveTab] = useState<'resumo' | 'completas' | 'avaliacoes' | 'diabetes'>(initialTab);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedProntuario, setCopiedProntuario] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [selectedExam, setSelectedExam] = useState<AttachedExam | null>(null);
  const [showEscalasModal, setShowEscalasModal] = useState(false);
  const [highlightedSection, setHighlightedSection] = useState<number | null>(null);

  // Accordion state for mobile full responses
  const [openSections, setOpenSections] = useState<Record<number, boolean>>({
    1: true,
    2: true,
    3: true,
  });
  const [allOpen, setAllOpen] = useState(false);

  const sectionRefs = useRef<Record<number, HTMLDivElement | null>>({});

  const { patient, preConsulta, avaliacaoAlimentar } = record;
  const isVisualizada = preConsulta?.status === 'VISUALIZADA';
  const isArchived = Boolean(preConsulta?.archived);
  const recordKey = preConsulta?.id || patient.id;
  const inviteUrl = `https://omeupaciente.com.br/p/${preConsulta?.inviteToken || preConsulta?.id || patient.id}`;

  // Diabetes count
  const [diabetesSignalCount, setDiabetesSignalCount] = useState<number>(() => {
    const bounds = getPeriodBounds(
      'since_last_visit',
      DIABETES_PATIENT_PROFILE.referenceToday,
      DIABETES_PATIENT_PROFILE.lastVisitDate
    );
    const gCurr = filterByDateRange(MOCK_GLUCOSE_READINGS, bounds.startDate, bounds.endDate);
    const gPrev = filterByDateRange(MOCK_GLUCOSE_READINGS, bounds.prevStartDate, bounds.prevEndDate);
    const pCurr = filterByDateRange(MOCK_PRESSURE_READINGS, bounds.startDate, bounds.endDate);
    const pPrev = filterByDateRange(MOCK_PRESSURE_READINGS, bounds.prevStartDate, bounds.prevEndDate);
    const gSum = computeGlucoseSummary(gCurr, gPrev, INITIAL_DIABETES_CONFIG.glucoseTargets);
    const pSum = computePressureSummary(pCurr, pPrev, INITIAL_DIABETES_CONFIG.pressureTargets);
    return computeAttentionSignals(gSum, pSum, INITIAL_DIABETES_CONFIG).filter((s) => s.active).length;
  });

  // EFCA calculations
  const efcaRawResponses = avaliacaoAlimentar?.efcaEvaluation?.respostas ||
    avaliacaoAlimentar?.fcaEvaluation?.respostas ||
    ((avaliacaoAlimentar?.fcaEvaluation as any)?.responses?.reduce((acc: Record<number, number>, curr: any) => {
      acc[curr.questionId] = curr.value;
      return acc;
    }, {} as Record<number, number>)) || {};

  const hasEfca = Boolean(
    (avaliacaoAlimentar?.efcaEvaluation || avaliacaoAlimentar?.fcaEvaluation) &&
    Object.keys(efcaRawResponses).length > 0
  );
  const efcaCalculado = hasEfca ? calcularEfca(efcaRawResponses) : null;

  // Informant display
  const informanteDisplay = preConsulta?.geriatriaEvaluation
    ? preConsulta.geriatriaEvaluation.informante === 'O próprio paciente'
      ? 'O próprio paciente'
      : `${preConsulta.geriatriaEvaluation.acompanhanteParentesco || 'Familiar ou cuidador'}`
    : 'O próprio paciente';

  // Format date helper
  const formatDateDisplay = (dateStr?: string) => {
    if (!dateStr) return '08/10/2026';
    if (dateStr.includes('/')) return dateStr;
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return dateStr;
  };

  const handleCopyLink = () => {
    if (!preConsulta) return;
    navigator.clipboard.writeText(inviteUrl).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyProntuario = () => {
    if (!preConsulta) return;
    const medsText = preConsulta.medicationsInUse && preConsulta.medicationsInUse.length > 0
      ? preConsulta.medicationsInUse.map((m) => `${m.name} (${m.dosage} - ${m.frequency})`).join('; ')
      : 'Nenhum medicamento informado';

    const habits = preConsulta.lifestyleHabits || {
      sleep: 'Sem resposta',
      exercise: 'Sem resposta',
      bowelHabit: 'Sem resposta',
      stressLevel: 'Sem resposta',
      waterIntake: 'Sem resposta',
    };
    const habitsText = `Sono: ${habits.sleep} | Atividade física: ${habits.exercise} | Intestino: ${habits.bowelHabit} | Água: ${habits.waterIntake}`;

    const textToCopy = `[PRÉ-CONSULTA CLÍNICA — O MEU PACIENTE]
Paciente: ${patient.name} (${patient.age} anos, ${patient.gender})
Cidade: ${patient.city || 'Umuarama'}/${patient.state || 'PR'} | Profissão: ${patient.profession || 'Professora'}
Data de preenchimento: ${formatDateDisplay(preConsulta.respondedAt || preConsulta.sentAt)}
Especialidade: ${preConsulta.specialty || 'Nutrologia'}

1. O QUE BUSCA RESOLVER:
${preConsulta.primaryGoal || preConsulta.chiefComplaint || 'Sem resposta'}

2. MEDICAMENTOS EM USO:
${medsText}

3. DIAGNÓSTICOS DECLARADOS:
${preConsulta.declaredComorbidities && preConsulta.declaredComorbidities.length > 0 ? preConsulta.declaredComorbidities.join(', ') : 'Nenhum'}

4. SINTOMAS FREQUENTES:
${preConsulta.symptomsTags && preConsulta.symptomsTags.length > 0 ? preConsulta.symptomsTags.join(', ') : 'Nenhum'}

5. HÁBITOS E ROTINA:
${habitsText}

---
Exportado via O Meu Paciente.`;

    navigator.clipboard.writeText(textToCopy);
    setCopiedProntuario(true);
    setTimeout(() => setCopiedProntuario(false), 3000);
  };

  const handleDownloadPdf = () => {
    window.print();
  };

  // Switch to section in full responses tab
  const handleJumpToSection = (sectionNumber: number) => {
    setActiveTab('completas');
    setOpenSections((prev) => ({ ...prev, [sectionNumber]: true }));
    setHighlightedSection(sectionNumber);

    setTimeout(() => {
      const el = sectionRefs.current[sectionNumber];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 100);

    setTimeout(() => {
      setHighlightedSection(null);
    }, 2500);
  };

  const handleToggleAllAccordions = () => {
    const nextState = !allOpen;
    setAllOpen(nextState);
    const updated: Record<number, boolean> = {};
    for (let i = 1; i <= 15; i++) {
      updated[i] = nextState;
    }
    setOpenSections(updated);
  };

  const toggleSection = (sectionNumber: number) => {
    setOpenSections((prev) => ({
      ...prev,
      [sectionNumber]: !prev[sectionNumber],
    }));
  };

  // Structured 15 sections definition (uses HELENA_SECTIONS_DATA or dynamically generated from fullResponses)
  const sectionsToRender: DetailedSectionConfig[] =
    patient.name.includes('Helena') || !preConsulta?.fullResponses || preConsulta.fullResponses.length === 0
      ? HELENA_SECTIONS_DATA
      : Array.from(new Set(preConsulta.fullResponses.map((r) => r.sectionTitle))).map((secTitle, idx) => {
          const num = idx + 1;
          const questions = preConsulta.fullResponses
            .filter((r) => r.sectionTitle === secTitle)
            .map((q) => ({
              id: q.questionId,
              question: q.questionText,
              answer: q.answerText || '',
              isPills: q.answerText?.includes(','),
              isIndented: q.questionText.startsWith('↳'),
              hasAlert: q.answerText?.toLowerCase().includes('atenção') || q.answerText?.toLowerCase().includes('sulfa'),
            }));
          return {
            number: num,
            id: `sec-${num}`,
            title: secTitle.replace(/^\d+[\s.]*/, ''),
            hasSignal: questions.some((q) => q.hasAlert),
            questions,
          };
        });

  return (
    <div className="p-3 sm:p-5 md:p-8 max-w-7xl mx-auto space-y-5 bg-[#F3F2EE] font-dm min-h-screen text-[#172A30]">
      {/* 1. TOP BAR: Breadcrumb e Tag de Demonstração (sem botões excedentes) */}
      <div className="flex items-center justify-between gap-3 pb-2 border-b border-[#E0DFDA]">
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#586870] hover:text-[#0F3A45] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para pacientes</span>
          </button>

          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#E8EFF1] text-[#0F3A45] border border-[#CCD8D6]">
            <Info className="w-3 h-3 text-[#0F3A45]" />
            <span>Demonstração · dados fictícios</span>
          </span>
        </div>
      </div>

      {/* Page Title */}
      <h1 className="text-xl sm:text-2xl font-bold font-jakarta text-[#0F3A45]">
        Resultado de pré-consulta
      </h1>

      {/* 2. BARRA DE DESCRIÇÃO DO PACIENTE (Com ação Marcar como visualizada) */}
      <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 sm:p-6 shadow-2xs relative overflow-hidden">
        {/* Left Terracotta Vertical Accent Stripe */}
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#8A5200]" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pl-2">
          {/* Patient Details Left */}
          <div className="flex items-start sm:items-center gap-3.5 sm:gap-4">
            {/* Avatar Circle with initials */}
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-[#FAF0E6] text-[#8A5200] border border-[#EADCCE] flex items-center justify-center font-bold text-base sm:text-lg font-jakarta shrink-0">
              {patient.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </div>

            <div className="space-y-1.5">
              <h2 className="text-lg sm:text-2xl font-bold font-jakarta text-[#172A30] leading-tight">
                {patient.name}
              </h2>

              {/* Demographics Row */}
              <div className="text-xs text-[#586870] flex items-center gap-2 flex-wrap">
                <span className="font-medium text-[#172A30]">{patient.age} anos · {patient.gender}</span>
                <span>·</span>
                <span>{patient.city || 'Umuarama'}/{patient.state || 'PR'}</span>
                <span>·</span>
                <span>{patient.profession || 'Professora'}</span>
                <span>·</span>
                <span>Nasc. {formatDateDisplay(patient.birthDate)}</span>
              </div>

              {/* Badges Row */}
              <div className="flex items-center gap-2 pt-0.5 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-md bg-white border border-[#E0DFDA] text-[#586870] text-xs font-medium">
                  {preConsulta?.specialty || 'Nutrologia'}
                </span>

                {isVisualizada ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#EAEFEA] text-[#3B5C51] border border-[#D5E0D7]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3B5C51]" />
                    <span>Visualizada</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#E8EFF1] text-[#0F3A45] border border-[#CCD8D6]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F3A45]" />
                    <span>Nova · não aberta</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right side: Data de envio + Botão Marcar como visualizada na barra de descrição do paciente */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 pt-3 lg:pt-0 border-t lg:border-t-0 border-[#E0DFDA] shrink-0">
            <div className="text-left lg:text-right">
              <span className="text-xs text-[#7F8C91] block">
                Pré-consulta respondida em
              </span>
              <span className="text-sm font-bold font-jakarta text-[#172A30] block mt-0.5">
                {formatDateDisplay(preConsulta?.respondedAt || preConsulta?.sentAt)}
              </span>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onToggleViewed}
                className={`px-4 py-2 rounded-xl text-xs font-bold font-jakarta transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs w-full sm:w-auto ${
                  isVisualizada
                    ? 'bg-[#EAEFEA] text-[#3B5C51] border border-[#C6D8CC] hover:bg-[#DFE9E0]'
                    : 'bg-[#0F3A45] hover:bg-[#1A4D5B] text-white'
                }`}
              >
                <Check className="w-4 h-4 stroke-[2.5]" />
                <span>{isVisualizada ? 'Visualizada (desfazer)' : 'Marcar como visualizada'}</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadPdf}
                className="px-3 py-2 bg-white hover:bg-[#F3F2EE] text-[#172A30] border border-[#E0DFDA] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
                title="Baixar PDF"
              >
                <Download className="w-3.5 h-3.5 text-[#586870]" />
                <span className="hidden sm:inline">Baixar PDF</span>
              </button>
            </div>
          </div>
        </div>

        {/* History selector if patient has multiple submissions */}
        {submissionHistory && submissionHistory.length > 1 && onSelectHistoryRecord && (
          <div className="mt-4 pt-3 border-t border-[#E0DFDA] flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-[#586870]">Outros envios:</span>
            {submissionHistory.map((item, idx) => {
              const isSelected = item.preConsulta?.id === preConsulta?.id;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => onSelectHistoryRecord(item)}
                  className={`px-2.5 py-1 rounded-md border text-xs cursor-pointer ${
                    isSelected ? 'bg-[#0F3A45] text-white border-[#0F3A45]' : 'bg-[#F3F2EE] text-[#586870] border-[#E0DFDA]'
                  }`}
                >
                  {formatDateDisplay(item.preConsulta?.respondedAt || item.preConsulta?.sentAt)}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. TABS: Resumo | Respostas completas | Avaliações / Diabetes */}
      <div className="flex items-center gap-6 border-b border-[#E0DFDA] text-sm font-jakarta font-semibold overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveTab('resumo')}
          className={`pb-2.5 transition-all cursor-pointer relative shrink-0 ${
            activeTab === 'resumo'
              ? 'text-[#172A30] font-bold border-b-2 border-[#172A30]'
              : 'text-[#7F8C91] hover:text-[#172A30]'
          }`}
        >
          Resumo
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('completas')}
          className={`pb-2.5 transition-all cursor-pointer relative shrink-0 ${
            activeTab === 'completas'
              ? 'text-[#172A30] font-bold border-b-2 border-[#172A30]'
              : 'text-[#7F8C91] hover:text-[#172A30]'
          }`}
        >
          Respostas completas
        </button>

        {hasEfca && (
          <button
            type="button"
            onClick={() => setActiveTab('avaliacoes')}
            className={`pb-2.5 transition-all cursor-pointer relative shrink-0 ${
              activeTab === 'avaliacoes'
                ? 'text-[#172A30] font-bold border-b-2 border-[#172A30]'
                : 'text-[#7F8C91] hover:text-[#172A30]'
            }`}
          >
            Avaliações (EFCA)
          </button>
        )}

        {(record.patient.name.toLowerCase().includes('carmen') ||
          record.patient.name.toLowerCase().includes('darcy') ||
          record.preConsulta?.specialty === 'Endocrinologia' ||
          record.preConsulta?.declaredComorbidities?.some((c) => c.toLowerCase().includes('diabetes')) ||
          record.preConsulta?.medicationsInUse?.some((m) => m.name.toLowerCase().includes('insulina'))) && (
          <button
            type="button"
            onClick={() => setActiveTab('diabetes')}
            className={`pb-2.5 transition-all cursor-pointer relative shrink-0 inline-flex items-center gap-1.5 ${
              activeTab === 'diabetes'
                ? 'text-[#172A30] font-bold border-b-2 border-[#172A30]'
                : 'text-[#7F8C91] hover:text-[#172A30]'
            }`}
          >
            <span>App Diabetes</span>
            <span className="min-w-[20px] h-[20px] px-1 rounded-full bg-[#8A5200] text-white text-[11px] font-bold flex items-center justify-center">
              {diabetesSignalCount}
            </span>
          </button>
        )}
      </div>

      {/* 4. MAIN CONTENT AREA */}
      {activeTab === 'diabetes' ? (
        <AppDiabetesView onSignalCountChange={setDiabetesSignalCount} patientId={record.patient.id} />
      ) : activeTab === 'avaliacoes' && hasEfca ? (
        <EfcaEvaluationView record={record} />
      ) : activeTab === 'resumo' ? (
        /* ABA 1: RESUMO (2 Columns on Desktop, 1 Column on Mobile) */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Main Left Column (approx 65% / 8 cols) */}
          <div className="lg:col-span-8 space-y-5">
            {/* 1. Quote Box */}
            <div className="bg-[#FAF4EE] border border-[#EADCCE] rounded-2xl p-4 sm:p-5 text-[#172A30] leading-relaxed relative flex items-start gap-3 shadow-2xs">
              <span className="text-2xl sm:text-3xl font-serif text-[#8A5200] leading-none shrink-0 select-none">
                ❝
              </span>
              <p className="text-sm sm:text-base font-normal pt-0.5">
                {preConsulta?.primaryGoal ||
                  preConsulta?.chiefComplaint ||
                  'Queria voltar a ter disposição para dar aula o dia inteiro sem precisar deitar quando chego em casa.'}
              </p>
            </div>

            {/* Mobile: Sinais de atenção appears second on mobile as seen in Resumo · celular@2x.png */}
            <div className="lg:hidden space-y-5">
              {/* Sinais de Atenção Mobile */}
              <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 shadow-2xs space-y-4">
                <div className="flex items-center justify-between border-b border-[#E0DFDA] pb-3">
                  <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                    Sinais de atenção
                  </h3>
                  <span className="text-xs font-bold text-[#8A5200]">
                    3 sinais
                  </span>
                </div>

                <div className="space-y-3">
                  {/* Sinal 1 */}
                  <div className="p-3.5 rounded-xl border border-[#E0DFDA] bg-white space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#8A5200] text-white flex items-center justify-center text-xs font-bold shrink-0">
                          1
                        </span>
                        <span className="text-xs font-bold text-[#172A30]">
                          Alergia a medicamento
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#8A5200] bg-[#FEF6E9] border border-[#F2DEBA] px-2 py-0.5 rounded-full">
                        • Atenção
                      </span>
                    </div>
                    <p className="text-xs text-[#586870] pl-7">
                      Respondeu: Sim, sulfa · Sua saúde
                    </p>
                    <div className="pl-7 pt-1">
                      <button
                        type="button"
                        onClick={() => handleJumpToSection(3)}
                        className="text-xs font-medium text-[#172A30] hover:underline cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>Ver resposta</span>
                        <span>↗</span>
                      </button>
                    </div>
                  </div>

                  {/* Sinal 2 */}
                  <div className="p-3.5 rounded-xl border border-[#E0DFDA] bg-white space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#8A5200] text-white flex items-center justify-center text-xs font-bold shrink-0">
                          2
                        </span>
                        <span className="text-xs font-bold text-[#172A30]">
                          Energia no dia a dia
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#8A5200] bg-[#FEF6E9] border border-[#F2DEBA] px-2 py-0.5 rounded-full">
                        • Atenção
                      </span>
                    </div>
                    <p className="text-xs text-[#586870] pl-7">
                      Respondeu: 2 · Baixa · Energia e sono
                    </p>
                    <div className="pl-7 pt-1">
                      <button
                        type="button"
                        onClick={() => handleJumpToSection(9)}
                        className="text-xs font-medium text-[#172A30] hover:underline cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>Ver resposta</span>
                        <span>↗</span>
                      </button>
                    </div>
                  </div>

                  {/* Sinal 3 */}
                  <div className="p-3.5 rounded-xl border border-[#E0DFDA] bg-white space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-full bg-[#8A5200] text-white flex items-center justify-center text-xs font-bold shrink-0">
                          3
                        </span>
                        <span className="text-xs font-bold text-[#172A30]">
                          Proteína na alimentação
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#8A5200] bg-[#FEF6E9] border border-[#F2DEBA] px-2 py-0.5 rounded-full">
                        • Atenção
                      </span>
                    </div>
                    <p className="text-xs text-[#586870] pl-7">
                      Respondeu: Nem todos os dias · Proteína e água
                    </p>
                    <div className="pl-7 pt-1">
                      <button
                        type="button"
                        onClick={() => handleJumpToSection(11)}
                        className="text-xs font-medium text-[#172A30] hover:underline cursor-pointer inline-flex items-center gap-1"
                      >
                        <span>Ver resposta</span>
                        <span>↗</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-3 bg-[#F5F4F0] rounded-xl text-[11px] text-[#586870] leading-relaxed">
                  Cada sinal mostra só o que foi respondido, conforme as regras definidas em Configurações. Não há avaliação clínica automática.
                </div>
              </div>

              {/* Medicamentos em Uso Mobile */}
              <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 shadow-2xs space-y-3">
                <div className="flex items-center gap-2">
                  <Pill className="w-4 h-4 text-[#586870]" />
                  <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                    Medicamentos em uso
                  </h3>
                </div>

                <div className="space-y-2">
                  <span className="text-xs text-[#7F8C91] block">
                    Como a paciente escreveu
                  </span>
                  <div className="text-xs font-medium text-[#172A30] space-y-1.5">
                    {preConsulta?.medicationsInUse && preConsulta.medicationsInUse.length > 0 ? (
                      preConsulta.medicationsInUse.map((med, idx) => (
                        <div key={idx} className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-[#F8F8F6] border border-[#EBEAE5]">
                          <div>
                            <span className="font-bold text-[#172A30]">{med.name}</span>
                            <span className="text-[#586870]"> · {med.dosage}</span>
                            {med.frequency && (
                              <span className="text-[#7F8C91] block sm:inline sm:ml-1">
                                ({med.frequency})
                              </span>
                            )}
                          </div>
                          {med.name.toLowerCase().includes('insulina') && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E5ECEF] text-[#0F3A45] border border-[#CCD8D6] shrink-0">
                              Insulina
                            </span>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-[#7F8C91]">Nenhum medicamento informado</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedExam({
                        id: 'ex-receita',
                        fileName: 'receita-medicamentos.jpg',
                        fileType: 'image',
                        fileSize: '1,1 MB',
                        uploadedAt: '08/10/2026',
                        category: 'Receita',
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs text-[#0F3A45] hover:underline pt-1 cursor-pointer"
                  >
                    <span>🖼 Foto da receita enviada</span>
                  </button>
                </div>

                <div className="pt-2 border-t border-[#E0DFDA] space-y-2 text-xs">
                  <div>
                    <span className="text-[#7F8C91] block">Suplementos e vitaminas</span>
                    <span className="text-[#172A30] font-medium">Vitamina D e ômega 3</span>
                  </div>
                  <div>
                    <span className="text-[#7F8C91] block">Remédio para emagrecer</span>
                    <span className="text-[#172A30] font-medium">Não</span>
                  </div>
                  <div>
                    <span className="text-[#7F8C91] block">Reposição hormonal</span>
                    <span className="text-[#172A30] font-medium">Nunca fiz</span>
                  </div>
                </div>

                <div className="text-[11px] text-[#7F8C91] pt-1">
                  Informado pela paciente. Não é prescrição.
                </div>
              </div>
            </div>

            {/* 2. Card Saúde */}
            <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center gap-2">
                <Stethoscope className="w-4 h-4 text-[#586870]" />
                <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                  Saúde
                </h3>
              </div>

              <div className="space-y-3">
                <div>
                  <span className="text-xs text-[#586870] font-medium block mb-1.5">
                    Diagnósticos declarados
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {preConsulta?.declaredComorbidities && preConsulta.declaredComorbidities.length > 0 ? (
                      preConsulta.declaredComorbidities.map((item, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 rounded-md bg-[#EBEAE5] text-[#172A30] text-xs font-medium border border-[#E0DFDA]"
                        >
                          {item}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-[#7F8C91]">Nenhum diagnóstico declarado</span>
                    )}
                  </div>
                  <span className="text-[11px] text-[#7F8C91] block mt-1">
                    Declarados pela paciente, sem confirmação clínica.
                  </span>
                </div>

                <div className="pt-2">
                  <span className="text-xs text-[#586870] font-medium block mb-1">
                    Alergia a medicamento
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-[#172A30]">
                      Sim · Sulfa
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A5200] bg-[#FEF6E9] border border-[#F2DEBA] px-2 py-0.5 rounded-full">
                      • Atenção
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Card Sintomas */}
            <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#586870]" />
                <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                  Sintomas
                </h3>
              </div>

              <div>
                <span className="text-xs text-[#586870] font-medium block mb-2">
                  Sente com frequência
                </span>
                <div className="flex flex-wrap gap-2">
                  {preConsulta?.symptomsTags && preConsulta.symptomsTags.length > 0 ? (
                    preConsulta.symptomsTags.map((sym, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 rounded-md bg-[#EBEAE5] text-[#172A30] text-xs font-medium border border-[#E0DFDA]"
                      >
                        {sym}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#7F8C91]">Nenhum sintoma frequente relatado</span>
                  )}
                </div>
              </div>
            </div>

            {/* 4. Card Energia e sono (OPÇÃO A · ESCOLHIDA) */}
            <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#586870]" />
                  <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                    Energia e sono
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setShowEscalasModal(true)}
                  className="text-[11px] text-[#586870] hover:text-[#0F3A45] hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                  <Info className="w-3 h-3 text-[#586870]" />
                  <span>Ver 3 formas de escala</span>
                </button>
              </div>

              {/* Escala 1: Energia no dia a dia */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#586870] font-medium">Energia no dia a dia</span>
                  <span className="font-bold text-[#172A30]">Baixa 2 de 5</span>
                </div>

                {/* Barra segmentada 5 blocos (2 escuros, 3 claros) */}
                <div className="grid grid-cols-5 gap-2">
                  <div className="h-3 rounded-full bg-[#0F3A45]" />
                  <div className="h-3 rounded-full bg-[#0F3A45]" />
                  <div className="h-3 rounded-full bg-[#E0DFDA]" />
                  <div className="h-3 rounded-full bg-[#E0DFDA]" />
                  <div className="h-3 rounded-full bg-[#E0DFDA]" />
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#7F8C91]">
                  <span>1 · Muito baixa</span>
                  <span>5 · Muito boa</span>
                </div>

                <div className="pt-0.5">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A5200] bg-[#FEF6E9] border border-[#F2DEBA] px-2 py-0.5 rounded-full">
                    • Atenção
                  </span>
                </div>
              </div>

              {/* Escala 2: Qualidade do sono */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#586870] font-medium">Qualidade do sono</span>
                  <span className="font-bold text-[#172A30]">Regular 3 de 5</span>
                </div>

                {/* Barra segmentada 5 blocos (3 escuros, 2 claros) */}
                <div className="grid grid-cols-5 gap-2">
                  <div className="h-3 rounded-full bg-[#0F3A45]" />
                  <div className="h-3 rounded-full bg-[#0F3A45]" />
                  <div className="h-3 rounded-full bg-[#0F3A45]" />
                  <div className="h-3 rounded-full bg-[#E0DFDA]" />
                  <div className="h-3 rounded-full bg-[#E0DFDA]" />
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#7F8C91]">
                  <span>1 · Muito ruim</span>
                  <span>5 · Muito bom</span>
                </div>
              </div>

              <p className="text-[11px] text-[#7F8C91] pt-1">
                Escala de 1 a 5 respondida pela própria paciente, com os rótulos que ela viu no formulário. Não é medida clínica.
              </p>
            </div>

            {/* 5. Card Alimentação */}
            <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center gap-2">
                <Utensils className="w-4 h-4 text-[#586870]" />
                <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                  Alimentação
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[#7F8C91] block mb-0.5">Restrição alimentar</span>
                  <span className="text-[#172A30] font-medium">
                    Alergia ou intolerância · lactose
                  </span>
                </div>

                <div>
                  <span className="text-[#7F8C91] block mb-0.5">Intestino funciona</span>
                  <span className="text-[#172A30] font-medium">
                    A cada 2 ou 3 dias
                  </span>
                </div>

                <div>
                  <span className="text-[#7F8C91] block mb-0.5">Alimentos com proteína</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#172A30] font-medium">Nem todos os dias</span>
                    <span className="text-[11px] font-semibold text-[#8A5200] bg-[#FEF6E9] border border-[#F2DEBA] px-1.5 py-0.2 rounded-full">
                      • Atenção
                    </span>
                  </div>
                </div>

                <div>
                  <span className="text-[#7F8C91] block mb-0.5">Água por dia</span>
                  <span className="text-[#172A30] font-medium">
                    Menos de 1 litro
                  </span>
                </div>
              </div>
            </div>

            {/* 6. Card Hábitos */}
            <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-4">
              <div className="flex items-center gap-2">
                <Coffee className="w-4 h-4 text-[#586870]" />
                <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                  Hábitos
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[#7F8C91] block mb-0.5">Bebida alcoólica</span>
                  <span className="text-[#172A30] font-medium">Ocasionalmente</span>
                </div>
                <div>
                  <span className="text-[#7F8C91] block mb-0.5">Fuma</span>
                  <span className="text-[#172A30] font-medium">Não</span>
                </div>
              </div>
            </div>

            {/* 7. Card Atividade física */}
            <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3">
              <div className="flex items-center gap-2">
                <HeartPulse className="w-4 h-4 text-[#586870]" />
                <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                  Atividade física
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <span className="text-[#172A30] font-semibold block">
                  Sim · 1 a 2 vezes por semana
                </span>
                <div className="flex flex-wrap gap-2">
                  <span className="px-3 py-1 rounded-md bg-[#EBEAE5] text-[#172A30] text-xs font-medium border border-[#E0DFDA]">
                    Caminhada
                  </span>
                  <span className="px-3 py-1 rounded-md bg-[#EBEAE5] text-[#172A30] text-xs font-medium border border-[#E0DFDA]">
                    Pilates ou yoga
                  </span>
                </div>
              </div>
            </div>

            {/* 8. Card Exames */}
            <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#586870]" />
                <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                  Exames
                </h3>
              </div>

              <div className="space-y-2 text-xs">
                <div>
                  <span className="text-[#7F8C91] block mb-0.5">Tem exames dos últimos 6 meses</span>
                  <span className="text-[#172A30] font-medium">
                    Sim · "Hemograma, TSH e glicemia em agosto"
                  </span>
                </div>

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedExam({
                        id: 'ex-exames-doc',
                        fileName: 'exames-agosto-2026.pdf',
                        fileType: 'pdf',
                        fileSize: '480 KB',
                        uploadedAt: '08/10/2026',
                        category: 'Bioquímica',
                      })
                    }
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E0DFDA] bg-[#FBFBF9] hover:bg-[#F3F2EE] text-[#172A30] text-xs font-medium cursor-pointer transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#586870]" />
                    <span>exames-agosto-2026.pdf</span>
                  </button>
                </div>
              </div>
            </div>

            {/* 9. Card O que busca com a consulta */}
            <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 sm:p-6 shadow-2xs space-y-3">
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-[#586870]" />
                <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                  O que busca com a consulta
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-md bg-[#EBEAE5] text-[#172A30] text-xs font-medium border border-[#E0DFDA]">
                  Mais energia e disposição
                </span>
                <span className="px-3 py-1 rounded-md bg-[#EBEAE5] text-[#172A30] text-xs font-medium border border-[#E0DFDA]">
                  Emagrecer
                </span>
                <span className="px-3 py-1 rounded-md bg-[#EBEAE5] text-[#172A30] text-xs font-medium border border-[#E0DFDA]">
                  Questões hormonais
                </span>
              </div>
            </div>
          </div>

          {/* Right Column (Desktop only, 4 cols) */}
          <div className="hidden lg:block lg:col-span-4 space-y-5">
            {/* 1. Sinais de atenção */}
            <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 shadow-2xs space-y-4">
              <div className="flex items-center justify-between border-b border-[#E0DFDA] pb-3">
                <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                  Sinais de atenção
                </h3>
                <span className="text-xs font-bold text-[#8A5200]">
                  3 sinais
                </span>
              </div>

              <div className="space-y-3">
                {/* Sinal 1 */}
                <div className="p-3.5 rounded-xl border border-[#E0DFDA] bg-white space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#8A5200] text-white flex items-center justify-center text-xs font-bold shrink-0">
                        1
                      </span>
                      <span className="text-xs font-bold text-[#172A30]">
                        Alergia a medicamento
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#8A5200] bg-[#FEF6E9] border border-[#F2DEBA] px-2 py-0.5 rounded-full">
                      • Atenção
                    </span>
                  </div>
                  <p className="text-xs text-[#586870] pl-7">
                    Respondeu: Sim, sulfa · Sua saúde
                  </p>
                  <div className="pl-7 pt-1">
                    <button
                      type="button"
                      onClick={() => handleJumpToSection(3)}
                      className="text-xs font-medium text-[#172A30] hover:underline cursor-pointer inline-flex items-center gap-1"
                    >
                      <span>Ver resposta</span>
                      <span>↗</span>
                    </button>
                  </div>
                </div>

                {/* Sinal 2 */}
                <div className="p-3.5 rounded-xl border border-[#E0DFDA] bg-white space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#8A5200] text-white flex items-center justify-center text-xs font-bold shrink-0">
                        2
                      </span>
                      <span className="text-xs font-bold text-[#172A30]">
                        Energia no dia a dia
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#8A5200] bg-[#FEF6E9] border border-[#F2DEBA] px-2 py-0.5 rounded-full">
                      • Atenção
                    </span>
                  </div>
                  <p className="text-xs text-[#586870] pl-7">
                    Respondeu: 2 · Baixa · Energia e sono
                  </p>
                  <div className="pl-7 pt-1">
                    <button
                      type="button"
                      onClick={() => handleJumpToSection(9)}
                      className="text-xs font-medium text-[#172A30] hover:underline cursor-pointer inline-flex items-center gap-1"
                    >
                      <span>Ver resposta</span>
                      <span>↗</span>
                    </button>
                  </div>
                </div>

                {/* Sinal 3 */}
                <div className="p-3.5 rounded-xl border border-[#E0DFDA] bg-white space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#8A5200] text-white flex items-center justify-center text-xs font-bold shrink-0">
                        3
                      </span>
                      <span className="text-xs font-bold text-[#172A30]">
                        Proteína na alimentação
                      </span>
                    </div>
                    <span className="text-[11px] font-semibold text-[#8A5200] bg-[#FEF6E9] border border-[#F2DEBA] px-2 py-0.5 rounded-full">
                      • Atenção
                    </span>
                  </div>
                  <p className="text-xs text-[#586870] pl-7">
                    Respondeu: Nem todos os dias · Proteína e água
                  </p>
                  <div className="pl-7 pt-1">
                    <button
                      type="button"
                      onClick={() => handleJumpToSection(11)}
                      className="text-xs font-medium text-[#172A30] hover:underline cursor-pointer inline-flex items-center gap-1"
                    >
                      <span>Ver resposta</span>
                      <span>↗</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[#F5F4F0] rounded-xl text-[11px] text-[#586870] leading-relaxed">
                Cada sinal mostra só o que foi respondido, conforme as regras definidas em Configurações. Não há avaliação clínica automática.
              </div>
            </div>

            {/* 2. Medicamentos em uso */}
            <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 shadow-2xs space-y-3">
              <div className="flex items-center gap-2">
                <Pill className="w-4 h-4 text-[#586870]" />
                <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                  Medicamentos em uso
                </h3>
              </div>

              <div className="space-y-2">
                <span className="text-xs text-[#7F8C91] block">
                  Como a paciente escreveu
                </span>
                <div className="text-xs font-medium text-[#172A30] space-y-1.5">
                  {preConsulta?.medicationsInUse && preConsulta.medicationsInUse.length > 0 ? (
                    preConsulta.medicationsInUse.map((med, idx) => (
                      <div key={idx} className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-[#F8F8F6] border border-[#EBEAE5]">
                        <div>
                          <span className="font-bold text-[#172A30]">{med.name}</span>
                          <span className="text-[#586870]"> · {med.dosage}</span>
                          {med.frequency && (
                            <span className="text-[#7F8C91] block sm:inline sm:ml-1">
                              ({med.frequency})
                            </span>
                          )}
                        </div>
                        {med.name.toLowerCase().includes('insulina') && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#E5ECEF] text-[#0F3A45] border border-[#CCD8D6] shrink-0">
                            Insulina
                          </span>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-[#7F8C91]">Nenhum medicamento informado</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedExam({
                      id: 'ex-receita',
                      fileName: 'receita-medicamentos.jpg',
                      fileType: 'image',
                      fileSize: '1,1 MB',
                      uploadedAt: '08/10/2026',
                      category: 'Receita',
                    })
                  }
                  className="inline-flex items-center gap-1 text-xs text-[#0F3A45] hover:underline pt-1 cursor-pointer"
                >
                  <span>🖼 Foto da receita enviada</span>
                </button>
              </div>

              <div className="pt-3 border-t border-[#E0DFDA] space-y-2.5 text-xs">
                <div>
                  <span className="text-[#7F8C91] block">Suplementos e vitaminas</span>
                  <span className="text-[#172A30] font-medium">Vitamina D e ômega 3</span>
                </div>
                <div>
                  <span className="text-[#7F8C91] block">Remédio para emagrecer</span>
                  <span className="text-[#172A30] font-medium">Não</span>
                </div>
                <div>
                  <span className="text-[#7F8C91] block">Reposição hormonal</span>
                  <span className="text-[#172A30] font-medium">Nunca fiz</span>
                </div>
              </div>

              <div className="text-[11px] text-[#7F8C91] pt-1 border-t border-[#E0DFDA]">
                Informado pela paciente. Não é prescrição.
              </div>
            </div>

            {/* 3. Arquivos enviados */}
            <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
                Arquivos enviados
              </h3>

              <div className="space-y-2">
                {/* Item 1 */}
                <div className="p-3 rounded-xl border border-[#E0DFDA] bg-white flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedExam({
                        id: 'ex-receita',
                        fileName: 'receita-medicamentos.jpg',
                        fileType: 'image',
                        fileSize: '1,1 MB',
                        uploadedAt: '08/10/2026',
                        category: 'Receita',
                      })
                    }
                    className="flex items-center gap-2.5 truncate text-left cursor-pointer group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#FAF0E6] text-[#8A5200] flex items-center justify-center shrink-0">
                      🖼
                    </div>
                    <div className="truncate">
                      <span className="text-xs font-semibold text-[#172A30] group-hover:text-[#0F3A45] truncate block">
                        receita-medicamentos....
                      </span>
                      <span className="text-[11px] text-[#7F8C91] block">
                        Medicamentos · 1,1 MB
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedExam({
                        id: 'ex-receita',
                        fileName: 'receita-medicamentos.jpg',
                        fileType: 'image',
                        fileSize: '1,1 MB',
                        uploadedAt: '08/10/2026',
                        category: 'Receita',
                      })
                    }
                    className="p-1.5 text-[#586870] hover:text-[#0F3A45] cursor-pointer"
                    title="Baixar ou visualizar"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>

                {/* Item 2 */}
                <div className="p-3 rounded-xl border border-[#E0DFDA] bg-white flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedExam({
                        id: 'ex-exames-doc',
                        fileName: 'exames-agosto-2026.pdf',
                        fileType: 'pdf',
                        fileSize: '480 KB',
                        uploadedAt: '08/10/2026',
                        category: 'Bioquímica',
                      })
                    }
                    className="flex items-center gap-2.5 truncate text-left cursor-pointer group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-[#E8EFF1] text-[#0F3A45] flex items-center justify-center shrink-0">
                      📄
                    </div>
                    <div className="truncate">
                      <span className="text-xs font-semibold text-[#172A30] group-hover:text-[#0F3A45] truncate block">
                        exames-agosto-2026.p...
                      </span>
                      <span className="text-[11px] text-[#7F8C91] block">
                        Exames · 480 KB
                      </span>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedExam({
                        id: 'ex-exames-doc',
                        fileName: 'exames-agosto-2026.pdf',
                        fileType: 'pdf',
                        fileSize: '480 KB',
                        uploadedAt: '08/10/2026',
                        category: 'Bioquímica',
                      })
                    }
                    className="p-1.5 text-[#586870] hover:text-[#0F3A45] cursor-pointer"
                    title="Baixar ou visualizar"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* ABA 2: RESPOSTAS COMPLETAS (Exact design from Resultado de pré-consulta · Respostas completas · desktop@2x.png and Respostas completas · celular@2x.png) */
        <div className="space-y-4">
          {/* Subheader info text */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-[#E0DFDA]">
            <p className="text-xs sm:text-sm text-[#586870] leading-relaxed max-w-4xl">
              Pré-consulta de Nutrologia · 15 seções · perguntas escritas como a paciente viu. Perguntas de detalhe aparecem recuadas, só quando a resposta anterior as abriu. O que ficou em branco aparece como "Sem resposta".
            </p>

            {/* Mobile Accordion Toggle All Button */}
            <div className="sm:hidden shrink-0">
              <button
                type="button"
                onClick={handleToggleAllAccordions}
                className="px-3 py-1.5 bg-white border border-[#E0DFDA] rounded-lg text-xs font-semibold text-[#172A30] cursor-pointer shadow-2xs"
              >
                {allOpen ? 'Fechar tudo' : 'Abrir tudo'}
              </button>
            </div>
          </div>

          {/* Desktop & Mobile Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Sections Column (Left 8-9 cols on desktop, 12 on mobile) */}
            <div className="lg:col-span-8 xl:col-span-9 space-y-4">
              {sectionsToRender.map((section) => {
                const isOpen = openSections[section.number] ?? false;
                const isHighlight = highlightedSection === section.number;

                return (
                  <div
                    key={section.number}
                    ref={(el) => {
                      sectionRefs.current[section.number] = el;
                    }}
                    className={`bg-white border rounded-2xl transition-all duration-300 overflow-hidden shadow-2xs ${
                      isHighlight
                        ? 'border-[#8A5200] ring-2 ring-[#8A5200]/20'
                        : 'border-[#E0DFDA]'
                    }`}
                  >
                    {/* Section Header (Clickable Accordion on Mobile, Header on Desktop) */}
                    <div
                      onClick={() => toggleSection(section.number)}
                      className="p-4 sm:p-5 flex items-center justify-between cursor-pointer sm:cursor-default bg-white select-none"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-[#0F3A45] text-white flex items-center justify-center font-bold text-xs shrink-0 font-jakarta">
                          {section.number}
                        </div>
                        <h3 className="text-sm sm:text-base font-bold font-jakarta text-[#172A30]">
                          {section.title}
                        </h3>
                        {section.hasSignal && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A5200] bg-[#FEF6E9] border border-[#F2DEBA] px-2 py-0.5 rounded-full">
                            • Sinal
                          </span>
                        )}
                      </div>

                      {/* Accordion Chevron for Mobile */}
                      <button
                        type="button"
                        aria-label="Expandir ou recolher seção"
                        className="sm:hidden p-1 text-[#586870]"
                      >
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4" />
                        ) : (
                          <ChevronDown className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {/* Section Body (Visible if open on mobile, always visible on desktop) */}
                    <div
                      className={`border-t border-[#E0DFDA] divide-y divide-[#E0DFDA] ${
                        isOpen ? 'block' : 'hidden sm:block'
                      }`}
                    >
                      {section.questions.map((q) => (
                        <div
                          key={q.id}
                          className={`p-4 sm:p-5 text-xs space-y-1.5 ${
                            q.isIndented ? 'pl-8 sm:pl-10 bg-[#FAF9F6]/60' : 'bg-white'
                          }`}
                        >
                          <div className="text-[#586870] font-normal flex items-center gap-1.5">
                            {q.isIndented && <span className="text-[#7F8C91]">↳</span>}
                            <span>{q.question}</span>
                          </div>

                          {/* Answer formatting */}
                          <div className="pt-0.5">
                            {q.isTerm ? (
                              <div className="p-3 bg-[#FAF4EE] border border-[#EADCCE] rounded-xl text-xs font-medium text-[#8A5200]">
                                {q.answer}
                              </div>
                            ) : q.isFile ? (
                              <button
                                type="button"
                                onClick={() =>
                                  setSelectedExam({
                                    id: `ex-${q.id}`,
                                    fileName: q.fileName || 'documento.pdf',
                                    fileType: q.fileType || 'pdf',
                                    fileSize: q.fileSize || '1 MB',
                                    uploadedAt: '08/10/2026',
                                    category: 'Outros',
                                  })
                                }
                                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#E0DFDA] bg-[#FBFBF9] hover:bg-[#F3F2EE] text-[#172A30] text-xs font-medium cursor-pointer transition-colors"
                              >
                                <FileText className="w-3.5 h-3.5 text-[#586870]" />
                                <span>{q.fileName || q.answer}</span>
                              </button>
                            ) : q.isPills && Array.isArray(q.answer) ? (
                              <div className="flex flex-wrap gap-2 pt-0.5">
                                {q.answer.map((item, idx) => (
                                  <span
                                    key={idx}
                                    className="px-3 py-1 rounded-md bg-[#EBEAE5] text-[#172A30] text-xs font-medium border border-[#E0DFDA]"
                                  >
                                    {item}
                                  </span>
                                ))}
                              </div>
                            ) : !q.answer || (typeof q.answer === 'string' && q.answer.trim() === '') ? (
                              <span className="text-[#7F8C91] italic font-normal">
                                Sem resposta
                              </span>
                            ) : (
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-medium text-[#172A30] whitespace-pre-line text-xs sm:text-sm">
                                  {q.answer}
                                </span>
                                {q.hasAlert && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A5200] bg-[#FEF6E9] border border-[#F2DEBA] px-2 py-0.5 rounded-full">
                                    • {q.alertLabel || 'Atenção'}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Sticky Index "Seções" (Right Column on Desktop, hidden on mobile) */}
            <div className="hidden lg:block lg:col-span-4 xl:col-span-3 sticky top-6">
              <div className="bg-white border border-[#E0DFDA] rounded-2xl p-5 shadow-2xs space-y-3">
                <h3 className="text-sm font-bold font-jakarta text-[#172A30] pb-2 border-b border-[#E0DFDA]">
                  Seções
                </h3>

                <nav className="space-y-1">
                  {sectionsToRender.map((s) => {
                    const isSelected = highlightedSection === s.number;
                    return (
                      <button
                        key={s.number}
                        type="button"
                        onClick={() => handleJumpToSection(s.number)}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#0F3A45] text-white font-semibold'
                            : 'text-[#586870] hover:text-[#172A30] hover:bg-[#F3F2EE]'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          <span className="w-4 text-center font-bold font-jakarta">{s.number}</span>
                          <span className="truncate">{s.title}</span>
                        </div>
                        {s.hasSignal && (
                          <span
                            className={`text-[10px] font-semibold px-1.5 py-0.2 rounded-full ${
                              isSelected
                                ? 'bg-white/20 text-white'
                                : 'text-[#8A5200] bg-[#FEF6E9]'
                            }`}
                          >
                            • Sinal
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. INSTITUTIONAL FOOTER */}
      <div className="pt-8 pb-4 text-center border-t border-[#E0DFDA] text-xs text-[#7F8C91] flex items-center justify-center gap-2">
        <img
          src="/brand/o-meu-paciente-marca/logo/svg/simbolo-positivo.svg"
          alt="O Meu Paciente"
          className="w-4 h-4 opacity-80"
          onError={(e) => {
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        <span className="font-dm">Tecnologia O Meu Paciente</span>
      </div>

      {/* 6. MODALS */}
      {/* Exam Preview Modal */}
      {selectedExam && (
        <ExamPreviewModal
          exam={selectedExam}
          patientName={patient.name}
          onClose={() => setSelectedExam(null)}
        />
      )}

      {/* Escalas 3 Formas Modal */}
      {showEscalasModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#F3F2EE] border border-[#E0DFDA] rounded-3xl w-full max-w-5xl shadow-2xl overflow-hidden my-auto relative">
            <div className="p-4 bg-white border-b border-[#E0DFDA] flex items-center justify-between">
              <span className="text-xs font-bold font-jakarta text-[#0F3A45]">
                Decisão de Design Clínico · Escalas Visuais
              </span>
              <button
                type="button"
                onClick={() => setShowEscalasModal(false)}
                className="p-1 rounded-lg text-[#586870] hover:bg-[#EBEAE5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 sm:p-6 overflow-y-auto max-h-[80vh]">
              <EscalasComparisonView onBack={() => setShowEscalasModal(false)} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
