import React, { useMemo, useState } from 'react';
import { Search, Send, ChevronRight, Phone, MapPin } from 'lucide-react';
import { FullPatientRecord, Doctor } from '../../types/patient';

interface PatientsViewProps {
  records: FullPatientRecord[];
  onSelectPatient: (record: FullPatientRecord) => void;
  onOpenSendModal: () => void;
  onOpenDoctorSwitchModal?: () => void;
  selectedDoctor?: Doctor;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

type DirectoryFilter = 'TODOS' | 'PRIMEIRA_VEZ' | 'RETORNO' | 'COM_EXAMES';

function recordTimestamp(record: FullPatientRecord): number {
  const dateStr = record.preConsulta?.respondedAt || record.preConsulta?.sentAt || '';
  const ts = Date.parse(dateStr);
  return Number.isNaN(ts) ? 0 : ts;
}

export const PatientsView: React.FC<PatientsViewProps> = ({
  records,
  onSelectPatient,
  onOpenSendModal,
  selectedDoctor,
  searchQuery,
  setSearchQuery,
}) => {
  const [filterTab, setFilterTab] = useState<DirectoryFilter>('TODOS');

  // Lista permanente por paciente único: mantém a última ficha como principal e contabiliza envios anteriores (inclusive arquivados)
  const uniquePatientEntries = useMemo(() => {
    const map = new Map<string, FullPatientRecord[]>();
    for (const r of records) {
      const key = r.patient.id || r.patient.cpfMasked;
      const list = map.get(key) || [];
      list.push(r);
      map.set(key, list);
    }

    return Array.from(map.values()).map((group) => {
      const sorted = [...group].sort((a, b) => recordTimestamp(b) - recordTimestamp(a));
      return {
        latest: sorted[0],
        submissionCount: sorted.length,
      };
    });
  }, [records]);

  const totalCount = uniquePatientEntries.length;
  const firstVisitCount = uniquePatientEntries.filter(
    ({ latest }) =>
      !latest.preConsulta?.evaluationType || latest.preConsulta.evaluationType === '1ª vez'
  ).length;
  const returnVisitCount = uniquePatientEntries.filter(
    ({ latest }) => latest.preConsulta?.evaluationType === 'Retorno'
  ).length;
  const withExamsCount = uniquePatientEntries.filter(
    ({ latest }) => (latest.preConsulta?.attachedExams?.length || 0) > 0
  ).length;

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredEntries = uniquePatientEntries.filter(({ latest }) => {
    const matchesSearch =
      !normalizedQuery ||
      latest.patient.name.toLowerCase().includes(normalizedQuery) ||
      latest.patient.cpfMasked.includes(searchQuery.trim()) ||
      latest.patient.phone.toLowerCase().includes(normalizedQuery) ||
      (latest.patient.city || '').toLowerCase().includes(normalizedQuery) ||
      (latest.preConsulta?.specialty || '').toLowerCase().includes(normalizedQuery);

    let matchesTab = true;
    if (filterTab === 'PRIMEIRA_VEZ') {
      matchesTab =
        !latest.preConsulta?.evaluationType || latest.preConsulta.evaluationType === '1ª vez';
    } else if (filterTab === 'RETORNO') {
      matchesTab = latest.preConsulta?.evaluationType === 'Retorno';
    } else if (filterTab === 'COM_EXAMES') {
      matchesTab = (latest.preConsulta?.attachedExams?.length || 0) > 0;
    }

    return matchesSearch && matchesTab;
  });

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-7xl mx-auto space-y-6 bg-[#F3F2EE] font-dm min-h-screen">
      {/* Cabeçalho da página com ação no topo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E0DFDA]">
        <div>
          <h1 className="text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
            Pacientes
          </h1>
          <p className="text-xs text-[#586870] mt-1">
            Cadastro permanente dos{' '}
            <span className="tabular-nums font-medium text-[#172A30]">{totalCount}</span>{' '}
            pacientes vinculados ao consultório
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenSendModal}
          className="bg-[#0F3A45] hover:bg-[#1A4D5B] text-white font-jakarta font-semibold text-xs py-2.5 px-4 rounded-xl transition-colors flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <Send className="w-3.5 h-3.5 text-[#9DB2A9]" />
          <span>Enviar pré-consulta</span>
        </button>
      </div>

      {/* Search and Directory Filters Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="w-full md:w-96 relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7F8C91]" />
          <input
            type="text"
            placeholder="Buscar por nome, CPF, telefone ou cidade..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3.5 py-2 bg-[#FBFBF9] border border-[#E0DFDA] focus:border-[#0F3A45] rounded-xl text-xs text-[#172A30] placeholder-[#7F8C91] outline-none transition-colors"
          />
        </div>

        <div className="flex items-center p-1 bg-[#EBEAE5] rounded-xl text-xs font-dm overflow-x-auto">
          <button
            type="button"
            onClick={() => setFilterTab('TODOS')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0 tabular-nums ${
              filterTab === 'TODOS'
                ? 'bg-[#FBFBF9] text-[#172A30] font-semibold shadow-2xs'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            Todos ({totalCount})
          </button>

          <button
            type="button"
            onClick={() => setFilterTab('PRIMEIRA_VEZ')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0 tabular-nums ${
              filterTab === 'PRIMEIRA_VEZ'
                ? 'bg-[#FBFBF9] text-[#0F3A45] font-semibold shadow-2xs'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            1ª vez ({firstVisitCount})
          </button>

          <button
            type="button"
            onClick={() => setFilterTab('RETORNO')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0 tabular-nums ${
              filterTab === 'RETORNO'
                ? 'bg-[#FBFBF9] text-[#0F3A45] font-semibold shadow-2xs'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            Retorno ({returnVisitCount})
          </button>

          <button
            type="button"
            onClick={() => setFilterTab('COM_EXAMES')}
            className={`px-3.5 py-1.5 rounded-lg transition-colors cursor-pointer font-medium whitespace-nowrap shrink-0 tabular-nums ${
              filterTab === 'COM_EXAMES'
                ? 'bg-[#FBFBF9] text-[#3B5C51] font-semibold shadow-2xs'
                : 'text-[#586870] hover:text-[#172A30]'
            }`}
          >
            Com anexos ({withExamsCount})
          </button>
        </div>
      </div>

      {/* Patient Directory Table */}
      <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E0DFDA] bg-[#EBEAE5]/40 text-[11px] font-semibold text-[#586870] font-jakarta">
                <th className="py-3.5 px-6">Paciente</th>
                <th className="py-3.5 px-6">Contato e Localidade</th>
                <th className="py-3.5 px-6">Atendimento</th>
                <th className="py-3.5 px-6">Motivo / Acompanhamento</th>
                <th className="py-3.5 px-6 text-right">Ficha</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E0DFDA] text-xs">
              {filteredEntries.length > 0 ? (
                filteredEntries.map(({ latest: record, submissionCount }) => {
                  const { patient, preConsulta, avaliacaoAlimentar } = record;
                  const attachedCount = preConsulta?.attachedExams?.length || 0;
                  const hasEfca = Boolean(
                    avaliacaoAlimentar?.efcaEvaluation ||
                      avaliacaoAlimentar?.fcaEvaluation ||
                      preConsulta?.specialty?.toLowerCase().includes('endocrino')
                  );

                  const initials = patient.name
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('');

                  const locationText =
                    patient.city && patient.state
                      ? `${patient.city}, ${patient.state}`
                      : patient.city || 'Cidade não informada';

                  const summaryLine =
                    preConsulta?.chiefComplaint ||
                    preConsulta?.primaryGoal ||
                    'Sem resumo clínico registrado.';

                  const trackers: string[] = [];
                  if (submissionCount > 1) {
                    trackers.push(`${submissionCount} envios`);
                  }
                  if (hasEfca) trackers.push('EFCA');
                  if (attachedCount > 0) {
                    trackers.push(`${attachedCount} ${attachedCount === 1 ? 'anexo' : 'anexos'}`);
                  }
                  if (patient.profession) trackers.push(patient.profession);

                  return (
                    <tr
                      key={patient.id}
                      onClick={() => onSelectPatient(record)}
                      className="hover:bg-[#EBEAE5]/30 transition-colors cursor-pointer group"
                    >
                      {/* Paciente */}
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-[#EAE8E3] text-[#172A30] font-bold text-xs flex items-center justify-center shrink-0 font-jakarta border border-[#DCDAD3]">
                            {initials}
                          </div>
                          <div>
                            <div className="font-bold text-[#172A30] font-jakarta text-[13px] group-hover:text-[#0F3A45]">
                              {patient.name}
                            </div>
                            <div className="text-[11px] text-[#586870] tabular-nums mt-0.5">
                              <span>{patient.age} anos</span>
                              <span className="mx-1.5 text-[#C0BFB8]" aria-hidden="true">·</span>
                              <span>{patient.gender}</span>
                              <span className="mx-1.5 text-[#C0BFB8]" aria-hidden="true">·</span>
                              <span className="font-mono text-[#7F8C91]">CPF {patient.cpfMasked}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Contato e Localidade */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-[#172A30] font-medium tabular-nums">
                          <Phone className="w-3.5 h-3.5 text-[#7F8C91] shrink-0" />
                          <span>{patient.phone}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#586870] mt-1">
                          <MapPin className="w-3 h-3 text-[#7F8C91] shrink-0" />
                          <span>{locationText}</span>
                        </div>
                      </td>

                      {/* Atendimento */}
                      <td className="py-4 px-6 whitespace-nowrap">
                        <div className="font-semibold text-[#172A30]">
                          {preConsulta?.specialty || selectedDoctor?.specialty || 'Consultório'}
                        </div>
                        <div className="text-[11px] text-[#586870] mt-0.5">
                          {preConsulta?.evaluationType || '1ª vez'}
                        </div>
                      </td>

                      {/* Motivo / Acompanhamento */}
                      <td className="py-4 px-6 max-w-sm">
                        <div className="text-[#172A30] truncate" title={summaryLine}>
                          {summaryLine}
                        </div>
                        {trackers.length > 0 && (
                          <div className="text-[11px] text-[#586870] mt-1 truncate">
                            {trackers.join(' · ')}
                          </div>
                        )}
                      </td>

                      {/* Abrir ficha */}
                      <td className="py-4 px-6 text-right whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3A45] group-hover:translate-x-0.5 transition-transform">
                          <span>Ver ficha</span>
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-[#586870] space-y-2">
                    <p>Nenhum paciente encontrado com este filtro.</p>
                    {(searchQuery || filterTab !== 'TODOS') && (
                      <button
                        type="button"
                        onClick={() => {
                          setSearchQuery('');
                          setFilterTab('TODOS');
                        }}
                        className="text-xs font-semibold text-[#0F3A45] hover:underline cursor-pointer"
                      >
                        Limpar filtros
                      </button>
                    )}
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

