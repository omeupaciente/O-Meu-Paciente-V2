import React from 'react';
import { GlucoseSummary } from '../../../lib/diabetesCalculations';
import { MOMENT_LABELS } from '../../../data/diabetesMockData';
import { GlucoseTargets } from '../../../types/diabetesApp';

interface GlucoseMomentChartProps {
  summary: GlucoseSummary;
  targets: GlucoseTargets;
  size?: 'compact' | 'large';
  highlightFilter?: 'all' | 'above' | 'low';
  hideLegend?: boolean;
}

export const GlucoseMomentLegend: React.FC = () => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[14px] text-[#586870]">
    <span className="inline-flex items-center gap-1.5">
      <span
        className="inline-block w-3.5 h-3.5 rounded-[3px] bg-[#E2E9E5]"
        aria-hidden="true"
      />
      <span>Faixa da meta (exemplo)</span>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span
        className="inline-block w-2.5 h-2.5 rounded-full bg-[#0F3A45]"
        aria-hidden="true"
      />
      <span>Cada medição</span>
    </span>
    <span className="inline-flex items-center gap-1.5 text-[#7A500C]">
      <span
        className="inline-block w-2.5 h-2.5 rotate-45 bg-[#8C5A12]"
        aria-hidden="true"
      />
      <span>▲/▼ Fora da faixa</span>
    </span>
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-block w-4 h-[2.5px] bg-[#7A4B31] rounded-full" aria-hidden="true" />
      <span>Mediana</span>
    </span>
  </div>
);

export const GlucoseMomentChart: React.FC<GlucoseMomentChartProps> = ({
  summary,
  targets,
  size = 'compact',
  highlightFilter = 'all',
  hideLegend = false,
}) => {
  const isLarge = size === 'large';
  const width = isLarge ? 920 : 680;
  const height = isLarge ? 340 : 268;
  const padLeft = 52;
  const padRight = 20;
  const padTop = 20;
  const padBottom = isLarge ? 68 : 60;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const yMin = 50;
  const yMax = Math.max(320, summary.max ?? 240, targets.afterMealMax + 60);

  const yScale = (val: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, val));
    const ratio = (clamped - yMin) / (yMax - yMin);
    return padTop + plotHeight * (1 - ratio);
  };

  const gridTicks = [70, 130, 180, 250, 320].filter((t) => t <= yMax);
  const colWidth = plotWidth / summary.byMoment.length;
  const bandWidth = Math.min(colWidth * 0.68, isLarge ? 104 : 74);

  // Deterministic horizontal spread inside each column so points remain cleanly readable
  const getPointX = (colCenter: number, idx: number, total: number) => {
    if (total <= 1) return colCenter;
    const spread = bandWidth * 0.66;
    const slots = Math.min(total, 6);
    const slotIdx = idx % slots;
    const normalized = slots === 1 ? 0 : slotIdx / (slots - 1) - 0.5;
    const rowShift = Math.floor(idx / slots) % 2 === 0 ? 0 : 3.5;
    return colCenter + normalized * spread + (normalized >= 0 ? -rowShift : rowShift);
  };

  const buildCaption = () => {
    const topAbove = summary.mostFrequentAboveMoment;
    if (summary.total === 0) {
      return 'Nenhuma medição de glicemia registrada no período selecionado.';
    }
    if (topAbove) {
      const limit = topAbove.isBeforeMeal ? targets.beforeMealMax : targets.afterMealMax;
      return `Pontos âmbar ficaram fora da faixa. ${topAbove.fullLabel}, ${topAbove.aboveCount} de ${topAbove.count} medições acima de ${limit}.`;
    }
    if (summary.lowReadings.length > 0) {
      return `Pontos âmbar ficaram fora da faixa. ${summary.lowReadings.length} ${summary.lowReadings.length === 1 ? 'medição' : 'medições'} abaixo de ${targets.lowThreshold} no período.`;
    }
    return `Todas as ${summary.total} medições registradas no período ficaram dentro da faixa definida.`;
  };

  return (
    <div className="space-y-3">
      {!hideLegend && <GlucoseMomentLegend />}

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[540px]"
          role="img"
          aria-label="Gráfico de glicemia por momento do dia com faixa da meta, cada medição e mediana"
        >
          {/* Horizontal grid lines */}
          {gridTicks.map((tick) => {
            const y = yScale(tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={width - padRight}
                  y2={y}
                  stroke="#EEEDE9"
                  strokeWidth={1}
                />
                <text
                  x={padLeft - 10}
                  y={y + 4}
                  textAnchor="end"
                  fill="#6E7C82"
                  fontSize={14}
                  fontFamily="DM Sans, sans-serif"
                >
                  {tick}
                </text>
              </g>
            );
          })}

          {/* 6 Moment columns */}
          {summary.byMoment.map((m, colIdx) => {
            const colCenter = padLeft + colWidth * (colIdx + 0.5);
            const bandTop = yScale(m.targetMax);
            const bandBottom = yScale(m.targetMin);
            const bandHeight = Math.max(14, bandBottom - bandTop);
            const meta = MOMENT_LABELS[m.moment];

            return (
              <g key={m.moment}>
                {/* Soft sage target band rectangle */}
                <rect
                  x={colCenter - bandWidth / 2}
                  y={bandTop}
                  width={bandWidth}
                  height={bandHeight}
                  rx={6}
                  fill="#E2E9E5"
                />

                {/* Median horizontal dash — never connects across columns */}
                {m.median !== null && (
                  <line
                    x1={colCenter - bandWidth / 2 - 4}
                    y1={yScale(m.median)}
                    x2={colCenter + bandWidth / 2 + 4}
                    y2={yScale(m.median)}
                    stroke="#7A4B31"
                    strokeWidth={2.5}
                    strokeLinecap="round"
                  />
                )}

                {/* Individual measurement points — zero connecting lines */}
                {m.readings.map((reading, idx) => {
                  const cx = getPointX(colCenter, idx, m.readings.length);
                  const cy = yScale(reading.value);
                  const isOut = reading.status !== 'within';

                  const dimmed =
                    (highlightFilter === 'above' && reading.status !== 'above') ||
                    (highlightFilter === 'low' && !reading.isLow);

                  const opacity = dimmed ? 0.18 : 1;
                  const dotR = isLarge ? 4.4 : 3.7;

                  if (isOut) {
                    // Diamond marker for out-of-target values (never color alone)
                    return (
                      <polygon
                        key={reading.id}
                        points={`${cx},${cy - dotR - 0.8} ${cx + dotR + 0.8},${cy} ${cx},${cy + dotR + 0.8} ${cx - dotR - 0.8},${cy}`}
                        fill="#8C5A12"
                        stroke="#FFFFFF"
                        strokeWidth={0.9}
                        opacity={opacity}
                      />
                    );
                  }

                  return (
                    <circle
                      key={reading.id}
                      cx={cx}
                      cy={cy}
                      r={dotR}
                      fill="#0F3A45"
                      stroke="#FFFFFF"
                      strokeWidth={0.9}
                      opacity={opacity}
                    />
                  );
                })}

                {/* Two-line X-axis moment label matching mockups 01 & 02 */}
                <text
                  x={colCenter}
                  y={padTop + plotHeight + 24}
                  textAnchor="middle"
                  fill="#172A30"
                  fontSize={14}
                  fontWeight={600}
                  fontFamily="Plus Jakarta Sans, DM Sans, sans-serif"
                >
                  {meta.line1}
                </text>
                <text
                  x={colCenter}
                  y={padTop + plotHeight + 43}
                  textAnchor="middle"
                  fill="#586870"
                  fontSize={14}
                  fontFamily="DM Sans, sans-serif"
                >
                  {m.count === 0 ? `${meta.line2} · sem registro` : meta.line2}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <p className="text-[14px] text-[#586870] leading-relaxed">{buildCaption()}</p>
    </div>
  );
};
