import React from 'react';
import {
  Activity,
  ArrowDown,
  BatteryLow,
  Droplets,
  Eye,
  HeartPulse,
  Plus,
  Smile,
  Utensils,
} from 'lucide-react';
import { SYMPTOM_OPTIONS } from '../../data/patientAppMockData';
import { SymptomId } from '../../types/patientMobileApp';

interface SymptomChipsPickerProps {
  selected: SymptomId[];
  onChangeSelected: (next: SymptomId[]) => void;
  otherSymptomText: string;
  onChangeOtherSymptomText: (value: string) => void;
  note: string;
  onChangeNote: (value: string) => void;
  notePlaceholder?: string;
  glucoseStatus?: 'above' | 'below' | 'within' | 'no_comparison';
}

const SpiralMiniIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 12a1 1 0 1 0 1 1 2.5 2.5 0 0 0-2.5-2.5 4.5 4.5 0 0 0-4.5 4.5 6.5 6.5 0 0 0 6.5 6.5 8.5 8.5 0 0 0 8.5-8.5A8.5 8.5 0 0 0 12 4a6.5 6.5 0 0 0-6.5 6.5" />
  </svg>
);

const CupMiniIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M6 4h12l-1.5 16h-9L6 4Z" />
    <path d="M6.8 11h10.4" />
  </svg>
);

const HeadAcheMiniIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="11" r="6.5" />
    <path d="M12.5 7.8 10.5 11.2h2.4l-1.4 3" />
    <path d="M9.5 17.5v2.2h5v-2.2" />
  </svg>
);

function renderSymptomIcon(id: SymptomId) {
  const cls = 'w-4 h-4 shrink-0';
  switch (id) {
    case 'me_sinto_bem':
      return <Smile className={cls} aria-hidden="true" />;
    case 'tremor':
      return <Activity className={cls} aria-hidden="true" />;
    case 'suor_frio':
      return <Droplets className={cls} aria-hidden="true" />;
    case 'coracao_acelerado':
      return <HeartPulse className={cls} aria-hidden="true" />;
    case 'tontura':
      return <SpiralMiniIcon className={cls} />;
    case 'fome_forte':
      return <Utensils className={cls} aria-hidden="true" />;
    case 'muita_sede':
      return <CupMiniIcon className={cls} />;
    case 'urinando_muito':
      return <ArrowDown className={cls} aria-hidden="true" />;
    case 'visao_embacada':
      return <Eye className={cls} aria-hidden="true" />;
    case 'dor_de_cabeca':
      return <HeadAcheMiniIcon className={cls} />;
    case 'cansaco_fraqueza':
      return <BatteryLow className={cls} aria-hidden="true" />;
    case 'outro':
      return <Plus className={cls} aria-hidden="true" />;
  }
}

export const SymptomChipsPicker: React.FC<SymptomChipsPickerProps> = ({
  selected,
  onChangeSelected,
  otherSymptomText,
  onChangeOtherSymptomText,
  note,
  onChangeNote,
  notePlaceholder = 'Ex.: comi mais que o normal no café',
  glucoseStatus,
}) => {
  const filteredOptions = React.useMemo(() => {
    if (glucoseStatus === 'above') {
      const highIds: SymptomId[] = [
        'muita_sede',
        'urinando_muito',
        'visao_embacada',
        'dor_de_cabeca',
        'cansaco_fraqueza',
        'outro',
      ];
      return SYMPTOM_OPTIONS.filter((opt) => highIds.includes(opt.id));
    }
    if (glucoseStatus === 'below') {
      const lowIds: SymptomId[] = [
        'tremor',
        'suor_frio',
        'coracao_acelerado',
        'tontura',
        'fome_forte',
        'cansaco_fraqueza',
        'outro',
      ];
      return SYMPTOM_OPTIONS.filter((opt) => lowIds.includes(opt.id));
    }
    return SYMPTOM_OPTIONS;
  }, [glucoseStatus]);

  const handleToggle = (id: SymptomId) => {
    if (id === 'me_sinto_bem') {
      if (selected.includes('me_sinto_bem')) {
        onChangeSelected([]);
      } else {
        onChangeSelected(['me_sinto_bem']);
      }
      return;
    }

    const withoutWell = selected.filter((item) => item !== 'me_sinto_bem');
    if (withoutWell.includes(id)) {
      onChangeSelected(withoutWell.filter((item) => item !== id));
    } else {
      onChangeSelected([...withoutWell, id]);
    }
  };

  const hasOutro = selected.includes('outro');

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="text-[15px] font-bold font-jakarta text-[#0F3A45]">
          Como você se sente?{' '}
          <span className="font-normal font-dm text-[#586870]">(opcional)</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {filteredOptions.map((opt) => {

            const isSelected = selected.includes(opt.id);
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleToggle(opt.id)}
                className={`min-h-[44px] px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 text-[14px] font-dm transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F3A45] text-[#FBFBF9] font-semibold'
                    : 'bg-[#E7EEF0] text-[#172A30] font-medium active:bg-[#D9E5E8]'
                }`}
              >
                {renderSymptomIcon(opt.id)}
                <span>{opt.label}</span>
              </button>
            );
          })}
        </div>

        {hasOutro && (
          <div className="pt-1">
            <input
              type="text"
              value={otherSymptomText}
              onChange={(e) => onChangeOtherSymptomText(e.target.value)}
              placeholder="Escreva como você se sente"
              aria-label="Outro sintoma"
              className="w-full min-h-[44px] px-3.5 rounded-[12px] bg-[#FBFBF9] border-[1.5px] border-[#7F8C91] focus:border-[#2A6478] text-[15px] font-dm text-[#172A30] placeholder:text-[#586870] focus:outline-none"
            />
          </div>
        )}
      </div>

      <div className="space-y-1.5">
        <label
          htmlFor="patient-note-input"
          className="block text-[15px] font-bold font-jakarta text-[#0F3A45]"
        >
          Anotação{' '}
          <span className="font-normal font-dm text-[#586870]">(opcional)</span>
        </label>
        <textarea
          id="patient-note-input"
          rows={2}
          value={note}
          onChange={(e) => onChangeNote(e.target.value)}
          placeholder={notePlaceholder}
          className="w-full p-3 rounded-[12px] bg-[#FBFBF9] border-[1.5px] border-[#7F8C91] focus:border-[#2A6478] text-[15px] font-dm text-[#172A30] placeholder:text-[#586870] leading-snug focus:outline-none resize-none"
        />
      </div>
    </div>
  );
};
