import React, { useEffect, useMemo, useState } from 'react';
import {
  Archive,
  Clock,
  CheckCircle2,
  Inbox,
  ChevronRight,
  ChevronLeft,
  AlertTriangle,
} from 'lucide-react';
import { Doctor, FullPatientRecord } from '../../types/patient';
import { formatDoctorRegistration } from '../common/DoctorLogo';

export type OverviewFilter =
  | 'TODAS'
  | 'NOVAS'
  | 'VISUALIZADAS'
  | 'ARQUIVADAS';

interface OverviewViewProps {
  doctor: Doctor;
  records: FullPatientRecord[];
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
  onSelectPatient: (rec: FullPatientRecord) => void;
  onOpenSendModal?: () => void;
  onResendRecord?: (rec: FullPatientRecord) => void;
  onToggleRecordStatus?: (recordId: string) => void;
  onToggleArchiveRecord?: (recordId: string) => void;
  onDiscardRecord?: (recordId: string) => void;
  onOpenPatientSimulator?: () => void;
}

const PAGE_SIZE = 15;
const MAX_ACTIVE_PAGES = 2;
const MAX_ACTIVE_RECORDS = PAGE_SIZE * MAX_ACTIVE_PAGES;

function getRecordKey(record: FullPatientRecord): string {
  return record.preConsulta?.id || record.patient.id;
}

function getSentFormLabel(record: FullPatientRecord, doctor: Doctor): string {
  return (
    record.preConsulta?.formName ||
    record.preConsulta?.specialty ||
    doctor.specialty
  );
}

function getEvaluationsLabel(record: FullPatientRecord): string | null {
  const hasEfca = Boolean(
    record.avaliacaoAlimentar?.efcaEvaluation ||
      record.avaliacaoAlimentar?.fcaEvaluation ||
      record.preConsulta?.formName === 'FCA'
  );

  if (hasEfca) {
    return 'EFCA';
  }
  return null;
}

