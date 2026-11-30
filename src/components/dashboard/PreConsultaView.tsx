import React, { useState } from 'react';
import {
  Sparkles,
  Clock,
  CheckCircle2,
  Search,
  ChevronRight,
  Archive,
  ArchiveRestore,
  Eye,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { Doctor, FullPatientRecord } from '../../types/patient';
import { DoctorLogo, formatDoctorRegistration } from '../common/DoctorLogo';

interface PreConsultaViewProps {
  doctor: Doctor;
  records: FullPatientRecord[];
  onOpenSendModal: () => void;
  onSelectPatient: (record: FullPatientRecord) => void;
  onToggleRecordStatus?: (recordId: string) => void;
  onToggleArchiveRecord?: (recordId: string) => void;
  onOpenPatientSimulator?: () => void;
  onDiscardRecord?: (recordId: string) => void;
}

type QueueTab = 'ATIVAS' | 'AGUARDANDO' | 'NOVAS' | 'VISUALIZADAS' | 'ARQUIVADAS';

export const PreConsultaView: React.FC<PreConsultaViewProps> = ({
  doctor,
  records,
  onOpenSendModal,
  onSelectPatient,
  onToggleRecordStatus,
  onToggleArchiveRecord,
}) => {
  const [activeTab, setActiveTab] = useState<QueueTab>('ATIVAS');
  const [searchTerm, setSearchTerm] = useState('');
  const [archivedIds, setArchivedIds] = useState<string[]>([]);

  const isRecordArchived = (r: FullPatientRecord) =>
    r.preConsulta?.archived !== undefined
      ? r.preConsulta.archived
      : archivedIds.includes(r.patient.id);

  const handleToggleArchive = (e: React.MouseEvent, recordId: string) => {
    e.stopPropagation();
    if (onToggleArchiveRecord) {
      onToggleArchiveRecord(recordId);
    } else {
      setArchivedIds((prev) =>
        prev.includes(recordId) ? prev.filter((id) => id !== recordId) : [...prev, recordId]
      );
    }
  };

  const handleToggleStatusClick = (e: React.MouseEvent, recordId: string) => {
    e.stopPropagation();
    onToggleRecordStatus?.(recordId);
  };

  const ativasRecords = records.filter((r) => !isRecordArchived(r));
  const arquivadasRecords = records.filter((r) => isRecordArchived(r));

  const totalAtivas = ativasRecords.length;
  const aguardandoCount = ativasRecords.filter((r) => r.preConsulta?.status === 'AGUARDANDO').length;
  const novasCount = ativasRecords.filter((r) => r.preConsulta?.status === 'RECEBIDA').length;
  const visualizadasCount = ativasRecords.filter((r) => r.preConsulta?.status === 'VISUALIZADA').length;

  const normalizedSearch = searchTerm.trim().toLowerCase();

  const filteredQueue = (activeTab === 'ARQUIVADAS' ? arquivadasRecords : ativasRecords).filter((r) => {
    const matchesSearch =
      !normalizedSearch ||
      r.patient.name.toLowerCase().includes(normalizedSearch) ||
      r.patient.cpfMasked.includes(searchTerm.trim()) ||
      (r.preConsulta?.specialty || '').toLowerCase().includes(normalizedSearch);

    if (!matchesSearch) return false;

    if (activeTab === 'AGUARDANDO') return r.preConsulta?.status === 'AGUARDANDO';
    if (activeTab === 'NOVAS') return r.preConsulta?.status === 'RECEBIDA';
    if (activeTab === 'VISUALIZADAS') return r.preConsulta?.status === 'VISUALIZADA';
    return true;
  });

  const formatDatePt = (iso?: string) => {
    if (!iso) return '—';
    const d = new Date(iso.includes('T') ? iso : `${iso}T12:00:00`);
    return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString('pt-BR');
  };

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6 font-dm min-h-screen bg-[#F3F2EE]">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E0DFDA]">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
              Pré-Consulta
            </h1>
            {doctor.logoPath && (
              <div className="flex items-center gap-2.5 pl-3 border-l border-[#D5D3CD]">
                <DoctorLogo
                  logoPath={doctor.logoPath}
                  alt={doctor.name}
                  height={32}
                  variant="original"
                />
              </div>
            )}
          </div>
          <p className="text-xs text-[#586870]">
            Fila operacional de <span className="font-semibold text-[#172A30]">{doctor.name}</span>
            {formatDoctorRegistration(doctor.crm, doctor.rqe)
              ? ` (${formatDoctorRegistration(doctor.crm, doctor.rqe)})`
              : ''}
            : links enviados, respostas novas e revisão clínica.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenSendModal}
            className="bg-[#0F3A45] hover:bg-[#1A4D5B] text-white font-jakarta font-semibold text-xs py-2.5 px-4 rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#9DB2A9]" />
            <span>Enviar pré-consulta</span>
          </button>
        </div>
      </div>

      {/* Operational Workflow Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <button
          type="button"
          onClick={() => setActiveTab('AGUARDANDO')}
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeTab === 'AGUARDANDO'
              ? 'bg-[#FBFBF9] border-[#7A500C] ring-1 ring-[#7A500C]'
              : 'bg-[#FBFBF9] border-[#E0DFDA] hover:border-[#7A500C]/50'
          }`}
        >
          <div className="text-[11px] font-semibold text-[#7A500C] font-jakarta flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>Aguardando resposta</span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-jakarta text-[#7A500C] tabular-nums">
              {aguardandoCount}
            </span>
            <span className="text-[11px] text-[#586870]">convites abertos</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('NOVAS')}
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeTab === 'NOVAS'
              ? 'bg-[#FBFBF9] border-[#0F3A45] ring-1 ring-[#0F3A45]'
              : 'bg-[#FBFBF9] border-[#E0DFDA] hover:border-[#0F3A45]/50'
          }`}
        >
          <div className="text-[11px] font-semibold text-[#0F3A45] font-jakarta">
            Novas respostas
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-jakarta text-[#0F3A45] tabular-nums">
              {novasCount}
            </span>
            <span className="text-[11px] text-[#586870]">para revisar</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('VISUALIZADAS')}
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeTab === 'VISUALIZADAS'
              ? 'bg-[#FBFBF9] border-[#3B5C51] ring-1 ring-[#3B5C51]'
              : 'bg-[#FBFBF9] border-[#E0DFDA] hover:border-[#3B5C51]/50'
          }`}
        >
          <div className="text-[11px] font-semibold text-[#3B5C51] font-jakarta flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Visualizadas</span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-jakarta text-[#3B5C51] tabular-nums">
              {visualizadasCount}
            </span>
            <span className="text-[11px] text-[#586870]">revisadas</span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('ARQUIVADAS')}
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeTab === 'ARQUIVADAS'
              ? 'bg-[#FBFBF9] border-[#7B4A37] ring-1 ring-[#7B4A37]'
              : 'bg-[#FBFBF9] border-[#E0DFDA] hover:border-[#7B4A37]/50'
          }`}
        >
          <div className="text-[11px] font-semibold text-[#7B4A37] font-jakarta flex items-center gap-1.5">
            <Archive className="w-3.5 h-3.5" />
            <span>Arquivadas</span>
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-jakarta text-[#7B4A37] tabular-nums">
              {arquivadasRecords.length}
            </span>
            <span className="text-[11px] text-[#586870]">fora da fila</span>
          </div>
        </button>
      </div>

      {/* Search and Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="w-full md:w-80 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7F8C91]" />
          <input
            type="text"
            placeholder="Filtrar fila por paciente, CPF ou formulário..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 bg-[#FBFBF9] border border-[#E0DFDA] focus:border-[#0F3A45] rounded-xl text-xs text-[#172A30] placeholder-[#7F8C91] outline-none transition-colors"
          />
        </div>

        <div className="flex items-center p-1 bg-[#EBEAE5] rounded-xl text-xs font-dm overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('ATIVAS')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'ATIVAS'
                ? 'bg-[#FBFBF9] text-[#172A30] font-semibold shadow-2xs'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            Fila ativa ({totalAtivas})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('AGUARDANDO')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'AGUARDANDO'
                ? 'bg-[#FBFBF9] text-[#7A500C] font-semibold shadow-2xs'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            Aguardando ({aguardandoCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('NOVAS')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'NOVAS'
                ? 'bg-[#FBFBF9] text-[#0F3A45] font-semibold shadow-2xs'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            Novas ({novasCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('VISUALIZADAS')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'VISUALIZADAS'
                ? 'bg-[#FBFBF9] text-[#3B5C51] font-semibold shadow-2xs'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            Visualizadas ({visualizadasCount})
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ARQUIVADAS')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0 tabular-nums ${
              activeTab === 'ARQUIVADAS'
                ? 'bg-[#FBFBF9] text-[#7B4A37] font-semibold shadow-2xs'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            Arquivadas ({arquivadasRecords.length})
          </button>
        </div>
      </div>

      {/* Operational Pre-Consultation Queue Table */}
      <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E0DFDA] bg-[#EBEAE5]/40 text-[11px] font-semibold text-[#586870] font-jakarta">
                <th className="py-3.5 px-6">Paciente</th>
                <th className="py-3.5 px-6">Formulário e Informante</th>
                <th className="py-3.5 px-6">Situação</th>
                <th className="py-3.5 px-6">Sinais e Anexos</th>
                <th className="py-3.5 px-6">Datas</th>
                <th className="py-3.5 px-6 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0DFDA] text-xs">
              {filteredQueue.length > 0 ? (
                filteredQueue.map((record) => {
                  const isNova = record.preConsulta?.status === 'RECEBIDA';
                  const isVisualizada = record.preConsulta?.status === 'VISUALIZADA';
                  const isArchived = isRecordArchived(record);

                  const alertsCount = record.preConsulta?.alerts?.length || 0;
                  const attachedCount = record.preConsulta?.attachedExams?.length || 0;
                  const hasEfca = Boolean(
                    record.avaliacaoAlimentar?.efcaEvaluation ||
                      record.avaliacaoAlimentar?.fcaEvaluation
                  );

                  const informante = record.preConsulta?.geriatriaEvaluation
                    ? record.preConsulta.geriatriaEvaluation.informante === 'O próprio paciente'
                      ? 'Próprio paciente'
                      : record.preConsulta.geriatriaEvaluation.acompanhanteParentesco ||
                        record.preConsulta.geriatriaEvaluation.informante
                    : 'Próprio paciente';

                  const metaItems: string[] = [];
                  if (hasEfca) metaItems.push('EFCA');
                  if (attachedCount > 0) {
                    metaItems.push(`${attachedCount} ${attachedCount === 1 ? 'anexo' : 'anexos'}`);
                  }

                  const initials = record.patient.name
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('');

                  return (
                    <tr
                      key={record.patient.id}
                      onClick={() => onSelectPatient(record)}
                      className="hover:bg-[#EBEAE5]/30 transition-colors cursor-pointer group"
                    >
                      {/* Paciente */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#EAE8E3] text-[#172A30] font-bold text-xs flex items-center justify-center shrink-0 font-jakarta border border-[#DCDAD3]">
                            {initials}
                          </div>
                          <div>
                            <div className="font-bold text-[#172A30] font-jakarta text-[13px] group-hover:text-[#0F3A45]">
                              {record.patient.name}
                            </div>
                            <div className="text-[11px] text-[#7F8C91] font-mono tabular-nums">
                              CPF {record.patient.cpfMasked}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Formulário e Informante */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="font-semibold text-[#172A30]">
                          {record.preConsulta?.specialty || doctor.specialty}
                          <span className="mx-1.5 text-[#C0BFB8]" aria-hidden="true">·</span>
                          <span className="font-normal text-[#586870]">
                            {record.preConsulta?.evaluationType || '1ª vez'}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#586870] mt-0.5">
                          {record.preConsulta?.status === 'AGUARDANDO'
                            ? 'Link aguardando abertura'
                            : `Preenchida por: ${informante}`}
                        </div>
                      </td>

                      {/* Situação */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        {isNova ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#E4ECEF] text-[#0F3A45] border border-[#CFDFE4]">
                            <Sparkles className="w-3 h-3 text-[#0F3A45]" />
                            <span>Nova resposta</span>
                          </span>
                        ) : isVisualizada ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#EAEFEA] text-[#3B5C51] border border-[#D5E0D7]">
                            <CheckCircle2 className="w-3 h-3 text-[#3B5C51]" />
                            <span>Visualizada</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-[#FEF9EE] text-[#7A500C] border border-[#F5E8D0]">
                            <Clock className="w-3 h-3 text-[#7A500C]" />
                            <span>Aguardando</span>
                          </span>
                        )}
                      </td>

                      {/* Sinais e Anexos */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        {alertsCount > 0 ? (
                          <div className="inline-flex items-center gap-1 text-[#A3302B] font-semibold">
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                            <span className="tabular-nums">
                              {alertsCount} {alertsCount === 1 ? 'sinal de atenção' : 'sinais de atenção'}
                            </span>
                          </div>
                        ) : (
                          <div className="text-[#586870]">Sem sinais críticos</div>
                        )}
                        {metaItems.length > 0 && (
                          <div className="text-[11px] text-[#586870] mt-0.5 tabular-nums">
                            {metaItems.join(' · ')}
                          </div>
                        )}
                      </td>

                      {/* Datas */}
                      <td className="py-4 px-6 whitespace-nowrap tabular-nums">
                        <div className="text-[#172A30] font-medium">
                          {record.preConsulta?.respondedAt
                            ? `Resp. ${formatDatePt(record.preConsulta.respondedAt)}`
                            : 'Não respondida'}
                        </div>
                        <div className="text-[11px] text-[#7F8C91] mt-0.5">
                          Env. {formatDatePt(record.preConsulta?.sentAt)}
                        </div>
                      </td>

                      {/* Ações */}
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {(isNova || isVisualizada) && onToggleRecordStatus && (
                            <button
                              type="button"
                              onClick={(e) => handleToggleStatusClick(e, record.patient.id)}
                              title={
                                isVisualizada
                                  ? 'Marcar como não visualizada'
                                  : 'Marcar como visualizada'
                              }
                              className="p-1.5 text-[#586870] hover:text-[#0F3A45] hover:bg-[#EBEAE5] rounded-md transition-colors cursor-pointer"
                            >
                              {isVisualizada ? (
                                <RotateCcw className="w-4 h-4" />
                              ) : (
                                <Eye className="w-4 h-4" />
                              )}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={(e) => handleToggleArchive(e, record.patient.id)}
                            title={isArchived ? 'Desarquivar pré-consulta' : 'Arquivar da fila ativa'}
                            className="p-1.5 text-[#7F8C91] hover:text-[#172A30] hover:bg-[#EBEAE5] rounded-md transition-colors cursor-pointer"
                          >
                            {isArchived ? (
                              <ArchiveRestore className="w-4 h-4 text-[#7B4A37]" />
                            ) : (
                              <Archive className="w-4 h-4" />
                            )}
                          </button>

                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3A45] pl-1 group-hover:translate-x-0.5 transition-transform">
                            <span>Abrir</span>
                            <ChevronRight className="w-4 h-4" />
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-[#586870]">
                    Nenhuma pré-consulta encontrada nesta aba.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Institutional Footer */}
      <div className="pt-6 pb-2 text-center border-t border-[#E0DFDA] text-xs text-[#7F8C91] flex items-center justify-center gap-2">
        <img
          src="/brand/o-meu-paciente-marca/logo/svg/simbolo-positivo.svg"
          alt="O Meu Paciente"
          className="w-4 h-4 opacity-80"
          onError={(e) => {
            (e.target as HTMLElement).style.display = 'none';
          }}
        />
        <span>Tecnologia O Meu Paciente</span>
      </div>
    </div>
  );
};

