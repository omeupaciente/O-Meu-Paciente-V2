import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutGrid,
  Shield,
  Send,
  LogOut,
  X,
  ChevronRight,
  Users,
  BarChart3,
  Settings,
  Activity,
} from 'lucide-react';
import { Doctor } from '../../types/patient';

export type NavItem = 'overview' | 'admin' | 'patients' | 'diabetes' | 'settings' | 'indicators';

interface SidebarProps {
  activeNav: NavItem;
  setActiveNav: (nav: NavItem) => void;
  selectedDoctor: Doctor;
  onOpenSendModal: () => void;
  onOpenDoctorSwitchModal: () => void;
  unreadPreConsultaCount?: number;
  isAdmin?: boolean;
  showDevShortcuts?: boolean;
  userEmail?: string | null;
  onSignOut?: () => void;
  isMobileDrawerOpen?: boolean;
  onCloseMobileDrawer?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeNav,
  setActiveNav,
  selectedDoctor,
  onOpenSendModal,
  onOpenDoctorSwitchModal,
  unreadPreConsultaCount = 4,
  isAdmin = false,
  showDevShortcuts = false,
  userEmail,
  onSignOut,
  isMobileDrawerOpen = false,
  onCloseMobileDrawer,
}) => {
  const navigate = useNavigate();

  // Get doctor initials for square avatar (e.g. "RZ" for Dr. Rodrigo Ziliotto)
  const doctorInitials = selectedDoctor.name
    .replace(/^(Dr\.|Dra\.)\s*/i, '')
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'OM';

  // Format user profile
  const userName = userEmail
    ? userEmail.split('@')[0].replace(/\./g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
    : 'Juliana Prado';
  const userInitials = userName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'JP';
  const userRole = isAdmin ? 'Administrador' : 'Secretária';

  const sidebarContent = (
    <div className="h-full flex flex-col justify-between p-5 text-white select-none overflow-y-auto">
      {/* Top Section */}
      <div className="space-y-5">
        {/* Mobile Close Button */}
        <div className="flex md:hidden items-center justify-between pb-2 border-b border-[#194C5A]">
          <span className="text-xs font-bold uppercase tracking-wider text-[#9DB2A9]">
            Menu do Consultório
          </span>
          {onCloseMobileDrawer && (
            <button
              type="button"
              onClick={onCloseMobileDrawer}
              className="p-1 rounded-lg text-[#9DB2A9] hover:text-white hover:bg-[#184855] cursor-pointer"
              aria-label="Fechar menu"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Brand Header */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center gap-2">
            <img
              src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-negativo.svg"
              alt="O Meu Paciente"
              className="h-7 w-auto object-contain"
              onError={(e) => {
                const target = e.target as HTMLElement;
                target.style.display = 'none';
              }}
            />
          </div>
          <p className="text-[10px] uppercase font-bold tracking-widest text-[#9DB2A9] font-dm pl-0.5">
            PAINEL DO CONSULTÓRIO
          </p>
        </div>

        {/* Doctor Context Card (Design RZ / Consultório / Dr. Rodrigo Ziliotto) */}
        <button
          type="button"
          onClick={() => {
            onOpenDoctorSwitchModal();
            onCloseMobileDrawer?.();
          }}
          className="w-full bg-[#164653] hover:bg-[#1C5362] border border-[#235F70] rounded-xl p-3 text-left flex items-center gap-3 transition-colors group cursor-pointer"
          title="Clique para alternar o consultório / médico em atendimento"
        >
          <div className="w-9 h-9 rounded-lg bg-[#2A6478] text-white flex items-center justify-center text-xs font-bold shrink-0 font-jakarta border border-[#3A768B]">
            {doctorInitials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10px] uppercase font-bold tracking-wider text-[#9DB2A9] font-dm leading-tight">
              CONSULTÓRIO
            </div>
            <div className="text-xs font-bold text-white truncate font-jakarta">
              {selectedDoctor.name}
            </div>
            <div className="text-[11px] text-[#9DB2A9] truncate font-dm">
              {selectedDoctor.subSpecialty || selectedDoctor.specialty}
            </div>
          </div>
          <ChevronRight className="w-3.5 h-3.5 text-[#9DB2A9] group-hover:text-white transition-transform shrink-0" />
        </button>

        {/* Action Button: Enviar Pré-Consulta (White button) */}
        <button
          type="button"
          onClick={() => {
            onOpenSendModal();
            onCloseMobileDrawer?.();
          }}
          className="w-full bg-white hover:bg-[#F3F2EE] text-[#0F3A45] font-jakarta font-bold text-xs py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-xs"
        >
          <Send className="w-3.5 h-3.5 text-[#0F3A45]" />
          <span>Enviar pré-consulta</span>
        </button>

        {/* Navigation Menu (2 Itens conforme novo desenho oficial) */}
        <nav className="space-y-1 pt-2">
          <div className="text-[10px] font-bold uppercase tracking-wider text-[#9DB2A9]/80 mb-2 px-3 font-dm">
            NAVEGAÇÃO
          </div>

          {/* 1. Visão Geral */}
          <button
            type="button"
            onClick={() => {
              setActiveNav('overview');
              onCloseMobileDrawer?.();
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium font-dm transition-all cursor-pointer ${
              activeNav === 'overview'
                ? 'bg-[#1E5767] text-white font-semibold'
                : 'text-[#C5D5D2] hover:bg-[#184855] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <LayoutGrid className="w-4 h-4 text-white shrink-0" />
              <span className="text-[13px]">Visão geral</span>
            </div>
            {unreadPreConsultaCount > 0 && (
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#35626F] text-[#DCEAE8] tabular-nums">
                {unreadPreConsultaCount} nova{unreadPreConsultaCount > 1 ? 's' : ''}
              </span>
            )}
          </button>

          {/* 2. Pacientes */}
          <button
            type="button"
            onClick={() => {
              setActiveNav('patients');
              onCloseMobileDrawer?.();
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium font-dm transition-all cursor-pointer ${
              activeNav === 'patients'
                ? 'bg-[#1E5767] text-white font-semibold'
                : 'text-[#C5D5D2] hover:bg-[#184855] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Users className="w-4 h-4 text-[#9DB2A9] shrink-0" />
              <span className="text-[13px]">Pacientes</span>
            </div>
          </button>

          {/* 3. App Diabetes (Visão Médica) */}
          <button
            type="button"
            onClick={() => {
              setActiveNav('diabetes');
              onCloseMobileDrawer?.();
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium font-dm transition-all cursor-pointer ${
              activeNav === 'diabetes'
                ? 'bg-[#1E5767] text-white font-semibold shadow-inner'
                : 'text-[#C5D5D2] hover:bg-[#184855] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Activity className="w-4 h-4 text-[#68BAA8] shrink-0" />
              <span className="text-[13px]">App Diabetes</span>
            </div>
            <span className="text-[10px] font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-[#255C6D] text-[#A6E6D9]">
              Médico
            </span>
          </button>

          {/* 3. Indicadores */}
          <button
            type="button"
            onClick={() => {
              setActiveNav('indicators');
              onCloseMobileDrawer?.();
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium font-dm transition-all cursor-pointer ${
              activeNav === 'indicators'
                ? 'bg-[#1E5767] text-white font-semibold'
                : 'text-[#C5D5D2] hover:bg-[#184855] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <BarChart3 className="w-4 h-4 text-[#9DB2A9] shrink-0" />
              <span className="text-[13px]">Indicadores</span>
            </div>
          </button>

          {/* 4. Configurações */}
          <button
            type="button"
            onClick={() => {
              setActiveNav('settings');
              onCloseMobileDrawer?.();
            }}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium font-dm transition-all cursor-pointer ${
              activeNav === 'settings'
                ? 'bg-[#1E5767] text-white font-semibold'
                : 'text-[#C5D5D2] hover:bg-[#184855] hover:text-white'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <Settings className="w-4 h-4 text-[#9DB2A9] shrink-0" />
              <span className="text-[13px]">Configurações</span>
            </div>
          </button>

          {/* 5. Administração */}
          <Link
            to="/admin"
            onClick={() => onCloseMobileDrawer?.()}
            className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-xs font-medium font-dm text-[#C5D5D2] hover:bg-[#184855] hover:text-white transition-all"
          >
            <div className="flex items-center gap-2.5">
              <Shield className="w-4 h-4 text-[#9DB2A9] shrink-0" />
              <span className="text-[13px]">Administração</span>
            </div>
          </Link>
        </nav>

        {/* Development shortcuts link if enabled */}
        {showDevShortcuts && (
          <div className="pt-2 border-t border-[#194C5A]">
            <Link
              to="/telas"
              onClick={() => onCloseMobileDrawer?.()}
              className="w-full flex items-center gap-2 px-3 py-1.5 rounded-lg text-[11px] text-[#9DB2A9] hover:text-white hover:bg-[#184855] transition-colors"
            >
              <span>Catálogo de telas (/telas)</span>
            </Link>
          </div>
        )}
      </div>

      {/* Bottom User Profile Section (Juliana Prado / Secretária / Sair) */}
      <div className="pt-4 border-t border-[#194C5A] space-y-3">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 rounded-full bg-[#184855] text-white flex items-center justify-center font-bold text-xs border border-[#2A6478] shrink-0">
            {userInitials}
          </div>
          <div className="truncate flex-1 min-w-0">
            <p className="text-xs font-semibold text-white truncate font-jakarta">
              {userName}
            </p>
            <p className="text-[11px] text-[#9DB2A9] font-dm truncate">
              {userRole}
            </p>
          </div>
        </div>

        {/* Botão Sair outline */}
        <button
          type="button"
          onClick={() => {
            onCloseMobileDrawer?.();
            onSignOut?.();
          }}
          className="w-full border border-[#235F70] hover:bg-[#184855] text-white text-xs font-medium py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5 text-[#9DB2A9]" />
          <span>Sair</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden md:flex w-68 bg-[#0F3A45] flex-col shrink-0 min-h-screen border-r border-[#194C5A]">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer (Slide-Over) */}
      {isMobileDrawerOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobileDrawer}
            aria-hidden="true"
          />

          {/* Drawer Content */}
          <div className="relative w-72 max-w-[85vw] bg-[#0F3A45] h-full shadow-2xl z-10">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};
