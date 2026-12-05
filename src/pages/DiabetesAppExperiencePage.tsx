import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Smartphone,
  Activity,
  Layers,
  ArrowUpRight,
  ShieldCheck,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { PatientMobileApp } from '../components/patient-app/PatientMobileApp';
import { AppDiabetesView } from '../components/dashboard/diabetes/AppDiabetesView';

type ViewMode = 'duplo' | 'paciente' | 'medica';

export const DiabetesAppExperiencePage: React.FC = () => {
  const navigate = useNavigate();
  // Default to side-by-side on wide screens, single patient mobile on small screens
  const [mode, setMode] = useState<ViewMode>(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      return 'paciente';
    }
    return 'duplo';
  });

  const [syncPulse, setSyncPulse] = useState(false);

  useEffect(() => {
    const handleSync = () => {
      setSyncPulse(true);
      const timer = setTimeout(() => setSyncPulse(false), 2000);
      return () => clearTimeout(timer);
    };

    window.addEventListener('omp_diabetes_sync_event', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('omp_diabetes_sync_event', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#EFEFEA] text-[#172A30] font-dm flex flex-col">
      {/* Top Experience Bar */}
      <header className="bg-[#0F3A45] text-white border-b border-[#1A4D5B] sticky top-0 z-40 px-4 py-2.5 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Brand Info */}
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="flex items-center gap-2.5 text-white no-underline shrink-0"
              aria-label="Início do App de Diabetes"
            >
              <svg width="28" height="28" viewBox="0 0 100 100" aria-hidden="true">
                <g transform="translate(0 4)">
                  <path
                    fill="#7BD4C2"
                    d="M70.6 76.3 C84.1 72.2 96.6 60.9 96.8 45.9 C97.1 30.9 84.1 20.9 67.8 21.6 C51.6 22.2 39.1 35.9 27.2 56.3 C36.6 48.4 46.6 35.9 61.6 35.3 C74.1 34.7 83.4 43.4 83.4 55.9 C83.4 65.9 78.4 72.2 70.6 76.3 Z"
                  />
                  <path
                    fill="#FFFFFF"
                    d="M29.4 23.7 C15.9 27.8 3.4 39.1 3.2 54.1 C2.9 69.1 15.9 79.1 32.2 78.4 C48.4 77.8 60.9 64.1 72.8 43.7 C63.4 51.6 53.4 64.1 38.4 64.7 C25.9 65.3 16.6 56.6 16.6 44.1 C16.6 34.1 21.6 27.8 29.4 23.7 Z"
                  />
                  <circle cx="40.9" cy="19.7" r="8.6" fill="#D67D65" />
                </g>
              </svg>
              <div className="leading-tight font-jakarta">
                <span className="text-xs text-[#A3C7CE] block font-normal">O Meu Paciente</span>
                <span className="text-sm font-bold tracking-tight text-white">App de Diabetes</span>
              </div>
            </a>

            <div className="hidden sm:flex items-center gap-2 pl-3 border-l border-[#1F5564] text-xs text-[#A3C7CE]">
              <span>Dona Carmen Lúcia</span>
              <span>·</span>
              <span className="text-white font-medium">Dra. Carolina Ziliotto</span>
            </div>
          </div>

          {/* Interactive View Modes Selector */}
          <div className="flex items-center bg-[#154652] p-1 rounded-xl border border-[#235866]">
            <button
              type="button"
              onClick={() => setMode('paciente')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-jakarta transition-all cursor-pointer ${
                mode === 'paciente'
                  ? 'bg-white text-[#0F3A45] shadow-xs'
                  : 'text-[#C5DCE0] hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span>Celular</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('medica')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-jakarta transition-all cursor-pointer ${
                mode === 'medica'
                  ? 'bg-white text-[#0F3A45] shadow-xs'
                  : 'text-[#C5DCE0] hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Painel Médico</span>
            </button>

            <button
              type="button"
              onClick={() => setMode('duplo')}
              className={`hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold font-jakarta transition-all cursor-pointer ${
                mode === 'duplo'
                  ? 'bg-[#7BD4C2] text-[#0A2E36] shadow-xs'
                  : 'text-[#C5DCE0] hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Lado a Lado</span>
            </button>
          </div>

          {/* Real-time sync status and shortcuts */}
          <div className="flex items-center gap-3">
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs transition-colors ${
                syncPulse
                  ? 'bg-[#1F5E4C] text-[#9DF2D8] border border-[#2EA37F]'
                  : 'bg-[#154652] text-[#A3C7CE] border border-[#235866]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  syncPulse ? 'bg-[#7BD4C2] animate-ping' : 'bg-[#48B39B]'
                }`}
              />
              <span className="hidden sm:inline">
                {syncPulse ? 'Atualizando dados...' : 'Sincronizado'}
              </span>
            </div>

            <button
              type="button"
              onClick={() => navigate('/app-paciente')}
              className="hidden lg:flex items-center gap-1 text-xs text-[#A3C7CE] hover:text-white transition-colors cursor-pointer"
              title="Abrir app móvel dedicado em tela cheia"
            >
              <span>Abrir no celular</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-xs text-[#A3C7CE] hover:text-white transition-colors px-2.5 py-1 rounded-lg hover:bg-white/10 cursor-pointer"
            >
              Equipe
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area according to selected mode */}
      <main className="flex-1 w-full">
        {/* MODE: LADO A LADO (DUPLO) */}
        {mode === 'duplo' && (
          <div className="w-full max-w-[1780px] mx-auto p-4 md:p-6 flex flex-col gap-5">
            {/* Explanatory banner */}
            <div className="bg-[#E4ECEF] border border-[#C5DCE0] rounded-2xl p-3.5 sm:p-4 flex items-center justify-between gap-4 text-xs sm:text-sm text-[#0F3A45]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#0F3A45] text-[#7BD4C2] flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <strong className="font-bold text-[#0F3A45]">
                    Modo Interativo Lado a Lado:
                  </strong>{' '}
                  Registre uma glicemia, insulina ou remédio no celular da Dona Carmen à esquerda,
                  e veja o prontuário, a caderneta e os alertas da Dra. Carolina à direita atualizarem
                  no mesmo instante sem recarregar a página!
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-2 text-xs text-[#2A6478] shrink-0 font-medium">
                <ShieldCheck className="w-4 h-4 text-[#3B5C51]" />
                <span>Dados clínicos protegidos</span>
              </div>
            </div>

            {/* Split Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] xl:grid-cols-[450px_1fr] gap-6 items-start">
              {/* Left Column: Phone container */}
              <div className="flex flex-col items-center">
                <div className="mb-2 text-xs font-bold font-jakarta text-[#586870] uppercase tracking-wider flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#0F3A45]" />
                  <span>Aplicativo da Paciente · Dona Carmen</span>
                </div>
                <div className="w-full flex justify-center sticky top-20">
                  <PatientMobileApp embedded={false} />
                </div>
              </div>

              {/* Right Column: Doctor clinical chart */}
              <div className="bg-[#F8F8F6] border border-[#E0DFDA] rounded-3xl p-5 sm:p-7 shadow-xs">
                <div className="mb-4 pb-3 border-b border-[#E0DFDA] flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold font-jakarta text-[#3B5C51] uppercase tracking-wider flex items-center gap-1.5">
                      <Activity className="w-3.5 h-3.5" />
                      <span>Painel da Médica · Dra. Carolina Ziliotto</span>
                    </div>
                    <h2 className="text-xl sm:text-2xl font-bold font-jakarta text-[#0F3A45] mt-0.5">
                      Ficha da Paciente · Carmen Lúcia Prado
                    </h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setMode('medica')}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#C9CCC8] text-xs font-semibold text-[#0F3A45] hover:bg-[#F3F2EE] transition-colors cursor-pointer"
                    >
                      Expandir painel
                    </button>
                  </div>
                </div>

                {/* Render the full Doctor Diabetes View */}
                <AppDiabetesView />
              </div>
            </div>
          </div>
        )}

        {/* MODE: ONLY PATIENT MOBILE APP */}
        {mode === 'paciente' && (
          <div className="w-full min-h-[calc(100vh-56px)] flex items-center justify-center p-0 sm:p-6 bg-[#EBEAE5]">
            <PatientMobileApp embedded={false} />
          </div>
        )}

        {/* MODE: ONLY DOCTOR PANEL */}
        {mode === 'medica' && (
          <div className="w-full max-w-7xl mx-auto p-4 sm:p-8">
            <div className="bg-[#F8F8F6] border border-[#E0DFDA] rounded-3xl p-5 sm:p-8 shadow-xs">
              <AppDiabetesView />
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
