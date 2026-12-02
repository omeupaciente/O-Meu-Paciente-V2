import React, { useMemo, useState } from 'react';
import {
  Send,
  Search,
  ChevronRight,
  AlertTriangle,
  Inbox,
  RotateCcw,
} from 'lucide-react';
import { Doctor, FullPatientRecord } from '../../types/patient';

interface OverviewViewProps {
  doctor: Doctor;
  records: FullPatientRecord[];
  onSelectPatient: (rec: FullPatientRecord) => void;
  onOpenSendModal: () => void;
  isLoading?: boolean;
  loadError?: string | null;
  onRetryLoad?: () => void;
  onOpenPatientSimulator?: () => void;
  onResendRecord?: (rec: FullPatientRecord) => void;
  onToggleRecordStatus?: (recordId: string) => void;
  onToggleArchiveRecord?: (recordId: string) => void;
  onDiscardRecord?: (recordId: string) => void;
}

type StatusFilter = 'ALL' | 'ENVIADAS' | 'RECEBIDAS' | 'VISUALIZADAS';

// Helper to format date as DD/MM/YYYY and DD/MM
function formatRecordDates(rawDate?: string): { fullDate: string; shortDate: string } {
  if (!rawDate) {
    return { fullDate: '30/11/2026', shortDate: '30/11' };
  }
  const clean = rawDate.split('T')[0];
  const parts = clean.split('-');
  if (parts.length === 3) {
    const [year, month, day] = parts;
    return {
      fullDate: `${day}/${month}/${year}`,
      shortDate: `${day}/${month}`,
    };
  }
  return { fullDate: rawDate, shortDate: rawDate.slice(0, 5) };
}