function sortQueueRecords(list: FullPatientRecord[]): FullPatientRecord[] {
  const statusPriority = (r: FullPatientRecord): number => {
    const status = r.preConsulta?.status;
    if (status === 'RECEBIDA') return 0;
    if (status === 'AGUARDANDO') return 1;
    return 2;
  };

  return [...list].sort((a, b) => {
    const prioDiff = statusPriority(a) - statusPriority(b);
    if (prioDiff !== 0) return prioDiff;
    const dateA = a.preConsulta?.respondedAt || a.preConsulta?.sentAt || '';
    const dateB = b.preConsulta?.respondedAt || b.preConsulta?.sentAt || '';
    return dateB.localeCompare(dateA);
  });
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  doctor,
  records,
  onSelectPatient,
}) => {
  const [activeFilter, setActiveFilter] = useState<OverviewFilter>('TODAS');
  const [currentPage, setCurrentPage] = useState<number>(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilter, doctor.id]);

  // Separa fila ativa (máximo 2 páginas de 15 = 30 fichas) do arquivo (manual + excedente > 30)
  const { activeQueueRecords, archivedRecords } = useMemo(() => {
    const withPreConsulta = records.filter((r) => Boolean(r.preConsulta));
    const manualArchived = withPreConsulta.filter((r) =>
      Boolean(r.preConsulta?.archived)
    );
    const nonArchivedSorted = sortQueueRecords(
      withPreConsulta.filter((r) => !r.preConsulta?.archived)
    );

    const active = nonArchivedSorted.slice(0, MAX_ACTIVE_RECORDS);
    const overflowToArchive = nonArchivedSorted.slice(MAX_ACTIVE_RECORDS);

    return {
      activeQueueRecords: active,
      archivedRecords: sortQueueRecords([
        ...manualArchived,
        ...overflowToArchive,
      ]),
    };
  }, [records]);

  // Contadores da faixa: Enviadas, Visualizadas, Recebidas
  const counts = useMemo(() => {
    let recebidas = 0;
    let aguardando = 0;
    let visualizadas = 0;
    let comSinais = 0;

    for (const r of activeQueueRecords) {
      const status = r.preConsulta?.status;
      if (status === 'RECEBIDA') recebidas += 1;
      else if (status === 'AGUARDANDO') aguardando += 1;
      else if (status === 'VISUALIZADA') visualizadas += 1;

      if ((r.preConsulta?.alerts?.length || 0) > 0) {
        comSinais += 1;
      }
    }

    return {
      enviadas: recebidas + aguardando + visualizadas,
      recebidas,
      aguardando,
      visualizadas,
      arquivadas: archivedRecords.length,
      comSinais,
    };
  }, [activeQueueRecords, archivedRecords.length]);

  const filteredRecords = useMemo(() => {
    if (activeFilter === 'ARQUIVADAS') {
      return archivedRecords;
    }

    return activeQueueRecords.filter((r) => {
      const status = r.preConsulta?.status;
      if (activeFilter === 'NOVAS') return status === 'RECEBIDA';
      if (activeFilter === 'VISUALIZADAS') return status === 'VISUALIZADA';
      return true;
    });
  }, [activeQueueRecords, archivedRecords, activeFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredRecords.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const visibleRecords = filteredRecords.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  const registration = formatDoctorRegistration(doctor.crm, doctor.rqe);

  return (
    <div className="p-4 sm:p-6 md:p-8 pb-12 max-w-7xl mx-auto space-y-6 font-dm">
      {/* Cabeçalho da Visão Geral */}
      <div className="pb-4 border-b border-[#E0DFDA]">
        <h1 className="text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
          Visão geral
        </h1>
        <p className="text-xs text-[#586870] mt-1">
          Fila de{' '}
          <span className="font-semibold text-[#172A30]">{doctor.name}</span>
          {registration ? ` (${registration})` : ''} — exibe 15 fichas por
          página (máx. 2 páginas na fila ativa; acima de 30 passa para o
          arquivo).
        </p>
      </div>

      {/* Faixa de números: Enviadas, Visualizadas, Recebidas */}
      <div
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
        aria-label="Resumo de pré-consultas por estado"
      >
        <button
          type="button"
          onClick={() => setActiveFilter('TODAS')}
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeFilter === 'TODAS'
              ? 'bg-[#FBFBF9] border-[#7A500C] ring-1 ring-[#7A500C]'
              : 'bg-[#FBFBF9] border-[#E0DFDA] hover:border-[#7A500C]/50'
          }`}
        >
          <div className="text-xs font-semibold text-[#7A500C] font-jakarta">
            Enviadas
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-jakarta text-[#7A500C] tabular-nums">
              {counts.enviadas}
            </span>
            <span className="text-[11px] text-[#586870] tabular-nums">
              {counts.aguardando} aguardando paciente
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setActiveFilter((prev) =>
              prev === 'VISUALIZADAS' ? 'TODAS' : 'VISUALIZADAS'
            )
          }
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeFilter === 'VISUALIZADAS'
              ? 'bg-[#FBFBF9] border-[#3B5C51] ring-1 ring-[#3B5C51]'
              : 'bg-[#FBFBF9] border-[#E0DFDA] hover:border-[#3B5C51]/50'
          }`}
        >
          <div className="text-xs font-semibold text-[#3B5C51] font-jakarta">
            Visualizadas
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-jakarta text-[#3B5C51] tabular-nums">
              {counts.visualizadas}
            </span>
            <span className="text-[11px] text-[#586870]">
              prontas p/ consulta
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            setActiveFilter((prev) => (prev === 'NOVAS' ? 'TODAS' : 'NOVAS'))
          }
          className={`p-4 rounded-xl border text-left transition-colors cursor-pointer ${
            activeFilter === 'NOVAS'
              ? 'bg-[#FBFBF9] border-[#0F3A45] ring-1 ring-[#0F3A45]'
              : 'bg-[#FBFBF9] border-[#E0DFDA] hover:border-[#0F3A45]/50'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-[#0F3A45] font-jakarta">
              Recebidas
            </span>
            {counts.comSinais > 0 && (
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A3302B] tabular-nums">
                <AlertTriangle className="w-3 h-3" />
                {counts.comSinais} c/ sinais
              </span>
            )}
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-2xl font-bold font-jakarta text-[#0F3A45] tabular-nums">
              {counts.recebidas}
            </span>
            <span className="text-[11px] text-[#586870]">para revisar</span>
          </div>
        </button>
      </div>

      {/* Tabela: Paciente (Nome / Idade e sexo) | Pré-consulta (Tipo / Formulário enviado) | Avaliações (EFCA) | Status */}
      <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl overflow-hidden">
        {visibleRecords.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <Inbox className="w-8 h-8 text-[#7F8C91] mx-auto opacity-70" />
            <div>
              <p className="text-sm font-semibold font-jakarta text-[#172A30]">
                Nenhuma pré-consulta encontrada
              </p>
              <p className="text-xs text-[#586870] mt-1">
                Não há registros neste estado no momento.
              </p>
            </div>
            {activeFilter !== 'TODAS' && (
              <button
                type="button"
                onClick={() => setActiveFilter('TODAS')}
                className="px-3.5 py-2 text-xs font-semibold text-[#0F3A45] bg-[#EBEAE5] hover:bg-[#E0DFDA] rounded-lg transition-colors cursor-pointer"
              >
                Ver fila ativa
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E0DFDA] bg-[#EBEAE5]/40 text-[11px] font-semibold text-[#586870] font-jakarta">
                  <th className="py-3 px-5">Paciente</th>
                  <th className="py-3 px-5">Pré-consulta</th>
                  <th className="py-3 px-5">Avaliações</th>
                  <th className="py-3 px-5">Status</th>
                  <th className="py-3 px-3 w-8" aria-label="Abrir ficha" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0DFDA] text-xs">
                {visibleRecords.map((record) => {
                  const recordKey = getRecordKey(record);
                  const status = record.preConsulta?.status;
                  const isInArchive =
                    activeFilter === 'ARQUIVADAS' ||
                    Boolean(record.preConsulta?.archived);
                  const visitType =
                    record.preConsulta?.evaluationType || '1ª vez';
                  const sentForm = getSentFormLabel(record, doctor);
                  const evaluationLabel = getEvaluationsLabel(record);
                  const initials = record.patient.name
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('');

                  return (
                    <tr
                      key={recordKey}
                      onClick={() => onSelectPatient(record)}
                      className="hover:bg-[#EBEAE5]/40 transition-colors cursor-pointer group"
                    >
                      {/* Nome + Idade e sexo */}
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-8 h-8 rounded-full bg-[#EAE8E3] text-[#172A30] font-bold text-xs flex items-center justify-center shrink-0 font-jakarta border border-[#DCDAD3]">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <div className="font-bold text-[#172A30] font-jakarta text-[13px] group-hover:text-[#0F3A45] truncate">
                              {record.patient.name}
                            </div>
                            <div className="text-[11px] text-[#586870] mt-0.5 tabular-nums">
                              {record.patient.age} anos · {record.patient.gender}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Pré-consulta + Formulário enviado */}
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="font-semibold text-[#172A30]">
                          {visitType}
                        </div>
                        <div className="text-[11px] text-[#586870] mt-0.5">
                          {sentForm}
                        </div>
                      </td>

                      {/* Avaliações (EFCA) */}
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        {evaluationLabel ? (
                          <span className="font-semibold text-[#0F3A45]">
                            {evaluationLabel}
                          </span>
                        ) : (
                          <span className="text-[#7F8C91]">—</span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        {isInArchive ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#7B4A37]">
                            <Archive className="w-3.5 h-3.5 shrink-0" />
                            <span>Arquivada</span>
                          </span>
                        ) : status === 'RECEBIDA' ? (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F3A45]">
                            <Inbox className="w-3.5 h-3.5 shrink-0" />
                            <span>Recebida</span>
                          </span>
                        ) : status === 'VISUALIZADA' ? (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#3B5C51]">
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Visualizada</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 font-medium text-[#7A500C]">
                            <Clock className="w-3.5 h-3.5 shrink-0" />
                            <span>Aguardando</span>
                          </span>
                        )}
                      </td>

                      {/* Indicador sutil de clique */}
                      <td className="py-3.5 px-3 text-right">
                        <ChevronRight className="w-4 h-4 text-[#7F8C91] group-hover:text-[#0F3A45] group-hover:translate-x-0.5 transition-all inline-block" />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Rodapé com paginação (15 por página, Página 1 e Página 2) e acesso ao Arquivo */}
        {(filteredRecords.length > 0 ||
          counts.arquivadas > 0 ||
          activeFilter === 'ARQUIVADAS') && (
          <div className="px-5 py-3.5 border-t border-[#E0DFDA] bg-[#F3F2EE]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3 text-xs text-[#586870] tabular-nums">
              {filteredRecords.length > 0 && (
                <span>
                  Exibindo {startIndex + 1}–
                  {startIndex + visibleRecords.length} de{' '}
                  {filteredRecords.length} · Página {safePage} de {totalPages}
                </span>
              )}
              {(counts.arquivadas > 0 || activeFilter === 'ARQUIVADAS') && (
                <button
                  type="button"
                  onClick={() => setActiveFilter((prev) =>
                    prev === 'ARQUIVADAS' ? 'TODAS' : 'ARQUIVADAS'
                  )}
                  className="text-xs font-semibold text-[#7B4A37] hover:underline cursor-pointer"
                >
                  {activeFilter === 'ARQUIVADAS'
                    ? 'Voltar para fila ativa'
                    : `Ver arquivo (${counts.arquivadas})`}
                </button>
              )}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                {activeFilter === 'ARQUIVADAS' ? (
                  <>
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FBFBF9] hover:bg-white disabled:opacity-40 border border-[#E0DFDA] text-xs font-semibold font-jakarta text-[#172A30] cursor-pointer disabled:cursor-default"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                      <span>Anterior</span>
                    </button>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() =>
                        setCurrentPage((p) => Math.min(totalPages, p + 1))
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FBFBF9] hover:bg-white disabled:opacity-40 border border-[#E0DFDA] text-xs font-semibold font-jakarta text-[#172A30] cursor-pointer disabled:cursor-default"
                    >
                      <span>Próxima</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                    (pageNum) => {
                      const isCurrent = pageNum === safePage;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => setCurrentPage(pageNum)}
                          className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold font-jakarta transition-colors cursor-pointer tabular-nums ${
                            isCurrent
                              ? 'bg-[#0F3A45] text-white border-[#0F3A45]'
                              : 'bg-[#FBFBF9] hover:bg-white text-[#172A30] border-[#E0DFDA]'
                          }`}
                        >
                          Página {pageNum}
                        </button>
                      );
                    }
                  )
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
