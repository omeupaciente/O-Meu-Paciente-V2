import React from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Settings,
  ChevronRight,
  Send,
  ShieldCheck,
  LogOut,
  LayoutGrid,
  Download,
} from 'lucide-react';
import { Doctor } from '../../types/patient';
import { DoctorLogo, formatDoctorRegistration } from './DoctorLogo';

export type NavItem = 'overview' | 'patients' | 'settings';

interface SidebarProps {
  activeNav: NavItem;
  setActiveNav: (nav: NavItem) => void;
  selectedDoctor: Doctor;
  setSelectedDoctor?: (doctor: Doctor) => void;
  onOpenSendModal: () => void;
  onOpenDoctorSwitchModal: () => void;
  unreadPreConsultaCount?: number;
  isAdmin?: boolean;
  showDevShortcuts?: boolean;
  userEmail?: string | null;
  onSignOut?: () => void;
  onExportPng?: () => void;
  isExportingPng?: boolean;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  setActiveNav,
  selectedDoctor,
  onOpenSendModal,
  onOpenDoctorSwitchModal,
  unreadPreConsultaCount,
  isAdmin = false,
  showDevShortcuts = false,
  userEmail,
  onSignOut,
  onExportPng,
  isExportingPng = false,
}) => {
  const clinicNavItems: Array<{
    id: NavItem;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    badgeColor?: string;
  }> = [
    {
      id: 'overview',
      label: 'Visão geral',
      icon: LayoutDashboard,
      badge: unreadPreConsultaCount
        ? `${unreadPreConsultaCount} nova${unreadPreConsultaCount > 1 ? 's' : ''}`
        : undefined,
      badgeColor: 'bg-[#9DB2A9] text-[#0A2E36] font-bold',
    },
    { id: 'patients', label: 'Pacientes', icon: Users },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  return (
    <aside className="w-68 bg-[#0F3A45] text-white flex flex-col justify-between shrink-0 min-h-screen border-r border-[#194C5A] select-none">
      {/* Top Branding Section */}
      <div className="p-5">
        {/* Brand Header com Logo Oficial */}
        <div className="mb-6 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <img
              src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-negativo.svg"
              alt="O Meu Paciente"
              className="h-7 w-auto object-contain"
              onError={(e) => {
                (e.target as HTMLElement).style.display = 'none';
              }}
            />
          </div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#9DB2A9] font-dm pl-0.5">
            Painel do Consultório
          </span>
        </div>

        {/* Doctor Context Switcher Card (único seletor de consultório/médico) */}
        <div className="mb-5">
          <button
            type="button"
            onClick={onOpenDoctorSwitchModal}
            className="w-full bg-[#184855] hover:bg-[#1E5767] border border-[#235F70] rounded-xl p-3 text-left flex items-center justify-between transition-all group cursor-pointer"
          >
            <div className="flex items-center gap-2.5 overflow-hidden flex-1 min-w-0">
              {selectedDoctor.logoPath ? (
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-[#9DB2A9] font-dm">
                    Consultório
                  </div>
                  <DoctorLogo
                    logoPath={selectedDoctor.logoPath}
                    alt={selectedDoctor.name}
                    height={36}
                    variant="white"
                  />
                  {formatDoctorRegistration(selectedDoctor.crm, selectedDoctor.rqe) && (
                    <div className="text-[10px] text-[#C5D5D2] truncate font-dm">
                      {formatDoctorRegistration(selectedDoctor.crm, selectedDoctor.rqe)}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="w-8 h-8 rounded-lg bg-[#2A6478] text-white flex items-center justify-center text-xs font-bold shrink-0 border border-[#37768B]">
                    {selectedDoctor.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                  </div>
                  <div className="truncate">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-[#9DB2A9] font-dm">
                      Consultório
                    </div>
                    <div className="text-xs font-bold text-white truncate font-jakarta">
                      {selectedDoctor.name}
                    </div>
                    <div className="text-[10px] text-[#C5D5D2] truncate font-dm">
                      {selectedDoctor.subSpecialty || selectedDoctor.specialty}
                    </div>
                  </div>
                </>
              )}
            </div>
            <ChevronRight className="w-4 h-4 text-[#9DB2A9] group-hover:text-white transition-transform shrink-0 ml-1" />
          </button>
        </div>

        {/* Action Button: Enviar Pré-Consulta */}
        <button
          type="button"
          onClick={onOpenSendModal}
          className="w-full bg-[#F3F2EE] hover:bg-white text-[#0F3A45] font-jakarta font-bold text-xs py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-2 mb-5 cursor-pointer shadow-xs"
        >
          <Send className="w-3.5 h-3.5 text-[#0F3A45]" />
          <span>Enviar pré-consulta</span>
        </button>

        {/* Clinic Navigation Menu */}
        <nav className="space-y-1">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#9DB2A9]/80 mb-2 px-3 font-dm">
            Navegação
          </div>
          {clinicNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium font-dm transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#1E5767] text-white font-semibold'
                    : 'text-[#C5D5D2] hover:bg-[#184855] hover:text-white'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#7FA6A1]'}`} />
                  <span className="text-[13px]">{item.label}</span>
                </div>
                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md tabular-nums ${
                      item.badgeColor
                        ? item.badgeColor
                        : isActive
                        ? 'bg-[#9DB2A9] text-[#0A2E36]'
                        : 'bg-[#184855] text-[#9DB2A9]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Admin & Desenvolvimento Shortcuts */}
        {(isAdmin || showDevShortcuts) && (
          <div className="mt-5 pt-4 border-t border-[#194C5A] space-y-1">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#9DB2A9]/80 mb-2 px-3 font-dm">
              {isAdmin ? 'Administração' : 'Desenvolvimento'}
            </div>
            <Link
              to="/admin"
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium font-dm text-[#C5D5D2] hover:bg-[#184855] hover:text-white transition-all"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#9DB2A9]" />
                <span className="text-[13px]">Painel Administrativo</span>
              </div>
              <ChevronRight className="w-3.5 h-3.5 text-[#7FA6A1]" />
            </Link>
            {showDevShortcuts && (
              <Link
                to="/telas"
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium font-dm text-[#C5D5D2] hover:bg-[#184855] hover:text-white transition-all"
              >
                <div className="flex items-center gap-2.5">
                  <LayoutGrid className="w-4 h-4 text-[#9DB2A9]" />
                  <span className="text-[13px]">Todas as telas</span>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-[#7FA6A1]" />
              </Link>
            )}
            {onExportPng && (
              <button
                type="button"
                onClick={onExportPng}
                disabled={isExportingPng}
                data-export-ignore="true"
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium font-dm text-[#C5D5D2] hover:bg-[#184855] hover:text-white transition-all cursor-pointer disabled:opacity-60 disabled:cursor-wait"
              >
                <div className="flex items-center gap-2.5">
                  <Download className="w-4 h-4 text-[#9DB2A9]" />
                  <span className="text-[13px]">
                    {isExportingPng ? 'Gerando PNG…' : 'Baixar PNG da página'}
                  </span>
                </div>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Bottom Section */}
      <div className="p-4 border-t border-[#153D47] bg-[#07242B]">
        {/* User Card */}
        <div className="flex items-center justify-between pt-1 gap-2">
          <div className="flex items-center gap-2.5 overflow-hidden min-w-0">
            <div className="w-7 h-7 rounded-full bg-[#184855] text-white flex items-center justify-center font-bold text-xs border border-[#2A6478] shrink-0">
              {userEmail ? userEmail.slice(0, 2).toUpperCase() : 'JP'}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-white truncate font-jakarta">
                {userEmail || 'Juliana Prado'}
              </p>
              <p className="text-[10px] text-[#7FA6A1] font-dm">
                {userEmail ? 'Sessão autenticada' : 'Secretária · Demonstração'}
              </p>
            </div>
          </div>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              title="Sair do painel"
              aria-label="Sair do painel"
              className="p-1.5 text-[#7FA6A1] hover:text-white hover:bg-[#0E3640] rounded-md transition-colors cursor-pointer shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Footer */}
        <div className="pt-2 mt-2 border-t border-[#153D47]/40 text-center">
          <span className="text-[10px] text-[#7FA6A1]/70 font-dm block">
            Tecnologia O Meu Paciente
          </span>
        </div>
      </div>
    </aside>
  );
};
