import React, { useState } from 'react';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Clock,
  Delete,
  Info,
  Moon,
  Sun,
} from 'lucide-react';
import { PATIENT_GLUCOSE_MOMENTS } from '../../data/patientAppMockData';
import {
  compareGlucoseToTarget,
  getCurrentTimeBr,
  inputValueToTimeBr,
  timeBrToInputValue,
} from '../../lib/patientAppComparisons';
import {
  GlucosePatientRecord,
  PatientGlucoseMoment,
  PatientMobileTargets,
  RecorderType,
  SymptomId,
} from '../../types/patientMobileApp';
import { BottomSheetShell } from './PatientAppBrand';
import { SymptomChipsPicker } from './SymptomChipsPicker';

interface GlucoseSheetProps {
  targets: PatientMobileTargets;
  defaultMoment: PatientGlucoseMoment;
  recorderType: RecorderType;
  recorderName: string;
  editingRecord?: GlucosePatientRecord | null;
  onClose: () => void;
  onSave: (record: GlucosePatientRecord) => void;
}

const MealClocheIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.9"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3 17h18" />
    <path d="M5 17a7 7 0 0 1 14 0" />
    <path d="M12 7v3" />
    <path d="M10.5 7h3" />
  </svg>
);

function renderMomentIcon(group: 'sun' | 'meal' | 'moon' | 'clock') {
  const cls = 'w-5 h-5 shrink-0';
  if (group === 'sun') return <Sun className={cls} aria-hidden="true" />;
  if (group === 'meal') return <MealClocheIcon className={cls} />;
  if (group === 'moon') return <Moon className={cls} aria-hidden="true" />;
  return <Clock className={cls} aria-hidden="true" />;
}

