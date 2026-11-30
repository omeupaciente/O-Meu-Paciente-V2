import React from 'react';
import { Volume2, Square, X } from 'lucide-react';

export const DropletOutlineIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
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
    <path d="M12 3.2C12 3.2 6.5 9.8 6.5 14.2a5.5 5.5 0 0 0 11 0C17.5 9.8 12 3.2 12 3.2Z" />
  </svg>
);

export const PulseOutlineIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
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
    <path d="M3 12h4.2l2.1-4.8 3.6 9.6 2.3-4.8H21" />
  </svg>
);

export const SyringeOutlineIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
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
    <path d="m18 2 4 4" />
    <path d="m17 7 3-3" />
    <path d="M19 9 8.7 19.3c-1 1-2.5 1-3.4 0l-.6-.6c-1-1-1-2.5 0-3.4L15 5" />
    <path d="m9 11 4 4" />
    <path d="m5 19-3 3" />
    <path d="m14 4 6 6" />
  </svg>
);

export const PillOutlineIcon: React.FC<{ className?: string }> = ({
  className = 'w-6 h-6',
}) => (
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
    <path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z" />
    <path d="m8.5 8.5 7 7" />
  </svg>
);

interface PatientTopBarProps {
  doctorName: string;
  isSpeaking: boolean;
  onToggleSpeak: () => void;
}

export const PatientTopBar: React.FC<PatientTopBarProps> = ({
  doctorName,
  isSpeaking,
  onToggleSpeak,
}) => {
  return (
    <header className="px-4 pt-[max(1.25rem,env(safe-area-inset-top))] sm:pt-5 pb-2 flex items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-2.5 min-w-0">
        {/* Logotipo oficial Horizontal Positivo — Manual de Marca v3.1 */}
        <img
          src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-positivo.svg"
          alt="O Meu Paciente"
          className="h-[24px] w-auto shrink-0 block"
        />

        <span className="w-px h-7 bg-[#E0DFDA] shrink-0" aria-hidden="true" />

        {/* Nome da médica em 2 linhas para nunca truncar, igual v16 */}
        <span className="text-[14px] leading-[1.2] font-semibold font-jakarta text-[#4B6B60] max-w-[116px]">
          {doctorName}
        </span>
      </div>

      <button
        type="button"
        onClick={onToggleSpeak}
        aria-pressed={isSpeaking}
        className={`min-h-[44px] px-3.5 rounded-full inline-flex items-center gap-1.5 text-[14px] font-bold font-jakarta transition-colors shrink-0 cursor-pointer shadow-[0_2px_10px_rgba(15,58,69,0.08)] ${
          isSpeaking
            ? 'bg-[#0F3A45] text-[#FBFBF9]'
            : 'bg-[#FBFBF9] border border-[#E0DFDA]/80 text-[#0F3A45] active:bg-[#EBEAE5]'
        }`}
      >
        {isSpeaking ? (
          <>
            <Square className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
            <span>Parar</span>
          </>
        ) : (
          <>
            <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Ouvir</span>
          </>
        )}
      </button>
    </header>
  );
};

interface BottomSheetShellProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}

export const BottomSheetShell: React.FC<BottomSheetShellProps> = ({
  title,
  onClose,
  children,
}) => {
  return (
    <div
      className="absolute inset-0 z-40 flex flex-col justify-end bg-[#172A30]/45"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <button
        type="button"
        aria-label="Fechar janela"
        onClick={onClose}
        className="flex-1 w-full cursor-default"
      />

      <div className="bg-[#FBFBF9] rounded-t-[28px] px-5 pt-3 pb-6 max-h-[90%] overflow-y-auto shadow-2xl space-y-4">
        {/* Alça de arraste central igual aos prints v16 */}
        <div
          className="w-10 h-1 rounded-full bg-[#D8D7D1] mx-auto"
          aria-hidden="true"
        />

        <div className="flex items-start justify-between gap-3">
          <h2 className="text-[22px] font-bold font-jakarta text-[#0F3A45] leading-snug pt-0.5">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[44px] min-w-[44px] rounded-full bg-[#EBEAE5] active:bg-[#E0DFDA] text-[#172A30] flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {children}
      </div>
    </div>
  );
};
