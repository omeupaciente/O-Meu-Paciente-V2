import React, { useState } from 'react';
import {
  ArrowUpCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Delete,
} from 'lucide-react';
import {
  comparePressureToTarget,
  getCurrentTimeBr,
  getPeriodLabelFromTime,
  inputValueToTimeBr,
  timeBrToInputValue,
  validatePressureNumbers,
} from '../../lib/patientAppComparisons';
import {
  PatientMobileTargets,
  PressurePatientRecord,
  RecorderType,
  SymptomId,
} from '../../types/patientMobileApp';
import { BottomSheetShell } from './PatientAppBrand';
import { SymptomChipsPicker } from './SymptomChipsPicker';

interface PressureSheetProps {
  targets: PatientMobileTargets;
  recorderType: RecorderType;
  recorderName: string;
  editingRecord?: PressurePatientRecord | null;
  onClose: () => void;
  onSave: (record: PressurePatientRecord) => void;
}

type PressureField = 'systolic' | 'diastolic' | 'pulse';

export const PressureSheet: React.FC<PressureSheetProps> = ({
  targets,
  recorderType,
  recorderName,
  editingRecord,
  onClose,
  onSave,
}) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [activeField, setActiveField] = useState<PressureField>('systolic');
  const [systolicRaw, setSystolicRaw] = useState(
    editingRecord ? String(editingRecord.systolic) : ''
  );
  const [diastolicRaw, setDiastolicRaw] = useState(
    editingRecord ? String(editingRecord.diastolic) : ''
  );
  const [pulseRaw, setPulseRaw] = useState(
    editingRecord?.pulse ? String(editingRecord.pulse) : ''
  );
  const [dateLabel, setDateLabel] = useState<'Hoje' | 'Ontem'>(
    editingRecord?.dateLabel ?? 'Hoje'
  );
  const [timeBr, setTimeBr] = useState<string>(
    editingRecord?.time ?? getCurrentTimeBr(0)
  );
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);

  const [missingAttempted, setMissingAttempted] = useState(false);
  const [showSymptomsSection, setShowSymptomsSection] = useState<boolean>(
    Boolean(editingRecord && (editingRecord.symptoms.length > 0 || editingRecord.note))
  );
  const [symptoms, setSymptoms] = useState<SymptomId[]>(editingRecord?.symptoms ?? []);
  const [otherSymptomText, setOtherSymptomText] = useState(
    editingRecord?.otherSymptomText ?? ''
  );
  const [note, setNote] = useState(editingRecord?.note ?? '');

  const validation = validatePressureNumbers(systolicRaw, diastolicRaw);

  const updateCurrentField = (updater: (prev: string) => string) => {
    setMissingAttempted(false);
    if (activeField === 'systolic') setSystolicRaw(updater);
    else if (activeField === 'diastolic') setDiastolicRaw(updater);
    else setPulseRaw(updater);
  };

  const handleDigit = (digit: string) => {
    updateCurrentField((prev) => {
      if (prev === '0') return digit;
      if (prev.length >= 3) return prev;
      return prev + digit;
    });
  };

  const handleBackspace = () => {
    updateCurrentField((prev) => prev.slice(0, -1));
  };

  const handleNextField = () => {
    if (activeField === 'systolic') setActiveField('diastolic');
    else if (activeField === 'diastolic') setActiveField('pulse');
    else setActiveField('systolic');
  };

  const handleContinue = () => {
    if (!validation.canContinue) {
      setMissingAttempted(true);
      return;
    }
    setStep(2);
  };

  const dateTimeSummary = `${dateLabel}, ${timeBr}`;

  const comparison =
    validation.systolic !== null && validation.diastolic !== null
      ? comparePressureToTarget(
          validation.systolic,
          validation.diastolic,
          targets,
          dateTimeSummary
        )
      : null;

  const handleFinalSave = () => {
    if (!validation.canContinue || validation.systolic === null || validation.diastolic === null) {
      return;
    }
    const parsedPulse = pulseRaw.trim() && Number(pulseRaw) > 0 ? Number(pulseRaw) : undefined;
    onSave({
      id: editingRecord?.id ?? `rec-p-${Date.now()}`,
      kind: 'pressure',
      periodLabel: getPeriodLabelFromTime(timeBr),
      systolic: validation.systolic,
      diastolic: validation.diastolic,
      pulse: parsedPulse,
      dateLabel,
      time: timeBr,
      recordedBy: recorderType,
      recordedByName: recorderName,
      symptoms,
      otherSymptomText: symptoms.includes('outro') ? otherSymptomText.trim() : undefined,
      note: note.trim() || undefined,
    });
  };

  const title = editingRecord ? 'Corrigir pressão' : 'Medir pressão';

  return (
    <BottomSheetShell title={title} onClose={onClose}>
      {/* Passo 1: Data e horário + 3 quadros + teclado (v16) */}
      {step === 1 && (
        <div className="space-y-3.5">
          {/* Seletor Data e horário */}
          <div className="bg-[#F3F2EE] rounded-[16px] overflow-hidden">
            <button
              type="button"
              onClick={() => setShowDateTimePicker((v) => !v)}
              aria-expanded={showDateTimePicker}
              className="w-full min-h-[48px] px-4 py-2.5 flex items-center justify-between gap-2 text-left cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 text-[15px] font-bold font-jakarta text-[#0F3A45]">
                <Calendar className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>Data e horário</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-[15px] font-bold font-jakarta text-[#0F3A45] tabular-nums">
                <span>{dateTimeSummary}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform ${
                    showDateTimePicker ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </span>
            </button>

            {showDateTimePicker && (
              <div className="px-4 pb-3.5 pt-1 border-t border-[#E0DFDA] flex items-center gap-2">
                <div className="flex gap-1.5">
                  {(['Hoje', 'Ontem'] as const).map((day) => (
                    <button
                      key={day}
                      type="button"
                      onClick={() => setDateLabel(day)}
                      className={`min-h-[44px] px-3 rounded-[12px] text-[14px] font-semibold font-dm cursor-pointer ${
                        dateLabel === day
                          ? 'bg-[#0F3A45] text-[#FBFBF9]'
                          : 'bg-[#FBFBF9] text-[#172A30] border border-[#E0DFDA]'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
                <input
                  type="time"
                  aria-label="Horário da medição"
                  value={timeBrToInputValue(timeBr)}
                  onChange={(e) => setTimeBr(inputValueToTimeBr(e.target.value))}
                  className="flex-1 min-h-[44px] px-3 rounded-[12px] bg-[#FBFBF9] border border-[#7F8C91] text-[15px] font-semibold font-dm text-[#172A30] tabular-nums"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                {
                  id: 'systolic' as const,
                  title: 'Máxima',
                  code: 'SYS',
                  value: systolicRaw,
                },
                {
                  id: 'diastolic' as const,
                  title: 'Mínima',
                  code: 'DIA',
                  value: diastolicRaw,
                },
                {
                  id: 'pulse' as const,
                  title: 'Pulso',
                  code: 'PUL · opcional',
                  value: pulseRaw,
                },
              ]
            ).map((box) => {
              const isActive = activeField === box.id;
              return (
                <button
                  key={box.id}
                  type="button"
                  onClick={() => setActiveField(box.id)}
                  className={`min-h-[108px] rounded-[16px] p-2.5 flex flex-col items-center justify-between transition-colors cursor-pointer border-2 ${
                    isActive
                      ? 'bg-[#FBFBF9] border-[#0F3A45]'
                      : 'bg-[#F3F2EE] border-transparent'
                  }`}
                >
                  <span className="text-[14px] font-bold font-jakarta text-[#0F3A45]">
                    {box.title}
                  </span>
                  <span className="text-[30px] leading-none font-bold font-jakarta text-[#0F3A45] tabular-nums">
                    {box.value || '—'}
                  </span>
                  <span className="text-[14px] font-dm text-[#586870] leading-tight text-center">
                    {box.code}
                  </span>
                </button>
              );
            })}
          </div>

          {validation.isSwapped && (
            <p
              role="alert"
              className="text-[14px] font-bold font-dm text-[#7A500C] leading-snug"
            >
              ▲ A mínima está maior que a máxima. Os números estão trocados?
            </p>
          )}

          {missingAttempted && !validation.isSwapped && (
            <p role="alert" className="text-[14px] font-semibold font-dm text-[#7A500C]">
              ▲ Digite a máxima e a mínima para continuar.
            </p>
          )}

          <div className="grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => handleDigit(digit)}
                className="min-h-[48px] rounded-[14px] bg-[#F3F2EE] active:bg-[#EBEAE5] text-[20px] font-bold font-jakarta text-[#172A30] tabular-nums cursor-pointer"
              >
                {digit}
              </button>
            ))}

            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Apagar número"
              className="min-h-[48px] rounded-[14px] bg-[#F3F2EE] active:bg-[#EBEAE5] text-[#172A30] flex items-center justify-center cursor-pointer"
            >
              <Delete className="w-6 h-6" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => handleDigit('0')}
              className="min-h-[48px] rounded-[14px] bg-[#F3F2EE] active:bg-[#EBEAE5] text-[20px] font-bold font-jakarta text-[#172A30] tabular-nums cursor-pointer"
            >
              0
            </button>

            <button
              type="button"
              onClick={handleNextField}
              className="min-h-[48px] rounded-[14px] bg-[#F3F2EE] active:bg-[#EBEAE5] text-[16px] font-bold font-jakarta text-[#0F3A45] cursor-pointer"
            >
              Próximo
            </button>
          </div>

          <button
            type="button"
            onClick={handleContinue}
            aria-disabled={!validation.canContinue}
            className={`w-full min-h-[54px] rounded-[16px] text-[16px] font-bold font-jakarta transition-colors cursor-pointer ${
              validation.canContinue
                ? 'bg-[#0F3A45] active:bg-[#2A6478] text-[#FBFBF9]'
                : 'bg-[#0F3A45]/45 text-[#FBFBF9]'
            }`}
          >
            Continuar
          </button>
        </div>
      )}

      {/* Passo 2: Resultado centralizado + "+ Sintoma ou anotação (opcional)" recolhível (v16) */}
      {step === 2 &&
        validation.systolic !== null &&
        validation.diastolic !== null &&
        comparison && (
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => setStep(1)}
              aria-label="Corrigir valores de pressão"
              className={`w-full rounded-[22px] p-5 text-center space-y-2 cursor-pointer transition-opacity active:opacity-90 ${
                comparison.status === 'within' ? 'bg-[#E5EDE9]' : 'bg-[#F6ECD8]'
              }`}
            >
              <div className="flex items-baseline justify-center gap-1.5">
                <span
                  className={`text-[44px] leading-none font-bold font-jakarta tabular-nums ${
                    comparison.status === 'within' ? 'text-[#3B5C51]' : 'text-[#7A500C]'
                  }`}
                >
                  {validation.systolic}/{validation.diastolic}
                </span>
                <span
                  className={`text-[16px] font-dm ${
                    comparison.status === 'within' ? 'text-[#3B5C51]' : 'text-[#7A500C]'
                  }`}
                >
                  mmHg
                </span>
              </div>

              {pulseRaw.trim() && Number(pulseRaw) > 0 && (
                <div
                  className={`text-[14px] font-dm tabular-nums ${
                    comparison.status === 'within' ? 'text-[#3B5C51]' : 'text-[#7A500C]'
                  }`}
                >
                  Pulso {pulseRaw}
                </div>
              )}

              <div
                className={`inline-flex items-center justify-center gap-1.5 text-[17px] font-bold font-jakarta ${
                  comparison.status === 'within' ? 'text-[#3B5C51]' : 'text-[#7A500C]'
                }`}
              >
                {comparison.symbol === 'check' ? (
                  <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                ) : (
                  <ArrowUpCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                )}
                <span>{comparison.label}</span>
              </div>

              <p
                className={`text-[14px] font-dm leading-snug ${
                  comparison.status === 'within' ? 'text-[#3B5C51]' : 'text-[#7A500C]'
                }`}
              >
                {comparison.metaDescription}
              </p>
            </button>

            {!showSymptomsSection ? (
              <button
                type="button"
                onClick={() => setShowSymptomsSection(true)}
                className="min-h-[50px] px-4 rounded-[16px] bg-[#FBFBF9] active:bg-[#F3F2EE] border border-[#E0DFDA] text-[#0F3A45] text-[15px] font-bold font-jakarta inline-flex items-center cursor-pointer"
              >
                + Sintoma ou anotação (opcional)
              </button>
            ) : (
              <SymptomChipsPicker
                selected={symptoms}
                onChangeSelected={setSymptoms}
                otherSymptomText={otherSymptomText}
                onChangeOtherSymptomText={setOtherSymptomText}
                note={note}
                onChangeNote={setNote}
              />
            )}

            <button
              type="button"
              onClick={handleFinalSave}
              className="w-full min-h-[54px] rounded-[16px] bg-[#0F3A45] active:bg-[#2A6478] text-[#FBFBF9] text-[16px] font-bold font-jakarta cursor-pointer"
            >
              Salvar
            </button>
          </div>
        )}
    </BottomSheetShell>
  );
};
