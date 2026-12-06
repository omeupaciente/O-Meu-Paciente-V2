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
  onSelectNotebookPhoto: () => void;
}

export const RegisterMenuSheet: React.FC<RegisterMenuSheetProps> = ({
  onClose,
  onSelectGlucose,
  onSelectPressure,
  onSelectHowIFeel,
  onSelectExtraMedication,
  onSelectNotebookPhoto,
}) => {
  return (
    <BottomSheetShell title="Registrar" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3 pt-1 pb-2">
        <button
          type="button"
          onClick={onSelectGlucose}
          className="min-h-[120px] p-4 rounded-[20px] bg-[#F3F2EE] active:bg-[#EBEAE5] flex flex-col items-start justify-between text-left transition-colors cursor-pointer"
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
          className="min-h-[120px] p-4 rounded-[20px] bg-[#F3F2EE] active:bg-[#EBEAE5] flex flex-col items-start justify-between text-left transition-colors cursor-pointer"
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
          onClick={onSelectNotebookPhoto}
          className="min-h-[120px] p-4 rounded-[20px] bg-[#E3ECE8] active:bg-[#D5E4DE] border border-[#3B5C51]/30 flex flex-col items-start justify-between text-left transition-colors cursor-pointer col-span-2"
        >
          <div className="flex items-center justify-between w-full">
            <div className="w-11 h-11 rounded-[14px] bg-[#3B5C51] text-white flex items-center justify-center font-bold text-lg">
              📷
            </div>
            <span className="text-[12px] font-bold uppercase tracking-wider px-2 py-1 rounded-md bg-[#3B5C51] text-white">
              Foto da Caderneta
            </span>
          </div>
          <div>
            <span className="text-[17px] font-bold font-jakarta text-[#0F3A45] leading-snug block">
              Caderneta física
            </span>
            <span className="text-[13px] font-dm text-[#3B5C51] leading-snug">
              Tirar foto da caderneta de registros do dia
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onSelectHowIFeel}
          className="min-h-[120px] p-4 rounded-[20px] bg-[#F3F2EE] active:bg-[#EBEAE5] flex flex-col items-start justify-between text-left transition-colors cursor-pointer"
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
          className="min-h-[120px] p-4 rounded-[20px] bg-[#F3F2EE] active:bg-[#EBEAE5] flex flex-col items-start justify-between text-left transition-colors cursor-pointer"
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

interface NotebookPhotoSheetProps {
  recorderType: RecorderType;
  recorderName: string;
  onClose: () => void;
  onSave: (record: any) => void;
}

export const NotebookPhotoSheet: React.FC<NotebookPhotoSheetProps> = ({
  recorderType,
  recorderName,
  onClose,
  onSave,
}) => {
  const [photoUrl, setPhotoUrl] = useState<string>(
    'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=800&q=80'
  );
  const [caption, setCaption] = useState('Caderneta de glicemia e pressão - Hoje');

  const handleSave = () => {
    onSave({
      id: `rec-notebook-${Date.now()}`,
      kind: 'notebook_photo',
      dateLabel: 'Hoje',
      time: getCurrentTimeBr(0),
      recordedBy: recorderType,
      recordedByName: recorderName,
      symptoms: [],
      photoUrl,
      photoCaption: caption.trim() || undefined,
    });
  };

  return (
    <BottomSheetShell title="Caderneta física (Foto)" onClose={onClose}>
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="block text-[15px] font-bold font-jakarta text-[#0F3A45]">
            Anexar foto da caderneta da galeria
          </label>

          <div className="relative rounded-2xl overflow-hidden border-2 border-[#0F3A45]/20 bg-[#172A30] aspect-[4/3] flex items-center justify-center">
            <img
              src={photoUrl}
              alt="Caderneta de registros"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-white text-xs font-dm">
              {caption}
            </div>
          </div>

          <div className="pt-1">
            <label className="w-full min-h-[48px] px-4 rounded-xl bg-[#0F3A45] text-white text-[14px] font-bold font-jakarta flex items-center justify-center gap-2 cursor-pointer active:bg-[#1A4D5B]">
              <span>📁 Escolher foto da galeria / arquivo</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setPhotoUrl(URL.createObjectURL(file));
                    setCaption(file.name);
                  }
                }}
              />
            </label>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-[15px] font-bold font-jakarta text-[#0F3A45]">
            Observação <span className="font-normal font-dm text-[#586870]">(opcional)</span>
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Ex: Anotações da semana da pressão"
            className="w-full min-h-[44px] px-3.5 rounded-[12px] bg-[#FBFBF9] border-[1.5px] border-[#7F8C91] focus:border-[#2A6478] text-[15px] font-dm text-[#172A30] focus:outline-none"
          />
        </div>

        <button
          type="button"
          onClick={handleSave}
          className="w-full min-h-[54px] rounded-[16px] bg-[#0F3A45] active:bg-[#2A6478] text-[#FBFBF9] text-[16px] font-bold font-jakarta cursor-pointer"
        >
          Salvar foto na caderneta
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
