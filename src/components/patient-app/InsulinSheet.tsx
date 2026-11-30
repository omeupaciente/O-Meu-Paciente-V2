import React, { useState } from 'react';
import { Clock, Minus, Plus } from 'lucide-react';
import { getCurrentTimeBr } from '../../lib/patientAppComparisons';
import {
  InsulinPatientRecord,
  RecorderType,
  ScheduledInsulinPlan,
} from '../../types/patientMobileApp';
import { BottomSheetShell } from './PatientAppBrand';

interface InsulinSheetProps {
  plan: ScheduledInsulinPlan;
  doctorShortName: string;
  latestInsulinToday: InsulinPatientRecord | null;
  recorderType: RecorderType;
  recorderName: string;
  editingRecord?: InsulinPatientRecord | null;
  onClose: () => void;
  onSave: (record: InsulinPatientRecord) => void;
}

type TimingOption = 'agora' | '30min' | '1h' | 'escolher';

export const InsulinSheet: React.FC<InsulinSheetProps> = ({
  plan,
  doctorShortName,
  latestInsulinToday,
  recorderType,
  recorderName,
  editingRecord,
  onClose,
  onSave,
}) => {
  const [step, setStep] = useState<'main' | 'custom'>(
    editingRecord && editingRecord.status === 'outra_dose' ? 'custom' : 'main'
  );
  const [customDose, setCustomDose] = useState<number>(
    editingRecord?.appliedDose ?? plan.orientedDose
  );
  const [timing, setTiming] = useState<TimingOption>('agora');
  const [pickedTime, setPickedTime] = useState('12:00');

  const resolveTime = (): { timeStr: string; timingLabel: string } => {
    if (timing === 'agora') {
      return { timeStr: getCurrentTimeBr(0), timingLabel: 'Agora' };
    }
    if (timing === '30min') {
      return { timeStr: getCurrentTimeBr(-30), timingLabel: 'Há 30 minutos' };
    }
    if (timing === '1h') {
      return { timeStr: getCurrentTimeBr(-60), timingLabel: 'Há 1 hora' };
    }
    const [h, m] = pickedTime.split(':');
    return {
      timeStr: `${Number(h)}h${m || '00'}`,
      timingLabel: `${Number(h)}h${m || '00'}`,
    };
  };

  const handleApplyOrientedNow = () => {
    onSave({
      id: editingRecord?.id ?? `rec-ins-${Date.now()}`,
      kind: 'insulin',
      insulinName: plan.name,
      orientedDose: plan.orientedDose,
      appliedDose: plan.orientedDose,
      status: 'orientada',
      timingLabel: plan.slotLabel,
      dateLabel: editingRecord?.dateLabel ?? 'Hoje',
      time: editingRecord?.time ?? getCurrentTimeBr(0),
      recordedBy: recorderType,
      recordedByName: recorderName,
      symptoms: [],
    });
  };

  const handleNotApplied = () => {
    onSave({
      id: editingRecord?.id ?? `rec-ins-${Date.now()}`,
      kind: 'insulin',
      insulinName: plan.name,
      orientedDose: plan.orientedDose,
      appliedDose: null,
      status: 'nao_aplicada',
      timingLabel: 'Não aplicada',
      dateLabel: editingRecord?.dateLabel ?? 'Hoje',
      time: editingRecord?.time ?? getCurrentTimeBr(0),
      recordedBy: recorderType,
      recordedByName: recorderName,
      symptoms: [],
    });
  };

  const handleSaveCustom = () => {
    const { timeStr, timingLabel } = resolveTime();
    onSave({
      id: editingRecord?.id ?? `rec-ins-${Date.now()}`,
      kind: 'insulin',
      insulinName: plan.name,
      orientedDose: plan.orientedDose,
      appliedDose: customDose,
      status: customDose === plan.orientedDose ? 'orientada' : 'outra_dose',
      timingLabel,
      dateLabel: editingRecord?.dateLabel ?? 'Hoje',
      time: timeStr,
      recordedBy: recorderType,
      recordedByName: recorderName,
      symptoms: [],
    });
  };

  const isDifferentFromOriented = customDose !== plan.orientedDose;
  const showAlreadyRecordedGuard = Boolean(latestInsulinToday && !editingRecord);

  return (
    <BottomSheetShell
      title={step === 'main' ? 'Insulina' : 'Insulina · outra dose ou horário'}
      onClose={onClose}
    >
      {/* Passo 1: Dose combinada + aviso de já registrado hoje (v16) */}
      {step === 'main' && (
        <div className="space-y-3.5">
          <div className="bg-[#F3F2EE] rounded-[20px] p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-[#FBFBF9] text-[#0F3A45] flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="text-[14px] font-dm text-[#586870]">
                {plan.slotLabel} · {plan.scheduleTime}
              </div>
              <div className="text-[22px] font-bold font-jakarta text-[#0F3A45] leading-tight tabular-nums">
                {plan.name} · {plan.orientedDose} UI
              </div>
              <div className="text-[14px] font-dm text-[#586870] leading-snug">
                Dose combinada com a {doctorShortName} em {plan.agreedDateDisplay}
              </div>
            </div>
          </div>

          {/* Aviso anti-dupla aplicação (v16 imagem 9) */}
          {showAlreadyRecordedGuard && latestInsulinToday && (
            <div className="bg-[#E5EDE9] rounded-[16px] px-4 py-3 space-y-0.5">
              <div className="text-[15px] font-bold font-jakarta text-[#3B5C51]">
                {latestInsulinToday.status === 'nao_aplicada'
                  ? `Já registrado hoje: ${latestInsulinToday.insulinName} não aplicada às ${latestInsulinToday.time}`
                  : `Já registrado hoje: ${latestInsulinToday.insulinName} ${latestInsulinToday.appliedDose} UI às ${latestInsulinToday.time}`}
              </div>
              <div className="text-[14px] font-dm text-[#3B5C51]">
                Confira antes de registrar de novo.
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={handleApplyOrientedNow}
            className="w-full min-h-[54px] rounded-[16px] bg-[#0F3A45] active:bg-[#2A6478] text-[#FBFBF9] text-[16px] font-bold font-jakarta cursor-pointer"
          >
            {showAlreadyRecordedGuard ? 'Registrar outra aplicação' : 'Já apliquei agora'}
          </button>

          <button
            type="button"
            onClick={() => setStep('custom')}
            className="w-full min-h-[54px] px-4 rounded-[16px] bg-[#FBFBF9] active:bg-[#F3F2EE] border border-[#E0DFDA] text-[#0F3A45] text-[15px] font-bold font-jakarta cursor-pointer"
          >
            Apliquei outra dose ou em outro horário
          </button>

          <div className="text-center pt-1">
            <button
              type="button"
              onClick={handleNotApplied}
              className="min-h-[44px] px-4 text-[15px] font-bold font-jakarta text-[#0F3A45] underline underline-offset-4 cursor-pointer"
            >
              Não apliquei
            </button>
          </div>
        </div>
      )}

      {/* Passo 2: Outra dose ou horário (v16 imagem 8) */}
      {step === 'custom' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <h3 className="text-[16px] font-bold font-jakarta text-[#0F3A45]">
              Quanto você já aplicou?
            </h3>
            <p className="text-[14px] font-dm text-[#586870] leading-snug">
              Registre a dose que você já aplicou. Para mudar a dose, fale com a médica.
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                aria-label="Diminuir dose"
                onClick={() => setCustomDose((d) => Math.max(1, d - 1))}
                className="min-w-[58px] min-h-[60px] rounded-[16px] bg-[#F3F2EE] active:bg-[#EBEAE5] text-[#0F3A45] flex items-center justify-center cursor-pointer shrink-0"
              >
                <Minus className="w-6 h-6" aria-hidden="true" />
              </button>

              <div className="flex-1 min-h-[60px] rounded-[16px] bg-[#F3F2EE] flex items-baseline justify-center gap-1.5 px-3">
                <span className="text-[36px] leading-none font-bold font-jakarta text-[#0F3A45] tabular-nums">
                  {customDose}
                </span>
                <span className="text-[16px] font-dm text-[#586870]">
                  UI · {plan.name}
                </span>
              </div>

              <button
                type="button"
                aria-label="Aumentar dose"
                onClick={() => setCustomDose((d) => Math.min(120, d + 1))}
                className="min-w-[58px] min-h-[60px] rounded-[16px] bg-[#F3F2EE] active:bg-[#EBEAE5] text-[#0F3A45] flex items-center justify-center cursor-pointer shrink-0"
              >
                <Plus className="w-6 h-6" aria-hidden="true" />
              </button>
            </div>

            {isDifferentFromOriented && (
              <p className="text-[14px] font-dm text-[#586870] leading-snug pt-0.5">
                Diferente da dose combinada ({plan.orientedDose} UI). Fica registrado para a médica
                ver na consulta.
              </p>
            )}
          </div>

          <div className="space-y-2.5">
            <h3 className="text-[16px] font-bold font-jakarta text-[#0F3A45]">Quando?</h3>

            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'agora', label: 'Agora' },
                  { id: '30min', label: 'Há 30 minutos' },
                  { id: '1h', label: 'Há 1 hora' },
                  { id: 'escolher', label: 'Escolher horário' },
                ] as const
              ).map((opt) => {
                const isSelected = timing === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setTiming(opt.id)}
                    className={`min-h-[52px] px-3 rounded-[16px] text-[15px] font-semibold font-dm transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#0F3A45] text-[#FBFBF9]'
                        : 'bg-[#E7EEF0] text-[#172A30] active:bg-[#D9E5E8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            {timing === 'escolher' && (
              <div className="pt-1">
                <label
                  htmlFor="insulin-custom-time"
                  className="block text-[14px] font-dm text-[#586870] mb-1"
                >
                  Horário da aplicação
                </label>
                <input
                  id="insulin-custom-time"
                  type="time"
                  value={pickedTime}
                  onChange={(e) => setPickedTime(e.target.value)}
                  className="w-full min-h-[48px] px-3.5 rounded-[12px] bg-[#FBFBF9] border-[1.5px] border-[#7F8C91] focus:border-[#2A6478] text-[16px] font-semibold font-dm text-[#172A30] tabular-nums focus:outline-none"
                />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleSaveCustom}
            className="w-full min-h-[54px] rounded-[16px] bg-[#0F3A45] active:bg-[#2A6478] text-[#FBFBF9] text-[16px] font-bold font-jakarta cursor-pointer"
          >
            Salvar
          </button>
        </div>
      )}
    </BottomSheetShell>
  );
};
