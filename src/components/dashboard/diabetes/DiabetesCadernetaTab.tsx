import React, { useState } from 'react';
import {
  LogbookDayRow,
  SymptomAnnotationItem,
} from '../../../lib/diabetesCalculations';
import { ALL_GLUCOSE_MOMENTS, MOMENT_LABELS } from '../../../data/diabetesMockData';

interface DiabetesCadernetaTabProps {
  last7Rows: LogbookDayRow[];
  fullPeriodRows: LogbookDayRow[];
  annotations: SymptomAnnotationItem[];
  periodLabel: string;
  activeFilter: 'all' | 'low_glucose';
  onClearFilter: () => void;
}

export const DiabetesCadernetaTab: React.FC<DiabetesCadernetaTabProps> = ({
  last7Rows,
  fullPeriodRows,
  annotations,
  periodLabel,
  activeFilter,
  onClearFilter,
}) => {
  const [showAllPeriod, setShowAllPeriod] = useState(false);

  const effectiveShowAll = showAllPeriod || activeFilter === 'low_glucose';
  const baseRows = effectiveShowAll ? fullPeriodRows : last7Rows;

  const visibleRows =
    activeFilter === 'low_glucose'
      ? baseRows.filter((row) =>
          Object.values(row.glucoseByMoment).some((g) => g && g.status === 'below')
        )
      : baseRows;

  const visibleAnnotations =
    activeFilter === 'low_glucose'
      ? annotations.filter((a) => a.category === 'Glicemia' && a.directionSymbol === '▼')
      : annotations;

  return (
    <div className="space-y-5">
      {/* Card 1: Caderneta · últimos 7 dias (mockup 04) */}
      <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
            {activeFilter === 'low_glucose'
              ? 'Caderneta · registros abaixo da meta'
              : effectiveShowAll
              ? `Caderneta · ${periodLabel.toLowerCase()}`
              : 'Caderneta · últimos 7 dias'}
          </h3>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[14px] text-[#586870]">
            <span>
              <span className="text-[#7A500C] font-semibold">▲ ▼</span> fora da meta de exemplo ·{' '}
              <span className="font-semibold text-[#172A30]">—</span> não registrado
            </span>

            {activeFilter === 'low_glucose' ? (
              <button
                type="button"
                onClick={onClearFilter}
                className="min-h-[44px] px-3.5 py-1.5 rounded-lg bg-[#0F3A45] text-white text-[14px] font-semibold cursor-pointer whitespace-nowrap"
              >
                Mostrar últimos 7 dias
              </button>
            ) : (
              fullPeriodRows.length > 7 && (
                <button
                  type="button"
                  onClick={() => setShowAllPeriod((v) => !v)}
                  className="min-h-[44px] px-3.5 py-1.5 rounded-lg bg-[#FBFBF9] hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#0F3A45] text-[14px] font-semibold cursor-pointer whitespace-nowrap"
                >
                  {showAllPeriod ? 'Ver últimos 7 dias' : `Ver todo o período (${fullPeriodRows.length} dias)`}
                </button>
              )
            )}
          </div>
        </div>

        {/* Tabela da caderneta */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px] tabular-nums min-w-[880px]">
            <thead>
              <tr className="border-b border-[#E0DFDA] text-[#586870]">
                <th className="py-3 pr-3 font-semibold font-jakarta whitespace-nowrap">Data</th>
                {ALL_GLUCOSE_MOMENTS.map((m) => (
                  <th
                    key={m}
                    className="py-3 px-2 font-semibold font-jakarta text-center whitespace-nowrap"
                  >
                    {MOMENT_LABELS[m].short}
                  </th>
                ))}
                <th className="py-3 px-2 font-semibold font-jakarta text-center whitespace-nowrap">
                  Pressão
                </th>
                <th className="py-3 pl-2 font-semibold font-jakarta text-center whitespace-nowrap">
                  Insulina
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEBE7]">
              {visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-[#586870]">
                    Nenhum registro encontrado para o filtro selecionado.
                  </td>
                </tr>
              ) : (
                visibleRows.map((row) => (
                  <tr key={row.date}>
                    {/* Data */}
                    <td className="py-3.5 pr-3 font-bold text-[#172A30] whitespace-nowrap">
                      {row.dateLabel}
                    </td>

                    {/* 6 momentos de glicemia */}
                    {ALL_GLUCOSE_MOMENTS.map((moment) => {
                      const entry = row.glucoseByMoment[moment];
                      if (!entry) {
                        return (
                          <td
                            key={moment}
                            className="py-3.5 px-2 text-center text-[#8A9599]"
                            aria-label={`${MOMENT_LABELS[moment].full}: não registrado`}
                          >
                            —
                          </td>
                        );
                      }

                      const isAbove = entry.status === 'above';
                      const isBelow = entry.status === 'below';
                      const isOut = isAbove || isBelow;

                      return (
                        <td key={moment} className="py-2.5 px-1.5 text-center whitespace-nowrap">
                          <span className="inline-flex items-center justify-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${
                                isOut
                                  ? 'bg-[#FEF6E7] text-[#7A500C] font-bold'
                                  : 'text-[#172A30] font-medium'
                              }`}
                            >
                              {isAbove && <span aria-label="Acima da meta">▲</span>}
                              {isBelow && <span aria-label="Abaixo da meta">▼</span>}
                              <span>{entry.value}</span>
                            </span>
                            {entry.hasAnnotation && (
                              <span
                                className="inline-block w-2 h-2 rounded-full bg-[#2A6478] shrink-0"
                                aria-label="Tem sintoma ou anotação"
                              />
                            )}
                          </span>
                        </td>
                      );
                    })}

                    {/* Pressão */}
                    <td className="py-2.5 px-2 text-center whitespace-nowrap">
                      {row.pressures.length === 0 ? (
                        <span className="text-[#8A9599]">—</span>
                      ) : (
                        <div className="space-y-1">
                          {row.pressures.map((p) => {
                            const isAbove = p.status === 'above';
                            return (
                              <div key={p.id} className="inline-flex items-center justify-center gap-1.5">
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md ${
                                    isAbove
                                      ? 'bg-[#FEF6E7] text-[#7A500C] font-bold'
                                      : 'text-[#172A30] font-medium'
                                  }`}
                                >
                                  {isAbove && <span aria-label="Acima da meta">▲</span>}
                                  <span>
                                    {p.systolic}/{p.diastolic}
                                  </span>
                                </span>
                                {p.hasAnnotation && (
                                  <span
                                    className="inline-block w-2 h-2 rounded-full bg-[#2A6478] shrink-0"
                                    aria-label="Tem sintoma ou anotação"
                                  />
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </td>

                    {/* Insulina */}
                    <td className="py-2.5 pl-2 text-center whitespace-nowrap">
                      {!row.insulin || row.insulin.status === 'sem_registro' ? (
                        <span className="text-[#8A9599]">—</span>
                      ) : row.insulin.status === 'nao_aplicada' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEF6E7] text-[#7A500C] font-bold">
                          <span aria-hidden="true">✕</span>
                          <span>Não</span>
                        </span>
                      ) : row.insulin.status === 'dose_diferente' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FEF6E7] text-[#7A500C] font-bold">
                          <span aria-hidden="true">≠</span>
                          <span>{row.insulin.appliedDose} UI</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[#172A30] font-medium">
                          <span>{row.insulin.appliedDose ?? row.insulin.prescribedDose} UI</span>
                          <span className="text-[#3B5C51] font-bold" aria-label="Aplicada">
                            ✓
                          </span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <p className="text-[14px] text-[#586870] flex items-center gap-2 pt-1">
          <span
            className="inline-block w-2 h-2 rounded-full bg-[#2A6478] shrink-0"
            aria-hidden="true"
          />
          <span>tem sintoma ou anotação.</span>
        </p>
      </section>

      {/* Seção adicional para a Médica: Fotos da Caderneta Física Enviadas pelo Paciente */}
      <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
              Fotos da Caderneta Física (Enviadas pela Paciente)
            </h3>
            <p className="text-[14px] text-[#586870]">
              Visualize as fotos das páginas da caderneta enviadas e processe os dados para o painel.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-4 space-y-3">
            <div className="relative rounded-xl overflow-hidden aspect-[4/3] bg-black/5">
              <img
                src="https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80"
                alt="Caderneta enviada"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="space-y-1">
              <div className="text-[14px] font-bold font-jakarta text-[#172A30]">
                Caderneta de glicemia e pressão - Hoje (12h40)
              </div>
              <p className="text-[13px] text-[#586870]">
                Enviada por: dona Carmen (Paciente) · Foto da página com anotações manuais.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => alert('Foto processada e integrada aos registros da paciente com sucesso!')}
                className="flex-1 min-h-[40px] px-3 rounded-lg bg-[#3B5C51] text-white text-[13px] font-bold font-jakarta cursor-pointer"
              >
                Processar e Sincronizar Dados
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Card 2: Registros com sintoma ou anotação (mockup 04 — linhas limpas com divisória) */}
      <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-3">
        <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
          Registros com sintoma ou anotação
        </h3>

        {visibleAnnotations.length === 0 ? (
          <p className="text-[14px] text-[#586870] py-4">
            Nenhum registro com sintoma ou anotação neste período.
          </p>
        ) : (
          <div className="divide-y divide-[#ECEBE7]">
            {visibleAnnotations.map((item) => (
              <div
                key={item.id}
                className="py-4 first:pt-2 last:pb-1 grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-2 sm:gap-6 items-start"
              >
                <div className="text-[14px] font-semibold text-[#172A30] tabular-nums">
                  {item.dateTimeLabel}
                </div>

                <div className="space-y-1 text-[14px]">
                  <div className="font-bold text-[#172A30] flex items-center gap-2 flex-wrap">
                    <span>{item.headline}</span>
                    {item.isOutOfTarget && item.directionSymbol && (
                      <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#FEF6E7] text-[#7A500C] font-semibold">
                        {item.directionSymbol}{' '}
                        {item.directionSymbol === '▲'
                          ? 'Acima'
                          : item.directionSymbol === '▼'
                          ? 'Abaixo'
                          : item.directionSymbol === '✕'
                          ? 'Não aplicada'
                          : 'Dose diferente'}
                      </span>
                    )}
                  </div>
                  <p className="text-[#586870] leading-relaxed">{item.detailLine}</p>
                  <p className="text-[#6E7C82]">{item.recorderSentence}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
