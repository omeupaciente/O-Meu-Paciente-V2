import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { getCurrentTimeBr } from '../../lib/patientAppComparisons';
import {
  MedicationPatientRecord,
  PatientAppRecord,
  RecorderType,
  ScheduledMedicationItem,
} from '../../types/patientMobileApp';
import { BottomSheetShell } from './PatientAppBrand';

interface MedicationsSheetProps {
  medications: ScheduledMedicationItem[];
  todayRecords: PatientAppRecord[];
  recorderType: RecorderType;
  recorderName: string;
  editingRecord?: MedicationPatientRecord | null;
  onClose: () => void;
  onSaveMultiple: (records: MedicationPatientRecord[]) => void;
}

export const MedicationsSheet: React.FC<MedicationsSheetProps> = ({
  medications,
  todayRecords,
  recorderType,
  recorderName,
  editingRecord,
  onClose,
  onSaveMultiple,
}) => {
  // Check which scheduled meds were already recorded today
  const takenMap = new Map<string, string>();
  todayRecords.forEach((rec) => {
    if (rec.kind === 'medication' && !rec.isExtra) {
      rec.medicationsTaken.forEach((name) => {
        if (!editingRecord || editingRecord.id !== rec.id) {
          takenMap.set(name.toLowerCase().trim(), rec.time);
        }
      });
      if (rec.medicationName) {
        if (!editingRecord || editingRecord.id !== rec.id) {
          takenMap.set(rec.medicationName.toLowerCase().trim(), rec.time);
        }
      }
    }
  });

  const getTakenTime = (medName: string): string | undefined => {
    const target = medName.toLowerCase().trim();
    for (const [recordedName, time] of takenMap.entries()) {
      if (
        recordedName === target ||
        recordedName.includes(target) ||
        target.includes(recordedName)
      ) {
        return time;
      }
    }
    return undefined;
  };

  const [checkedIds, setCheckedIds] = useState<string[]>(() => {
    if (editingRecord) {
      return medications
        .filter((m) =>
          editingRecord.medicationsTaken.some((name) => {
            const a = name.toLowerCase().trim();
            const b = m.name.toLowerCase().trim();
            return a.includes(b) || b.includes(a);
          })
        )
        .map((m) => m.id);
    }
    return [];
  });
  const [emptyAttempted, setEmptyAttempted] = useState(false);

  const handleToggle = (id: string) => {
    setEmptyAttempted(false);
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    if (checkedIds.length === 0) {
      setEmptyAttempted(true);
      return;
    }

    const selectedMeds = medications.filter((m) => checkedIds.includes(m.id));
    const timeStr = editingRecord?.time ?? getCurrentTimeBr(0);

    const nextRecords: MedicationPatientRecord[] = selectedMeds.map((med, idx) => ({
      id: idx === 0 && editingRecord ? editingRecord.id : `rec-med-${med.id}-${Date.now()}`,
      kind: 'medication',
      medicationId: med.id,
      medicationName: `${med.name} ${med.dose.split('·')[0].trim()}`,
      slotLabel: med.slotLabel,
      medicationsTaken: [med.name],
      dateLabel: editingRecord?.dateLabel ?? 'Hoje',
      time: timeStr,
      recordedBy: recorderType,
      recordedByName: recorderName,
      symptoms: [],
    }));

    onSaveMultiple(nextRecords);
  };

  const nextPending = medications.find((m) => !getTakenTime(m.name));
  const sheetTitle = editingRecord
    ? 'Corrigir remédio'
    : nextPending
    ? `Remédios do ${nextPending.slotLabel.toLowerCase()}`
    : 'Remédios de hoje';

  return (
    <BottomSheetShell title={sheetTitle} onClose={onClose}>
      <div className="space-y-4">
        <div className="space-y-3">
          {medications.map((med) => {
            const alreadyTakenTime = getTakenTime(med.name);
            const checked = checkedIds.includes(med.id);

            if (alreadyTakenTime) {
              return (
                <div
                  key={med.id}
                  className="w-full min-h-[78px] p-3.5 rounded-[18px] bg-[#F3F2EE] flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-[12px] border-[1.5px] border-dashed border-[#C7C6C0] bg-[#FBFBF9] flex items-center justify-center text-[14px] font-dm text-[#586870] shrink-0">
                      foto
                    </div>
                    <div className="min-w-0">
                      <div className="text-[16px] font-bold font-jakarta text-[#172A30] leading-snug">
                        {med.name}
                      </div>
                      <div className="text-[14px] font-dm text-[#586870] leading-snug">
                        {med.dose}
                      </div>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 text-[#3B5C51] shrink-0 text-right">
                    <Check className="w-4 h-4 stroke-[2.6] shrink-0" aria-hidden="true" />
                    <div className="leading-tight">
                      <div className="text-[14px] font-bold font-jakarta">Tomado</div>
                      <div className="text-[14px] font-semibold font-dm tabular-nums">
                        {alreadyTakenTime}
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <button
                key={med.id}
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => handleToggle(med.id)}
                className={`w-full min-h-[78px] p-3.5 rounded-[18px] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer border-2 ${
                  checked
                    ? 'bg-[#E5EDE9] border-[#4B6B60]'
                    : 'bg-[#F3F2EE] border-transparent'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-[12px] border-[1.5px] border-dashed border-[#C7C6C0] bg-[#FBFBF9] flex items-center justify-center text-[14px] font-dm text-[#586870] shrink-0">
                    foto
                  </div>

                  <div className="min-w-0">
                    <div className="text-[16px] font-bold font-jakarta text-[#172A30] leading-snug">
                      {med.name}
                    </div>
                    <div className="text-[14px] font-dm text-[#586870] leading-snug">
                      {med.dose}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[14px] font-bold font-jakarta text-[#0F3A45] whitespace-nowrap">
                    Já tomei
                  </span>
                  <span
                    className={`w-7 h-7 rounded-[6px] border-2 flex items-center justify-center shrink-0 transition-colors ${
                      checked
                        ? 'bg-[#0F3A45] border-[#0F3A45] text-[#FBFBF9]'
                        : 'bg-[#FBFBF9] border-[#7F8C91]'
                    }`}
                    aria-hidden="true"
                  >
                    {checked && <Check className="w-5 h-5 stroke-[2.6]" />}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {emptyAttempted && (
          <p role="alert" className="text-[14px] font-semibold font-dm text-[#7A500C]">
            ▲ Marque o remédio para salvar.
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

interface ExtraMedicationSheetProps {
  recorderType: RecorderType;
  recorderName: string;
  editingRecord?: MedicationPatientRecord | null;
  onClose: () => void;
  onSave: (record: MedicationPatientRecord) => void;
}

export const ExtraMedicationSheet: React.FC<ExtraMedicationSheetProps> = ({
  recorderType,
  recorderName,
  editingRecord,
  onClose,
  onSave,
}) => {
  const [medName, setMedName] = useState(
    editingRecord?.medicationsTaken.join(', ') ?? ''
  );
  const [note, setNote] = useState(editingRecord?.note ?? '');
  const [emptyAttempted, setEmptyAttempted] = useState(false);

  const handleSave = () => {
    const trimmed = medName.trim();
    if (!trimmed) {
      setEmptyAttempted(true);
      return;
    }
    onSave({
      id: editingRecord?.id ?? `rec-extramed-${Date.now()}`,
      kind: 'medication',
      medicationName: trimmed,
      slotLabel: 'Fora do horário',
      medicationsTaken: [trimmed],
      isExtra: true,
      dateLabel: editingRecord?.dateLabel ?? 'Hoje',
      time: editingRecord?.time ?? getCurrentTimeBr(0),
      recordedBy: recorderType,
      recordedByName: recorderName,
      symptoms: [],
      note: note.trim() || undefined,
    });
  };

  return (
    <BottomSheetShell title="Remédio fora do horário" onClose={onClose}>
      <div className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="extra-med-name"
            className="block text-[15px] font-bold font-jakarta text-[#0F3A45]"
          >
            Qual remédio você tomou?
          </label>
          <input
            id="extra-med-name"
            type="text"
            value={medName}
            onChange={(e) => {
              setEmptyAttempted(false);
              setMedName(e.target.value);
            }}
            placeholder="Ex.: Dipirona 500 mg"
            className="w-full min-h-[48px] px-3.5 rounded-[12px] bg-[#FBFBF9] border-[1.5px] border-[#7F8C91] focus:border-[#2A6478] text-[15px] font-dm text-[#172A30] focus:outline-none"
          />
        </div>

        {emptyAttempted && (
          <p role="alert" className="text-[14px] font-semibold font-dm text-[#7A500C]">
            ▲ Escreva o nome do remédio para salvar.
          </p>
        )}

        <div className="space-y-1.5">
          <label
            htmlFor="extra-med-note"
            className="block text-[15px] font-bold font-jakarta text-[#0F3A45]"
          >
            Anotação{' '}
            <span className="font-normal font-dm text-[#586870]">(opcional)</span>
          </label>
          <textarea
            id="extra-med-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ex.: tomei por dor de cabeça"
            className="w-full p-3 rounded-[12px] bg-[#FBFBF9] border-[1.5px] border-[#7F8C91] focus:border-[#2A6478] text-[15px] font-dm text-[#172A30] focus:outline-none resize-none"
          />
        </div>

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
