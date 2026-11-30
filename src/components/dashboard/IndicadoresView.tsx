import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarCheck2,
  CheckCircle2,
  Clock,
  HeartPulse,
  MessageCircle,
  Percent,
  Stethoscope,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

type PeriodFilter = 'mes' | 'trimestre' | 'semestre';
type ChartViewMode = 'funil' | 'especialidade';
type ChartType = 'bar' | 'area';

interface MonthlyClinicData {
  mes: string;
  contatos: number;
  agendaram: number;
  consultaram: number;
  nutrologia: number;
  geriatria: number;
  preConsultaPreenchidas: number;
}

const MONTHLY_CLINIC_DATA: MonthlyClinicData[] = [
  {
    mes: 'Jun/26',
    contatos: 92,
    agendaram: 52,
    consultaram: 44,
    nutrologia: 27,
    geriatria: 17,
    preConsultaPreenchidas: 40,
  },
  {
    mes: 'Jul/26',
    contatos: 108,
    agendaram: 64,
    consultaram: 55,
    nutrologia: 34,
    geriatria: 21,
    preConsultaPreenchidas: 51,
  },
  {
    mes: 'Ago/26',
    contatos: 116,
    agendaram: 71,
    consultaram: 61,
    nutrologia: 37,
    geriatria: 24,
    preConsultaPreenchidas: 57,
  },
  {
    mes: 'Set/26',
    contatos: 129,
    agendaram: 82,
    consultaram: 71,
    nutrologia: 43,
    geriatria: 28,
    preConsultaPreenchidas: 67,
  },
  {
    mes: 'Out/26',
    contatos: 141,
    agendaram: 92,
    consultaram: 81,
    nutrologia: 49,
    geriatria: 32,
    preConsultaPreenchidas: 77,
  },
  {
    mes: 'Nov/26',
    contatos: 154,
    agendaram: 104,
    consultaram: 92,
    nutrologia: 56,
    geriatria: 36,
    preConsultaPreenchidas: 88,
  },
];

function formatPercent(value: number): string {
  return `${value.toFixed(1).replace('.', ',')}%`;
}

