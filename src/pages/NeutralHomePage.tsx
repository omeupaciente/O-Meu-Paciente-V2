import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Smartphone, Lock, ArrowRight, ShieldCheck, HeartPulse, LayoutGrid } from 'lucide-react';

export const NeutralHomePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[100dvh] bg-[#F3F2EE] text-[#172A30] font-dm flex flex-col justify-between selection:bg-[#9DB2A9] selection:text-[#0A2E36]">
      {/* Top Header */}
      <header className="border-b border-[#E0DFDA] bg-[#FBFBF9]/90 backdrop-blur-xs sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-positivo.svg"
              alt="O Meu Paciente"
              className="h-9 w-auto object-contain"
              onError={(e) => {
                const target = e.target as HTMLElement;
                target.style.display = 'none';
                const fallback = document.getElementById('brand-text-fallback');
                if (fallback) fallback.style.display = 'block';
              }}
            />
            <span
              id="brand-text-fallback"
              style={{ display: 'none' }}
              className="font-jakarta font-bold text-lg text-[#0F3A45]"
            >
              O Meu Paciente
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('/telas')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold font-jakarta text-[#0F3A45] bg-[#EAEFEA] hover:bg-[#DCE6DC] border border-[#C6D8CC] transition-colors cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 text-[#3B5C51]" />
              <span>Ver todas as telas</span>
            </button>

            <button
              type="button"
              onClick={() => navigate('/login')}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold font-jakarta text-[#0F3A45] hover:bg-[#EBEAE5] transition-colors cursor-pointer"
            >
              <span>Acesso da equipe</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-12 md:py-16 flex flex-col justify-center">
        <div className="text-center space-y-4 max-w-2xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EAEFEA] text-[#3B5C51] text-xs font-semibold font-jakarta border border-[#C6D8CC]">
            <HeartPulse className="w-3.5 h-3.5" />
            <span>Acolhimento e Pré-Consulta Médica</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold font-jakarta text-[#172A30] tracking-tight leading-[1.2] [text-wrap:balance]">
            Cuidado que começa antes da consulta.
          </h1>

          <p className="text-base sm:text-lg text-[#586870] leading-relaxed max-w-xl mx-auto">
            Plataforma que prepara o atendimento médico com privacidade, respeito ao tempo do paciente e dados estruturados para o consultório.
          </p>
        </div>

        {/* Informational Guidance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
          {/* Patient Card */}
          <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-4 shadow-xs">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#EAEFEA] text-[#3B5C51] flex items-center justify-center">
                <Smartphone className="w-5 h-5" />
              </div>
              <h2 className="text-xl font-bold font-jakarta text-[#172A30]">
                Você é paciente?
              </h2>
              <p className="text-sm text-[#586870] leading-relaxed">
                O acesso à sua pré-consulta é feito exclusivamente pelo link individual e seguro enviado pela equipe do seu médico por WhatsApp ou SMS.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E0DFDA] space-y-3">
              <button
                type="button"
                onClick={() => navigate('/app-paciente')}
                className="w-full h-11 bg-[#3B5C51] hover:bg-[#2F4A41] text-white font-jakarta font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Abrir App do Paciente (Dona Carmen)</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </button>
              <p className="text-[11px] text-[#586870] leading-relaxed text-center">
                Acesse no celular e toque em "Baixar app" para instalar na tela inicial.
              </p>
            </div>
          </div>

          {/* Clinic Team Card */}
          <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-4 shadow-xs">
            <div className="space-y-3">
              <div className="w-10 h-10 rounded-xl bg-[#E6EFF2] text-[#0F3A45] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-[#0F3A45]" />
              </div>
              <h2 className="text-xl font-bold font-jakarta text-[#172A30]">
                Área do consultório
              </h2>
              <p className="text-sm text-[#586870] leading-relaxed">
                Acesso médico para acompanhar os dados em tempo real da paciente Carmen Belarmino Vieira, caderneta, gráficos e alertas clínicos.
              </p>
            </div>

            <div className="pt-4 border-t border-[#E0DFDA] space-y-2">
              <button
                type="button"
                onClick={() => navigate('/diabetes')}
                className="w-full h-11 bg-[#0F3A45] hover:bg-[#1A4D5B] text-white font-jakarta font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-xs"
              >
                <Lock className="w-3.5 h-3.5 text-[#7BD4C2]" />
                <span>Painel Diabetes (Dra. Carolina)</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/login')}
                className="w-full h-9 bg-transparent hover:bg-[#EBEAE5] text-[#0F3A45] font-jakarta font-medium text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Visão geral do consultório</span>
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Discreet Footer */}
      <footer className="border-t border-[#E0DFDA] bg-[#FBFBF9] py-5">
        <div className="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#586870]">
          <div>
            © {new Date().getFullYear()} O Meu Paciente. Todos os direitos reservados.
          </div>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('/telas')}
              className="text-[#586870] hover:text-[#0F3A45] transition-colors underline cursor-pointer"
            >
              Ver catálogo de telas (/telas)
            </button>
            <span className="text-[#C5D5D2]">·</span>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="text-[#586870] hover:text-[#0F3A45] transition-colors underline cursor-pointer"
            >
              Acesso da equipe
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
