import React from 'react';
import { PressureSummary } from '../../../lib/diabetesCalculations';
import { PressureTargets } from '../../../types/diabetesApp';

interface PressureRangeChartProps {
  summary: PressureSummary;
  targets: PressureTargets;
  highlightAboveOnly?: boolean;
}

export const PressureRangeChart: React.FC<PressureRangeChartProps> = ({
  summary,
  targets,
  highlightAboveOnly = false,
}) => {
  const morningReadings = summary.enrichedReadings
    .filter((r) => r.period === 'manha')
    .sort((a, b) => a.date.localeCompare(b.date));

  const nightReadings = summary.enrichedReadings
    .filter((r) => r.period === 'noite')
    .sort((a, b) => a.date.localeCompare(b.date));

  if (morningReadings.length === 0 && nightReadings.length === 0) {
    return (
      <div className="p-8 text-center text-[14px] text-[#586870] bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl">
        Nenhuma medição de pressão arterial registrada no período selecionado.
      </div>
    );
  }

  const width = 560;
  const height = 258;
  const padLeft = 46;
  const padRight = 18;
  const padTop = 20;
  const padBottom = 44;

  const plotWidth = width - padLeft - padRight;
  const plotHeight = height - padTop - padBottom;

  const yMin = 56;
  const maxSys = Math.max(
    160,
    ...summary.enrichedReadings.map((r) => r.systolic),
    targets.systolicMax + 20
  );
  const yMax = Math.ceil(maxSys / 10) * 10;

  const yScale = (val: number) => {
    const clamped = Math.max(yMin, Math.min(yMax, val));
    const ratio = (clamped - yMin) / (yMax - yMin);
    return padTop + plotHeight * (1 - ratio);
  };

  const gridTicks = [60, 80, 100, 130, 160].filter((t) => t <= yMax);
  const barWidth = 8;

  // Split plot width into two clean side-by-side clusters: Manhã (left) and Noite (right)
  const clusterGap = 54;
  const clusterWidth = (plotWidth - clusterGap) / 2;
  const morningStart = padLeft + 18;
  const nightStart = padLeft + clusterWidth + clusterGap - 6;

  const renderCluster = (
    items: typeof morningReadings,
    startX: number,
    usableWidth: number,
    clusterLabel: string
  ) => {
    const count = Math.max(items.length, 1);
    const maxStep = 26;
    const step = count > 1 ? Math.min(maxStep, (usableWidth - 20) / (count - 1)) : 0;
    const totalBarsSpan = count > 1 ? step * (count - 1) : 0;
    const offsetX = startX + (usableWidth - totalBarsSpan) / 2;
    const labelX = startX + usableWidth / 2;

    return (
      <g key={clusterLabel}>
        {items.map((r, idx) => {
          const cx = offsetX + idx * step;
          const yTop = yScale(r.systolic);
          const yBottom = yScale(r.diastolic);
          const barHeight = Math.max(10, yBottom - yTop);
          const isAbove = r.status === 'above';
          const dimmed = highlightAboveOnly && !isAbove;

          return (
            <g key={r.id} opacity={dimmed ? 0.2 : 1}>
              <rect
                x={cx - barWidth / 2}
                y={yTop}
                width={barWidth}
                height={barHeight}
                rx={4}
                fill={isAbove ? '#8C5A12' : '#2A6478'}
              />
              {isAbove && (
                <text
                  x={cx}
                  y={yTop - 5}
                  textAnchor="middle"
                  fill="#7A500C"
                  fontSize={10}
                  fontWeight={700}
                  fontFamily="DM Sans, sans-serif"
                  aria-hidden="true"
                >
                  ▲
                </text>
              )}
            </g>
          );
        })}

        <text
          x={labelX}
          y={padTop + plotHeight + 32}
          textAnchor="middle"
          fill="#172A30"
          fontSize={14}
          fontWeight={600}
          fontFamily="Plus Jakarta Sans, DM Sans, sans-serif"
        >
          {clusterLabel}
        </text>
      </g>
    );
  };

  const targetSysY = yScale(targets.systolicMax);
  const targetDiaY = yScale(targets.diastolicMax);

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto min-w-[420px]"
        role="img"
        aria-label={`Gráfico de pressão arterial manhã e noite com barras da mínima à máxima e linhas de meta em ${targets.systolicMax} e ${targets.diastolicMax} mmHg`}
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

        {/* Dashed reference lines at configured systolicMax and diastolicMax */}
        <line
          x1={padLeft}
          y1={targetSysY}
          x2={width - padRight}
          y2={targetSysY}
          stroke="#9DA6A9"
          strokeWidth={1.5}
          strokeDasharray="6 5"
        />
        <line
          x1={padLeft}
          y1={targetDiaY}
          x2={width - padRight}
          y2={targetDiaY}
          stroke="#9DA6A9"
          strokeWidth={1.5}
          strokeDasharray="6 5"
        />

        {/* Two grouped clusters: Manhã (left) and Noite (right) */}
        {renderCluster(morningReadings, morningStart, clusterWidth - 24, 'Manhã')}
        {renderCluster(nightReadings, nightStart, clusterWidth - 24, 'Noite')}
      </svg>
    </div>
  );
};