export const IndicadoresView: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodFilter>('semestre');
  const [chartViewMode, setChartViewMode] = useState<ChartViewMode>('funil');
  const [chartType, setChartType] = useState<ChartType>('bar');

  const filteredData = useMemo(() => {
    if (selectedPeriod === 'mes') return MONTHLY_CLINIC_DATA.slice(-1);
    if (selectedPeriod === 'trimestre') return MONTHLY_CLINIC_DATA.slice(-3);
    return MONTHLY_CLINIC_DATA;
  }, [selectedPeriod]);

  const summary = useMemo(() => {
    const contatos = filteredData.reduce((acc, m) => acc + m.contatos, 0);
    const agendaram = filteredData.reduce((acc, m) => acc + m.agendaram, 0);
    const consultaram = filteredData.reduce((acc, m) => acc + m.consultaram, 0);
    const nutrologia = filteredData.reduce((acc, m) => acc + m.nutrologia, 0);
    const geriatria = filteredData.reduce((acc, m) => acc + m.geriatria, 0);
    const preConsultas = filteredData.reduce((acc, m) => acc + m.preConsultaPreenchidas, 0);

    const taxaAgendamento = contatos > 0 ? (agendaram / contatos) * 100 : 0;
    const taxaComparecimento = agendaram > 0 ? (consultaram / agendaram) * 100 : 0;
    const taxaConversaoGeral = contatos > 0 ? (consultaram / contatos) * 100 : 0;
    const taxaPreConsulta = consultaram > 0 ? (preConsultas / consultaram) * 100 : 0;
    const faltasOuCancelamentos = Math.max(0, agendaram - consultaram);
    const naoAgendaram = Math.max(0, contatos - agendaram);

    return {
      contatos,
      agendaram,
      consultaram,
      nutrologia,
      geriatria,
      preConsultas,
      taxaAgendamento,
      taxaComparecimento,
      taxaConversaoGeral,
      taxaPreConsulta,
      faltasOuCancelamentos,
      naoAgendaram,
    };
  }, [filteredData]);

  const specialtyDistribution = useMemo(() => {
    const total = summary.nutrologia + summary.geriatria || 1;
    return [
      {
        name: 'Nutrologia',
        value: summary.nutrologia,
        color: '#0F3A45',
        percentual: formatPercent((summary.nutrologia / total) * 100),
      },
      {
        name: 'Geriatria',
        value: summary.geriatria,
        color: '#4B6B60',
        percentual: formatPercent((summary.geriatria / total) * 100),
      },
    ];
  }, [summary.nutrologia, summary.geriatria]);

  const periodLabel =
    selectedPeriod === 'mes'
      ? 'Mês atual (Nov/26)'
      : selectedPeriod === 'trimestre'
      ? 'Último trimestre (Set–Nov/26)'
      : 'Últimos 6 meses (Jun–Nov/26)';

  const CustomChartTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload || !payload.length) return null;

    if (chartViewMode === 'funil') {
      const row = payload[0]?.payload as MonthlyClinicData | undefined;
      if (!row) return null;
      const convMes = row.contatos > 0 ? (row.consultaram / row.contatos) * 100 : 0;
      const agendMes = row.contatos > 0 ? (row.agendaram / row.contatos) * 100 : 0;
      return (
        <div className="bg-white border border-[#E0DFDA] p-3.5 rounded-[10px] shadow-lg font-dm text-xs space-y-1.5 min-w-[205px]">
          <p className="font-bold text-[#172A30] font-jakarta border-b border-[#EBEAE5] pb-1 m-0">
            {label}
          </p>
          <div className="flex items-center justify-between gap-4 text-[#2A6478]">
            <span>Contatos recebidos</span>
            <span className="font-bold tabular-nums">{row.contatos}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-[#4B6B60]">
            <span>Agendaram ({formatPercent(agendMes)})</span>
            <span className="font-bold tabular-nums">{row.agendaram}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-[#0F3A45]">
            <span>Consultaram</span>
            <span className="font-bold tabular-nums">{row.consultaram}</span>
          </div>
          <div className="pt-1.5 border-t border-[#EBEAE5] flex items-center justify-between font-bold text-[#0F3A45]">
            <span>Conversão geral</span>
            <span className="tabular-nums">{formatPercent(convMes)}</span>
          </div>
        </div>
      );
    }

    return (
      <div className="bg-white border border-[#E0DFDA] p-3.5 rounded-[10px] shadow-lg font-dm text-xs space-y-1.5 min-w-[175px]">
        <p className="font-bold text-[#172A30] font-jakarta border-b border-[#EBEAE5] pb-1 m-0">
          {label}
        </p>
        <div className="flex items-center justify-between text-[#0F3A45]">
          <span>Nutrologia</span>
          <span className="font-bold tabular-nums">{payload[0]?.value} consultas</span>
        </div>
        <div className="flex items-center justify-between text-[#4B6B60]">
          <span>Geriatria</span>
          <span className="font-bold tabular-nums">{payload[1]?.value} consultas</span>
        </div>
        <div className="pt-1 border-t border-[#EBEAE5] flex items-center justify-between font-bold text-[#172A30]">
          <span>Total</span>
          <span className="tabular-nums">
            {(payload[0]?.value || 0) + (payload[1]?.value || 0)}
          </span>
        </div>
      </div>
    );
  };

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) return null;
    const data = payload[0];
    return (
      <div className="bg-white border border-[#E0DFDA] p-2.5 rounded-[10px] shadow-lg font-dm text-xs space-y-0.5">
        <p className="font-bold text-[#172A30] font-jakarta m-0">{data.name}</p>
        <p className="text-[#586870] m-0 tabular-nums">
          <span className="font-bold text-[#0F3A45]">{data.value} consultas</span> (
          {data.payload.percentual})
        </p>
      </div>
    );
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6 font-dm text-[#172A30]">
      {/* Page Header & Period Filter */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#586870]">
            <span>Indicadores do Consultório</span>
            <span aria-hidden="true">·</span>
            <span>{periodLabel}</span>
          </div>
          <h1 className="m-0 mt-1 font-jakarta text-[28px] font-semibold tracking-[-0.02em] text-[#0F3A45]">
            Conversão de Atendimento e Performance
          </h1>
          <p className="m-0 mt-1 text-[14.5px] text-[#586870]">
            Acompanhe quantos contatos chegaram à clínica, quantos agendaram, quantos consultaram e
            a taxa de conversão real em cada etapa.
          </p>
        </div>

        <div
          role="group"
          aria-label="Período dos indicadores"
          className="bg-[#EBEAE5] p-1 rounded-[10px] inline-flex items-center gap-1 self-start sm:self-auto shrink-0"
        >
          {(
            [
              { id: 'mes' as PeriodFilter, label: 'Mês atual' },
              { id: 'trimestre' as PeriodFilter, label: 'Último trimestre' },
              { id: 'semestre' as PeriodFilter, label: 'Últimos 6 meses' },
            ] as const
          ).map((period) => {
            const active = selectedPeriod === period.id;
            return (
              <button
                key={period.id}
                type="button"
                onClick={() => setSelectedPeriod(period.id)}
                className={`px-3 py-1.5 rounded-[7px] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#0F3A45] text-white'
                    : 'text-[#586870] hover:text-[#172A30]'
                }`}
              >
                {period.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Primary 4-Column Conversion KPI Strip */}
      <section aria-label="Resumo de conversão" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] space-y-2">
          <div className="flex items-center justify-between text-[#586870]">
            <span className="text-[13px] font-semibold">Contatos recebidos</span>
            <MessageCircle className="w-4 h-4 text-[#2A6478]" />
          </div>
          <div className="text-[32px] leading-none font-bold font-jakarta text-[#0F3A45] tabular-nums">
            {summary.contatos}
          </div>
          <div className="text-[12.5px] text-[#586870] flex items-center gap-1.5">
            <ArrowUpRight className="w-3.5 h-3.5 text-[#3B5C51] shrink-0" />
            <span>WhatsApp da recepção e telefone</span>
          </div>
        </div>

        <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] space-y-2">
          <div className="flex items-center justify-between text-[#586870]">
            <span className="text-[13px] font-semibold">Agendaram consulta</span>
            <CalendarCheck2 className="w-4 h-4 text-[#4B6B60]" />
          </div>
          <div className="text-[32px] leading-none font-bold font-jakarta text-[#0F3A45] tabular-nums">
            {summary.agendaram}
          </div>
          <div className="text-[12.5px] text-[#3B5C51] font-medium tabular-nums">
            {formatPercent(summary.taxaAgendamento)} dos contatos recebidos
          </div>
        </div>

        <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] space-y-2">
          <div className="flex items-center justify-between text-[#586870]">
            <span className="text-[13px] font-semibold">Consultaram</span>
            <CheckCircle2 className="w-4 h-4 text-[#0F3A45]" />
          </div>
          <div className="text-[32px] leading-none font-bold font-jakarta text-[#0F3A45] tabular-nums">
            {summary.consultaram}
          </div>
          <div className="text-[12.5px] text-[#3B5C51] font-medium tabular-nums">
            {formatPercent(summary.taxaComparecimento)} de comparecimento
          </div>
        </div>

        <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] space-y-2">
          <div className="flex items-center justify-between text-[#586870]">
            <span className="text-[13px] font-semibold">Taxa de conversão</span>
            <Percent className="w-4 h-4 text-[#7B4A37]" />
          </div>
          <div className="text-[32px] leading-none font-bold font-jakarta text-[#0F3A45] tabular-nums">
            {formatPercent(summary.taxaConversaoGeral)}
          </div>
          <div className="text-[12.5px] text-[#586870] tabular-nums">
            Contatos que efetivamente consultaram
          </div>
        </div>
      </section>

      {/* Visual Conversion Funnel Breakdown */}
      <section
        aria-label="Funil de conversão da clínica"
        className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] p-6 space-y-5"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="m-0 font-jakarta text-[18px] font-semibold text-[#0F3A45]">
              Funil de conversão do atendimento
            </h2>
            <p className="m-0 mt-0.5 text-[13.5px] text-[#586870]">
              Passagem de cada etapa desde a chegada do contato até a consulta realizada.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 text-[13px] text-[#586870] tabular-nums">
            <span>Não agendaram: {summary.naoAgendaram}</span>
            <span aria-hidden="true">·</span>
            <span>Faltas / cancelamentos: {summary.faltasOuCancelamentos}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {/* Step 1 */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[13.5px] font-semibold text-[#172A30]">
                1. Contatos recebidos
              </span>
              <span className="text-[13px] font-semibold text-[#586870] tabular-nums">100,0%</span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#EBEAE5] overflow-hidden">
              <div className="h-full bg-[#2A6478] rounded-full" style={{ width: '100%' }} />
            </div>
            <div className="flex items-baseline justify-between text-[13px]">
              <span className="font-jakarta text-[22px] font-bold text-[#0F3A45] tabular-nums">
                {summary.contatos}
              </span>
              <span className="text-[#586870]">Base inicial do período</span>
            </div>
          </div>

          {/* Step 2 */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[13.5px] font-semibold text-[#172A30] inline-flex items-center gap-1.5">
                <ArrowRight className="w-3.5 h-3.5 text-[#586870] hidden md:inline" />
                <span>2. Agendaram</span>
              </span>
              <span className="text-[13px] font-semibold text-[#3B5C51] tabular-nums">
                {formatPercent(summary.taxaAgendamento)}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#EBEAE5] overflow-hidden">
              <div
                className="h-full bg-[#4B6B60] rounded-full transition-all"
                style={{ width: `${Math.min(100, summary.taxaAgendamento)}%` }}
              />
            </div>
            <div className="flex items-baseline justify-between text-[13px]">
              <span className="font-jakarta text-[22px] font-bold text-[#0F3A45] tabular-nums">
                {summary.agendaram}
              </span>
              <span className="text-[#586870] tabular-nums">
                {summary.naoAgendaram} sem agenda confirmada
              </span>
            </div>
          </div>

          {/* Step 3 */}
          <div className="space-y-2.5">
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-[13.5px] font-semibold text-[#172A30] inline-flex items-center gap-1.5">
                <ArrowRight className="w-3.5 h-3.5 text-[#586870] hidden md:inline" />
                <span>3. Consultaram</span>
              </span>
              <span className="text-[13px] font-semibold text-[#0F3A45] tabular-nums">
                {formatPercent(summary.taxaConversaoGeral)}
              </span>
            </div>
            <div className="h-3 w-full rounded-full bg-[#EBEAE5] overflow-hidden">
              <div
                className="h-full bg-[#0F3A45] rounded-full transition-all"
                style={{ width: `${Math.min(100, summary.taxaConversaoGeral)}%` }}
              />
            </div>
            <div className="flex items-baseline justify-between text-[13px]">
              <span className="font-jakarta text-[22px] font-bold text-[#0F3A45] tabular-nums">
                {summary.consultaram}
              </span>
              <span className="text-[#3B5C51] font-medium tabular-nums">
                {formatPercent(summary.taxaComparecimento)} dos agendados
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Charts Grid: Monthly Funnel / Specialty Evolution + Specialty Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-[#EBEAE5] pb-4">
            <div>
              <h3 className="m-0 font-jakarta text-[17px] font-semibold text-[#0F3A45] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#0F3A45]" />
                <span>
                  {chartViewMode === 'funil'
                    ? 'Evolução mensal: Contatos, Agendamentos e Consultas'
                    : 'Consultas realizadas por especialidade'}
                </span>
              </h3>
              <p className="m-0 mt-0.5 text-[13px] text-[#586870]">
                {chartViewMode === 'funil'
                  ? 'Comparativo mês a mês do volume de entrada e efetivação de consultas.'
                  : 'Distribuição mensal entre Nutrologia e Geriatria.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="flex items-center gap-1 bg-[#EBEAE5] p-1 rounded-[9px] text-[12px]">
                <button
                  type="button"
                  onClick={() => setChartViewMode('funil')}
                  className={`px-2.5 py-1 rounded-[6px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    chartViewMode === 'funil'
                      ? 'bg-white text-[#0F3A45]'
                      : 'text-[#586870] hover:text-[#172A30]'
                  }`}
                >
                  Funil
                </button>
                <button
                  type="button"
                  onClick={() => setChartViewMode('especialidade')}
                  className={`px-2.5 py-1 rounded-[6px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    chartViewMode === 'especialidade'
                      ? 'bg-white text-[#0F3A45]'
                      : 'text-[#586870] hover:text-[#172A30]'
                  }`}
                >
                  Especialidades
                </button>
              </div>

              <div className="flex items-center gap-1 bg-[#EBEAE5] p-1 rounded-[9px] text-[12px]">
                <button
                  type="button"
                  onClick={() => setChartType('bar')}
                  className={`px-2.5 py-1 rounded-[6px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    chartType === 'bar'
                      ? 'bg-white text-[#0F3A45]'
                      : 'text-[#586870] hover:text-[#172A30]'
                  }`}
                >
                  Barras
                </button>
                <button
                  type="button"
                  onClick={() => setChartType('area')}
                  className={`px-2.5 py-1 rounded-[6px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    chartType === 'area'
                      ? 'bg-white text-[#0F3A45]'
                      : 'text-[#586870] hover:text-[#172A30]'
                  }`}
                >
                  Área
                </button>
              </div>
            </div>
          </div>

          <div className="h-72 w-full min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' ? (
                <BarChart
                  data={filteredData}
                  margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E4DE" />
                  <XAxis
                    dataKey="mes"
                    stroke="#586870"
                    fontSize={12}
                    tickLine={false}
                    axisLine={{ stroke: '#E0DFDA' }}
                  />
                  <YAxis stroke="#586870" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomChartTooltip />} />
                  {chartViewMode === 'funil' ? (
                    <>
                      <Bar dataKey="contatos" name="Contatos" fill="#2A6478" radius={[4, 4, 0, 0]} />
                      <Bar
                        dataKey="agendaram"
                        name="Agendaram"
                        fill="#4B6B60"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="consultaram"
                        name="Consultaram"
                        fill="#0F3A45"
                        radius={[4, 4, 0, 0]}
                      />
                    </>
                  ) : (
                    <>
                      <Bar
                        dataKey="nutrologia"
                        name="Nutrologia"
                        fill="#0F3A45"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="geriatria"
                        name="Geriatria"
                        fill="#4B6B60"
                        radius={[4, 4, 0, 0]}
                      />
                    </>
                  )}
                </BarChart>
              ) : (
                <AreaChart
                  data={filteredData}
                  margin={{ top: 10, right: 10, left: -18, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="gradContatos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2A6478" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#2A6478" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="gradAgendados" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4B6B60" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#4B6B60" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="gradConsultaram" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0F3A45" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#0F3A45" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E4DE" />
                  <XAxis
                    dataKey="mes"
                    stroke="#586870"
                    fontSize={12}
                    tickLine={false}
                    axisLine={{ stroke: '#E0DFDA' }}
                  />
                  <YAxis stroke="#586870" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomChartTooltip />} />
                  {chartViewMode === 'funil' ? (
                    <>
                      <Area
                        type="monotone"
                        dataKey="contatos"
                        name="Contatos"
                        stroke="#2A6478"
                        strokeWidth={2.2}
                        fill="url(#gradContatos)"
                      />
                      <Area
                        type="monotone"
                        dataKey="agendaram"
                        name="Agendaram"
                        stroke="#4B6B60"
                        strokeWidth={2.2}
                        fill="url(#gradAgendados)"
                      />
                      <Area
                        type="monotone"
                        dataKey="consultaram"
                        name="Consultaram"
                        stroke="#0F3A45"
                        strokeWidth={2.5}
                        fill="url(#gradConsultaram)"
                      />
                    </>
                  ) : (
                    <>
                      <Area
                        type="monotone"
                        dataKey="nutrologia"
                        name="Nutrologia"
                        stroke="#0F3A45"
                        strokeWidth={2.5}
                        fill="url(#gradConsultaram)"
                      />
                      <Area
                        type="monotone"
                        dataKey="geriatria"
                        name="Geriatria"
                        stroke="#4B6B60"
                        strokeWidth={2.5}
                        fill="url(#gradAgendados)"
                      />
                    </>
                  )}
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>

          <div className="pt-3 border-t border-[#EBEAE5] flex flex-wrap items-center justify-between gap-4 text-[12.5px]">
            {chartViewMode === 'funil' ? (
              <div className="flex flex-wrap items-center gap-5">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-[#2A6478]" />
                  <span className="font-semibold text-[#172A30]">Contatos</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-[#4B6B60]" />
                  <span className="font-semibold text-[#172A30]">Agendaram</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0F3A45]" />
                  <span className="font-semibold text-[#172A30]">Consultaram</span>
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-5">
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-[#0F3A45]" />
                  <span className="font-semibold text-[#172A30]">Nutrologia</span>
                </span>
                <span className="inline-flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-[#4B6B60]" />
                  <span className="font-semibold text-[#172A30]">Geriatria</span>
                </span>
              </div>
            )}

            <span className="text-[#3B5C51] font-semibold tabular-nums">
              Conversão geral: {formatPercent(summary.taxaConversaoGeral)}
            </span>
          </div>
        </div>

        {/* Right Column: Specialty Distribution + Pre-Consulta Efficiency */}
        <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] p-6 flex flex-col justify-between gap-5">
          <div>
            <h3 className="m-0 font-jakarta text-[17px] font-semibold text-[#0F3A45] flex items-center gap-2">
              <Stethoscope className="w-4 h-4 text-[#4B6B60]" />
              <span>Consultas por especialidade</span>
            </h3>
            <p className="m-0 mt-0.5 text-[13px] text-[#586870]">
              Volume efetivamente consultado no período
            </p>
          </div>

          <div className="h-52 w-full relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={specialtyDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={56}
                  outerRadius={82}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {specialtyDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomPieTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
              <span className="text-[24px] font-bold font-jakarta text-[#0F3A45] tabular-nums">
                {summary.consultaram}
              </span>
              <span className="text-[11px] font-semibold text-[#586870]">Consultas</span>
            </div>
          </div>

          <div className="divide-y divide-[#EBEAE5] border-t border-[#EBEAE5]">
            {specialtyDistribution.map((item) => (
              <div
                key={item.name}
                className="py-2.5 flex items-center justify-between text-[13.5px]"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="font-semibold text-[#172A30]">{item.name}</span>
                </div>
                <div className="text-right tabular-nums">
                  <span className="font-semibold text-[#0F3A45]">{item.value}</span>
                  <span className="text-[#586870] ml-2">({item.percentual})</span>
                </div>
              </div>
            ))}

            <div className="pt-3 flex items-center justify-between text-[13px] text-[#586870]">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#2A6478]" />
                <span>Pré-consulta preenchida</span>
              </span>
              <span className="font-semibold text-[#0F3A45] tabular-nums">
                {formatPercent(summary.taxaPreConsulta)} ({summary.preConsultas})
              </span>
            </div>

            <div className="pt-2.5 flex items-center justify-between text-[13px] text-[#586870]">
              <span className="inline-flex items-center gap-1.5">
                <HeartPulse className="w-3.5 h-3.5 text-[#7B4A37]" />
                <span>Tempo médio economizado</span>
              </span>
              <span className="font-semibold text-[#0F3A45] tabular-nums">18,5 min / consulta</span>
            </div>
          </div>
        </div>
      </div>

      {/* Monthly Conversion Breakdown Table */}
      <section
        aria-label="Detalhamento mensal de conversão"
        className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-[#EBEAE5] flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="m-0 font-jakarta text-[16px] font-semibold text-[#0F3A45]">
            Detalhamento mensal de contatos e conversão
          </h3>
          <span className="text-[12.5px] text-[#586870]">
            Taxa de agendamento = Agendaram / Contatos · Conversão geral = Consultaram / Contatos
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[#EBEAE5] bg-[#F3F2EE]/60 text-[#586870] text-[12.5px] font-semibold">
                <th className="py-3 px-6">Mês</th>
                <th className="py-3 px-4 text-right">Contatos</th>
                <th className="py-3 px-4 text-right">Agendaram</th>
                <th className="py-3 px-4 text-right">Consultaram</th>
                <th className="py-3 px-4 text-right">Contato → Agenda</th>
                <th className="py-3 px-4 text-right">Comparecimento</th>
                <th className="py-3 px-6 text-right">Conversão geral</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBEAE5] tabular-nums">
              {filteredData.map((row) => {
                const taxaAgenda = row.contatos > 0 ? (row.agendaram / row.contatos) * 100 : 0;
                const taxaComp = row.agendaram > 0 ? (row.consultaram / row.agendaram) * 100 : 0;
                const taxaConv = row.contatos > 0 ? (row.consultaram / row.contatos) * 100 : 0;
                return (
                  <tr key={row.mes} className="hover:bg-[#F3F2EE]/45 transition-colors">
                    <td className="py-3 px-6 font-semibold text-[#172A30]">{row.mes}</td>
                    <td className="py-3 px-4 text-right text-[#172A30]">{row.contatos}</td>
                    <td className="py-3 px-4 text-right text-[#172A30]">{row.agendaram}</td>
                    <td className="py-3 px-4 text-right font-semibold text-[#0F3A45]">
                      {row.consultaram}
                    </td>
                    <td className="py-3 px-4 text-right text-[#586870]">
                      {formatPercent(taxaAgenda)}
                    </td>
                    <td className="py-3 px-4 text-right text-[#586870]">
                      {formatPercent(taxaComp)}
                    </td>
                    <td className="py-3 px-6 text-right font-semibold text-[#3B5C51]">
                      {formatPercent(taxaConv)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="border-t border-[#E0DFDA] bg-[#F3F2EE]/75 font-semibold text-[#0F3A45] tabular-nums">
                <td className="py-3 px-6">Total do período</td>
                <td className="py-3 px-4 text-right">{summary.contatos}</td>
                <td className="py-3 px-4 text-right">{summary.agendaram}</td>
                <td className="py-3 px-4 text-right">{summary.consultaram}</td>
                <td className="py-3 px-4 text-right">{formatPercent(summary.taxaAgendamento)}</td>
                <td className="py-3 px-4 text-right">
                  {formatPercent(summary.taxaComparecimento)}
                </td>
                <td className="py-3 px-6 text-right">
                  {formatPercent(summary.taxaConversaoGeral)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </section>
    </div>
  );
};
