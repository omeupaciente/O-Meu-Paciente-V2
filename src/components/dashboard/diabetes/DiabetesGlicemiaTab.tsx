import React from 'react';
import {
  formatIsoToFullBr,
  GlucoseSummary,
  PeriodBounds,
} from '../../../lib/diabetesCalculations';
import { MOMENT_LABELS } from '../../../data/diabetesMockData';
import { GlucoseTargets } from '../../../types/diabetesApp';
import { GlucoseMomentChart, GlucoseMomentLegend } from './GlucoseMomentChart';

interface DiabetesGlicemiaTabProps {
  summary: GlucoseSummary;
  targets: GlucoseTargets;
  bounds: PeriodBounds;
  activeFilter: 'all' | 'above' | 'low';
  onChangeFilter: (filter: 'all' | 'above' | 'low') => void;
}

export const DiabetesGlicemiaTab: React.FC<DiabetesGlicemiaTabProps> = ({
  summary,
  targets,
  bounds,
  activeFilter,
  onChangeFilter,
}) => {
  const filteredReadings =
    activeFilter === 'above'
      ? summary.aboveReadings
      : activeFilter === 'low'
      ? summary.lowReadings
      : [];

  // Show moments with readings (matching mockup 02 which lists the 5 recorded moments)
  const tableMoments = summary.byMoment.filter(
    (m) => m.count > 0 || m.prevMedian !== null
  );

  return (
    <div className="space-y-5">
      {/* Card 1: Gráfico ampliado com legenda inline no cabeçalho (mockup 02) */}
      <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
            Glicemia por momento do dia
          </h3>
          <GlucoseMomentLegend />
        </div>

        <GlucoseMomentChart
          summary={summary}
          targets={targets}
          size="large"
          highlightFilter={activeFilter}
          hideLegend
        />

        {/* Banner e lista direta quando aberto via "Ver registros" */}
        {activeFilter !== 'all' && (
          <div className="pt-4 border-t border-[#E0DFDA] space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="text-[15px] font-bold font-jakarta text-[#7A500C]">
                {activeFilter === 'above'
                  ? `▲ Registros acima da meta (${filteredReadings.length})`
                  : `▼ Registros abaixo de ${targets.lowThreshold} mg/dL (${filteredReadings.length})`}
              </h4>
              <button
                type="button"
                onClick={() => onChangeFilter('all')}
                className="min-h-[44px] px-3 text-[14px] font-semibold text-[#0F3A45] hover:underline cursor-pointer"
              >
                Limpar filtro
              </button>
            </div>

            {filteredReadings.length === 0 ? (
              <p className="text-[14px] text-[#586870]">
                Nenhum registro neste filtro no período.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {filteredReadings.map((r) => (
                  <div
                    key={r.id}
                    className="p-3.5 rounded-xl bg-[#FEF6E7] border border-[#E8D4B0] flex items-start justify-between gap-3"
                  >
                    <div className="space-y-0.5 text-[14px]">
                      <div className="font-semibold text-[#172A30] tabular-nums">
                        {formatIsoToFullBr(r.date)} · {r.time} · {MOMENT_LABELS[r.moment].full}
                      </div>
                      {r.symptoms && r.symptoms.length > 0 && (
                        <div className="text-[#7A500C] font-medium">
                          Sintomas: {r.symptoms.join(', ')}
                        </div>
                      )}
                      {r.note && <div className="text-[#586870]">{r.note}</div>}
                      <div className="text-[#586870]">
                        {r.recordedBy === 'paciente'
                          ? 'Registrado pela paciente'
                          : `Registrado por ${r.recordedByLabel}`}
                      </div>
                    </div>
                    <span className="font-bold font-jakarta text-[15px] text-[#7A500C] tabular-nums whitespace-nowrap">
                      {activeFilter === 'above' ? '▲' : '▼'} {r.value} mg/dL
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Card 2: Este período × período anterior (mockup 02 — 4 colunas limpas) */}
      <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-4">
        <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
          Este período × período anterior
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[14px] tabular-nums">
            <thead>
              <tr className="border-b border-[#E0DFDA] text-[#586870]">
                <th className="py-3 pr-4 font-semibold font-jakarta">Momento</th>
                <th className="py-3 px-4 font-semibold font-jakarta text-right whitespace-nowrap">
                  Mediana {bounds.prevShortRange}
                </th>
                <th className="py-3 px-4 font-semibold font-jakarta text-right whitespace-nowrap">
                  Mediana {bounds.currShortRange}
                </th>
                <th className="py-3 pl-4 font-semibold font-jakarta text-right whitespace-nowrap">
                  Fora da meta
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEBE7]">
              {tableMoments.map((m) => {
                const outParts: string[] = [];
                if (m.belowCount > 0) outParts.push(`▼ ${m.belowCount} abaixo`);
                if (m.aboveCount > 0) outParts.push(`▲ ${m.aboveCount} acima`);
                const hasOut = outParts.length > 0;

                return (
                  <tr key={m.moment}>
                    <td className="py-3.5 pr-4 font-semibold text-[#172A30]">{m.fullLabel}</td>
                    <td className="py-3.5 px-4 text-right text-[#586870]">
                      {m.prevMedian !== null ? m.prevMedian : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#172A30]">
                      {m.median !== null ? m.median : '—'}
                    </td>
                    <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                      {hasOut ? (
                        <span className="text-[#7A500C] font-semibold">
                          {outParts.join(' · ')}
                        </span>
                      ) : (
                        <span className="text-[#586870]">0</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <p className="text-[14px] text-[#586870]">
          Só a comparação dos números. Sem conclusão automática.
        </p>
      </section>
    </div>
  );
};