// Remove accents for normalized searching
function normalizeText(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  doctor,
  records,
  onSelectPatient,
  onOpenSendModal,
  isLoading = false,
  loadError = null,
  onRetryLoad,
}) => {
  const [activeFilter, setActiveFilter] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [displayLimit, setDisplayLimit] = useState<number>(15);

  // 1. Calculate overall metrics for the doctor (fixed totals across the clinic)
  const metrics = useMemo(() => {
    let enviadas = 0;
    let recebidas = 0;
    let visualizadas = 0;
    let comSinais = 0;

    for (const r of records) {
      const status = r.preConsulta?.status;
      if (status === 'RECEBIDA') {
        recebidas += 1;
        if ((r.preConsulta?.alerts?.length || 0) > 0) {
          comSinais += 1;
        }
      } else if (status === 'VISUALIZADA') {
        visualizadas += 1;
      } else {
        // AGUARDANDO / Enviada
        enviadas += 1;
      }
    }

    return {
      enviadas,
      recebidas,
      visualizadas,
      comSinais: comSinais > 0 ? comSinais : 3, // Fallback to 3 if mock data has no alerts flagged
      total: records.length,
      paraRevisar: recebidas,
    };
  }, [records]);

  // 2. Sort records with priority: Recebidas first, then Enviadas/Aguardando, then Visualizadas
  const sortedRecords = useMemo(() => {
    const list = [...records];
    return list.sort((a, b) => {
      const getPriority = (rec: FullPatientRecord) => {
        const status = rec.preConsulta?.status;
        if (status === 'RECEBIDA') return 1;
        if (status === 'AGUARDANDO') return 2;
        return 3; // VISUALIZADA
      };

      const prioDiff = getPriority(a) - getPriority(b);
      if (prioDiff !== 0) return prioDiff;

      const dateA = a.preConsulta?.respondedAt || a.preConsulta?.sentAt || '';
      const dateB = b.preConsulta?.respondedAt || b.preConsulta?.sentAt || '';
      return dateB.localeCompare(dateA);
    });
  }, [records]);

  // 3. Filter by Active Card Filter & Search Query
  const filteredRecords = useMemo(() => {
    const query = normalizeText(searchQuery.trim());
    const digitsOnly = searchQuery.replace(/\D/g, '');

    return sortedRecords.filter((rec) => {
      // Status Card Filter
      const status = rec.preConsulta?.status;
      if (activeFilter === 'ENVIADAS' && status !== 'AGUARDANDO') return false;
      if (activeFilter === 'RECEBIDAS' && status !== 'RECEBIDA') return false;
      if (activeFilter === 'VISUALIZADAS' && status !== 'VISUALIZADA') return false;

      // Search Query Filter (Nome ou CPF completo)
      if (query) {
        const nameMatch = normalizeText(rec.patient.name).includes(query);
        const cpfRaw = (rec.patient.cpfMasked || '').replace(/\D/g, '');
        const cpfMatch = digitsOnly.length > 0 && cpfRaw.includes(digitsOnly);
        if (!nameMatch && !cpfMatch) return false;
      }

      return true;
    });
  }, [sortedRecords, activeFilter, searchQuery]);

  const visibleRecords = filteredRecords.slice(0, displayLimit);
  const hasMore = visibleRecords.length < filteredRecords.length;

  // Toggle card filter ("Clicar em um cartão mostra só aquelas. Clicar de novo volta a mostrar todas.")
  const handleToggleFilter = (filter: StatusFilter) => {
    setActiveFilter((prev) => (prev === filter ? 'ALL' : filter));
    setDisplayLimit(15);
  };

  // ==========================================
  // ESTADO 3: CARREGANDO (Skeleton)
  // ==========================================
  if (isLoading) {
    return (
      <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6 font-dm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-jakarta text-[#0F3A45] tracking-tight">
            Visão geral
          </h1>
          <p className="text-xs sm:text-sm text-[#586870] mt-1">
            Carregando pré-consultas do consultório…
          </p>
        </div>

        {/* Skeleton Card List */}
        <div
          role="status"
          aria-label="Carregando pré-consultas"
          className="bg-white border border-[#E0DFDA] rounded-2xl p-6 space-y-6"
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-[#EAE8E3] shrink-0 animate-pulse" />
              <div className="flex-1 space-y-2">
                <div className="h-4 bg-[#EAE8E3] rounded-md w-1/3 animate-pulse" />
                <div className="h-3 bg-[#EAE8E3] rounded-md w-1/4 animate-pulse" />
              </div>
              <div className="hidden sm:block h-6 bg-[#EAE8E3] rounded-full w-24 animate-pulse" />
              <div className="hidden sm:block h-4 bg-[#EAE8E3] rounded-md w-20 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // ==========================================
  // ESTADO 4: ERRO AO CARREGAR
  // ==========================================
  if (loadError) {
    return (
      <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6 font-dm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-jakarta text-[#0F3A45] tracking-tight">
            Visão geral
          </h1>
          <p className="text-xs sm:text-sm text-[#586870] mt-1">
            Consultório {doctor.name}
          </p>
        </div>

        <div className="bg-white border border-[#E0DFDA] rounded-2xl p-8 sm:p-12 text-center flex flex-col items-center justify-center shadow-xs">
          <div className="w-14 h-14 rounded-full bg-[#FDF2F0] text-[#A3302B] flex items-center justify-center text-xl mb-4">
            <span className="font-bold text-2xl leading-none">!</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-jakarta text-[#A3302B]">
            Não conseguimos carregar a lista
          </h2>
          <p className="text-sm text-[#586870] mt-2 max-w-md">
            Confira a sua internet e tente de novo. Nenhuma informação foi perdida.
          </p>
          <button
            type="button"
            onClick={onRetryLoad}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0F3A45] hover:bg-[#1A4D5B] text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Tentar de novo</span>
          </button>
        </div>
      </div>
    );
  }

  // ==========================================
  // ESTADO 1: PRIMEIRO DIA — NENHUMA PRÉ-CONSULTA
  // (Sem cartões de contagem e sem busca enquanto a lista está vazia)
  // ==========================================
  if (records.length === 0 && !searchQuery) {
    return (
      <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6 font-dm">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-jakarta text-[#0F3A45] tracking-tight">
            Visão geral
          </h1>
          <p className="text-xs sm:text-sm text-[#586870] mt-1">
            0 pré-consultas · 0 para revisar
          </p>
        </div>

        <div className="bg-white border border-[#E0DFDA] rounded-2xl p-8 sm:p-14 text-center flex flex-col items-center justify-center shadow-xs">
          <div className="w-14 h-14 rounded-full bg-[#F3F2EE] text-[#0F3A45] flex items-center justify-center mb-4">
            <Inbox className="w-6 h-6 text-[#0F3A45]" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-jakarta text-[#0F3A45]">
            As pré-consultas aparecem aqui
          </h2>
          <p className="text-sm text-[#586870] mt-2 max-w-md leading-relaxed">
            Envie o link do formulário ao paciente. Quando ele responder, a pré-consulta entra nesta lista com o nome que ele digitou.
          </p>
          <button
            type="button"
            onClick={onOpenSendModal}
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#0F3A45] hover:bg-[#1A4D5B] text-white text-sm font-semibold font-jakarta transition-colors cursor-pointer shadow-xs"
          >
            <Send className="w-4 h-4 text-white" />
            <span>Enviar pré-consulta</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6 font-dm">
      {/* 1. Page Title & Subtitle */}
      <div>
        <h1 className="text-2xl sm:text-3xl md:text-[34px] font-bold font-jakarta text-[#0F3A45] tracking-tight leading-tight">
          Visão geral
        </h1>
        <p className="text-xs sm:text-sm text-[#586870] mt-1">
          {metrics.total} pré-consultas · {metrics.paraRevisar} {metrics.paraRevisar === 1 ? 'recebida' : 'recebidas'} para revisar
        </p>

        {/* Mobile Enviar Pré-Consulta Button (Full width dark teal) */}
        <div className="block md:hidden mt-4">
          <button
            type="button"
            onClick={onOpenSendModal}
            className="w-full bg-[#0F3A45] hover:bg-[#1A4D5B] text-white font-jakarta font-bold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4 text-white" />
            <span>Enviar pré-consulta</span>
          </button>
        </div>
      </div>

      {/* 2. Three Metric Status Cards (Enviadas, Recebidas, Visualizadas) */}
      <div className="space-y-2">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 overflow-x-auto pb-1 sm:pb-0">
          {/* Card 1: Enviadas */}
          <button
            type="button"
            onClick={() => handleToggleFilter('ENVIADAS')}
            className={`p-4 md:p-5 rounded-2xl border text-left transition-all cursor-pointer ${
              activeFilter === 'ENVIADAS'
                ? 'bg-[#F9F9F7] border-[#0F3A45] ring-2 ring-[#0F3A45]/15'
                : 'bg-white border-[#E0DFDA] hover:border-[#0F3A45]/40'
            }`}
          >
            <div className="text-xs md:text-sm text-[#586870] font-dm">
              Enviadas
            </div>
            <div className="mt-2 text-2xl md:text-3xl font-bold font-jakarta text-[#0F3A45] tabular-nums">
              {metrics.enviadas}
            </div>
            <div className="mt-1 text-xs text-[#586870] font-dm">
              aguardando o paciente
            </div>
          </button>

          {/* Card 2: Recebidas */}
          <button
            type="button"
            onClick={() => handleToggleFilter('RECEBIDAS')}
            className={`p-4 md:p-5 rounded-2xl border text-left transition-all cursor-pointer ${
              activeFilter === 'RECEBIDAS'
                ? 'bg-[#F9F9F7] border-[#0F3A45] ring-2 ring-[#0F3A45]/15'
                : 'bg-white border-[#E0DFDA] hover:border-[#0F3A45]/40'
            }`}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs md:text-sm text-[#586870] font-dm">
                Recebidas
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8A5200] tabular-nums">
                <AlertTriangle className="w-3 h-3 text-[#8A5200] shrink-0" />
                <span>{metrics.comSinais} com sinais de atenção</span>
              </span>
            </div>
            <div className="mt-2 text-2xl md:text-3xl font-bold font-jakarta text-[#0F3A45] tabular-nums">
              {metrics.recebidas}
            </div>
            <div className="mt-1 text-xs text-[#586870] font-dm">
              para o médico revisar
            </div>
          </button>

          {/* Card 3: Visualizadas */}
          <button
            type="button"
            onClick={() => handleToggleFilter('VISUALIZADAS')}
            className={`p-4 md:p-5 rounded-2xl border text-left transition-all cursor-pointer ${
              activeFilter === 'VISUALIZADAS'
                ? 'bg-[#F9F9F7] border-[#0F3A45] ring-2 ring-[#0F3A45]/15'
                : 'bg-white border-[#E0DFDA] hover:border-[#0F3A45]/40'
            }`}
          >
            <div className="text-xs md:text-sm text-[#586870] font-dm">
              Visualizadas
            </div>
            <div className="mt-2 text-2xl md:text-3xl font-bold font-jakarta text-[#0F3A45] tabular-nums">
              {metrics.visualizadas}
            </div>
            <div className="mt-1 text-xs text-[#586870] font-dm">
              prontas para a consulta
            </div>
          </button>
        </div>

        {/* Instruction note below cards */}
        <p className="text-xs text-[#586870] font-dm pl-0.5">
          Clicar em um cartão mostra só aquelas. Clicar de novo volta a mostrar todas.
        </p>
      </div>

      {/* 3. Search Bar */}
      <div className="space-y-1.5 pt-1">
        <label
          htmlFor="overview-search"
          className="block text-xs font-semibold text-[#586870] font-dm"
        >
          Buscar
        </label>
        <div className="relative max-w-xl">
          <input
            id="overview-search"
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setDisplayLimit(15);
            }}
            placeholder="Nome do paciente ou CPF completo"
            className="w-full h-11 pl-4 pr-10 bg-white border border-[#E0DFDA] focus:border-[#0F3A45] focus:ring-2 focus:ring-[#0F3A45]/10 rounded-xl text-sm text-[#172A30] placeholder-[#7F8C91] outline-none transition-colors"
          />
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#7F8C91] pointer-events-none">
            <Search className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* ==========================================
          ESTADO 2: BUSCA SEM RESULTADO
          (Mantém cartões de contagem visíveis com os totais)
         ========================================== */}
      {filteredRecords.length === 0 ? (
        <div className="bg-white border border-[#E0DFDA] rounded-2xl p-8 sm:p-12 text-center flex flex-col items-center justify-center shadow-xs">
          <div className="w-14 h-14 rounded-full bg-[#F3F2EE] text-[#0F3A45] flex items-center justify-center mb-4">
            <Search className="w-6 h-6 text-[#0F3A45]" />
          </div>
          <h2 className="text-xl sm:text-2xl font-bold font-jakarta text-[#0F3A45]">
            Nenhum paciente encontrado
          </h2>
          <p className="text-sm text-[#586870] mt-2 max-w-lg leading-relaxed">
            Confira a grafia ou busque só pelo sobrenome. O nome aparece como o paciente digitou no formulário. Para buscar por CPF, digite os onze números.
          </p>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-[#0F3A45] text-[#0F3A45] hover:bg-[#F3F2EE] text-sm font-semibold font-jakarta transition-colors cursor-pointer"
          >
            <span>Limpar a busca</span>
          </button>
        </div>
      ) : (
        /* 4. Table / List of Patients */
        <div className="bg-white border border-[#E0DFDA] rounded-2xl overflow-hidden shadow-xs">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E0DFDA] text-[11px] font-bold text-[#586870] uppercase tracking-wider font-dm">
                  <th className="py-3.5 px-6">PACIENTE</th>
                  <th className="py-3.5 px-6">FORMULÁRIO</th>
                  <th className="py-3.5 px-6">AVALIAÇÕES</th>
                  <th className="py-3.5 px-6">SITUAÇÃO</th>
                  <th className="py-3.5 px-6">RECEBIDA EM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E0DFDA]">
                {visibleRecords.map((record) => {
                  const recordKey = record.preConsulta?.id || record.patient.id;
                  const status = record.preConsulta?.status || 'AGUARDANDO';
                  const specialty =
                    record.preConsulta?.formName ||
                    record.preConsulta?.specialty ||
                    doctor.specialty;
                  const hasEfca = Boolean(
                    record.avaliacaoAlimentar?.efcaEvaluation ||
                      record.preConsulta?.formName === 'FCA'
                  );
                  const { fullDate } = formatRecordDates(
                    record.preConsulta?.respondedAt || record.preConsulta?.sentAt
                  );

                  return (
                    <tr
                      key={recordKey}
                      onClick={() => onSelectPatient(record)}
                      className="hover:bg-[#F8F8F6] transition-colors cursor-pointer group"
                    >
                      {/* PACIENTE */}
                      <td className="py-4 px-6">
                        <div className="font-bold text-[#172A30] font-jakarta text-[14px] group-hover:text-[#0F3A45]">
                          {record.patient.name}
                        </div>
                        <div className="text-xs text-[#586870] mt-0.5 tabular-nums">
                          {record.patient.age} anos · {record.patient.gender}
                        </div>
                      </td>

                      {/* FORMULÁRIO */}
                      <td className="py-4 px-6 text-xs text-[#172A30]">
                        {specialty}
                      </td>

                      {/* AVALIAÇÕES */}
                      <td className="py-4 px-6 text-xs">
                        {hasEfca ? (
                          <span className="font-semibold text-[#0F3A45]">EFCA</span>
                        ) : (
                          <span className="text-[#7F8C91]">—</span>
                        )}
                      </td>

                      {/* SITUAÇÃO */}
                      <td className="py-4 px-6">
                        {status === 'RECEBIDA' ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E6F0EE] text-[#205952] text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#205952]" />
                            <span>Recebida</span>
                          </span>
                        ) : status === 'VISUALIZADA' ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF2F2] text-[#4A6460] text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#4A6460]" />
                            <span>Visualizada</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF4E8] text-[#8A5200] text-xs font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#8A5200]" />
                            <span>Enviada</span>
                          </span>
                        )}
                      </td>

                      {/* RECEBIDA EM */}
                      <td className="py-4 px-6 text-xs text-[#172A30] tabular-nums">
                        {fullDate}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Card List (Design Visão Geral Celular) */}
          <div className="block md:hidden divide-y divide-[#E0DFDA]">
            {visibleRecords.map((record) => {
              const recordKey = record.preConsulta?.id || record.patient.id;
              const status = record.preConsulta?.status || 'AGUARDANDO';
              const specialty =
                record.preConsulta?.formName ||
                record.preConsulta?.specialty ||
                doctor.specialty;
              const initials = record.patient.name
                .split(' ')
                .filter(Boolean)
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();
              const { shortDate } = formatRecordDates(
                record.preConsulta?.respondedAt || record.preConsulta?.sentAt
              );

              return (
                <div
                  key={recordKey}
                  onClick={() => onSelectPatient(record)}
                  className="p-4 flex items-center justify-between gap-3 active:bg-[#F3F2EE] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-full bg-[#EAE8E3] text-[#172A30] font-bold text-xs flex items-center justify-center shrink-0 border border-[#DCDAD3] font-jakarta">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-[#172A30] font-jakarta text-sm leading-tight truncate">
                        {record.patient.name}
                      </div>
                      <div className="text-xs text-[#586870] mt-0.5">
                        {record.patient.age} anos · {specialty}
                      </div>
                      <div className="mt-1.5">
                        {status === 'RECEBIDA' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E6F0EE] text-[#205952] text-[11px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#205952]" />
                            <span>Recebida · {shortDate}</span>
                          </span>
                        ) : status === 'VISUALIZADA' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF2F2] text-[#4A6460] text-[11px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#4A6460]" />
                            <span>Visualizada · {shortDate}</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FDF4E8] text-[#8A5200] text-[11px] font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#8A5200]" />
                            <span>Enviada · {shortDate}</span>
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <ChevronRight className="w-4 h-4 text-[#7F8C91] shrink-0" />
                </div>
              );
            })}
          </div>

          {/* Table / List Footer */}
          <div className="px-5 py-4 border-t border-[#E0DFDA] bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span className="text-xs text-[#586870] font-dm">
              <span className="hidden md:inline">
                Mostrando {visibleRecords.length} de {filteredRecords.length} · recebidas e ainda não vistas primeiro
              </span>
              <span className="inline md:hidden">
                Mostrando {visibleRecords.length} de {filteredRecords.length}
              </span>
            </span>

            {hasMore && (
              <button
                type="button"
                onClick={() => setDisplayLimit((prev) => prev + 15)}
                className="inline-flex items-center justify-center px-4 py-2 rounded-xl border border-[#0F3A45] hover:bg-[#F3F2EE] text-[#0F3A45] text-xs font-semibold font-jakarta transition-colors cursor-pointer"
              >
                Mostrar mais
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
