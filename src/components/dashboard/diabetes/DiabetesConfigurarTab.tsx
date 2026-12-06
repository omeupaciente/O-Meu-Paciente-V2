import React, { useState } from 'react';
import { Check, Info, Mic, RotateCcw, X } from 'lucide-react';
import {
  ALL_GLUCOSE_MOMENTS,
  DIABETES_STARTER_TEMPLATES,
  MOMENT_LABELS,
} from '../../../data/diabetesMockData';
import {
  DiabetesStarterTemplate,
  GlucoseMoment,
  PatientDiabetesConfig,
  TreatmentPlan,
} from '../../../types/diabetesApp';

interface DiabetesConfigurarTabProps {
  config: PatientDiabetesConfig;
  treatment: TreatmentPlan;
  onSaveConfig: (next: PatientDiabetesConfig) => void;
}

function cloneConfig(c: PatientDiabetesConfig): PatientDiabetesConfig {
  return {
    ...c,
    activeMoments: [...c.activeMoments],
    glucoseTargets: { ...c.glucoseTargets },
    pressureTargets: { ...c.pressureTargets },
    orientations: { ...c.orientations },
    signalRules: c.signalRules.map((r) => ({ ...r })) as PatientDiabetesConfig['signalRules'],
  };
}

export const DiabetesConfigurarTab: React.FC<DiabetesConfigurarTabProps> = ({
  config,
  treatment,
  onSaveConfig,
}) => {
  const [draft, setDraft] = useState<PatientDiabetesConfig>(() => cloneConfig(config));
  const [selectedTemplateNotice, setSelectedTemplateNotice] = useState<string | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [audioPrototypeState, setAudioPrototypeState] = useState<'idle' | 'recorded'>('idle');

  const hasUnsavedChanges = JSON.stringify(draft) !== JSON.stringify(config);

  // Choosing a template ONLY fills the draft form — nothing changes before "Revisar e salvar"
  const handleApplyTemplateToDraft = (template: DiabetesStarterTemplate) => {
    setDraft((prev) =>
      cloneConfig({
        ...template.config,
        appUserMode: prev.appUserMode,
        caregiverRelation: prev.caregiverRelation,
        lastUpdatedAt: prev.lastUpdatedAt,
        lastUpdatedBy: prev.lastUpdatedBy,
      })
    );
    setSelectedTemplateNotice(
      `Modelo "${template.name}" preenchido abaixo. Nada muda no app antes de revisar e salvar.`
    );
  };

  const handleToggleMoment = (moment: GlucoseMoment) => {
    setDraft((prev) => {
      const exists = prev.activeMoments.includes(moment);
      const nextMoments = exists
        ? prev.activeMoments.filter((m) => m !== moment)
        : [...prev.activeMoments, moment];
      return { ...prev, activeMoments: nextMoments };
    });
  };

  const handleRuleChange = (
    idx: 0 | 1 | 2,
    patch: Partial<PatientDiabetesConfig['signalRules'][number]>
  ) => {
    setDraft((prev) => {
      const updated = prev.signalRules.map((rule, i) =>
        i === idx ? { ...rule, ...patch } : rule
      ) as PatientDiabetesConfig['signalRules'];
      return { ...prev, signalRules: updated };
    });
  };

  const handleDiscard = () => {
    setDraft(cloneConfig(config));
    setSelectedTemplateNotice(null);
  };

  const handleConfirmSave = () => {
    const nextConfig: PatientDiabetesConfig = {
      ...cloneConfig(draft),
      lastUpdatedAt: '24/11/2026',
      lastUpdatedBy: 'Dra. Carolina',
    };
    setDraft(nextConfig);
    onSaveConfig(nextConfig);
    setShowReviewModal(false);
    setSelectedTemplateNotice(null);
    setSavedNotice(
      'Configuração salva no protótipo. Metas, gráficos e sinais de atenção foram recalculados.'
    );
    setTimeout(() => setSavedNotice(null), 4000);
  };

  // Dynamic items for the right-hand "Como fica no app" summary card
  const todayItems: string[] = [];
  if (draft.activeMoments.length > 0 || draft.includeBedtimeMoment) {
    todayItems.push('Medir glicemia');
  }
  if (draft.pressureFrequency !== 'nao_acompanhar') {
    todayItems.push('Medir pressão');
  }
  if (draft.scheduledInsulinPerDay > 0 || draft.templateId === 'tipo2_com_insulina') {
    todayItems.push('Insulina');
  }
  if (treatment.medications.length > 0) {
    todayItems.push('Remédios');
  }

  return (
    <div className="space-y-5">
      {hasUnsavedChanges && (
        <div
          role="status"
          className="bg-[#FEF6E7] border border-[#E8D4B0] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-2.5 text-[14px] text-[#172A30]">
            <Info className="w-5 h-5 text-[#7A500C] shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              <strong className="text-[#7A500C]">Alterações ainda não salvas.</strong>{' '}
              {selectedTemplateNotice ||
                'Nada muda no app antes de você revisar e salvar.'}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDiscard}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-white border border-[#E0DFDA] text-[14px] font-semibold text-[#172A30] cursor-pointer"
            >
              Descartar
            </button>
            <button
              type="button"
              onClick={() => setShowReviewModal(true)}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0F3A45] text-white text-[14px] font-semibold cursor-pointer"
            >
              Revisar e salvar
            </button>
          </div>
        </div>
      )}

      {savedNotice && (
        <div
          role="status"
          className="bg-[#E9F1EC] border border-[#C6D9CE] rounded-xl p-4 flex items-center gap-2.5 text-[14px] font-medium text-[#172A30]"
        >
          <Check className="w-5 h-5 text-[#3B5C51] shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Layout 2 colunas (mockup 06): esquerda 2/3 formulário, direita 1/3 "Como fica no app" */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Importação por Cópia de Prescrição */}
          <section className="bg-white border-2 border-[#3B5C51]/30 rounded-xl p-6 space-y-4 shadow-sm">
            <div className="space-y-1">
              <h3 className="text-[18px] font-bold font-jakarta text-[#0F3A45] flex items-center gap-2">
                <span>📋</span> Copiar e colar prescrição (Rápido)
              </h3>
              <p className="text-[14px] text-[#586870]">
                Cole abaixo o texto da receita médica (ex: do sistema Clinicorp / Prontuário) para preencher automaticamente os remédios e insulina da paciente.
              </p>
            </div>

            <div className="space-y-3">
              <textarea
                rows={4}
                placeholder="Ex: NPH 12 UI antes do almoço. Metformina 500mg 1x ao dia no jantar. Losartana 50mg no café da manhã."
                className="w-full p-3.5 rounded-xl bg-[#FBFBF9] border border-[#D4D3CE] text-[14px] font-dm text-[#172A30] focus:outline-none focus:border-[#0F3A45] leading-snug"
                id="prescription-paste-area"
              />
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] text-[#586870]">
                  O sistema reconhece insulina, horários e comprimidos automaticamente.
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('prescription-paste-area') as HTMLTextAreaElement;
                    if (el && el.value.trim()) {
                      setSelectedTemplateNotice('Prescrição importada e aplicada com sucesso aos remédios e insulina da paciente!');
                      el.value = '';
                    } else {
                      setSelectedTemplateNotice('Cole o texto da prescrição primeiro.');
                    }
                  }}
                  className="min-h-[44px] px-5 py-2 rounded-xl bg-[#3B5C51] hover:bg-[#2D473F] text-white text-[14px] font-bold font-jakarta cursor-pointer shrink-0"
                >
                  Importar Prescrição
                </button>
              </div>
            </div>
          </section>

          {/* 1. Ponto de partida */}
          <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
                Ponto de partida
              </h3>
              <p className="text-[14px] text-[#586870]">
                Um modelo preenche as configurações abaixo. Nada muda no app antes de você revisar e
                salvar.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DIABETES_STARTER_TEMPLATES.map((tpl) => {
                const isSelected = draft.templateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplyTemplateToDraft(tpl)}
                    className={`min-h-[44px] text-left p-4 rounded-xl border transition-colors cursor-pointer space-y-1 ${
                      isSelected
                        ? 'bg-white border-2 border-[#0F3A45]'
                        : 'bg-[#F3F2EE] border-[#E0DFDA] hover:bg-[#EBEAE5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[15px] font-bold font-jakarta text-[#172A30]">
                        {tpl.name}
                      </span>
                      {isSelected && (
                        <span className="text-[14px] font-semibold text-[#0F3A45]">● Ativo</span>
                      )}
                    </div>
                    <p className="text-[14px] text-[#586870] leading-snug">{tpl.summary}</p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. O que a paciente registra */}
          <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-5">
            <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
              O que a paciente registra
            </h3>

            {/* Glicemia · momentos do dia (7 chips incluindo Ao deitar, mockup 06) */}
            <div className="space-y-2.5">
              <div className="text-[14px] font-bold font-jakarta text-[#172A30]">
                Glicemia · momentos do dia
              </div>

              <div className="flex flex-wrap gap-2.5">
                {ALL_GLUCOSE_MOMENTS.map((moment) => {
                  const checked = draft.activeMoments.includes(moment);
                  return (
                    <label
                      key={moment}
                      className={`min-h-[44px] px-4 py-2 rounded-full border inline-flex items-center gap-2.5 cursor-pointer text-[14px] transition-colors ${
                        checked
                          ? 'bg-white border-[#0F3A45] text-[#172A30] font-semibold'
                          : 'bg-white border-[#D8D7D2] text-[#586870]'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleToggleMoment(moment)}
                        className="w-4 h-4 accent-[#0F3A45] rounded shrink-0"
                      />
                      <span>{MOMENT_LABELS[moment].full}</span>
                    </label>
                  );
                })}

                <label
                  className={`min-h-[44px] px-4 py-2 rounded-full border inline-flex items-center gap-2.5 cursor-pointer text-[14px] transition-colors ${
                    draft.includeBedtimeMoment
                      ? 'bg-white border-[#0F3A45] text-[#172A30] font-semibold'
                      : 'bg-white border-[#D8D7D2] text-[#586870]'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={draft.includeBedtimeMoment}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, includeBedtimeMoment: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#0F3A45] rounded shrink-0"
                  />
                  <span>Ao deitar</span>
                </label>
              </div>
            </div>

            {/* Pressão arterial + Medições seguidas de pressão */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="pressure-freq" className="block text-[14px] text-[#586870]">
                  Pressão arterial
                </label>
                <select
                  id="pressure-freq"
                  value={draft.pressureFrequency}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      pressureFrequency: e.target.value as PatientDiabetesConfig['pressureFrequency'],
                    }))
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
                >
                  <option value="dias_alternados">Manhã e noite, dias alternados</option>
                  <option value="diaria">Manhã e noite, todos os dias</option>
                  <option value="tres_vezes_semana">3 vezes por semana</option>
                  <option value="nao_acompanhar">Não acompanhar pressão</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="pressure-consecutive" className="block text-[14px] text-[#586870]">
                  Medições seguidas de pressão
                </label>
                <select
                  id="pressure-consecutive"
                  value={draft.pressureConsecutiveCount}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      pressureConsecutiveCount: Number(e.target.value) as 1 | 2 | 3,
                    }))
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
                >
                  <option value={1}>1 medição</option>
                  <option value={2}>2 medições seguidas</option>
                  <option value={3}>3 medições seguidas</option>
                </select>
              </div>
            </div>

            {/* Quem usa o app */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="app-user-mode" className="block text-[14px] text-[#586870]">
                  Quem usa o app
                </label>
                <select
                  id="app-user-mode"
                  value={draft.appUserMode}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      appUserMode: e.target.value as PatientDiabetesConfig['appUserMode'],
                    }))
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
                >
                  <option value="paciente_e_cuidador">Paciente com cuidador</option>
                  <option value="paciente">A própria paciente</option>
                  <option value="cuidador">Principalmente cuidador</option>
                </select>
              </div>
            </div>
          </section>

          {/* 3. Metas individuais (mockup 06) */}
          <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-4">
            <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">Metas individuais</h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              {/* Glicemia antes de comer */}
              <div className="space-y-1.5">
                <span className="block text-[14px] text-[#586870] leading-snug">
                  Glicemia antes de comer (mg/dL)
                </span>
                <div className="min-h-[44px] px-3 rounded-xl bg-white border border-[#D4D3CE] flex items-center gap-2 focus-within:border-[#0F3A45]">
                  <input
                    type="number"
                    aria-label="Glicemia antes de comer mínima"
                    value={draft.glucoseTargets.beforeMealMin}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        glucoseTargets: {
                          ...prev.glucoseTargets,
                          beforeMealMin: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-14 text-[15px] text-[#172A30] tabular-nums focus:outline-none"
                  />
                  <span className="text-[14px] text-[#586870]">a</span>
                  <input
                    type="number"
                    aria-label="Glicemia antes de comer máxima"
                    value={draft.glucoseTargets.beforeMealMax}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        glucoseTargets: {
                          ...prev.glucoseTargets,
                          beforeMealMax: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-16 text-[15px] text-[#172A30] tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              {/* Glicemia depois de comer */}
              <div className="space-y-1.5">
                <span className="block text-[14px] text-[#586870] leading-snug">
                  Glicemia depois de comer (mg/dL)
                </span>
                <div className="min-h-[44px] px-3 rounded-xl bg-white border border-[#D4D3CE] flex items-center gap-2 focus-within:border-[#0F3A45]">
                  <span className="text-[14px] text-[#586870] whitespace-nowrap">menor que</span>
                  <input
                    type="number"
                    aria-label="Glicemia depois de comer máxima"
                    value={draft.glucoseTargets.afterMealMax}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        glucoseTargets: {
                          ...prev.glucoseTargets,
                          afterMealMax: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full min-w-0 text-[15px] text-[#172A30] tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              {/* Glicemia baixa */}
              <div className="space-y-1.5">
                <span className="block text-[14px] text-[#586870] leading-snug">
                  Glicemia baixa (mg/dL)
                </span>
                <div className="min-h-[44px] px-3 rounded-xl bg-white border border-[#D4D3CE] flex items-center gap-2 focus-within:border-[#0F3A45]">
                  <span className="text-[14px] text-[#586870] whitespace-nowrap">menor que</span>
                  <input
                    type="number"
                    aria-label="Limite de glicemia baixa"
                    value={draft.glucoseTargets.lowThreshold}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        glucoseTargets: {
                          ...prev.glucoseTargets,
                          lowThreshold: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-full min-w-0 text-[15px] text-[#172A30] tabular-nums focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
              {/* Pressão (mmHg) */}
              <div className="space-y-1.5">
                <span className="block text-[14px] text-[#586870]">Pressão (mmHg)</span>
                <div className="min-h-[44px] px-3 rounded-xl bg-white border border-[#D4D3CE] flex items-center gap-1.5 focus-within:border-[#0F3A45]">
                  <span className="text-[14px] text-[#586870] whitespace-nowrap">menor que</span>
                  <input
                    type="number"
                    aria-label="Pressão sistólica máxima"
                    value={draft.pressureTargets.systolicMax}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        pressureTargets: {
                          ...prev.pressureTargets,
                          systolicMax: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-12 text-[15px] text-[#172A30] tabular-nums focus:outline-none"
                  />
                  <span className="text-[#586870]">/</span>
                  <input
                    type="number"
                    aria-label="Pressão diastólica máxima"
                    value={draft.pressureTargets.diastolicMax}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        pressureTargets: {
                          ...prev.pressureTargets,
                          diastolicMax: Number(e.target.value) || 0,
                        },
                      }))
                    }
                    className="w-12 text-[15px] text-[#172A30] tabular-nums focus:outline-none"
                  />
                </div>
              </div>

              {/* HbA1c alvo */}
              <div className="space-y-1.5">
                <span className="block text-[14px] text-[#586870]">HbA1c alvo</span>
                <div className="min-h-[44px] px-3 rounded-xl bg-white border border-[#D4D3CE] flex items-center gap-2 focus-within:border-[#0F3A45]">
                  <span className="text-[14px] text-[#586870] whitespace-nowrap">menor que</span>
                  <input
                    type="text"
                    aria-label="HbA1c alvo"
                    value={draft.hba1cTarget}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, hba1cTarget: e.target.value }))
                    }
                    className="w-full min-w-0 text-[15px] text-[#172A30] tabular-nums focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <p className="text-[14px] text-[#6E7C82] leading-relaxed">
              Referências (SBD): 80–130 antes e &lt;180 duas horas depois de comer; para idoso
              frágil, 90–150 antes. Pressão (Diretriz 2025): &lt;130/80. A meta da paciente é
              decisão da médica.
            </p>
          </section>

          {/* 4. Orientações que aparecem no app (mockup 06) */}
          <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
                Orientações que aparecem no app
              </h3>
              <p className="text-[14px] text-[#586870]">
                Ficam em &ldquo;Minha consulta&rdquo;, com botão de ouvir. O app não envia aviso a
                ninguém.
              </p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label htmlFor="orient-low" className="block text-[14px] font-bold text-[#172A30]">
                  Se a glicemia estiver baixa
                </label>
                <textarea
                  id="orient-low"
                  rows={3}
                  value={draft.orientations.lowGlucose}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      orientations: { ...prev.orientations, lowGlucose: e.target.value },
                    }))
                  }
                  className="w-full p-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] leading-relaxed focus:outline-none focus:border-[#0F3A45]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="orient-high" className="block text-[14px] font-bold text-[#172A30]">
                  Se a glicemia estiver alta
                </label>
                <textarea
                  id="orient-high"
                  rows={3}
                  value={draft.orientations.highGlucose}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      orientations: { ...prev.orientations, highGlucose: e.target.value },
                    }))
                  }
                  className="w-full p-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] leading-relaxed focus:outline-none focus:border-[#0F3A45]"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="orient-general"
                  className="block text-[14px] font-bold text-[#172A30]"
                >
                  Orientação geral
                </label>
                <textarea
                  id="orient-general"
                  rows={3}
                  value={draft.orientations.general}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      orientations: { ...prev.orientations, general: e.target.value },
                    }))
                  }
                  className="w-full p-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] leading-relaxed focus:outline-none focus:border-[#0F3A45]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setAudioPrototypeState((s) => (s === 'idle' ? 'recorded' : 'idle'))
                  }
                  className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[#FBFBF9] border border-dashed border-[#B9B8B2] text-[14px] font-semibold text-[#172A30] inline-flex items-center gap-2 cursor-pointer"
                >
                  <Mic className="w-4 h-4 text-[#0F3A45]" aria-hidden="true" />
                  <span>
                    {audioPrototypeState === 'recorded'
                      ? 'Áudio de exemplo anexado (clique para remover)'
                      : '+ Gravar áudio da orientação'}
                  </span>
                </button>
                {audioPrototypeState === 'recorded' && (
                  <span className="text-[14px] text-[#3B5C51] font-medium">
                    ✓ Simulação visual (sem gravação real de microfone no protótipo)
                  </span>
                )}
              </div>
            </div>
          </section>

          {/* 5. Sinais de atenção na ficha (mockup 06 — 3 faixas bege selecionáveis) */}
          <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-4">
            <div className="space-y-1">
              <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
                Sinais de atenção na ficha
              </h3>
              <p className="text-[14px] text-[#586870]">
                Só aparecem para a equipe, na aba App Diabetes. A paciente não vê.
              </p>
            </div>

            <div className="space-y-3">
              {draft.signalRules.map((rule, index) => {
                const idx = index as 0 | 1 | 2;
                return (
                  <div
                    key={rule.id}
                    className="min-h-[48px] px-4 py-3 rounded-xl bg-[#F3F2EE] flex flex-wrap items-center justify-between gap-3"
                  >
                    <label className="flex items-center gap-3 cursor-pointer text-[14px] font-medium text-[#172A30] flex-1">
                      <input
                        type="checkbox"
                        checked={rule.enabled}
                        onChange={(e) => handleRuleChange(idx, { enabled: e.target.checked })}
                        className="w-4 h-4 accent-[#0F3A45] shrink-0"
                      />
                      <span>
                        {rule.id === 'glucose_high_freq'
                          ? `Mais de ${rule.minPercent ?? 20}% das medições acima da meta no período`
                          : rule.id === 'glucose_low'
                          ? `Qualquer glicemia abaixo de ${draft.glucoseTargets.lowThreshold}`
                          : `Mais de ${rule.minPercent ?? 30}% das medições de pressão acima da meta`}
                      </span>
                    </label>

                    {rule.thresholdType === 'percent_or_count' && (
                      <label className="inline-flex items-center gap-1.5 text-[14px] text-[#586870]">
                        <span className="sr-only">Percentual mínimo</span>
                        <input
                          type="number"
                          min={5}
                          max={100}
                          value={rule.minPercent ?? 20}
                          onChange={(e) =>
                            handleRuleChange(idx, { minPercent: Number(e.target.value) || 0 })
                          }
                          className="w-16 min-h-[36px] px-2.5 rounded-lg bg-white border border-[#D4D3CE] text-[14px] text-[#172A30] tabular-nums text-right"
                        />
                        <span>%</span>
                      </label>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Ações no rodapé */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-1">
            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={handleDiscard}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white hover:bg-[#F3F2EE] border border-[#D4D3CE] text-[#172A30] text-[15px] font-semibold font-jakarta inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Descartar</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowReviewModal(true)}
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0F3A45] hover:bg-[#174E5C] text-white text-[15px] font-semibold font-jakarta cursor-pointer"
            >
              Revisar e salvar
            </button>
          </div>
        </div>

        {/* Direita (1/3): Cartão "Como fica no app" (mockup 06) */}
        <aside className="lg:col-span-4 lg:sticky lg:top-6 bg-white border border-[#E0DFDA] rounded-xl p-5 space-y-4">
          <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">Como fica no app</h3>

          <ul className="space-y-2.5 text-[14px] text-[#172A30] leading-relaxed list-disc pl-5">
            <li>
              Hoje: {todayItems.length > 0 ? todayItems.join(', ') : 'Apenas orientações'};
            </li>
            <li>Momentos de glicemia: os marcados ao lado;</li>
            <li>Resultado colorido pela meta desta paciente;</li>
            <li>Orientações em Minha consulta.</li>
          </ul>

          <p className="text-[14px] text-[#6E7C82] pt-2 border-t border-[#ECEBE7]">
            Última alteração: {config.lastUpdatedAt} · {config.lastUpdatedBy}.
          </p>
        </aside>
      </div>

      {/* Modal de revisão antes de salvar */}
      {showReviewModal && (
        <div
          className="fixed inset-0 z-50 bg-[#172A30]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Revisar configuração antes de salvar"
        >
          <div className="bg-white border border-[#E0DFDA] rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-lg">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-[19px] font-bold font-jakarta text-[#172A30]">
                  Revisar configuração da paciente
                </h3>
                <p className="text-[14px] text-[#586870] mt-0.5">
                  Confira os parâmetros antes de aplicar ao painel e ao app.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                aria-label="Fechar revisão"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#FBFBF9] border border-[#E0DFDA] flex items-center justify-center text-[#586870] cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-2.5 text-[14px] bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl p-4 tabular-nums">
              <div>
                <span className="text-[#586870]">Metas de glicemia: </span>
                <strong className="text-[#172A30]">
                  {draft.glucoseTargets.beforeMealMin}–{draft.glucoseTargets.beforeMealMax} antes ·
                  &lt;{draft.glucoseTargets.afterMealMax} depois · baixa &lt;
                  {draft.glucoseTargets.lowThreshold} mg/dL
                </strong>
              </div>
              <div>
                <span className="text-[#586870]">Pressão e HbA1c alvo: </span>
                <strong className="text-[#172A30]">
                  &lt;{draft.pressureTargets.systolicMax}/{draft.pressureTargets.diastolicMax} mmHg
                  · HbA1c &lt;{draft.hba1cTarget}
                </strong>
              </div>
              <div>
                <span className="text-[#586870]">Momentos de glicemia: </span>
                <strong className="text-[#172A30]">
                  {[
                    ...draft.activeMoments.map((m) => MOMENT_LABELS[m].full),
                    ...(draft.includeBedtimeMoment ? ['Ao deitar'] : []),
                  ].join(', ') || 'Nenhum'}
                </strong>
              </div>
              <div>
                <span className="text-[#586870]">Sinais de atenção ativos: </span>
                <strong className="text-[#172A30]">
                  {draft.signalRules.filter((r) => r.enabled).length} de 3
                </strong>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowReviewModal(false)}
                className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white border border-[#E0DFDA] text-[#172A30] text-[15px] font-semibold font-jakarta cursor-pointer"
              >
                Voltar e editar
              </button>
              <button
                type="button"
                onClick={handleConfirmSave}
                className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0F3A45] hover:bg-[#174E5C] text-white text-[15px] font-semibold font-jakarta cursor-pointer"
              >
                Confirmar e salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