export const GlucoseSheet: React.FC<GlucoseSheetProps> = ({
  targets,
  defaultMoment,
  recorderType,
  recorderName,
  editingRecord,
  onClose,
  onSave,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(editingRecord ? 2 : 1);
  const [moment, setMoment] = useState<PatientGlucoseMoment>(
    editingRecord?.moment ?? defaultMoment
  );
  const [rawValue, setRawValue] = useState<string>(
    editingRecord ? String(editingRecord.value) : ''
  );
  const [dateLabel, setDateLabel] = useState<'Hoje' | 'Ontem'>(
    editingRecord?.dateLabel ?? 'Hoje'
  );
  const [timeBr, setTimeBr] = useState<string>(
    editingRecord?.time ?? getCurrentTimeBr(0)
  );
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);

  const [emptyAttempted, setEmptyAttempted] = useState(false);
  const [showSymptomsSection, setShowSymptomsSection] = useState<boolean>(
    Boolean(editingRecord && (editingRecord.symptoms.length > 0 || editingRecord.note))
  );
  const [symptoms, setSymptoms] = useState<SymptomId[]>(editingRecord?.symptoms ?? []);
  const [otherSymptomText, setOtherSymptomText] = useState(
    editingRecord?.otherSymptomText ?? ''
  );
  const [note, setNote] = useState(editingRecord?.note ?? '');

  const momentMeta =
    PATIENT_GLUCOSE_MOMENTS.find((m) => m.id === moment) ?? PATIENT_GLUCOSE_MOMENTS[2];

  const handleDigit = (digit: string) => {
    setEmptyAttempted(false);
    setRawValue((prev) => {
      if (prev === 'HI' || prev === 'LO') return digit;
      if (prev === '0') return digit;
      if (prev.length >= 3) return prev;
      return prev + digit;
    });
  };

  const handleSpecial = (val: 'HI' | 'LO') => {
    setEmptyAttempted(false);
    setRawValue(val);
  };

  const handleBackspace = () => {
    setEmptyAttempted(false);
    setRawValue((prev) => {
      if (prev === 'HI' || prev === 'LO') return '';
      return prev.slice(0, -1);
    });
  };

  const parsedValue: number | 'HI' | 'LO' | null =
    rawValue === 'HI' || rawValue === 'LO'
      ? rawValue
      : rawValue.length > 0 && Number(rawValue) > 0
      ? Number(rawValue)
      : null;

  const handleContinueFromKeypad = () => {
    if (parsedValue === null) {
      setEmptyAttempted(true);
      return;
    }
    setStep(3);
  };

  const dateTimeSummary = `${dateLabel}, ${timeBr}`;

  const comparison =
    parsedValue !== null
      ? compareGlucoseToTarget(parsedValue, moment, targets, dateTimeSummary)
      : null;

  const handleFinalSave = () => {
    if (parsedValue === null) return;
    onSave({
      id: editingRecord?.id ?? `rec-g-${Date.now()}`,
      kind: 'glucose',
      moment,
      momentDisplayLabel: momentMeta.listLabel,
      value: parsedValue,
      dateLabel,
      time: timeBr,
      recordedBy: recorderType,
      recordedByName: recorderName,
      symptoms,
      otherSymptomText: symptoms.includes('outro') ? otherSymptomText.trim() : undefined,
      note: note.trim() || undefined,
    });
  };

  const title = editingRecord ? 'Corrigir glicemia' : 'Medir glicemia';

  return (
    <BottomSheetShell title={title} onClose={onClose}>
      {/* Passo 1: Quando você está medindo? (v16) */}
      {step === 1 && (
        <div className="space-y-4">
          <h3 className="text-[16px] font-bold font-jakarta text-[#0F3A45]">
            Quando você está medindo?
          </h3>

          <div className="grid grid-cols-2 gap-2.5">
            {PATIENT_GLUCOSE_MOMENTS.map((item) => {
              const isSelected = moment === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setMoment(item.id)}
                  className={`min-h-[58px] px-3.5 py-2.5 rounded-[16px] text-left flex items-center gap-2.5 text-[15px] font-semibold font-dm transition-colors cursor-pointer leading-snug ${
                    isSelected
                      ? 'bg-[#0F3A45] text-[#FBFBF9]'
                      : 'bg-[#F3F2EE] text-[#172A30] active:bg-[#EBEAE5]'
                  }`}
                >
                  {renderMomentIcon(item.iconGroup)}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setStep(2)}
            className="w-full min-h-[54px] rounded-[16px] bg-[#0F3A45] active:bg-[#2A6478] text-[#FBFBF9] text-[16px] font-bold font-jakarta cursor-pointer"
          >
            Continuar
          </button>
        </div>
      )}

      {/* Passo 2: Data e horário + visor com apagar interno + teclado LO/0/HI (v16) */}
      {step === 2 && (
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

          {/* Etiqueta do momento (toque para voltar ao passo 1) */}
          <div>
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-[44px] px-3.5 py-1.5 rounded-full bg-[#E7EEF0] text-[#0F3A45] text-[14px] font-bold font-jakarta inline-flex items-center cursor-pointer"
            >
              {momentMeta.label}
            </button>
          </div>

          {/* Visor grande com botão circular de apagar à direita (v16) */}
          <div className="bg-[#F3F2EE] rounded-[18px] py-4 px-5 flex items-center justify-center gap-3 min-h-[82px] relative">
            <div className="flex items-baseline gap-2">
              <span
                className={`text-[40px] leading-none font-bold font-jakarta tabular-nums ${
                  rawValue ? 'text-[#0F3A45]' : 'text-[#0F3A45]'
                }`}
              >
                {rawValue || '—'}
              </span>
              {rawValue !== 'HI' && rawValue !== 'LO' && (
                <span className="text-[17px] font-dm text-[#586870]">mg/dL</span>
              )}
            </div>

            <button
              type="button"
              onClick={handleBackspace}
              aria-label="Apagar número"
              className="min-w-[44px] min-h-[44px] rounded-full bg-[#FBFBF9] active:bg-[#EBEAE5] text-[#0F3A45] shadow-xs flex items-center justify-center cursor-pointer ml-1"
            >
              <Delete className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {emptyAttempted && (
            <p role="alert" className="text-[14px] font-semibold font-dm text-[#7A500C]">
              ▲ Digite o número que apareceu no aparelho para continuar.
            </p>
          )}

          {/* Teclado 1–9, LO, 0, HI */}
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
              onClick={() => handleSpecial('LO')}
              className={`min-h-[48px] rounded-[14px] text-[18px] font-bold font-jakarta cursor-pointer ${
                rawValue === 'LO'
                  ? 'bg-[#0F3A45] text-[#FBFBF9]'
                  : 'bg-[#F3F2EE] active:bg-[#EBEAE5] text-[#172A30]'
              }`}
            >
              LO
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
              onClick={() => handleSpecial('HI')}
              className={`min-h-[48px] rounded-[14px] text-[18px] font-bold font-jakarta cursor-pointer ${
                rawValue === 'HI'
                  ? 'bg-[#0F3A45] text-[#FBFBF9]'
                  : 'bg-[#F3F2EE] active:bg-[#EBEAE5] text-[#172A30]'
              }`}
            >
              HI
            </button>
          </div>

          <button
            type="button"
            onClick={handleContinueFromKeypad}
            aria-disabled={parsedValue === null}
            className={`w-full min-h-[54px] rounded-[16px] text-[16px] font-bold font-jakarta transition-colors cursor-pointer ${
              parsedValue !== null
                ? 'bg-[#0F3A45] active:bg-[#2A6478] text-[#FBFBF9]'
                : 'bg-[#0F3A45]/45 text-[#FBFBF9]'
            }`}
          >
            Continuar
          </button>
        </div>
      )}

      {/* Passo 3: Resultado centralizado + "+ Sintoma ou anotação (opcional)" recolhível (v16) */}
      {step === 3 && parsedValue !== null && comparison && (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => setStep(2)}
            aria-label="Corrigir valor digitado"
            className={`w-full rounded-[22px] p-5 text-center space-y-2 cursor-pointer transition-opacity active:opacity-90 ${
              comparison.status === 'within'
                ? 'bg-[#E5EDE9]'
                : comparison.status === 'no_comparison'
                ? 'bg-[#EBEAE5]'
                : 'bg-[#F6ECD8]'
            }`}
          >
            <div className="flex items-baseline justify-center gap-1.5">
              <span
                className={`text-[46px] leading-none font-bold font-jakarta tabular-nums ${
                  comparison.status === 'within'
                    ? 'text-[#3B5C51]'
                    : comparison.status === 'no_comparison'
                    ? 'text-[#172A30]'
                    : 'text-[#7A500C]'
                }`}
              >
                {parsedValue}
              </span>
              {parsedValue !== 'HI' && parsedValue !== 'LO' && (
                <span
                  className={`text-[17px] font-dm ${
                    comparison.status === 'within'
                      ? 'text-[#3B5C51]'
                      : comparison.status === 'no_comparison'
                      ? 'text-[#586870]'
                      : 'text-[#7A500C]'
                  }`}
                >
                  mg/dL
                </span>
              )}
            </div>

            <div
              className={`inline-flex items-center justify-center gap-1.5 text-[17px] font-bold font-jakarta ${
                comparison.status === 'within'
                  ? 'text-[#3B5C51]'
                  : comparison.status === 'no_comparison'
                  ? 'text-[#172A30]'
                  : 'text-[#7A500C]'
              }`}
            >
              {comparison.symbol === 'check' && (
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
              {comparison.symbol === 'up' && (
                <ArrowUpCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
              {comparison.symbol === 'down' && (
                <ArrowDownCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
              {comparison.symbol === 'neutral' && (
                <Info className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
              <span>{comparison.label}</span>
            </div>

            <p
              className={`text-[14px] font-dm leading-snug ${
                comparison.status === 'within'
                  ? 'text-[#3B5C51]'
                  : comparison.status === 'no_comparison'
                  ? 'text-[#586870]'
                  : 'text-[#7A500C]'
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
