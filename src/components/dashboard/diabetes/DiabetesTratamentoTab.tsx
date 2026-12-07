import React, { useEffect, useState } from 'react';
import { Check, Smartphone, X } from 'lucide-react';
import {
  DiabetesPatientProfile,
  TreatmentHistoryEntry,
  TreatmentPlan,
} from '../../../types/diabetesApp';

interface DiabetesTratamentoTabProps {
  profile: DiabetesPatientProfile;
  treatment: TreatmentPlan;
  history: TreatmentHistoryEntry[];
  onSaveTreatment: (updated: TreatmentPlan) => void;
}

const SCHEDULE_OPTIONS = ['Café da manhã', 'Almoço', 'Jantar', 'Ao deitar'];

export const DiabetesTratamentoTab: React.FC<DiabetesTratamentoTabProps> = ({
  profile,
  treatment,
  history,
  onSaveTreatment,
}) => {
  const [draft, setDraft] = useState<TreatmentPlan>(() => ({
    ...treatment,
    insulins: treatment.insulins.map((i) => ({ ...i })),
    medications: treatment.medications.map((m) => ({ ...m })),
  }));
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [showPatientPreview, setShowPatientPreview] = useState(false);
  const [pastedPrescriptionText, setPastedPrescriptionText] = useState('');

  useEffect(() => {
    setDraft({
      ...treatment,
      insulins: treatment.insulins.map((i) => ({ ...i })),
      medications: treatment.medications.map((m) => ({ ...m })),
    });
  }, [treatment]);

  const handleParsePrescription = () => {
    if (!pastedPrescriptionText.trim()) return;
    const text = pastedPrescriptionText;
    const insulinsList: Array<{ id: string; type: string; dose: string; scheduleInApp: string }> = [];
    const medsList: Array<{ id: string; name: string; dose: string; schedule: string }> = [];

    // Parse insulins (e.g., "Insulina NPH 12 UI", "NPH 10 UI no almoço")
    const insulinRegex = /(?:insulina\s+)?(nph|regular|glargina|lispro|aspart|detemir|degludec)\b[^0-9]*(?:(\d+(?:[.,]\d+)?)\s*(?:ui)?)?/gi;
    let match;
    while ((match = insulinRegex.exec(text)) !== null) {
      const type = match[1] ? match[1].toUpperCase() : 'NPH';
      const dose = match[2] || '12';
      let schedule = 'Almoço';
      const lowerSub = text.substring(Math.max(0, match.index - 10), Math.min(text.length, match.index + 50)).toLowerCase();
      if (lowerSub.includes('café') || lowerSub.includes('manha') || lowerSub.includes('jejum')) schedule = 'Café da manhã';
      else if (lowerSub.includes('almoço')) schedule = 'Almoço';
      else if (lowerSub.includes('jantar')) schedule = 'Jantar';
      else if (lowerSub.includes('deitar') || lowerSub.includes('noite')) schedule = 'Ao deitar';

      insulinsList.push({
        id: `ins-parse-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        type,
        dose,
        scheduleInApp: schedule,
      });
    }

    // Parse medications (e.g., "Metformina 500 mg", "Losartana Potássica 50 mg")
    const medKeywords = ['metformina', 'losartana', 'gliclazida', 'empagliflozina', 'dapagliflozina', 'linagliptina', 'sitagliptina', 'levotiroxina', 'sinvastatina', 'atorvastatina'];
    medKeywords.forEach((kw) => {
      if (text.toLowerCase().includes(kw)) {
        const name = kw.charAt(0).toUpperCase() + kw.slice(1) + (kw === 'losartana' ? ' Potássica' : '');
        // find dose like 500 mg or 50 mg
        const doseRegex = new RegExp(`${kw}[^0-9]*(\\d+\\s*(?:mg|g|mcg)?)`, 'i');
        const dMatch = text.match(doseRegex);
        const dose = dMatch ? dMatch[1] : '500 mg';

        let schedule = 'Jantar';
        if (text.toLowerCase().indexOf(kw) < text.toLowerCase().indexOf('almoço') || text.toLowerCase().includes('manhã') || kw === 'losartana' || kw === 'levotiroxina') {
          schedule = 'Café da manhã';
        }

        medsList.push({
          id: `med-parse-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          name,
          dose,
          schedule,
        });
      }
    });

    if (insulinsList.length > 0 || medsList.length > 0) {
      setDraft((prev) => ({
        ...prev,
        insulins: insulinsList.length > 0 ? insulinsList : prev.insulins,
        medications: medsList.length > 0 ? medsList : prev.medications,
        agreedPlan: text.trim(),
      }));
      setSavedNotice('Prescrição extraída com sucesso! Verifique e clique em "Salvar tratamento".');
    } else {
      setSavedNotice('Não foi possível identificar medicamentos automaticamente. Preencha os campos abaixo.');
    }
    setTimeout(() => setSavedNotice(null), 5000);
  };

  const handleUpdateInsulin = (
    idx: number,
    field: 'type' | 'dose' | 'scheduleInApp',
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      insulins: prev.insulins.map((item, i) =>
        i === idx ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleAddInsulin = () => {
    setDraft((prev) => ({
      ...prev,
      insulins: [
        ...prev.insulins,
        { id: `ins-${Date.now()}`, type: '', dose: '', scheduleInApp: 'Almoço' },
      ],
    }));
  };

  const handleRemoveInsulin = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      insulins: prev.insulins.filter((_, i) => i !== idx),
    }));
  };

  const handleUpdateMedication = (
    idx: number,
    field: 'name' | 'dose' | 'schedule',
    value: string
  ) => {
    setDraft((prev) => ({
      ...prev,
      medications: prev.medications.map((item, i) =>
        i === idx ? { ...item, [field]: value } : item
      ),
    }));
  };

  const handleAddMedication = () => {
    setDraft((prev) => ({
      ...prev,
      medications: [
        ...prev.medications,
        { id: `med-${Date.now()}`, name: '', dose: '', schedule: '' },
      ],
    }));
  };

  const handleRemoveMedication = (idx: number) => {
    setDraft((prev) => ({
      ...prev,
      medications: prev.medications.filter((_, i) => i !== idx),
    }));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const todayFormatted = new Date().toLocaleDateString('pt-BR');
    const cleaned: TreatmentPlan = {
      ...draft,
      insulins: draft.insulins.filter((i) => i.type.trim() || i.dose.trim()),
      medications: draft.medications.filter((m) => m.name.trim() || m.dose.trim()),
      lastUpdatedAt: todayFormatted,
    };
    onSaveTreatment(cleaned);
    setSavedNotice('Tratamento salvo no protótipo e atualizado para exibição no app da paciente.');
    setTimeout(() => setSavedNotice(null), 4000);
  };

  return (
    <div className="space-y-5">
      {savedNotice && (
        <div
          role="status"
          className="bg-[#E9F1EC] border border-[#C6D9CE] rounded-xl p-4 flex items-center gap-2.5 text-[14px] font-medium text-[#172A30]"
        >
          <Check className="w-5 h-5 text-[#3B5C51] shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Esquerda (2/3): 4 cartões + ações no rodapé (mockup 05) */}
        <form onSubmit={handleSave} className="lg:col-span-8 space-y-5">
          {/* Card 1: Introdução + aviso obrigatório Não é prescrição */}
          <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-2">
            <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
              Tratamento combinado na consulta
            </h3>
            <p className="text-[14px] text-[#586870] leading-relaxed">
              O que a médica registrar aqui aparece no app da paciente, em &ldquo;Minha consulta · O
              que combinamos&rdquo;, e alimenta os horários do dia.{' '}
              <strong className="font-semibold text-[#172A30]">Não é prescrição:</strong> a receita
              continua sendo a do prontuário.
            </p>
          </section>

          {/* Copiar e colar prescrição (Smart Parser) */}
          <section className="bg-[#FAF9F5] border border-[#E0DFDA] rounded-xl p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-[16px] font-bold font-jakarta text-[#0F3A45]">
                📋 Copiar e colar prescrição (Extração Inteligente)
              </h3>
            </div>
            <p className="text-[13px] text-[#586870] leading-relaxed">
              Cole aqui o texto da prescrição ou prontuário anterior (ex: &ldquo;Insulina NPH 12 UI no almoço, Metformina 500 mg no jantar, Losartana Potássica 50 mg de manhã&rdquo;). O sistema preenche os campos automaticamente.
            </p>
            <div className="space-y-2">
              <textarea
                rows={3}
                placeholder="Cole o texto da prescrição aqui..."
                value={pastedPrescriptionText}
                onChange={(e) => setPastedPrescriptionText(e.target.value)}
                className="w-full p-3 text-[14px] rounded-xl border border-[#C5D5D2] bg-white text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
              />
              <button
                type="button"
                onClick={handleParsePrescription}
                className="px-4 py-2 bg-[#0F3A45] hover:bg-[#164653] text-white text-[13px] font-bold font-jakarta rounded-xl transition-colors cursor-pointer shadow-2xs"
              >
                Anhar e preencher campos
              </button>
            </div>
          </section>

          {/* Card 2: Insulina */}
          <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-4">
            <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">Insulina</h3>

            {draft.insulins.length === 0 ? (
              <p className="text-[14px] text-[#586870]">Nenhuma insulina cadastrada.</p>
            ) : (
              <div className="space-y-3">
                {draft.insulins.map((item, idx) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end"
                  >
                    <div className="space-y-1.5">
                      <label className="block text-[14px] text-[#586870]">Tipo</label>
                      <input
                        type="text"
                        value={item.type}
                        onChange={(e) => handleUpdateInsulin(idx, 'type', e.target.value)}
                        placeholder="Ex.: NPH"
                        className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[14px] text-[#586870]">Dose (UI)</label>
                      <input
                        type="text"
                        value={item.dose}
                        onChange={(e) => handleUpdateInsulin(idx, 'dose', e.target.value)}
                        placeholder="Ex.: 12"
                        className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] focus:outline-none focus:border-[#0F3A45] tabular-nums"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-[14px] text-[#586870]">Horário no app</label>
                      <select
                        value={item.scheduleInApp}
                        onChange={(e) => handleUpdateInsulin(idx, 'scheduleInApp', e.target.value)}
                        className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
                      >
                        {SCHEDULE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveInsulin(idx)}
                      aria-label={`Remover insulina ${item.type || idx + 1}`}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E0DFDA] hover:bg-[#F3F2EE] text-[#586870] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div>
              <button
                type="button"
                onClick={handleAddInsulin}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[#FBFBF9] border border-dashed border-[#B9B8B2] text-[14px] font-semibold text-[#172A30] cursor-pointer"
              >
                + Adicionar insulina
              </button>
            </div>
          </section>

          {/* Card 3: Medicamentos */}
          <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-4">
            <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">Medicamentos</h3>

            <div className="space-y-3">
              {draft.medications.map((med, idx) => (
                <div
                  key={med.id}
                  className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 items-end"
                >
                  <div className="space-y-1.5">
                    <label className="block text-[14px] text-[#586870]">Nome</label>
                    <input
                      type="text"
                      value={med.name}
                      onChange={(e) => handleUpdateMedication(idx, 'name', e.target.value)}
                      placeholder="Ex.: Metformina"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[14px] text-[#586870]">Dose</label>
                    <input
                      type="text"
                      value={med.dose}
                      onChange={(e) => handleUpdateMedication(idx, 'dose', e.target.value)}
                      placeholder="Ex.: 500 mg"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[14px] text-[#586870]">Horário no app</label>
                    <input
                      type="text"
                      value={med.schedule}
                      onChange={(e) => handleUpdateMedication(idx, 'schedule', e.target.value)}
                      placeholder="Ex.: Jantar"
                      className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveMedication(idx)}
                    aria-label={`Remover medicamento ${med.name || idx + 1}`}
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-white border border-[#E0DFDA] hover:bg-[#F3F2EE] text-[#586870] flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>

            <div>
              <button
                type="button"
                onClick={handleAddMedication}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-white hover:bg-[#FBFBF9] border border-dashed border-[#B9B8B2] text-[14px] font-semibold text-[#172A30] cursor-pointer"
              >
                + Adicionar medicamento
              </button>
            </div>
          </section>

          {/* Card 4: O que combinamos + Exames pedidos + Próxima consulta */}
          <section className="bg-white border border-[#E0DFDA] rounded-xl p-6 space-y-4">
            <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">O que combinamos</h3>

            <div className="space-y-1.5">
              <label htmlFor="agreed-plan" className="block text-[14px] text-[#586870]">
                O que muda a partir desta consulta (a paciente lê e pode ouvir)
              </label>
              <textarea
                id="agreed-plan"
                rows={3}
                value={draft.agreedPlan}
                onChange={(e) => setDraft((prev) => ({ ...prev, agreedPlan: e.target.value }))}
                className="w-full p-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] leading-relaxed focus:outline-none focus:border-[#0F3A45]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="requested-exams" className="block text-[14px] text-[#586870]">
                  Exames pedidos
                </label>
                <input
                  id="requested-exams"
                  type="text"
                  value={draft.requestedExamsText}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, requestedExamsText: e.target.value }))
                  }
                  placeholder="Ex.: Hemoglobina glicada, creatinina"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="next-appointment" className="block text-[14px] text-[#586870]">
                  Próxima consulta
                </label>
                <input
                  id="next-appointment"
                  type="text"
                  value={draft.nextAppointmentDisplay}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, nextAppointmentDisplay: e.target.value }))
                  }
                  placeholder="DD/MM/AAAA"
                  className="w-full min-h-[44px] px-3.5 rounded-xl bg-white border border-[#D4D3CE] text-[15px] text-[#172A30] tabular-nums focus:outline-none focus:border-[#0F3A45]"
                />
              </div>
            </div>
          </section>

          {/* Ações alinhadas à direita */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowPatientPreview(true)}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white hover:bg-[#F3F2EE] border border-[#D4D3CE] text-[#172A30] text-[15px] font-semibold font-jakarta cursor-pointer"
            >
              Ver como a paciente vê
            </button>

            <button
              type="submit"
              className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#0F3A45] hover:bg-[#174E5C] text-white text-[15px] font-semibold font-jakarta cursor-pointer"
            >
              Salvar e atualizar o app
            </button>
          </div>
        </form>

        {/* Direita (1/3): Histórico do tratamento (mockup 05) */}
        <aside className="lg:col-span-4 bg-white border border-[#E0DFDA] rounded-xl p-5 space-y-4">
          <h3 className="text-[18px] font-bold font-jakarta text-[#172A30]">
            Histórico do tratamento
          </h3>

          <div className="divide-y divide-[#ECEBE7]">
            {history.map((entry, idx) => (
              <div key={entry.id} className="py-3.5 first:pt-0 space-y-1 text-[14px]">
                <div className="font-bold text-[#172A30] tabular-nums">
                  {entry.date}
                  {(entry.isCurrent || idx === 0) && ' · em vigor'}
                </div>
                <p className="text-[#586870] leading-snug">{entry.summary}</p>
              </div>
            ))}
          </div>

          <p className="text-[14px] text-[#6E7C82] leading-snug pt-2 border-t border-[#ECEBE7]">
            Cada versão guarda data e quem salvou. A paciente vê no app a data da última
            atualização.
          </p>
        </aside>
      </div>

      {/* Modal: Ver como a paciente vê */}
      {showPatientPreview && (
        <div
          className="fixed inset-0 z-50 bg-[#172A30]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Prévia da tela da paciente"
        >
          <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto shadow-lg">
            <div className="p-5 bg-[#0F3A45] text-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <Smartphone className="w-5 h-5 text-[#9DB2A9]" aria-hidden="true" />
                <div>
                  <div className="text-[16px] font-bold font-jakarta">
                    Minha consulta · O que combinamos
                  </div>
                  <div className="text-[14px] text-[#C5D5D2]">{profile.name}</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPatientPreview(false)}
                aria-label="Fechar prévia"
                className="min-h-[44px] min-w-[44px] rounded-xl bg-[#184855] hover:bg-[#1E5767] text-white flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-[14px]">
              <div className="p-3.5 rounded-xl bg-[#FEF6E7] border border-[#E8D4B0] text-[#7A500C] font-medium">
                Não é prescrição: este resumo organiza o que combinamos em consulta. A receita
                continua sendo a do prontuário.
              </div>

              <div className="bg-white border border-[#E0DFDA] rounded-xl p-4 space-y-2">
                <h4 className="text-[16px] font-bold font-jakarta text-[#172A30]">Insulina</h4>
                {draft.insulins.length === 0 ? (
                  <p className="text-[#586870]">Nenhuma insulina cadastrada.</p>
                ) : (
                  draft.insulins.map((i) => (
                    <div key={i.id} className="text-[#172A30]">
                      <strong>{i.type}</strong> · {/ui/i.test(i.dose) ? i.dose : `${i.dose} UI`} ·{' '}
                      {i.scheduleInApp}
                    </div>
                  ))
                )}
              </div>

              <div className="bg-white border border-[#E0DFDA] rounded-xl p-4 space-y-2">
                <h4 className="text-[16px] font-bold font-jakarta text-[#172A30]">Medicamentos</h4>
                {draft.medications.map((m) => (
                  <div key={m.id} className="text-[#172A30]">
                    <strong>{m.name}</strong> · {m.dose} · {m.schedule}
                  </div>
                ))}
              </div>

              <div className="bg-white border border-[#E0DFDA] rounded-xl p-4 space-y-1.5">
                <h4 className="text-[16px] font-bold font-jakarta text-[#172A30]">
                  O que combinamos
                </h4>
                <p className="text-[#172A30] leading-relaxed">{draft.agreedPlan}</p>
              </div>

              <div className="bg-white border border-[#E0DFDA] rounded-xl p-4 space-y-1.5">
                <h4 className="text-[16px] font-bold font-jakarta text-[#172A30]">
                  Exames pedidos
                </h4>
                <p className="text-[#172A30]">{draft.requestedExamsText || 'Nenhum exame informado.'}</p>
              </div>

              <div className="bg-white border border-[#E0DFDA] rounded-xl p-4 space-y-1">
                <h4 className="text-[16px] font-bold font-jakarta text-[#172A30]">
                  Próxima consulta
                </h4>
                <div className="font-semibold text-[#0F3A45] tabular-nums">
                  {draft.nextAppointmentDisplay || 'A definir'}
                </div>
              </div>

              <p className="text-[#6E7C82]">Última atualização: {draft.lastUpdatedAt}</p>

              <button
                type="button"
                onClick={() => setShowPatientPreview(false)}
                className="w-full min-h-[44px] rounded-xl bg-[#0F3A45] text-white font-semibold font-jakarta text-[15px] cursor-pointer"
              >
                Fechar prévia
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
