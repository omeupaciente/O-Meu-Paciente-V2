import React, { useState } from 'react';
import { Smile } from 'lucide-react';
import { getCurrentTimeBr } from '../../lib/patientAppComparisons';
import {
  RecorderType,
  SymptomId,
  SymptomOnlyPatientRecord,
} from '../../types/patientMobileApp';
import {
  BottomSheetShell,
  DropletOutlineIcon,
  PillOutlineIcon,
  PulseOutlineIcon,
} from './PatientAppBrand';
import { SymptomChipsPicker } from './SymptomChipsPicker';

interface RegisterMenuSheetProps {
  onClose: () => void;
  onSelectGlucose: () => void;
  onSelectPressure: () => void;
  onSelectHowIFeel: () => void;
  onSelectExtraMedication: () => void;
}

export const RegisterMenuSheet: React.FC<RegisterMenuSheetProps> = ({
  onClose,
  onSelectGlucose,
  onSelectPressure,
  onSelectHowIFeel,
  onSelectExtraMedication,
}) => {
  return (
    <BottomSheetShell title="Registrar" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3 pt-1 pb-2">
        <button
          type="button"
          onClick={onSelectGlucose}
          className="min-h-[132px] p-4 rounded-[20px] bg-[#F3F2EE] active:bg-[#EBEAE5] flex flex-col items-start justify-between text-left transition-colors cursor-pointer"
        >
          <div className="w-11 h-11 rounded-[14px] bg-[#E7EEF0] text-[#0F3A45] flex items-center justify-center">
            <DropletOutlineIcon className="w-6 h-6" />
          </div>
          <span className="text-[17px] font-bold font-jakarta text-[#0F3A45] leading-snug">
            Glicemia
          </span>
        </button>

        <button
          type="button"
          onClick={onSelectPressure}
          className="min-h-[132px] p-4 rounded-[20px] bg-[#F3F2EE] active:bg-[#EBEAE5] flex flex-col items-start justify-between text-left transition-colors cursor-pointer"
        >
          <div className="w-11 h-11 rounded-[14px] bg-[#E5EDE9] text-[#3B5C51] flex items-center justify-center">
            <PulseOutlineIcon className="w-6 h-6" />
          </div>
          <span className="text-[17px] font-bold font-jakarta text-[#0F3A45] leading-snug">
            Pressão
          </span>
        </button>

        <button
          type="button"
          onClick={onSelectHowIFeel}
          className="min-h-[132px] p-4 rounded-[20px] bg-[#F3F2EE] active:bg-[#EBEAE5] flex flex-col items-start justify-between text-left transition-colors cursor-pointer"
        >
          <div className="w-11 h-11 rounded-[14px] bg-[#F3E6DF] text-[#7B4A37] flex items-center justify-center">
            <Smile className="w-6 h-6" aria-hidden="true" />
          </div>
          <span className="text-[17px] font-bold font-jakarta text-[#0F3A45] leading-snug">
            Como me sinto
          </span>
        </button>

        <button
          type="button"
          onClick={onSelectExtraMedication}
          className="min-h-[132px] p-4 rounded-[20px] bg-[#F3F2EE] active:bg-[#EBEAE5] flex flex-col items-start justify-between text-left transition-colors cursor-pointer"
        >
          <div className="w-11 h-11 rounded-[14px] bg-[#E7EEF0] text-[#0F3A45] flex items-center justify-center">
            <PillOutlineIcon className="w-6 h-6" />
          </div>
          <span className="text-[17px] font-bold font-jakarta text-[#0F3A45] leading-snug">
            Remédio fora do horário
          </span>
        </button>
      </div>
    </BottomSheetShell>
  );
};

interface HowIFeelSheetProps {
  recorderType: RecorderType;
  recorderName: string;
  editingRecord?: SymptomOnlyPatientRecord | null;
  onClose: () => void;
  onSave: (record: SymptomOnlyPatientRecord) => void;
}

export const HowIFeelSheet: React.FC<HowIFeelSheetProps> = ({
  recorderType,
  recorderName,
  editingRecord,
  onClose,
  onSave,
}) => {
  const [symptoms, setSymptoms] = useState<SymptomId[]>(editingRecord?.symptoms ?? []);
  const [otherSymptomText, setOtherSymptomText] = useState(
    editingRecord?.otherSymptomText ?? ''
  );
  const [note, setNote] = useState(editingRecord?.note ?? '');
  const [emptyAttempted, setEmptyAttempted] = useState(false);

  const handleSave = () => {
    if (symptoms.length === 0 && !note.trim()) {
      setEmptyAttempted(true);
      return;
    }
    onSave({
      id: editingRecord?.id ?? `rec-feel-${Date.now()}`,
      kind: 'symptom_only',
      dateLabel: editingRecord?.dateLabel ?? 'Hoje',
      time: editingRecord?.time ?? getCurrentTimeBr(0),
      recordedBy: recorderType,
      recordedByName: recorderName,
      symptoms,
      otherSymptomText: symptoms.includes('outro') ? otherSymptomText.trim() : undefined,
      note: note.trim() || undefined,
    });
  };

  return (
    <BottomSheetShell
      title={editingRecord ? 'Corrigir como me sinto' : 'Como me sinto'}
      onClose={onClose}
    >
      <div className="space-y-4">
        <SymptomChipsPicker
          selected={symptoms}
          onChangeSelected={(next) => {
            setEmptyAttempted(false);
            setSymptoms(next);
          }}
          otherSymptomText={otherSymptomText}
          onChangeOtherSymptomText={setOtherSymptomText}
          note={note}
          onChangeNote={(val) => {
            setEmptyAttempted(false);
            setNote(val);
          }}
          notePlaceholder="Ex.: comi mais que o normal no café"
        />

        {emptyAttempted && (
          <p role="alert" className="text-[14px] font-semibold font-dm text-[#7A500C]">
            ▲ Escolha como você se sente ou escreva uma anotação para salvar.
          </p>
        )}

        <button
          type="button"
          onClick={handleSave}
          className="w-full min-h-[54px] rounded-[16px] bg-[#0F3A45] active:bg-[#2A6478] text-[#FBFBF9] text-[16px] font-bold font-jakarta cursor-pointer"
        >
          Salvar
        </button>
      </div>
    </BottomSheetShell>
  );
};
