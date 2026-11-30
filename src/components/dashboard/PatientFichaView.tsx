import React, { useState } from 'react';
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
  BarChart2,
  Sparkles,
  ArrowRight,
  Trash2,
  RotateCw,
  Archive,
  ArchiveRestore,
  MessageCircle,
} from 'lucide-react';
import { Doctor, FullPatientRecord, AttachedExam } from '../../types/patient';
import { ExamPreviewModal } from '../modals/ExamPreviewModal';
import { EfcaEvaluationView } from './EfcaEvaluationView';
import { calcularEfca, EFCA_QUESTIONS_CONFIG } from '../../lib/efca';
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

interface PatientFichaViewProps {
  record: FullPatientRecord;
  submissionHistory?: FullPatientRecord[];
  onSelectHistoryRecord?: (record: FullPatientRecord) => void;
  doctor?: Doctor;
  onBack: () => void;
  onOpenPdfModal?: () => void;
  onToggleViewed: () => void;
  onResendRecord?: (record: FullPatientRecord) => void;
  onToggleArchiveRecord?: (recordId: string) => void;
  onDiscardRecord?: (recordId: string) => void;
}

function formatSubmissionDate(iso?: string): string {
  if (!iso) return '—';
  const d = new Date(iso.includes('T') ? iso : `${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('pt-BR');
}

export const PatientFichaView: React.FC<PatientFichaViewProps> = ({
  record,
  submissionHistory,
  onSelectHistoryRecord,
  doctor: _doctor,
  onBack,
  onOpenPdfModal: _onOpenPdfModal,
  onToggleViewed,
  onResendRecord,
  onToggleArchiveRecord,
  onDiscardRecord,
}) => {
  const [activeTab, setActiveTab] = useState<'resumo' | 'completas' | 'avaliacoes' | 'diabetes'>('resumo');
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
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedProntuario, setCopiedProntuario] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [selectedExam, setSelectedExam] = useState<AttachedExam | null>(null);

  const { patient, preConsulta, avaliacaoAlimentar } = record;
  const isVisualizada = preConsulta?.status === 'VISUALIZADA';
  const isArchived = Boolean(preConsulta?.archived);
  const recordKey = preConsulta?.id || patient.id;
  const inviteUrl = `https://omeupaciente.com.br/p/${preConsulta?.inviteToken || preConsulta?.id || patient.id}`;

  const phoneDigits = (patient.phone || '').replace(/\D/g, '');
  const fullWhatsappPhone = phoneDigits
    ? phoneDigits.startsWith('55')
      ? phoneDigits
      : `55${phoneDigits}`
    : '';
  const whatsappText =
    preConsulta?.status === 'AGUARDANDO'
      ? `Olá, ${patient.name.split(' ')[0]}! Aqui é da equipe do ${_doctor?.name || 'consultório'}. Passando para lembrar da sua pré-consulta antes do atendimento: ${inviteUrl}`
      : `Olá, ${patient.name.split(' ')[0]}! Aqui é da equipe do ${_doctor?.name || 'consultório'}. Recebemos sua pré-consulta e queríamos alinhar com você sobre seu atendimento.`;
  const whatsappHref = fullWhatsappPhone
    ? `https://wa.me/${fullWhatsappPhone}?text=${encodeURIComponent(whatsappText)}`
    : null;

  const handleCopyLink = () => {
    if (!preConsulta) return;
    navigator.clipboard.writeText(inviteUrl).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  if (preConsulta?.status === 'AGUARDANDO') {
    return (
      <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6 bg-[#F3F2EE] font-dm min-h-screen">
        <div className="flex items-center justify-between pb-3 border-b border-[#E0DFDA] flex-wrap gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#586870] hover:text-[#0F3A45] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar para lista de pacientes</span>
          </button>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-3 py-1.5 bg-[#FBFBF9] hover:bg-[#EBEAE5] text-[#172A30] border border-[#E0DFDA] rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5 text-[#3B5C51]" /> : <Copy className="w-3.5 h-3.5 text-[#586870]" />}
              <span>{copiedLink ? 'Link copiado!' : 'Copiar link'}</span>
            </button>

            {whatsappHref && (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 bg-[#EAEFEA] hover:bg-[#DCE7DC] text-[#3B5C51] border border-[#C6D8CC] rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>
            )}

            {onResendRecord && (
              <button
                type="button"
                onClick={() => onResendRecord(record)}
                className="px-3 py-1.5 bg-[#FBFBF9] hover:bg-[#EBEAE5] text-[#172A30] border border-[#E0DFDA] rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCw className="w-3.5 h-3.5 text-[#586870]" />
                <span>Reenviar</span>
              </button>
            )}

            {onToggleArchiveRecord && (
              <button
                type="button"
                onClick={() => onToggleArchiveRecord(recordKey)}
                className="px-3 py-1.5 bg-[#FBFBF9] hover:bg-[#EBEAE5] text-[#172A30] border border-[#E0DFDA] rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {isArchived ? <ArchiveRestore className="w-3.5 h-3.5 text-[#7B4A37]" /> : <Archive className="w-3.5 h-3.5 text-[#586870]" />}
                <span>{isArchived ? 'Desarquivar' : 'Arquivar'}</span>
              </button>
            )}

            {onDiscardRecord &&
              (confirmDiscard ? (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onDiscardRecord(recordKey);
                      onBack();
                    }}
                    className="px-2.5 py-1.5 bg-[#A3302B] hover:bg-[#8B2723] text-white rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Confirmar descarte
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDiscard(false)}
                    className="px-2.5 py-1.5 bg-[#EBEAE5] hover:bg-[#E0DFDA] text-[#172A30] rounded-lg text-xs font-medium cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(true)}
                  className="px-3 py-1.5 bg-[#FBFBF9] hover:bg-[#FDF2F0] text-[#7B4A37] border border-[#E0DFDA] hover:border-[#E5C1B8] rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 text-[#7B4A37]" />
                  <span>Descartar</span>
                </button>
              ))}
          </div>
        </div>

        <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-8 max-w-2xl mx-auto text-center space-y-4 shadow-sm my-12">
          <div className="w-14 h-14 bg-[#E4ECEF] text-[#0F3A45] rounded-full flex items-center justify-center mx-auto text-2xl font-bold">
            🔒
          </div>
          <div className="space-y-1">
            <p className="text-xs font-semibold text-[#586870]">
              {patient.name} · {preConsulta.evaluationType || '1ª vez'} · {preConsulta.formName || preConsulta.specialty}
            </p>
            <h2 className="text-xl font-bold font-jakarta text-[#0F3A45]">
              Pré-consulta aguardando envio pelo paciente
            </h2>
          </div>
          <div className="w-8 h-0.5 bg-[#0F3A45] mx-auto" />
          <p className="text-sm text-[#586870] leading-relaxed">
            De acordo com a <strong>Regra S1 de Sigilo Clínico</strong>, as respostas parciais, rascunhos e exames enviados antes da conclusão não podem ser acessados pela equipe médica. O conteúdo só será revelado após o paciente preencher e clicar no botão <em>Enviar</em>.
          </p>
          {patient.phone && (
            <p className="text-xs text-[#586870]">
              WhatsApp cadastrado: <span className="font-semibold text-[#172A30]">{patient.phone}</span>
            </p>
          )}
          <div className="pt-4 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyLink}
              className="px-4 py-2.5 rounded-xl bg-[#0F3A45] text-white text-xs font-bold hover:bg-[#1A4D5B] cursor-pointer inline-flex items-center gap-1.5"
            >
              {copiedLink ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedLink ? 'Link copiado!' : 'Copiar link para enviar'}</span>
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-4 py-2.5 rounded-xl bg-[#EBEAE5] hover:bg-[#E0DFDA] text-[#172A30] text-xs font-bold cursor-pointer"
            >
              Voltar à Visão Geral
            </button>
          </div>
        </div>
      </div>
    );
  }

  // EFCA calculado dinamicamente com respostas reais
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

  // Identificação de quem preencheu
  const informanteDisplay = preConsulta?.geriatriaEvaluation
    ? preConsulta.geriatriaEvaluation.informante === 'O próprio paciente'
      ? 'O próprio paciente'
      : `${preConsulta.geriatriaEvaluation.acompanhanteParentesco || 'Familiar ou cuidador'}`
    : 'O próprio paciente';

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
    const habitsText = `Sono: ${habits.sleep} | Atividade física: ${habits.exercise} | Intestino: ${habits.bowelHabit} | Estresse: ${habits.stressLevel} | Água: ${habits.waterIntake}`;

    const textToCopy = `[PRÉ-CONSULTA CLÍNICA — O MEU PACIENTE]
Paciente: ${patient.name} (${patient.age} anos, ${patient.gender})
Preenchido por: ${informanteDisplay}
Data: ${preConsulta.respondedAt || preConsulta.sentAt || 'Hoje'}
Especialidade: ${preConsulta.specialty} ${preConsulta.evaluationType ? `(${preConsulta.evaluationType})` : ''}

1. O QUE QUER RESOLVER PRIMEIRO:
${preConsulta.primaryGoal || preConsulta.chiefComplaint || 'Sem resposta'}

2. QUEIXA DETALHADA:
${preConsulta.chiefComplaint || 'Sem resposta'}

3. MEDICAMENTOS EM USO:
${medsText}

4. DIAGNÓSTICOS & ANTECEDENTES:
${preConsulta.declaredComorbidities && preConsulta.declaredComorbidities.length > 0 ? preConsulta.declaredComorbidities.join(', ') : 'Nenhuma comorbidade relatada'}

5. HÁBITOS DE ROTINA:
${habitsText}

---
Exportado via O Meu Paciente para prontuário clínico.`;

    navigator.clipboard.writeText(textToCopy);
    setCopiedProntuario(true);
    setTimeout(() => setCopiedProntuario(false), 3000);
  };

  // Renderizador da escala de 1 a 5 (conforme manual v3.1 aprovado)
  const renderSegmentedScale = (value: number, max: number = 5) => {
    const segments = [];
    for (let i = 1; i <= max; i++) {
      const isFilled = i <= value;
      segments.push(
        <div
          key={i}
          className={`h-2.5 w-8 rounded-xs transition-colors ${
            isFilled ? 'bg-[#0F3A45]' : 'bg-[#E0DFDA]'
          }`}
        />
      );
    }
    return <div className="flex items-center gap-1.5">{segments}</div>;
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6 bg-[#F3F2EE] font-dm min-h-screen">
      {/* Top Breadcrumb & Quick Actions */}
      <div className="flex items-center justify-between pb-3 border-b border-[#E0DFDA] flex-wrap gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#586870] hover:text-[#0F3A45] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Voltar para lista de pacientes</span>
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleCopyProntuario}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold font-jakarta transition-all flex items-center gap-2 cursor-pointer shadow-xs ${
              copiedProntuario
                ? 'bg-[#3B5C51] text-white'
                : 'bg-[#0F3A45] hover:bg-[#1A4D5B] text-white'
            }`}
            title="Copia anamnese resumida pronta para colar no prontuário eletrônico"
          >
            {copiedProntuario ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                <span>Copiado para o Prontuário!</span>
              </>
            ) : (
              <>
                <FileText className="w-3.5 h-3.5 text-[#9DB2A9]" />
                <span>Copiar para Prontuário</span>
              </>
            )}
          </button>

          <button
            onClick={handleCopyLink}
            className="px-3 py-1.5 bg-[#FBFBF9] hover:bg-[#F3F2EE] text-[#586870] border border-[#E0DFDA] rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Copy className="w-3.5 h-3.5 text-[#7F8C91]" />
            <span>{copiedLink ? 'Link copiado!' : 'Copiar link'}</span>
          </button>

          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1.5 bg-[#EAEFEA] hover:bg-[#DCE7DC] text-[#3B5C51] border border-[#C6D8CC] rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 shadow-2xs"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          )}

          {onResendRecord && (
            <button
              type="button"
              onClick={() => onResendRecord(record)}
              className="px-3 py-1.5 bg-[#FBFBF9] hover:bg-[#F3F2EE] text-[#586870] border border-[#E0DFDA] rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Gerar novo link de pré-consulta"
            >
              <RotateCw className="w-3.5 h-3.5 text-[#7F8C91]" />
              <span>Reenviar</span>
            </button>
          )}

          {onToggleArchiveRecord && (
            <button
              type="button"
              onClick={() => onToggleArchiveRecord(recordKey)}
              className="px-3 py-1.5 bg-[#FBFBF9] hover:bg-[#F3F2EE] text-[#586870] border border-[#E0DFDA] rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              {isArchived ? <ArchiveRestore className="w-3.5 h-3.5 text-[#7B4A37]" /> : <Archive className="w-3.5 h-3.5 text-[#7F8C91]" />}
              <span>{isArchived ? 'Desarquivar' : 'Arquivar'}</span>
            </button>
          )}

          {onDiscardRecord &&
            (confirmDiscard ? (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    onDiscardRecord(recordKey);
                    onBack();
                  }}
                  className="px-2.5 py-1.5 bg-[#A3302B] hover:bg-[#8B2723] text-white rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Confirmar descarte
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDiscard(false)}
                  className="px-2.5 py-1.5 bg-[#EBEAE5] hover:bg-[#E0DFDA] text-[#172A30] rounded-lg text-xs font-medium cursor-pointer"
                >
                  Cancelar
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDiscard(true)}
                className="px-3 py-1.5 bg-[#FBFBF9] hover:bg-[#FDF2F0] text-[#7B4A37] border border-[#E0DFDA] hover:border-[#E5C1B8] rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                title="Descartar pré-consulta indevida ou enviada por engano"
              >
                <Trash2 className="w-3.5 h-3.5 text-[#7B4A37]" />
                <span>Descartar</span>
              </button>
            ))}
        </div>
      </div>

      {/* Patient Header Card — 45 Seconds First Fold */}
      <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-5 md:p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Initials Avatar */}
            <div className="w-13 h-13 rounded-full bg-[#0F3A45] text-white flex items-center justify-center font-bold text-lg font-jakarta shrink-0 shadow-xs">
              {patient.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
            </div>

            <div>
              <div className="flex items-center gap-2.5 flex-wrap mb-1">
                <h1 className="text-xl md:text-2xl font-bold font-jakarta text-[#172A30]">
                  {patient.name}
                </h1>

                {/* Status Badge */}
                {isVisualizada ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EAEFEA] text-[#3B5C51] border border-[#D5E0D7]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#3B5C51]"></span>
                    <span>Visualizada</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#E4ECEF] text-[#0F3A45] border border-[#CFDFE4]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0F3A45]"></span>
                    <span>Recebida</span>
                  </span>
                )}

                <span className="text-xs font-medium px-2 py-0.5 rounded-md bg-[#EBEAE5] text-[#586870]">
                  {preConsulta?.specialty} · {preConsulta?.evaluationType || '1ª vez'}
                </span>
              </div>

              {/* Informações clínicas essenciais de identificação */}
              <div className="text-xs text-[#586870] flex items-center gap-2.5 flex-wrap">
                <span className="font-medium text-[#172A30]">{patient.age} anos · {patient.gender}</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#172A30]">
                  <UserCheck className="w-3.5 h-3.5 text-[#4B6B60]" />
                  <span>Preenchido por: {informanteDisplay}</span>
                </span>
                <span>•</span>
                <span>CPF {patient.cpfMasked}</span>
                <span>•</span>
                <span className="text-[#0F3A45] font-semibold">
                  Recebida há 2 horas ({preConsulta?.receivedDisplay || 'hoje'})
                </span>
              </div>
            </div>
          </div>

          {/* Toggle Viewed Action */}
          <div>
            <button
              onClick={onToggleViewed}
              className={`px-4 py-2 rounded-xl text-xs font-semibold font-jakarta transition-all flex items-center gap-2 cursor-pointer shadow-xs ${
                isVisualizada
                  ? 'bg-[#EAEFEA] text-[#3B5C51] border border-[#D5E0D7] hover:bg-[#DFE9E0]'
                  : 'bg-[#7B4A37] text-white hover:bg-[#653C2D]'
              }`}
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>{isVisualizada ? 'Visualizada (desfazer)' : 'Marcar como visualizada'}</span>
            </button>
          </div>
        </div>

        {/* Envios anteriores do mesmo paciente (incluindo arquivados) */}
        {submissionHistory && submissionHistory.length > 1 && onSelectHistoryRecord && (
          <div className="mt-4 pt-4 border-t border-[#E0DFDA] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <span className="text-xs font-semibold text-[#586870] font-jakarta">
              Envios deste paciente ({submissionHistory.length}):
            </span>
            <div className="flex flex-wrap gap-2">
              {submissionHistory.map((item, idx) => {
                const itemId = item.preConsulta?.id || `${item.patient.id}-${idx}`;
                const currentId = preConsulta?.id || record.patient.id;
                const isSelected = itemId === currentId;
                const statusLabel = item.preConsulta?.archived
                  ? 'Arquivada'
                  : item.preConsulta?.status === 'VISUALIZADA'
                    ? 'Visualizada'
                    : item.preConsulta?.status === 'RECEBIDA'
                      ? 'Recebida'
                      : 'Aguardando';
                const dateLabel = formatSubmissionDate(
                  item.preConsulta?.respondedAt || item.preConsulta?.sentAt
                );

                return (
                  <button
                    key={itemId}
                    type="button"
                    onClick={() => onSelectHistoryRecord(item)}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-dm transition-colors cursor-pointer tabular-nums ${
                      isSelected
                        ? 'bg-[#0F3A45] text-white border-[#0F3A45] font-semibold'
                        : 'bg-[#F3F2EE] text-[#172A30] border-[#E0DFDA] hover:bg-[#EBEAE5]'
                    }`}
                  >
                    {idx === 0 ? 'Mais recente · ' : ''}
                    {dateLabel} · {statusLabel}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab Selection — Com aba Avaliações (EFCA) para pacientes aplicáveis */}
        <div className="flex items-center gap-6 mt-5 pt-3 border-t border-[#E0DFDA] text-xs font-jakarta font-semibold">
          <button
            onClick={() => setActiveTab('resumo')}
            className={`pb-2 transition-all cursor-pointer relative ${
              activeTab === 'resumo'
                ? 'text-[#0F3A45] font-bold border-b-2 border-[#7B4A37]'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            Resumo da consulta
          </button>
          <button
            onClick={() => setActiveTab('completas')}
            className={`pb-2 transition-all cursor-pointer relative ${
              activeTab === 'completas'
                ? 'text-[#0F3A45] font-bold border-b-2 border-[#7B4A37]'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            Respostas completas ({preConsulta?.fullResponses.length || 0})
          </button>
          <button
            onClick={() => setActiveTab('diabetes')}
            className={`min-h-[44px] pb-2 text-[14px] transition-all cursor-pointer relative inline-flex items-center gap-2 ${
              activeTab === 'diabetes'
                ? 'text-[#0F3A45] font-bold border-b-2 border-[#0F3A45]'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            <span>App Diabetes</span>
            <span
              className="inline-flex items-center justify-center min-w-[24px] h-[24px] px-1.5 rounded-full bg-[#7A500C] text-white text-[14px] font-bold tabular-nums"
              aria-label={`${diabetesSignalCount} sinais de atenção`}
            >
              {diabetesSignalCount}
            </span>
          </button>
          {hasEfca && (
            <button
              onClick={() => setActiveTab('avaliacoes')}
              className={`pb-2 transition-all cursor-pointer relative ${
                activeTab === 'avaliacoes'
                  ? 'text-[#0F3A45] font-bold border-b-2 border-[#7B4A37]'
                  : 'text-[#586870] hover:text-[#172A30]'
              }`}
            >
              Avaliações (1)
            </button>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      {activeTab === 'diabetes' ? (
        <AppDiabetesView onSignalCountChange={setDiabetesSignalCount} />
      ) : preConsulta ? (
        activeTab === 'resumo' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Main Left Column (8 cols) */}
            <div className="lg:col-span-8 space-y-6">
              
              {hasEfca && efcaCalculado ? (
                <div className="bg-[#FBFBF9] border-2 border-[#0F3A45] rounded-2xl p-6 md:p-7 shadow-xs space-y-5 relative overflow-hidden bg-gradient-to-br from-[#FBFBF9] via-[#FAF9F5] to-[#E8EFF1]/40">
                  {/* Header do Destaque */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E0DFDA]">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase bg-[#0F3A45] text-white shadow-2xs font-jakarta">
                        <Sparkles className="w-3.5 h-3.5 text-white" />
                        <span>Avaliação EFCA · Fenótipo Predominante</span>
                      </span>
                      <span className="text-[11px] font-bold text-[#134E5E] bg-[#E8EFF1] px-2.5 py-0.5 rounded-md border border-[#C5D5D2]">
                        16 perguntas validadas
                      </span>
                    </div>

                    <button
                      onClick={() => setActiveTab('avaliacoes')}
                      className="inline-flex items-center gap-1.5 text-xs font-bold font-jakarta text-[#0F3A45] hover:text-[#1A4D5B] hover:underline cursor-pointer transition-colors"
                    >
                      <span>Ver escala completa</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Banner Principal do Fenótipo Predominante */}
                  {(() => {
                    const topFen = efcaCalculado.scores.find((s) => s.nome === efcaCalculado.predominante) || efcaCalculado.scores[0];
                    const isEmpate = efcaCalculado.empate;
                    const maxPts = topFen ? topFen.totalMaximo : 20;
                    return (
                      <div className="bg-[#0F3A45] text-white rounded-xl p-5 md:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden">
                        <div className="space-y-1.5 z-10">
                          <div className="text-[11px] uppercase tracking-wider font-semibold text-[#9DB2A9] flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-[#9DB2A9]"></span>
                            <span>{isEmpate ? 'Fenótipos Predominantes Empatados' : 'Fenótipo Alimentar Predominante'}</span>
                          </div>
                          <h2 className="text-2xl sm:text-3xl font-extrabold font-jakarta text-white tracking-tight">
                            {efcaCalculado.predominante}
                          </h2>
                          <p className="text-xs text-[#E0DFDA] max-w-xl leading-relaxed mt-1">
                            Resultado calculado com base na soma das 16 perguntas da Escala de Fenótipos de Comportamento Alimentar (validação brasileira).
                          </p>
                        </div>

                        <div className="flex flex-col md:items-end z-10 shrink-0 gap-1.5 pt-3 md:pt-0 border-t md:border-t-0 border-[#1A4D5B]">
                          <span className="text-[11px] text-[#9DB2A9] font-medium">Pontuação no Fenótipo</span>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-4xl font-extrabold font-jakarta text-white leading-none">
                              {topFen ? topFen.soma : '—'}
                            </span>
                            <span className="text-sm text-[#9DB2A9] font-medium">de {maxPts} pts</span>
                          </div>
                          {topFen && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-[#1A4D5B] text-white border border-[#3A6B79]">
                              <BarChart2 className="w-3.5 h-3.5" />
                              <span>Classificação: {topFen.classificacao}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Quadro Resumo dos 5 Fenótipos com "X de N" e Classificações em tons petróleo */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] uppercase font-bold tracking-wider text-[#586870] font-jakarta">
                        Distribuição dos 5 Fenótipos de Comportamento Alimentar
                      </span>
                      <span className="text-[11px] text-[#7F8C91]">
                        Respondida pela paciente
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {efcaCalculado.scores.map((f) => {
                        const pct = Math.round((f.soma / f.totalMaximo) * 100);
                        return (
                          <div
                            key={f.nome}
                            className={`p-3.5 bg-white rounded-xl shadow-2xs space-y-2 border ${
                              f.classificacao === 'Alto'
                                ? 'border-2 border-[#0F3A45]'
                                : 'border-[#E0DFDA]'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#172A30] font-jakarta">{f.nome}</span>
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                                f.classificacao === 'Alto'
                                  ? 'bg-[#0F3A45] text-white'
                                  : f.classificacao === 'Médio'
                                  ? 'bg-[#2A6478] text-white'
                                  : 'bg-[#E8EFF1] text-[#134E5E] border border-[#CCD8D6]'
                              }`}>
                                {f.classificacao}
                              </span>
                            </div>
                            <div className="flex items-baseline justify-between text-xs text-[#586870]">
                              <span>{f.displaySoma}</span>
                              <span className="font-bold text-[#172A30]">{f.soma} pts</span>
                            </div>
                            <div className="w-full bg-[#EBEAE5] h-2 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full ${
                                  f.classificacao === 'Alto'
                                    ? 'bg-[#0F3A45]'
                                    : f.classificacao === 'Médio'
                                    ? 'bg-[#2A6478]'
                                    : 'bg-[#587F8B]'
                                }`}
                                style={{ width: `${Math.min(100, Math.max(5, pct))}%` }}
                              />
                            </div>
                            <div className="text-[10px] text-[#7F8C91]">
                              Baixo até {f.faixas.baixo} · Médio {f.faixas.medioMin}-{f.faixas.medioMax} · Alto {f.faixas.altoMin}+
                            </div>
                          </div>
                        );
                      })}

                      {/* Card de Navegação para Avaliações */}
                      <button
                        onClick={() => setActiveTab('avaliacoes')}
                        className="p-3.5 bg-[#0F3A45]/5 hover:bg-[#0F3A45]/10 rounded-xl border border-dashed border-[#0F3A45]/30 flex flex-col justify-center items-center text-center cursor-pointer transition-colors group"
                      >
                        <span className="text-xs font-bold text-[#0F3A45] font-jakarta group-hover:underline">
                          Ver respostas completas
                        </span>
                        <span className="text-[11px] text-[#586870] mt-0.5">
                          Aba Avaliações (16 itens Likert) &rarr;
                        </span>
                      </button>
                    </div>
                  </div>

                  {/* Se a paciente também preencheu um objetivo na pré-consulta, exibe como complemento */}
                  {preConsulta.primaryGoal && !preConsulta.primaryGoal.toLowerCase().includes('escala') && (
                    <div className="pt-3 border-t border-[#E0DFDA]">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-[#586870] block mb-1 font-jakarta">
                        Objetivo complementar relatado pela paciente
                      </span>
                      <p className="text-xs text-[#172A30] font-medium leading-relaxed bg-[#EBEAE5]/50 p-3 rounded-lg border border-[#E0DFDA]">
                        {preConsulta.primaryGoal}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                /* QUANDO NÃO HOUVER EFCA: Mantém o card original "O QUE QUER RESOLVER PRIMEIRO" */
                <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-6 shadow-2xs">
                  <span className="text-[11px] uppercase font-bold tracking-wider text-[#586870] block mb-2 font-jakarta">
                    O que quer resolver primeiro
                  </span>
                  <div className="text-lg md:text-xl font-bold font-jakarta text-[#172A30] leading-snug pl-3 border-l-4 border-[#0F3A45] py-0.5">
                    {preConsulta.primaryGoal || preConsulta.chiefComplaint || 'Sem resposta'}
                  </div>
                </div>
              )}


              {/* 2. QUEIXA DETALHADA E OBJETIVOS */}
              <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-5 shadow-2xs space-y-3">
                <span className="text-[11px] uppercase font-bold tracking-wider text-[#586870] block font-jakarta">
                  Queixa detalhada informada
                </span>
                <p className="text-sm text-[#172A30] leading-relaxed">
                  {preConsulta.chiefComplaint || 'Sem resposta'}
                </p>
              </div>

              {/* 3. DIAGNÓSTICOS DECLARADOS E ANTECEDENTES */}
              <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-5 shadow-2xs space-y-3">
                <span className="text-[11px] uppercase font-bold tracking-wider text-[#586870] block font-jakarta">
                  Diagnósticos informados pelo paciente
                </span>
                <div className="flex flex-wrap gap-2">
                  {preConsulta.declaredComorbidities && preConsulta.declaredComorbidities.length > 0 ? (
                    preConsulta.declaredComorbidities.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1.5 rounded-lg bg-[#EBEAE5] text-[#172A30] text-xs font-medium border border-[#E0DFDA]"
                      >
                        {item}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#586870]">Nenhum diagnóstico declarado</span>
                  )}
                </div>
              </div>

              {/* 4. ALERGIAS RELATADAS (Dado clínico normal, sem alarme vermelho estridente e sem escudo) */}
              <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-5 shadow-2xs space-y-2">
                <span className="text-[11px] uppercase font-bold tracking-wider text-[#586870] block font-jakarta">
                  Alergias relatadas (Dado clínico)
                </span>
                <div className="p-3 bg-[#EBEAE5]/60 rounded-lg border border-[#E0DFDA] text-xs text-[#172A30]">
                  {preConsulta.declaredComorbidities.some(c => c.toLowerCase().includes('alergia')) ? (
                    <span className="font-semibold text-[#172A30]">
                      {preConsulta.declaredComorbidities.find(c => c.toLowerCase().includes('alergia'))}
                    </span>
                  ) : (
                    <span className="text-[#586870]">Nenhuma alergia a medicamentos relatada.</span>
                  )}
                </div>
              </div>

              {/* 5. ENERGIA E SONO (Escala visual aprovada de 1 a 5 pontos) */}
              <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-5 shadow-2xs space-y-4">
                <span className="text-[11px] uppercase font-bold tracking-wider text-[#586870] block font-jakarta">
                  Energia e sono (Escala visual de 1 a 5)
                </span>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[#172A30]">Disposição e energia diária</span>
                      <span className="text-[#586870]">Baixo no fim da tarde (2 de 5)</span>
                    </div>
                    {renderSegmentedScale(2, 5)}
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[#172A30]">Qualidade do sono</span>
                      <span className="text-[#586870]">Acorda no meio da noite (3 de 5)</span>
                    </div>
                    {renderSegmentedScale(3, 5)}
                  </div>
                </div>
              </div>

              {/* 6. HÁBITOS E ROTINA */}
              <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-5 shadow-2xs space-y-3">
                <span className="text-[11px] uppercase font-bold tracking-wider text-[#586870] block font-jakarta">
                  Alimentação e rotina diária
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 bg-[#EBEAE5]/50 rounded-lg border border-[#E0DFDA]">
                    <span className="text-[10px] text-[#586870] uppercase font-bold block mb-0.5">Sono</span>
                    <span className="text-[#172A30]">{preConsulta.lifestyleHabits.sleep}</span>
                  </div>
                  <div className="p-3 bg-[#EBEAE5]/50 rounded-lg border border-[#E0DFDA]">
                    <span className="text-[10px] text-[#586870] uppercase font-bold block mb-0.5">Atividade Física</span>
                    <span className="text-[#172A30]">{preConsulta.lifestyleHabits.exercise}</span>
                  </div>
                  <div className="p-3 bg-[#EBEAE5]/50 rounded-lg border border-[#E0DFDA]">
                    <span className="text-[10px] text-[#586870] uppercase font-bold block mb-0.5">Hábito Intestinal</span>
                    <span className="text-[#172A30]">{preConsulta.lifestyleHabits.bowelHabit}</span>
                  </div>
                  <div className="p-3 bg-[#EBEAE5]/50 rounded-lg border border-[#E0DFDA]">
                    <span className="text-[10px] text-[#586870] uppercase font-bold block mb-0.5">Ingesta de Água</span>
                    <span className="text-[#172A30]">{preConsulta.lifestyleHabits.waterIntake}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Fixed Column (4 cols) — Os 4 Sinais Aprovados e Anexos */}
            <div className="lg:col-span-4 space-y-6">
              
              {/* SINAIS DE ATENÇÃO (Nível único Atenção, sem severidades) */}
              {preConsulta.alerts && preConsulta.alerts.length > 0 && (
                <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-5 shadow-2xs space-y-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-[#7A500C]" />
                    <h3 className="text-xs uppercase font-bold tracking-wider text-[#7A500C] font-jakarta">
                      Sinais de atenção (Regra clínica)
                    </h3>
                  </div>

                  <div className="space-y-2.5">
                    {preConsulta.alerts.map((alert, idx) => (
                      <div key={idx} className="p-3 rounded-lg bg-[#FEF9EE] border border-[#F5E8D0] text-xs">
                        <div className="font-semibold text-[#7A500C] font-jakarta mb-0.5">
                          {idx + 1}. {alert.title}
                        </div>
                        <p className="text-xs text-[#172A30] leading-snug">
                          {alert.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* MEDICAMENTOS EM USO (Com foto/arquivo anexado se houver) */}
              <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-5 shadow-2xs space-y-3">
                <div className="flex items-center gap-2">
                  <Pill className="w-4 h-4 text-[#0F3A45]" />
                  <h3 className="text-xs uppercase font-bold tracking-wider text-[#172A30] font-jakarta">
                    Medicamentos relatados ({preConsulta.medicationsInUse.length})
                  </h3>
                </div>
                <div className="space-y-2">
                  {preConsulta.medicationsInUse.map((med, idx) => (
                    <div key={idx} className="p-3 bg-[#EBEAE5]/40 rounded-lg border border-[#E0DFDA] text-xs">
                      <div className="font-semibold text-[#172A30] font-jakarta">
                        {med.name} <span className="font-normal text-[#586870]">({med.dosage})</span>
                      </div>
                      <div className="text-[11px] text-[#586870] mt-0.5">
                        {med.frequency}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* ARQUIVOS ANEXADOS (Fase 1: arquivos simples que o paciente vai levar) */}
              <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-5 shadow-2xs space-y-3">
                <div className="flex items-center gap-2">
                  <Paperclip className="w-4 h-4 text-[#0F3A45]" />
                  <h3 className="text-xs uppercase font-bold tracking-wider text-[#172A30] font-jakarta">
                    Arquivos anexados ({preConsulta.attachedExams.length})
                  </h3>
                </div>
                <div className="space-y-2">
                  {preConsulta.attachedExams.map((exam) => (
                    <button
                      key={exam.id}
                      onClick={() => setSelectedExam(exam)}
                      className="w-full text-left p-3 bg-[#EBEAE5]/40 hover:bg-[#EBEAE5] rounded-lg border border-[#E0DFDA] transition-colors cursor-pointer flex items-center justify-between group"
                    >
                      <div className="truncate pr-2">
                        <div className="text-xs font-medium text-[#172A30] truncate group-hover:text-[#0F3A45]">
                          {exam.fileName}
                        </div>
                        <div className="text-[10px] text-[#586870]">
                          {exam.category} · {exam.fileSize}
                        </div>
                      </div>
                      <Eye className="w-3.5 h-3.5 text-[#7F8C91] group-hover:text-[#0F3A45] shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </div>
        ) : activeTab === 'completas' ? (
          /* Aba 2: Respostas Completas */
          <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-6 shadow-2xs space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-[#E0DFDA]">
              <div>
                <h3 className="text-base font-bold font-jakarta text-[#172A30]">
                  Respostas completas do paciente
                </h3>
                <p className="text-xs text-[#586870]">
                  Texto integral respondido na pré-consulta, sem alterações automáticas
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-[#EBEAE5] text-[#172A30] border border-[#E0DFDA]">
                {preConsulta.fullResponses.length} respostas
              </span>
            </div>

            <div className="space-y-4">
              {preConsulta.fullResponses.map((item, idx) => (
                <div key={idx} className="p-4 bg-[#EBEAE5]/30 rounded-lg border border-[#E0DFDA] space-y-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-[#586870]">
                    {item.sectionTitle}
                  </div>
                  <div className="text-xs font-semibold text-[#172A30] font-jakarta">
                    {item.questionText}
                  </div>
                  <div className="text-xs text-[#172A30] bg-[#FFFFFF] p-3 rounded-lg border border-[#E0DFDA] leading-relaxed">
                    {item.answerText && item.answerText.trim() ? (
                      item.answerText
                    ) : (
                      <span className="text-[#8A9599] italic">Sem resposta</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Aba 3: Avaliações Clínicas Especializadas (EFCA) */
          <EfcaEvaluationView record={record} />
        )
      ) : (
        <div className="p-10 text-center bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl text-[#586870]">
          Pré-consulta não preenchida.
        </div>
      )}

      {/* Institutional Footer */}
      <div className="pt-8 pb-4 text-center border-t border-[#E0DFDA] text-xs text-[#7F8C91] flex items-center justify-center gap-2">
        <img
          src="/brand/o-meu-paciente-marca/logo/svg/simbolo-positivo.svg"
          alt="O Meu Paciente"
          className="w-4 h-4 opacity-80"
          onError={(e) => {
            // fallback if svg fails
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        <span className="font-dm">Tecnologia O Meu Paciente — Versão 1.2</span>
      </div>

      {/* Exam Preview Modal */}
      {selectedExam && (
        <ExamPreviewModal
          exam={selectedExam}
          patientName={patient.name}
          onClose={() => setSelectedExam(null)}
        />
      )}
    </div>
  );
};
