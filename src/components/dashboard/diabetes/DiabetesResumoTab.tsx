import React, { useState } from 'react';
import { Activity, Check, Copy, Droplet, Syringe } from 'lucide-react';
import {
  AttentionSignalItem,
  GlucoseSummary,
  InsulinSummary,
  PressureSummary,
} from '../../../lib/diabetesCalculations';
import {
  DiabetesPatientProfile,
  PatientDiabetesConfig,
  SignalFilterTarget,
  TreatmentPlan,
} from '../../../types/diabetesApp';
import { GlucoseMomentChart } from './GlucoseMomentChart';

interface DiabetesResumoTabProps {
  profile: DiabetesPatientProfile;
  config: PatientDiabetesConfig;
  treatment: TreatmentPlan;
  glucose: GlucoseSummary;
  pressure: PressureSummary;
  insulin: InsulinSummary;
  signals: AttentionSignalItem[];
  summaryText: string;
  onNavigateFromSignal: (target: SignalFilterTarget) => void;
}

export const DiabetesResumoTab: React.FC<DiabetesResumoTabProps> = ({
  profile,
  config,
  treatment,
  glucose,
  pressure,
  insulin,
  signals,
  summaryText,
  onNavigateFromSignal,
}) => {
  const [copied, setCopied] = useState(false);

  const activeSignalsCount = signals.filter((s) => s.active).length;

  const formatInsulinSummary = () =>
    treatment.insulins.map((i) => {
      const name = /^insulina/i.test(i.type) ? i.type : `Insulina ${i.type}`;
      const dose = /ui/i.test(i.dose) ? i.dose : `${i.dose} UI`;
      const sched = i.scheduleInApp ? ` no ${i.scheduleInApp.toLowerCase()}` : '';
      return `${name} ${dose}${sched}`;
    });

  const treatmentInlineSummary = [
    ...formatInsulinSummary(),
    ...treatment.medications
      .slice(0, 1)
      .map((m) => `${m.name} ${m.dose} no ${m.schedule.toLowerCase()}`),
  ].join(' · ');

  const firstInsulinTitle =
    treatment.insulins.length > 0
      ? `Insulina · ${treatment.insulins[0].type.replace(/^Insulina\s+/i, '')} ${treatment.insulins[0].scheduleInApp.split(' ')[0].toLowerCase()}`
      : 'Insulina';

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = summaryText;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2600);
  };

  const pct = (part: number, total: number) =>
    total > 0 ? Math.max(part > 0 ? 4 : 0, Math.round((part / total) * 100)) : 0;

  const pressureSplitText =
    pressure.total === 0
      ? 'Sem medições de pressão no período.'
      : pressure.morning.count === pressure.night.count
      ? `${pressure.total} medições, metade de manhã e metade à noite.`
      : `${pressure.total} medições (${pressure.morning.count} pela manhã e ${pressure.night.count} à noite).`;

  return (
    <div className="space-y-5">
      {/* 1. Faixa com metas da paciente, tratamento em vigor e último exame */}
      <div className="bg-white border border-[#E0DFDA] rounded-xl p-5 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="space-y-1">
          <div className="text-[14px] text-[#586870]">Metas de glicemia (exemplo)</div>
          <div className="text-[16px] font-bold font-jakarta text-[#172A30] tabular-nums">
            {config.glucoseTargets.beforeMealMin}–{config.glucoseTargets.beforeMealMax} antes · &lt;
            {config.glucoseTargets.afterMealMax} depois
          </div>
        </div>

        <div className="space-y-1 md:border-l md:border-[#E0DFDA] md:pl-5">
          <div className="text-[14px] text-[#586870]">Tratamento em vigor</div>
          <div className="text-[16px] font-bold font-jakarta text-[#172A30] leading-snug">
            {treatmentInlineSummary || 'Nenhum item cadastrado'}
          </div>
        </div>

        <div className="space-y-1 md:border-l md:border-[#E0DFDA] md:pl-5">
          <div className="text-[14px] text-[#586870]">Último exame informado</div>
          <div className="text-[16px] font-bold font-jakarta text-[#172A30] tabular-nums">
            {profile.lastExam.name} {profile.lastExam.value}
          </div>
          <div className="text-[14px] text-[#586870] tabular-nums">{profile.lastExam.date}</div>
        </div>
      </div>

      {/* 2. Três cartões lado a lado, mesmo tamanho */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
        {/* Cartão 1: Glicemia */}
        <section className="bg-white border border-[#E0DFDA] rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#F3F2EE] border border-[#E0DFDA] flex items-center justify-center shrink-0">
                <Droplet className="w-4 h-4 text-[#0F3A45]" aria-hidden="true" />
              </div>
              <h3 className="text-[17px] font-bold font-jakarta text-[#172A30]">Glicemia</h3>
            </div>

            <dl className="space-y-2.5 text-[15px]">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#586870]">Mediana antes de comer</dt>
                <dd className="font-bold font-jakarta text-[#172A30] tabular-nums whitespace-nowrap">
                  {glucose.beforeMealMedian !== null ? `${glucose.beforeMealMedian} mg/dL` : '—'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#586870]">Mediana depois de comer</dt>
                <dd className="font-bold font-jakarta text-[#172A30] tabular-nums whitespace-nowrap">
                  {glucose.afterMealMedian !== null ? `${glucose.afterMealMedian} mg/dL` : '—'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#586870]">Menor · maior</dt>
                <dd className="font-bold font-jakarta text-[#172A30] tabular-nums whitespace-nowrap">
                  {glucose.min !== null && glucose.max !== null
                    ? `${glucose.min} · ${glucose.max}`
                    : '—'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-2.5 pt-2">
            <div
              className="w-full h-2.5 rounded-full bg-[#EBEAE5] overflow-hidden flex gap-0.5"
              aria-label={`Distribuição de glicemia: ${glucose.belowCount} abaixo, ${glucose.withinCount} dentro, ${glucose.aboveCount} acima da meta`}
            >
              {glucose.belowCount > 0 && (
                <div
                  className="h-full bg-[#7A500C]"
                  style={{ width: `${pct(glucose.belowCount, glucose.total)}%` }}
                />
              )}
              {glucose.withinCount > 0 && (
                <div
                  className="h-full bg-[#4B6B60]"
                  style={{ width: `${pct(glucose.withinCount, glucose.total)}%` }}
                />
              )}
              {glucose.aboveCount > 0 && (
                <div
                  className="h-full bg-[#B57C28]"
                  style={{ width: `${pct(glucose.aboveCount, glucose.total)}%` }}
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-2 text-[14px] tabular-nums flex-wrap">
              <span
                className={
                  glucose.belowCount > 0 ? 'text-[#7A500C] font-semibold' : 'text-[#586870]'
                }
              >
                ▼ Abaixo {glucose.belowCount}
              </span>
              <span className="text-[#3B5C51] font-medium">Dentro {glucose.withinCount}</span>
              <span
                className={
                  glucose.aboveCount > 0 ? 'text-[#7A500C] font-semibold' : 'text-[#586870]'
                }
              >
                ▲ Acima {glucose.aboveCount}
              </span>
            </div>

            <p className="text-[14px] text-[#586870] leading-snug pt-1">
              {glucose.total} medições. Proporção das medições, não tempo no alvo.
            </p>
          </div>
        </section>

        {/* Cartão 2: Pressão */}
        <section className="bg-white border border-[#E0DFDA] rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#F3F2EE] border border-[#E0DFDA] flex items-center justify-center shrink-0">
                <Activity className="w-4 h-4 text-[#0F3A45]" aria-hidden="true" />
              </div>
              <h3 className="text-[17px] font-bold font-jakarta text-[#172A30]">Pressão</h3>
            </div>

            <dl className="space-y-2.5 text-[15px]">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#586870]">Média da manhã</dt>
                <dd className="font-bold font-jakarta text-[#172A30] tabular-nums whitespace-nowrap">
                  {pressure.morning.avgSystolic !== null
                    ? `${pressure.morning.avgSystolic}/${pressure.morning.avgDiastolic}`
                    : '—'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#586870]">Média da noite</dt>
                <dd className="font-bold font-jakarta text-[#172A30] tabular-nums whitespace-nowrap">
                  {pressure.night.avgSystolic !== null
                    ? `${pressure.night.avgSystolic}/${pressure.night.avgDiastolic}`
                    : '—'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#586870]">Maior medição</dt>
                <dd className="font-bold font-jakarta text-[#172A30] tabular-nums whitespace-nowrap">
                  {pressure.highestReading
                    ? `${pressure.highestReading.systolic}/${pressure.highestReading.diastolic}`
                    : '—'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-2.5 pt-2">
            <div
              className="w-full h-2.5 rounded-full bg-[#EBEAE5] overflow-hidden flex gap-0.5"
              aria-label={`Distribuição de pressão: ${pressure.withinCount} dentro, ${pressure.aboveCount} acima da meta`}
            >
              {pressure.withinCount > 0 && (
                <div
                  className="h-full bg-[#4B6B60]"
                  style={{ width: `${pct(pressure.withinCount, pressure.total)}%` }}
                />
              )}
              {pressure.aboveCount > 0 && (
                <div
                  className="h-full bg-[#B57C28]"
                  style={{ width: `${pct(pressure.aboveCount, pressure.total)}%` }}
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-2 text-[14px] tabular-nums flex-wrap">
              <span className="text-[#3B5C51] font-medium">Dentro {pressure.withinCount}</span>
              <span
                className={
                  pressure.aboveCount > 0 ? 'text-[#7A500C] font-semibold' : 'text-[#586870]'
                }
              >
                ▲ Acima {pressure.aboveCount}
              </span>
            </div>

            <p className="text-[14px] text-[#586870] leading-snug pt-1">{pressureSplitText}</p>
          </div>
        </section>

        {/* Cartão 3: Insulina */}
        <section className="bg-white border border-[#E0DFDA] rounded-xl p-5 flex flex-col justify-between gap-4">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#F3F2EE] border border-[#E0DFDA] flex items-center justify-center shrink-0">
                <Syringe className="w-4 h-4 text-[#0F3A45]" aria-hidden="true" />
              </div>
              <h3 className="text-[17px] font-bold font-jakarta text-[#172A30] truncate">
                {firstInsulinTitle}
              </h3>
            </div>

            <dl className="space-y-2.5 text-[15px]">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#586870]">Aplicações informadas</dt>
                <dd className="font-bold font-jakarta text-[#172A30] tabular-nums whitespace-nowrap">
                  {insulin.totalDays > 0
                    ? `${insulin.informedAppliedCount} de ${insulin.totalDays}`
                    : '—'}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#586870]">Dose diferente da orientada</dt>
                <dd
                  className={`font-bold font-jakarta tabular-nums whitespace-nowrap ${
                    insulin.differentDoseCount > 0 ? 'text-[#7A500C]' : 'text-[#172A30]'
                  }`}
                >
                  {insulin.differentDoseCount}
                </dd>
              </div>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-[#586870]">Informada como não aplicada</dt>
                <dd
                  className={`font-bold font-jakarta tabular-nums whitespace-nowrap ${
                    insulin.notAppliedCount > 0 ? 'text-[#7A500C]' : 'text-[#172A30]'
                  }`}
                >
                  {insulin.notAppliedCount}
                </dd>
              </div>
            </dl>
          </div>

          <div className="space-y-2.5 pt-2">
            <div
              className="w-full h-2.5 rounded-full bg-[#EBEAE5] overflow-hidden flex gap-0.5"
              aria-label={`Insulina: ${insulin.notAppliedCount} não aplicada, ${insulin.orientedCount} orientada, ${insulin.differentDoseCount} dose diferente, ${insulin.unrecordedCount} sem registro`}
            >
              {insulin.notAppliedCount > 0 && (
                <div
                  className="h-full bg-[#7A500C]"
                  style={{ width: `${pct(insulin.notAppliedCount, insulin.totalDays)}%` }}
                />
              )}
              {insulin.orientedCount > 0 && (
                <div
                  className="h-full bg-[#4B6B60]"
                  style={{ width: `${pct(insulin.orientedCount, insulin.totalDays)}%` }}
                />
              )}
              {insulin.differentDoseCount > 0 && (
                <div
                  className="h-full bg-[#B57C28]"
                  style={{ width: `${pct(insulin.differentDoseCount, insulin.totalDays)}%` }}
                />
              )}
              {insulin.unrecordedCount > 0 && (
                <div
                  className="h-full bg-[#CFCDBB]"
                  style={{ width: `${pct(insulin.unrecordedCount, insulin.totalDays)}%` }}
                />
              )}
            </div>

            <div className="flex items-center justify-between gap-2 text-[14px] tabular-nums flex-wrap">
              <span
                className={
                  insulin.notAppliedCount > 0 ? 'text-[#7A500C] font-semibold' : 'text-[#586870]'
                }
              >
                ✕ {insulin.notAppliedCount} não
              </span>
              <span className="text-[#3B5C51] font-medium">
                ✓ {insulin.orientedCount} orientada
              </span>
              <span
                className={
                  insulin.differentDoseCount > 0 ? 'text-[#7A500C] font-semibold' : 'text-[#586870]'
                }
              >
                ≠ {insulin.differentDoseCount} dif.
              </span>
              <span className="text-[#586870]">— {insulin.unrecordedCount} sem reg.</span>
            </div>

            <p className="text-[14px] text-[#586870] leading-snug pt-1">
              Sem registro não quer dizer que não aplicou.
            </p>
          </div>
        </section>
      </div>

      {/* 3 e 4. Embaixo: esquerda (2/3) Gráfico + direita (1/3) Sinais de atenção e Resumo para o prontuário */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Esquerda (2/3) */}
        <div className="lg:col-span-8 bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-3">
          <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
            Glicemia por momento do dia
          </h3>
          <GlucoseMomentChart
            summary={glucose}
            targets={config.glucoseTargets}
            size="compact"
          />
        </div>

        {/* Direita (1/3) */}
        <div className="lg:col-span-4 space-y-5">
          {/* Sinais de atenção (exatamente 3 cartões numerados) */}
          <div className="bg-white border border-[#E0DFDA] rounded-xl p-5 space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
                Sinais de atenção
              </h3>
              <span className="text-[14px] font-semibold text-[#7A500C] tabular-nums">
                {activeSignalsCount} {activeSignalsCount === 1 ? 'sinal' : 'sinais'}
              </span>
            </div>

            <div className="space-y-3">
              {signals.map((sig) => (
                <div
                  key={sig.ruleId}
                  className={`rounded-xl border p-4 space-y-2 ${
                    sig.active
                      ? 'bg-white border-[#E5D5B8]'
                      : 'bg-[#FBFBF9] border-[#E0DFDA]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`w-6 h-6 rounded-full text-[14px] font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums ${
                        sig.active
                          ? 'bg-[#7A500C] text-white'
                          : 'bg-[#EBEAE5] text-[#586870]'
                      }`}
                    >
                      {sig.number}
                    </span>

                    <div className="space-y-1.5 min-w-0 flex-1">
                      <h4 className="text-[15px] font-bold font-jakarta text-[#172A30] leading-snug">
                        {sig.title}
                      </h4>

                      <div className="text-[14px] font-semibold">
                        {sig.active ? (
                          <span className="text-[#7A500C]">● Atenção</span>
                        ) : (
                          <span className="text-[#586870]">○ Sem ocorrência no período</span>
                        )}
                      </div>

                      <p className="text-[14px] text-[#586870] leading-snug tabular-nums">
                        {sig.detailText}
                      </p>

                      <div className="pt-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (sig.ruleId === 'glucose_high_freq') {
                              onNavigateFromSignal({ tab: 'glicemia', filter: 'above' });
                            } else if (sig.ruleId === 'glucose_low') {
                              onNavigateFromSignal({ tab: 'caderneta', filter: 'low_glucose' });
                            } else {
                              onNavigateFromSignal({ tab: 'pressao', filter: 'above' });
                            }
                          }}
                          className="min-h-[44px] inline-flex items-center text-[14px] font-semibold text-[#0F3A45] hover:underline cursor-pointer"
                        >
                          Ver registros
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-[#F3F2EE] border border-[#E0DFDA] rounded-xl p-3.5 text-[14px] text-[#586870] leading-snug">
              Regras definidas em Configurar (aqui, exemplo). O sistema conta registros; não faz
              avaliação clínica.
            </div>
          </div>

          {/* Resumo para o prontuário */}
          <div className="bg-white border border-[#E0DFDA] rounded-xl p-5 space-y-4">
            <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
              Resumo para o prontuário
            </h3>

            <div className="bg-[#F3F2EE] border border-[#E0DFDA] rounded-xl p-4 text-[14px] text-[#172A30] leading-relaxed whitespace-pre-line tabular-nums">
              {summaryText}
            </div>

            <button
              type="button"
              onClick={handleCopySummary}
              className={`w-full min-h-[44px] px-4 py-2.5 rounded-xl text-[15px] font-semibold font-jakarta transition-colors flex items-center justify-center gap-2 cursor-pointer ${
                copied
                  ? 'bg-[#3B5C51] text-white'
                  : 'bg-[#0F3A45] hover:bg-[#174E5C] text-white'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>Resumo copiado</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copiar resumo</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
