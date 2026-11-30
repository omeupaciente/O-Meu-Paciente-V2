import React from 'react';
import {
  classifyPressureReading,
  formatIsoToFullBr,
  PeriodBounds,
  PressureSummary,
} from '../../../lib/diabetesCalculations';
import { PressureTargets } from '../../../types/diabetesApp';
import { PressureRangeChart } from './PressureRangeChart';

interface DiabetesPressaoTabProps {
  summary: PressureSummary;
  targets: PressureTargets;
  bounds: PeriodBounds;
  highlightAboveOnly: boolean;
  onToggleHighlightAbove: (onlyAbove: boolean) => void;
}

export const DiabetesPressaoTab: React.FC<DiabetesPressaoTabProps> = ({
  summary,
  targets,
  bounds,
  highlightAboveOnly,
  onToggleHighlightAbove,
}) => {
  const aboveReadings = summary.enrichedReadings.filter((r) => r.status === 'above');

  const morningAvgAbove =
    summary.morning.avgSystolic !== null &&
    summary.morning.avgDiastolic !== null &&
    classifyPressureReading(
      summary.morning.avgSystolic,
      summary.morning.avgDiastolic,
      targets
    ) === 'above';

  const nightAvgAbove =
    summary.night.avgSystolic !== null &&
    summary.night.avgDiastolic !== null &&
    classifyPressureReading(
      summary.night.avgSystolic,
      summary.night.avgDiastolic,
      targets
    ) === 'above';

  return (
    <div className="space-y-5">
      {/* Card 1: Pressão · manhã e noite (gráfico à esquerda + 2 caixas de média à direita, mockup 03) */}
      <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
            Pressão · manhã e noite
          </h3>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[14px] text-[#586870]">
            <span className="inline-flex items-center gap-2">
              <span
                className="inline-block w-1.5 h-4 rounded-full bg-[#2A6478]"
                aria-hidden="true"
              />
              <span>Mínima a máxima de cada medição</span>
            </span>
            <span className="inline-flex items-center gap-2 text-[#7A500C]">
              <span aria-hidden="true">▲</span>
              <span>Acima da meta</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <span
                className="inline-block w-5 border-t-2 border-dashed border-[#9DA6A9]"
                aria-hidden="true"
              />
              <span>
                Meta de exemplo ({targets.systolicMax}/{targets.diastolicMax})
              </span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Gráfico agrupado Manhã × Noite */}
          <div className="lg:col-span-8">
            <PressureRangeChart
              summary={summary}
              targets={targets}
              highlightAboveOnly={highlightAboveOnly}
            />
          </div>

          {/* 2 caixas empilhadas à direita: Média da manhã e Média da noite */}
          <div className="lg:col-span-4 space-y-3.5">
            <div
              className={`rounded-xl p-4 space-y-1 ${
                morningAvgAbove
                  ? 'bg-[#F5ECD9] border border-[#E8D4B0]'
                  : 'bg-[#F3F2EE]'
              }`}
            >
              <div className="text-[14px] text-[#586870] tabular-nums">
                Média da manhã · {summary.morning.count}{' '}
                {summary.morning.count === 1 ? 'medição' : 'medições'}
              </div>
              <div
                className={`text-[22px] font-bold font-jakarta tabular-nums ${
                  morningAvgAbove ? 'text-[#7A500C]' : 'text-[#172A30]'
                }`}
              >
                {summary.morning.avgSystolic !== null
                  ? `${morningAvgAbove ? '▲ ' : ''}${summary.morning.avgSystolic}/${summary.morning.avgDiastolic}`
                  : '—'}
              </div>
            </div>

            <div
              className={`rounded-xl p-4 space-y-1 ${
                nightAvgAbove
                  ? 'bg-[#F5ECD9] border border-[#E8D4B0]'
                  : 'bg-[#F3F2EE]'
              }`}
            >
              <div className="text-[14px] text-[#586870] tabular-nums">
                Média da noite · {summary.night.count}{' '}
                {summary.night.count === 1 ? 'medição' : 'medições'}
              </div>
              <div
                className={`text-[22px] font-bold font-jakarta tabular-nums ${
                  nightAvgAbove ? 'text-[#7A500C]' : 'text-[#172A30]'
                }`}
              >
                {summary.night.avgSystolic !== null
                  ? `${nightAvgAbove ? '▲ ' : ''}${summary.night.avgSystolic}/${summary.night.avgDiastolic}`
                  : '—'}
              </div>
            </div>
          </div>
        </div>

        {/* Lista direta quando filtrado via "Ver registros" na aba Resumo */}
        {highlightAboveOnly && (
          <div className="pt-4 border-t border-[#E0DFDA] space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h4 className="text-[15px] font-bold font-jakarta text-[#7A500C]">
                ▲ Registros acima de {targets.systolicMax}/{targets.diastolicMax} mmHg (
                {aboveReadings.length})
              </h4>
              <button
                type="button"
                onClick={() => onToggleHighlightAbove(false)}
                className="min-h-[44px] px-3 text-[14px] font-semibold text-[#0F3A45] hover:underline cursor-pointer"
              >
                Limpar filtro
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {aboveReadings.map((r) => (
                <div
                  key={r.id}
                  className="p-3.5 rounded-xl bg-[#FEF6E7] border border-[#E8D4B0] flex items-start justify-between gap-3 text-[14px]"
                >
                  <div className="space-y-0.5">
                    <div className="font-semibold text-[#172A30] tabular-nums">
                      {formatIsoToFullBr(r.date)} · {r.time} ·{' '}
                      {r.period === 'manha' ? 'Manhã' : 'Noite'}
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
                    ▲ {r.systolic}/{r.diastolic}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Card 2: Este período × período anterior (mockup 03 — 4 colunas limpas) */}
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
                  Média {bounds.prevShortRange}
                </th>
                <th className="py-3 px-4 font-semibold font-jakarta text-right whitespace-nowrap">
                  Média {bounds.currShortRange}
                </th>
                <th className="py-3 pl-4 font-semibold font-jakarta text-right whitespace-nowrap">
                  Fora da meta
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEBE7]">
              {[
                { label: 'Pressão manhã', stats: summary.morning },
                { label: 'Pressão noite', stats: summary.night },
              ].map(({ label, stats }) => (
                <tr key={label}>
                  <td className="py-3.5 pr-4 font-semibold text-[#172A30]">{label}</td>
                  <td className="py-3.5 px-4 text-right text-[#586870]">
                    {stats.prevAvgSystolic !== null
                      ? `${stats.prevAvgSystolic}/${stats.prevAvgDiastolic}`
                      : '—'}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-[#172A30]">
                    {stats.avgSystolic !== null
                      ? `${stats.avgSystolic}/${stats.avgDiastolic}`
                      : '—'}
                  </td>
                  <td className="py-3.5 pl-4 text-right whitespace-nowrap">
                    {stats.count === 0 ? (
                      <span className="text-[#586870]">—</span>
                    ) : stats.aboveCount > 0 ? (
                      <span className="text-[#7A500C] font-semibold">
                        ▲ {stats.aboveCount} de {stats.count}
                      </span>
                    ) : (
                      <span className="text-[#586870]">0 de {stats.count}</span>
                    )}
                  </td>
                </tr>
              ))}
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
