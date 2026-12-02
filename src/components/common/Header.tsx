import React from 'react';
import { Search, X, LogOut } from 'lucide-react';
import { Doctor } from '../../types/patient';
import { formatDoctorRegistration } from './DoctorLogo';

interface HeaderProps {
  selectedDoctor?: Doctor;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onSignOut?: () => void | Promise<void>;
}

export const Header: React.FC<HeaderProps> = ({
  selectedDoctor,
  searchQuery,
  setSearchQuery,
  onSignOut,
}) => {
  const registration = selectedDoctor
    ? formatDoctorRegistration(selectedDoctor.crm, selectedDoctor.rqe)
    : '';

  return (
    <header className="bg-[#FBFBF9] border-b border-[#E0DFDA] px-6 py-3 flex items-center justify-between gap-4 sticky top-0 z-30 font-dm">
      {/* Busca rápida por nome, CPF ou telefone */}
      <div className="flex-1 max-w-md relative">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#7F8C91] pointer-events-none" />
        <input
          type="text"
          aria-label="Buscar paciente por nome, CPF ou telefone"
          placeholder="Buscar por nome, CPF ou telefone..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-9 pr-8 py-2 bg-[#F3F2EE] border border-[#E0DFDA] rounded-lg text-xs font-dm text-[#172A30] placeholder-[#7F8C91] focus:outline-none focus:border-[#0F3A45] focus:bg-white transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            aria-label="Limpar busca"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 text-[#7F8C91] hover:text-[#172A30] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Área da direita: Médico ativo e botão Sair */}
      <div className="flex items-center gap-4 shrink-0">
        {selectedDoctor && (
          <div className="hidden lg:block text-right">
            <p className="text-xs font-semibold text-[#172A30] font-jakarta truncate max-w-[260px]">
              {selectedDoctor.name}
            </p>
            <p className="text-[11px] text-[#586870] truncate">
              {selectedDoctor.subSpecialty || selectedDoctor.specialty}
              {registration ? ` · ${registration}` : ''}
            </p>
          </div>
        )}

        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            title="Sair do sistema"
            aria-label="Sair do sistema"
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-jakarta text-[#586870] hover:text-[#A3302B] hover:bg-[#FDF2F0] border border-[#E0DFDA] transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        )}
      </div>
    </header>
  );
};

