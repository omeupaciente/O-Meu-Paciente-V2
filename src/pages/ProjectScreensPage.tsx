import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import { exportElementToPng } from '../lib/exportPagePng';
import {
  ArrowLeft,
  ShieldCheck,
  LayoutDashboard,
  Users,
  ClipboardList,
  FileText,
  BarChart3,
  Settings,
  SlidersHorizontal,
  Smartphone,
  Palette,
  Send,
  Stethoscope,
  Lock,
  AlertTriangle,
  CheckCircle2,
  UserCheck,
  LogIn,
  MessageSquare,
  Bot,
  ClipboardCheck,
  Activity,
  Scale,
  Download,
} from 'lucide-react';
import { DOCTORS, MOCK_PATIENT_RECORDS } from '../data/mockData';
import { INITIAL_CLINIC_FORMS } from '../forms/clinicForms';
import { LoginPage } from './LoginPage';
import { AdminDashboardView } from '../components/admin/AdminDashboardView';
import { OverviewView } from '../components/dashboard/OverviewView';
import { PatientsView } from '../components/dashboard/PatientsView';
import { PatientFichaView } from '../components/dashboard/PatientFichaView';
import { PreConsultaView } from '../components/dashboard/PreConsultaView';
import { ExamesView } from '../components/dashboard/ExamesView';
import { IndicadoresView } from '../components/dashboard/IndicadoresView';
import { PainelSecretariaView } from '../components/dashboard/PainelSecretariaView';
import { WhatsappInboxView } from '../components/dashboard/WhatsappInboxView';
import { WhatsappRecepcaoTab } from '../components/dashboard/WhatsappRecepcaoTab';
import { AppDiabetesView } from '../components/dashboard/diabetes/AppDiabetesView';
import { EfcaEvaluationView } from '../components/dashboard/EfcaEvaluationView';
import { EscalasComparisonView } from '../components/dashboard/EscalasComparisonView';
import { ConfiguracoesView } from '../components/dashboard/ConfiguracoesView';
import { FormConfigurationView } from '../components/dashboard/FormConfigurationView';
import { BrandKitModal } from '../components/modals/BrandKitModal';
import { SendPreConsultaModal } from '../components/modals/SendPreConsultaModal';
import { DoctorSwitchModal } from '../components/modals/DoctorSwitchModal';
import { PatientFormTestModal } from '../components/modals/PatientFormTestModal';
import {
  FormRenderer,
  Cabecalho,
  COR,
  TEMA_PADRAO,
  FONTE_TITULO,
  FONTE_CORPO,
} from '../components/patient/FormRenderer';
import { FcaFormFlow } from '../components/patient/FcaFormFlow';
import { PatientFormFlow } from '../components/patient/PatientFormFlow';
import { GeriatriaFormFlow } from '../components/patient/GeriatriaFormFlow';
import { CarolinaFormFlow } from '../components/patient/CarolinaFormFlow';
import { PatientMobileApp } from '../components/patient-app/PatientMobileApp';

export type ProjectScreenId =
  | 'admin'
  | 'login'
  | 'overview'
  | 'overview_mobile'
  | 'overview_estados'
  | 'patients'
  | 'ficha'
  | 'ficha_completas'
  | 'ficha_mobile_resumo'
  | 'ficha_mobile_completas'
  | 'ficha_escalas'
  | 'preconsulta'
  | 'exames'
  | 'indicadores'
  | 'secretaria'
  | 'whatsapp_inbox'
  | 'whatsapp_recepcao'
  | 'app_diabetes'
  | 'efca_eval'
  | 'settings_list'
  | 'form_editor'
  | 'patient_mobile_app'
  | 'patient_nutrologia'
  | 'patient_geriatria'
  | 'patient_endocrino'
  | 'patient_efca'
  | 'flow_nutrologia_18'
  | 'flow_geriatria_11'
  | 'flow_carolina_14'
  | 'patient_cpf'
  | 'patient_not_found'
  | 'patient_replaced'
  | 'patient_submitted';

export interface ProjectScreensPageProps {
  initialScreen?: ProjectScreenId;
  onSignOut?: () => void | Promise<void>;
}

export const ProjectScreensPage: React.FC<ProjectScreensPageProps> = ({
  initialScreen = 'admin',
  onSignOut,
}) => {
  const navigate = useNavigate();
  const [activeScreen, setActiveScreen] = useState<ProjectScreenId>(initialScreen);

  useEffect(() => {
    setActiveScreen(initialScreen);
  }, [initialScreen]);
  const [selectedDoctor, setSelectedDoctor] = useState(DOCTORS[0]);
  const [records, setRecords] = useState(MOCK_PATIENT_RECORDS);
  const [forms, setForms] = useState(INITIAL_CLINIC_FORMS);
  const [searchQuery, setSearchQuery] = useState('');
  const [isExportingPng, setIsExportingPng] = useState(false);
  const mainCaptureRef = useRef<HTMLElement>(null);

  const handleExportScreenPng = async () => {
    if (!mainCaptureRef.current || isExportingPng) return;
    setIsExportingPng(true);
    try {
      await exportElementToPng(
        mainCaptureRef.current,
        `o-meu-paciente-${activeScreen}.png`
      );
    } finally {
      setIsExportingPng(false);
    }
  };

  // Modals accessible directly from the catalog
  const [showBrandKit, setShowBrandKit] = useState(false);
  const [showSendModal, setShowSendModal] = useState(false);
  const [showDoctorSwitch, setShowDoctorSwitch] = useState(false);
  const [testingFormId, setTestingFormId] = useState<string | null>(null);
  const [showEfcaModal, setShowEfcaModal] = useState(false);
  const [showNutrologia18Modal, setShowNutrologia18Modal] = useState(false);
  const [showGeriatria11Modal, setShowGeriatria11Modal] = useState(false);
  const [showCarolina14Modal, setShowCarolina14Modal] = useState(false);

  const doctorRecords = records.filter((r) => r.preConsulta?.doctorId === selectedDoctor.id);
  const sampleRecord = doctorRecords[0] || records[0];
  const efcaRecord = records.find((r) => r.avaliacaoAlimentar) || sampleRecord;
  const nutrologiaForm = forms.find((f) => f.id === 'form-nutrologia-rodrigo') || forms[0];
  const geriatriaForm = forms.find((f) => f.id === 'form-geriatria-rodrigo') || forms[1] || forms[0];
  const endocrinoForm = forms.find((f) => f.id === 'form-endo-carolina') || forms[2] || forms[0];
  const testingForm = testingFormId ? forms.find((f) => f.id === testingFormId) || null : null;

  const groups: Array<{
    title: string;
    items: Array<{ id: ProjectScreenId; label: string; icon: React.ComponentType<{ className?: string }> }>;
  }> = [
    {
      title: 'Acesso & Administração',
      items: [
        { id: 'admin', label: 'Painel de Administração', icon: ShieldCheck },
        { id: 'login', label: 'Tela de Login', icon: LogIn },
      ],
    },
    {
      title: 'Painel do Consultório',
      items: [
        { id: 'overview', label: 'Visão geral (Computador)', icon: LayoutDashboard },
        { id: 'overview_mobile', label: 'Visão geral (Celular 390px)', icon: Smartphone },
        { id: 'overview_estados', label: 'Visão geral (4 Estados)', icon: AlertTriangle },
        { id: 'patients', label: 'Pacientes', icon: Users },
        { id: 'ficha', label: 'Ficha · Resumo (Computador)', icon: UserCheck },
        { id: 'ficha_completas', label: 'Ficha · Respostas completas (Computador)', icon: ClipboardList },
        { id: 'ficha_mobile_resumo', label: 'Ficha · Resumo (Celular 390px)', icon: Smartphone },
        { id: 'ficha_mobile_completas', label: 'Ficha · Respostas completas (Celular 390px)', icon: Smartphone },
        { id: 'ficha_escalas', label: 'Escalas · 3 Formas de Mostrar', icon: Scale },
        { id: 'preconsulta', label: 'Pré-Consulta', icon: ClipboardList },
        { id: 'exames', label: 'Exames', icon: FileText },
        { id: 'indicadores', label: 'Indicadores', icon: BarChart3 },
        { id: 'secretaria', label: 'Painel da Secretária', icon: ClipboardCheck },
        { id: 'whatsapp_inbox', label: 'WhatsApp · Conversas', icon: MessageSquare },
        { id: 'whatsapp_recepcao', label: 'WhatsApp · Recepção & Bot', icon: Bot },
        { id: 'app_diabetes', label: 'App Diabetes · Visão Médica', icon: Activity },
        { id: 'efca_eval', label: 'Avaliação EFCA · Visão Médica', icon: Scale },
        { id: 'settings_list', label: 'Configurações · Formulários', icon: Settings },
        { id: 'form_editor', label: 'Editor de Formulário', icon: SlidersHorizontal },
      ],
    },
    {
      title: 'Paciente · Mobile & Fluxos',
      items: [
        { id: 'patient_mobile_app', label: 'App do Paciente (390×844)', icon: Smartphone },
        { id: 'patient_nutrologia', label: 'Formulário Nutrologia', icon: Smartphone },
        { id: 'patient_geriatria', label: 'Formulário Geriatria', icon: Smartphone },
        { id: 'patient_endocrino', label: 'Formulário Endocrinologia', icon: Smartphone },
        { id: 'patient_efca', label: 'Questionário EFCA', icon: Smartphone },
        { id: 'flow_nutrologia_18', label: 'Fluxo Nutrologia (18 telas)', icon: Smartphone },
        { id: 'flow_geriatria_11', label: 'Fluxo Geriatria (11 etapas)', icon: Smartphone },
        { id: 'flow_carolina_14', label: 'Fluxo Dra. Carolina (14 telas)', icon: Smartphone },
        { id: 'patient_cpf', label: 'Confirmação de CPF', icon: Lock },
        { id: 'patient_not_found', label: 'Link não encontrado', icon: AlertTriangle },
        { id: 'patient_replaced', label: 'Link substituído', icon: AlertTriangle },
        { id: 'patient_submitted', label: 'Pré-consulta já enviada', icon: CheckCircle2 },
      ],
    },
  ];

  const renderMobileFrame = (content: React.ReactNode, caption: string) => (
    <div className="p-6 md:p-8 flex flex-col items-center">
      <div className="w-[390px] max-w-full h-[min(820px,calc(100vh-140px))] rounded-[32px] border-[4px] border-[#172A30] bg-[#F3F2EE] shadow-xl overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto">{content}</div>
      </div>
      <p className="mt-3 text-xs text-[#586870] font-dm">{caption}</p>
    </div>
  );

  const renderSituationScreen = (
    icone: string,
    titulo: string,
    texto: string,
    nota?: string
  ) =>
    renderMobileFrame(
      <div style={{ minHeight: '100%', background: COR.fundo, display: 'flex', flexDirection: 'column' }}>
        <Cabecalho
          completo={false}
          doctor={{
            display_name: selectedDoctor.name,
            logo_path: selectedDoctor.logoPath ?? (selectedDoctor.id === 'doc-rodrigo' ? '/brand/dr-rodrigo-branco.svg' : null),
            crm: selectedDoctor.crm,
            rqe: selectedDoctor.rqe,
          }}
          especialidade={selectedDoctor.subSpecialty || selectedDoctor.specialty}
          intro=""
          tema={TEMA_PADRAO}
        />
        <div style={{ padding: '48px 24px 40px', flex: 1 }}>
          <div
            aria-hidden="true"
            style={{
              width: 64,
              height: 64,
              borderRadius: '50%',
              background: COR.neutroApoio,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
            }}
          >
            {icone}
          </div>
          <h1
            style={{
              margin: '24px 0 0',
              fontFamily: FONTE_TITULO,
              fontSize: 24,
              fontWeight: 600,
              lineHeight: 1.25,
              color: TEMA_PADRAO.titulo,
            }}
          >
            {titulo}
          </h1>
          <div
            aria-hidden="true"
            style={{ marginTop: 12, width: 32, height: 3, background: TEMA_PADRAO.traco, borderRadius: 2 }}
          />
          <p
            style={{
              margin: '20px 0 0',
              fontFamily: FONTE_CORPO,
              fontSize: 17,
              lineHeight: 1.55,
              color: COR.texto,
            }}
          >
            {texto}
          </p>
          {nota && (
            <p
              style={{
                margin: '12px 0 0',
                fontFamily: FONTE_CORPO,
                fontSize: 15,
                lineHeight: 1.5,
                color: COR.textoSecundario,
              }}
            >
              {nota}
            </p>
          )}
          <p
            style={{
              marginTop: 40,
              fontFamily: FONTE_CORPO,
              fontSize: 13,
              color: COR.textoSecundario,
            }}
          >
            tecnologia O Meu Paciente
          </p>
        </div>
      </div>,
      'Estado de acesso do paciente (/p/:token) em largura mobile real (390 px).'
    );

  return (
    <div className="flex h-screen bg-[#F3F2EE] text-[#172A30] overflow-hidden font-dm">
      {/* Internal Screens Catalog Sidebar */}
      <aside className="w-72 bg-[#0F3A45] text-white flex flex-col shrink-0 border-r border-[#194C5A] overflow-y-auto">
        <div className="p-4 border-b border-[#194C5A] space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#9DB2A9]">
              Telas do Projeto
            </span>
            <span className="text-[11px] px-2 py-0.5 rounded bg-[#184855] text-[#C5D5D2] font-mono">
              /telas
            </span>
          </div>
          <Link
            to="/"
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#F3F2EE] text-[#0F3A45] text-xs font-bold hover:bg-white transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Voltar à página inicial (/)</span>
          </Link>
          <button
            type="button"
            onClick={() => {
              try {
                window.sessionStorage.setItem('omp_demo_authenticated', 'true');
              } catch {}
              navigate('/');
            }}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#2A6478] hover:bg-[#34768D] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <LayoutDashboard className="w-3.5 h-3.5 text-white" />
            <span>Abrir Painel Interativo</span>
          </button>
          <button
            type="button"
            onClick={handleExportScreenPng}
            disabled={isExportingPng}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-[#184855] hover:bg-[#1E5767] border border-[#235F70] text-white text-xs font-semibold transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
          >
            <Download className="w-3.5 h-3.5 text-[#9DB2A9]" />
            <span>{isExportingPng ? 'Gerando PNG…' : 'Baixar PNG desta tela'}</span>
          </button>
        </div>

        <div className="p-4 space-y-5 flex-1">
          {groups.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#9DB2A9]/80 px-2 pb-1">
                {group.title}
              </div>
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = activeScreen === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveScreen(item.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-left transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#1E5767] text-white font-semibold'
                        : 'text-[#C5D5D2] hover:bg-[#184855] hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-[#9DB2A9]" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          ))}

          {/* Modals quick launch */}
          <div className="space-y-1 pt-2 border-t border-[#194C5A]">
            <div className="text-[10px] font-bold uppercase tracking-wider text-[#9DB2A9]/80 px-2 pb-1">
              Modais & Identidade
            </div>
            <button
              type="button"
              onClick={() => setShowBrandKit(true)}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-left text-[#C5D5D2] hover:bg-[#184855] hover:text-white cursor-pointer"
            >
              <Palette className="w-4 h-4 shrink-0 text-[#9DB2A9]" />
              <span>Manual da Marca</span>
            </button>
            <button
              type="button"
              onClick={() => setShowSendModal(true)}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-left text-[#C5D5D2] hover:bg-[#184855] hover:text-white cursor-pointer"
            >
              <Send className="w-4 h-4 shrink-0 text-[#9DB2A9]" />
              <span>Enviar Pré-Consulta</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDoctorSwitch(true)}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-left text-[#C5D5D2] hover:bg-[#184855] hover:text-white cursor-pointer"
            >
              <Stethoscope className="w-4 h-4 shrink-0 text-[#9DB2A9]" />
              <span>Alternar Consultório ({selectedDoctor.name.split(' ')[1]})</span>
            </button>
            <button
              type="button"
              onClick={() => setTestingFormId(nutrologiaForm.id)}
              className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs text-left text-[#C5D5D2] hover:bg-[#184855] hover:text-white cursor-pointer"
            >
              <Smartphone className="w-4 h-4 shrink-0 text-[#9DB2A9]" />
              <span>Modal Testar como Paciente</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Screen Stage */}
      <main ref={mainCaptureRef} data-export-scroll="true" className="flex-1 overflow-y-auto">
        {activeScreen === 'admin' && (
          <AdminDashboardView
            onAccessClinic={(doctorCtx) => {
              const found = DOCTORS.find((d) =>
                d.name.toLowerCase().includes(doctorCtx.toLowerCase())
              );
              if (found) setSelectedDoctor(found);
              setActiveScreen('overview');
            }}
            onSignOut={async () => {
              try {
                if (isSupabaseConfigured && supabase) {
                  await supabase.auth.signOut();
                }
              } catch {
                // Ignore signOut errors
              }
              try {
                window.sessionStorage.removeItem('omp_demo_authenticated');
              } catch {
                // Ignore storage errors
              }
              await onSignOut?.();
              navigate('/', { replace: true });
            }}
          />
        )}

        {activeScreen === 'login' && (
          <LoginPage
            onLoginSuccess={() => setActiveScreen('overview')}
            onBackToHome={() => setActiveScreen('overview')}
          />
        )}

        {activeScreen === 'overview' && (
          <OverviewView
            doctor={selectedDoctor}
            records={doctorRecords}
            onSelectPatient={() => setActiveScreen('ficha')}
            onOpenSendModal={() => setShowSendModal(true)}
          />
        )}

        {activeScreen === 'overview_mobile' && (
          <div className="p-6 md:p-8 flex flex-col items-center">
            <div className="w-[390px] h-[844px] shrink-0 rounded-[34px] border-[3px] border-[#172A30] bg-[#F3F2EE] shadow-xl overflow-hidden flex flex-col">
              {/* Mobile top app bar (Visão geral · celular) */}
              <div className="bg-[#0F3A45] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-10 border-b border-[#194C5A]">
                <div className="flex items-center gap-3">
                  <div className="p-1 -ml-1 text-white">
                    <LayoutDashboard className="w-5 h-5" />
                  </div>
                  <img
                    src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-negativo.svg"
                    alt="O Meu Paciente"
                    className="h-6 w-auto object-contain"
                  />
                </div>
              </div>
              <div className="flex-1 overflow-y-auto">
                <OverviewView
                  doctor={selectedDoctor}
                  records={doctorRecords}
                  onSelectPatient={() => setActiveScreen('ficha')}
                  onOpenSendModal={() => setShowSendModal(true)}
                />
              </div>
            </div>
            <p className="mt-3 text-xs text-[#586870] font-dm text-center">
              Visão geral no celular (iPhone 14 · 390×844) conforme desenho oficial Visão geral · celular.
            </p>
          </div>
        )}

        {activeScreen === 'overview_estados' && (
          <div className="p-6 md:p-8 max-w-6xl mx-auto space-y-8 font-dm">
            <div className="pb-4 border-b border-[#E0DFDA]">
              <h1 className="text-2xl font-bold font-jakarta text-[#0F3A45]">
                Visão geral — 4 Estados do Design
              </h1>
              <p className="text-xs text-[#586870] mt-1">
                Conforme arte oficial Visão geral · estados (1. Primeiro dia, 2. Busca sem resultado, 3. Carregando, 4. Erro ao carregar).
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Estado 1: Primeiro Dia */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0F3A45]">
                    1 · Primeiro dia — Nenhuma pré-consulta
                  </span>
                  <span className="text-[11px] text-[#586870]">Sem cartões nem busca</span>
                </div>
                <div className="border border-[#E0DFDA] rounded-2xl bg-[#F3F2EE] p-4 overflow-hidden">
                  <OverviewView
                    doctor={selectedDoctor}
                    records={[]}
                    onSelectPatient={() => {}}
                    onOpenSendModal={() => setShowSendModal(true)}
                  />
                </div>
              </div>

              {/* Estado 2: Busca sem resultado */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0F3A45]">
                    2 · Busca sem resultado
                  </span>
                  <span className="text-[11px] text-[#586870]">Cartões e totais visíveis</span>
                </div>
                <div className="border border-[#E0DFDA] rounded-2xl bg-[#F3F2EE] p-4 overflow-hidden">
                  <OverviewView
                    doctor={selectedDoctor}
                    records={doctorRecords}
                    onSelectPatient={() => {}}
                    onOpenSendModal={() => setShowSendModal(true)}
                  />
                </div>
              </div>

              {/* Estado 3: Carregando */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#0F3A45]">
                    3 · Carregando (Skeleton acessível)
                  </span>
                  <span className="text-[11px] text-[#586870]">Sem animação com reduzir movimento</span>
                </div>
                <div className="border border-[#E0DFDA] rounded-2xl bg-[#F3F2EE] p-4 overflow-hidden">
                  <OverviewView
                    doctor={selectedDoctor}
                    records={doctorRecords}
                    isLoading={true}
                    onSelectPatient={() => {}}
                    onOpenSendModal={() => setShowSendModal(true)}
                  />
                </div>
              </div>

              {/* Estado 4: Erro ao carregar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#A3302B]">
                    4 · Erro ao carregar
                  </span>
                  <span className="text-[11px] text-[#586870]">Ação de tentar de novo</span>
                </div>
                <div className="border border-[#E0DFDA] rounded-2xl bg-[#F3F2EE] p-4 overflow-hidden">
                  <OverviewView
                    doctor={selectedDoctor}
                    records={doctorRecords}
                    loadError="Erro de conexão com o banco de dados."
                    onRetryLoad={() => setActiveScreen('overview')}
                    onSelectPatient={() => {}}
                    onOpenSendModal={() => setShowSendModal(true)}
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeScreen === 'patients' && (
          <PatientsView
            records={doctorRecords}
            onSelectPatient={() => setActiveScreen('ficha')}
            onOpenSendModal={() => setShowSendModal(true)}
            onOpenDoctorSwitchModal={() => setShowDoctorSwitch(true)}
            selectedDoctor={selectedDoctor}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        )}

        {activeScreen === 'ficha' && sampleRecord && (
          <PatientFichaView
            record={sampleRecord}
            doctor={selectedDoctor}
            initialTab="resumo"
            onBack={() => setActiveScreen('patients')}
            onToggleViewed={() => {}}
            onDiscardRecord={() => {}}
          />
        )}

        {activeScreen === 'ficha_completas' && sampleRecord && (
          <PatientFichaView
            record={sampleRecord}
            doctor={selectedDoctor}
            initialTab="completas"
            onBack={() => setActiveScreen('patients')}
            onToggleViewed={() => {}}
            onDiscardRecord={() => {}}
          />
        )}

        {activeScreen === 'ficha_mobile_resumo' && sampleRecord && (
          <div className="p-4 sm:p-6 md:p-8 flex flex-col items-center">
            <div className="w-[390px] max-w-full h-[min(844px,calc(100vh-120px))] rounded-[36px] border-[6px] border-[#172A30] bg-[#F3F2EE] shadow-2xl overflow-hidden flex flex-col">
              {/* Mobile App Top Header */}
              <div className="bg-[#0F3A45] text-white px-4 py-3 flex items-center justify-between shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveScreen('overview_mobile')}
                  className="inline-flex items-center gap-1.5 text-xs text-white hover:text-[#9DB2A9] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Pacientes</span>
                </button>
                <img
                  src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-negativo.svg"
                  alt="O Meu Paciente"
                  className="h-5 w-auto object-contain"
                />
              </div>
              <div className="flex-1 overflow-y-auto">
                <PatientFichaView
                  record={sampleRecord}
                  doctor={selectedDoctor}
                  initialTab="resumo"
                  onBack={() => setActiveScreen('overview_mobile')}
                  onToggleViewed={() => {}}
                  onDiscardRecord={() => {}}
                />
              </div>
            </div>
            <p className="mt-3 text-xs text-[#586870] font-dm text-center">
              Ficha · Resumo no celular (iPhone 14 · 390×844) conforme arte oficial Resumo · celular.
            </p>
          </div>
        )}

        {activeScreen === 'ficha_mobile_completas' && sampleRecord && (
          <div className="p-4 sm:p-6 md:p-8 flex flex-col items-center">
            <div className="w-[390px] max-w-full h-[min(844px,calc(100vh-120px))] rounded-[36px] border-[6px] border-[#172A30] bg-[#F3F2EE] shadow-2xl overflow-hidden flex flex-col">
              {/* Mobile App Top Header */}
              <div className="bg-[#0F3A45] text-white px-4 py-3 flex items-center justify-between shrink-0">
                <button
                  type="button"
                  onClick={() => setActiveScreen('overview_mobile')}
                  className="inline-flex items-center gap-1.5 text-xs text-white hover:text-[#9DB2A9] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Pacientes</span>
                </button>
                <img
                  src="/brand/o-meu-paciente-marca/logo/svg/logo-horizontal-negativo.svg"
                  alt="O Meu Paciente"
                  className="h-5 w-auto object-contain"
                />
              </div>
              <div className="flex-1 overflow-y-auto">
                <PatientFichaView
                  record={sampleRecord}
                  doctor={selectedDoctor}
                  initialTab="completas"
                  onBack={() => setActiveScreen('overview_mobile')}
                  onToggleViewed={() => {}}
                  onDiscardRecord={() => {}}
                />
              </div>
            </div>
            <p className="mt-3 text-xs text-[#586870] font-dm text-center">
              Ficha · Respostas completas no celular com sanfonas conforme Respostas completas · celular.
            </p>
          </div>
        )}

        {activeScreen === 'ficha_escalas' && (
          <EscalasComparisonView onBack={() => setActiveScreen('ficha')} />
        )}

        {activeScreen === 'preconsulta' && (
          <PreConsultaView
            doctor={selectedDoctor}
            records={doctorRecords}
            onOpenSendModal={() => setShowSendModal(true)}
            onSelectPatient={() => setActiveScreen('ficha')}
            onOpenPatientSimulator={() => setTestingFormId(nutrologiaForm.id)}
            onToggleRecordStatus={() => {}}
            onDiscardRecord={() => {}}
          />
        )}

        {activeScreen === 'exames' && (
          <ExamesView
            records={doctorRecords}
            onSelectPatient={() => setActiveScreen('ficha')}
          />
        )}

        {activeScreen === 'indicadores' && <IndicadoresView />}

        {activeScreen === 'secretaria' && (
          <PainelSecretariaView
            doctor={selectedDoctor}
            records={doctorRecords}
            onSelectPatient={() => setActiveScreen('ficha')}
            onOpenConversations={() => setActiveScreen('whatsapp_inbox')}
            onUpdateLinkedPatient={(patientId, updates) => {
              setRecords((prev) =>
                prev.map((r) =>
                  r.patient.id === patientId
                    ? {
                        ...r,
                        patient: { ...r.patient, name: updates.name, phone: updates.phone },
                        preConsulta: r.preConsulta
                          ? {
                              ...r.preConsulta,
                              chiefComplaint: updates.chiefComplaint ?? r.preConsulta.chiefComplaint,
                            }
                          : r.preConsulta,
                      }
                    : r
                )
              );
            }}
            onCreatePatientFromChat={(data) => {
              const id = `pat-${Date.now()}`;
              setRecords((prev) => [
                {
                  patient: {
                    id,
                    name: data.nomeCompleto || 'Novo Paciente',
                    cpfMasked: data.cpf ? '***.***.***-**' : '***.000.000-**',
                    cpfBlindHash: 'chat-created',
                    birthDate: '1985-01-01',
                    age: 40,
                    gender: 'Outro',
                    city: 'São Paulo',
                    state: 'SP',
                    profession: 'Não informada',
                    phone: data.telefone || '',
                    email: '',
                  },
                  preConsulta: {
                    id: `pc-${Date.now()}`,
                    patientId: id,
                    doctorId: selectedDoctor.id,
                    status: 'RECEBIDA',
                    sentAt: new Date().toISOString().split('T')[0],
                    specialty: selectedDoctor.specialty,
                    primaryGoal: data.motivoRelatado || 'Atendimento via WhatsApp',
                    chiefComplaint: data.motivoRelatado || '',
                    declaredComorbidities: [],
                    medicationsInUse: [],
                    symptomsTags: [],
                    lifestyleHabits: {
                      sleep: '—',
                      exercise: '—',
                      bowelHabit: '—',
                      stressLevel: '—',
                      dietPattern: '—',
                      waterIntake: '—',
                    },
                    visualScales: [],
                    alerts: [],
                    attachedExams: [],
                    fullResponses: [],
                  },
                },
                ...prev,
              ]);
              return id;
            }}
          />
        )}

        {activeScreen === 'whatsapp_inbox' && (
          <WhatsappInboxView
            doctor={selectedDoctor}
            records={doctorRecords}
            onSelectPatient={() => setActiveScreen('ficha')}
            onOpenSendModal={() => setShowSendModal(true)}
            onOpenWhatsappSettings={() => setActiveScreen('whatsapp_recepcao')}
          />
        )}

        {activeScreen === 'whatsapp_recepcao' && (
          <WhatsappRecepcaoTab
            doctor={selectedDoctor}
            clinicName={`Consultório ${selectedDoctor.name}`}
            clinicAddress="Av. Paulista, 1000 · Conj. 1204 · São Paulo/SP"
            clinicPhone="(11) 99999-0000"
          />
        )}

        {activeScreen === 'app_diabetes' && (
          <div className="p-6 md:p-8 max-w-6xl mx-auto">
            <AppDiabetesView />
          </div>
        )}

        {activeScreen === 'efca_eval' && efcaRecord && (
          <div className="p-6 md:p-8 max-w-5xl mx-auto">
            <EfcaEvaluationView record={efcaRecord} />
          </div>
        )}

        {activeScreen === 'settings_list' && (
          <ConfiguracoesView
            doctor={selectedDoctor}
            forms={forms}
            onEditForm={() => setActiveScreen('form_editor')}
            onTestForm={(f) => setTestingFormId(f.id)}
            onCreateForm={(newForm) => {
              setForms((prev) => [...prev, newForm]);
              setActiveScreen('form_editor');
            }}
          />
        )}

        {activeScreen === 'form_editor' && (
          <FormConfigurationView
            form={nutrologiaForm}
            doctor={selectedDoctor}
            onBack={() => setActiveScreen('settings_list')}
            onPublish={(updated) =>
              setForms((prev) => prev.map((f) => (f.id === updated.id ? updated : f)))
            }
            onTestAsPatient={(draftForm) => setTestingFormId(draftForm.id)}
          />
        )}

        {activeScreen === 'patient_mobile_app' && (
          <div className="p-6 md:p-8 flex flex-col items-center">
            <div className="w-[390px] h-[844px] shrink-0 rounded-[34px] border-[3px] border-[#172A30] bg-[#F3F2EE] shadow-xl overflow-hidden flex flex-col">
              <PatientMobileApp embedded />
            </div>
            <p className="mt-3 text-xs text-[#586870] font-dm">
              App do Paciente (iPhone 14 · 390×844). Também acessível direto em /app-paciente.
            </p>
          </div>
        )}

        {activeScreen === 'patient_nutrologia' &&
          renderMobileFrame(
            <FormRenderer
              formConfig={nutrologiaForm as any}
              doctor={{
                display_name: DOCTORS[0].name,
                logo_path: '/brand/dr-rodrigo-branco.svg',
              }}
              invitationId="test-preview"
              initialAnswers={{}}
              initialScreen={0}
              isTestMode
              onSaveDraft={async () => {}}
              onComplete={async () => setActiveScreen('patient_submitted')}
            />,
            'Formulário Nutrologia · Padrão O Meu Paciente em tamanho real mobile (390 px).'
          )}

        {activeScreen === 'patient_geriatria' &&
          renderMobileFrame(
            <FormRenderer
              formConfig={geriatriaForm as any}
              doctor={{
                display_name: DOCTORS[0].name,
                logo_path: '/brand/dr-rodrigo-branco.svg',
              }}
              invitationId="test-preview"
              initialAnswers={{}}
              initialScreen={0}
              isTestMode
              onSaveDraft={async () => {}}
              onComplete={async () => setActiveScreen('patient_submitted')}
            />,
            'Formulário Geriatria · Padrão O Meu Paciente em tamanho real mobile (390 px).'
          )}

        {activeScreen === 'patient_endocrino' &&
          renderMobileFrame(
            <FormRenderer
              formConfig={endocrinoForm as any}
              doctor={{
                display_name: DOCTORS[1].name,
                logo_path: DOCTORS[1].logoPath ?? null,
                crm: DOCTORS[1].crm,
                rqe: DOCTORS[1].rqe,
              }}
              invitationId="test-preview"
              initialAnswers={{}}
              initialScreen={0}
              isTestMode
              onSaveDraft={async () => {}}
              onComplete={async () => setActiveScreen('patient_submitted')}
            />,
            'Formulário Endocrinologia e Metabologia · Padrão O Meu Paciente em tamanho real mobile (390 px).'
          )}

        {activeScreen === 'patient_efca' && (
          <div className="p-8 flex flex-col items-center justify-center min-h-[420px] space-y-4">
            <p className="text-sm text-[#586870] max-w-md text-center">
              O questionário EFCA (Escala de Fenótipos de Comportamento Alimentar) abre em fluxo completo do paciente.
            </p>
            <button
              type="button"
              onClick={() => setShowEfcaModal(true)}
              className="px-4 py-2.5 rounded-xl bg-[#0F3A45] text-white text-xs font-bold hover:bg-[#184E5C] cursor-pointer"
            >
              Abrir questionário EFCA
            </button>
          </div>
        )}

        {activeScreen === 'flow_nutrologia_18' && (
          <div className="p-8 flex flex-col items-center justify-center min-h-[420px] space-y-4">
            <p className="text-sm text-[#586870] max-w-md text-center">
              Fluxo completo de Nutrologia (18 telas / 7 etapas) desenvolvido para o Dr. Rodrigo Ziliotto.
            </p>
            <button
              type="button"
              onClick={() => setShowNutrologia18Modal(true)}
              className="px-4 py-2.5 rounded-xl bg-[#0F3A45] text-white text-xs font-bold hover:bg-[#184E5C] cursor-pointer"
            >
              Abrir fluxo Nutrologia (18 telas)
            </button>
          </div>
        )}

        {activeScreen === 'flow_geriatria_11' && (
          <div className="p-8 flex flex-col items-center justify-center min-h-[420px] space-y-4">
            <p className="text-sm text-[#586870] max-w-md text-center">
              Fluxo completo de Geriatria (11 etapas) desenvolvido para o Dr. Rodrigo Ziliotto.
            </p>
            <button
              type="button"
              onClick={() => setShowGeriatria11Modal(true)}
              className="px-4 py-2.5 rounded-xl bg-[#0F3A45] text-white text-xs font-bold hover:bg-[#184E5C] cursor-pointer"
            >
              Abrir fluxo Geriatria (11 etapas)
            </button>
          </div>
        )}

        {activeScreen === 'flow_carolina_14' && (
          <div className="p-8 flex flex-col items-center justify-center min-h-[420px] space-y-4">
            <p className="text-sm text-[#586870] max-w-md text-center">
              Fluxo completo de Endocrinologia e Metabologia (14 telas) desenvolvido para a Dra. Carolina Ziliotto.
            </p>
            <button
              type="button"
              onClick={() => setShowCarolina14Modal(true)}
              className="px-4 py-2.5 rounded-xl bg-[#0F3A45] text-white text-xs font-bold hover:bg-[#184E5C] cursor-pointer"
            >
              Abrir fluxo Dra. Carolina (14 telas)
            </button>
          </div>
        )}

        {activeScreen === 'patient_cpf' &&
          renderMobileFrame(
            <div style={{ minHeight: '100%', background: COR.fundo, display: 'flex', flexDirection: 'column' }}>
              <Cabecalho
                completo={false}
                doctor={{
                  display_name: selectedDoctor.name,
                  logo_path: selectedDoctor.logoPath ?? (selectedDoctor.id === 'doc-rodrigo' ? '/brand/dr-rodrigo-branco.svg' : null),
                  crm: selectedDoctor.crm,
                  rqe: selectedDoctor.rqe,
                }}
                especialidade={selectedDoctor.subSpecialty || selectedDoctor.specialty}
                intro=""
                tema={TEMA_PADRAO}
              />
              <div style={{ flex: 1, padding: '48px 24px 40px' }}>
                <h1
                  style={{
                    margin: 0,
                    fontFamily: FONTE_TITULO,
                    fontSize: 24,
                    fontWeight: 600,
                    lineHeight: 1.25,
                    color: TEMA_PADRAO.titulo,
                  }}
                >
                  Confirme seu CPF para começar
                </h1>
                <div
                  aria-hidden="true"
                  style={{ marginTop: 12, width: 32, height: 3, background: TEMA_PADRAO.traco, borderRadius: 2 }}
                />
                <p
                  style={{
                    margin: '14px 0 0',
                    fontFamily: FONTE_CORPO,
                    fontSize: 15,
                    lineHeight: 1.5,
                    color: COR.textoSecundario,
                  }}
                >
                  É para garantir que estas perguntas chegaram à pessoa certa.
                </p>
                <div style={{ marginTop: 26 }}>
                  <label
                    style={{
                      display: 'block',
                      marginBottom: 12,
                      fontFamily: FONTE_CORPO,
                      fontSize: 17,
                      fontWeight: 500,
                      color: COR.texto,
                    }}
                  >
                    CPF
                  </label>
                  <input
                    type="text"
                    readOnly
                    placeholder="000.000.000-00"
                    style={{
                      width: '100%',
                      height: 58,
                      padding: '0 16px',
                      borderRadius: 12,
                      border: `1.5px solid ${COR.contornoCampo}`,
                      background: COR.superficie,
                      color: COR.texto,
                      fontFamily: FONTE_CORPO,
                      fontSize: 17,
                    }}
                  />
                </div>
              </div>
              <div
                style={{
                  position: 'sticky',
                  bottom: 0,
                  background: COR.fundo,
                  borderTop: `1px solid ${COR.borda}`,
                  padding: '12px 24px 16px',
                }}
              >
                <button
                  type="button"
                  onClick={() => setActiveScreen('patient_nutrologia')}
                  style={{
                    width: '100%',
                    height: 58,
                    borderRadius: 12,
                    border: 'none',
                    background: TEMA_PADRAO.principal,
                    color: '#FFFFFF',
                    fontFamily: FONTE_CORPO,
                    fontSize: 17,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Continuar →
                </button>
              </div>
            </div>,
            'Tela de entrada do paciente antes de abrir as perguntas (390 px).'
          )}

        {activeScreen === 'patient_not_found' &&
          renderSituationScreen(
            '⛓️‍💥',
            'Não encontramos esta pré-consulta',
            'Confira se o link foi copiado inteiro. Se o problema continuar, peça um novo link ao consultório.'
          )}

        {activeScreen === 'patient_replaced' &&
          renderSituationScreen(
            '⛓️‍💥',
            'Este link foi substituído',
            'O consultório gerou um link novo para você. Procure a mensagem mais recente.'
          )}

        {activeScreen === 'patient_submitted' &&
          renderSituationScreen(
            '✓',
            'Tudo certo!',
            `Suas informações foram enviadas ao ${selectedDoctor.name}. Obrigado por responder.`,
            'Você já pode fechar esta página.'
          )}
      </main>

      {/* Modals */}
      {showBrandKit && <BrandKitModal onClose={() => setShowBrandKit(false)} />}

      {showSendModal && (
        <SendPreConsultaModal
          doctor={selectedDoctor}
          onClose={() => setShowSendModal(false)}
          onLinkCreated={() => setShowSendModal(false)}
        />
      )}

      {showDoctorSwitch && (
        <DoctorSwitchModal
          isOpen={showDoctorSwitch}
          onClose={() => setShowDoctorSwitch(false)}
          selectedDoctor={selectedDoctor}
          onSelectDoctor={(doc) => setSelectedDoctor(doc)}
        />
      )}

      {testingForm && (
        <PatientFormTestModal
          form={testingForm}
          doctor={selectedDoctor}
          onClose={() => setTestingFormId(null)}
        />
      )}

      {showEfcaModal && (
        <FcaFormFlow
          doctor={DOCTORS[1]}
          onClose={() => setShowEfcaModal(false)}
          onSubmitSuccess={() => setShowEfcaModal(false)}
        />
      )}

      {showNutrologia18Modal && (
        <PatientFormFlow
          doctor={DOCTORS[0]}
          onClose={() => setShowNutrologia18Modal(false)}
          onSubmitSuccess={() => setShowNutrologia18Modal(false)}
        />
      )}

      {showGeriatria11Modal && (
        <GeriatriaFormFlow
          doctor={DOCTORS[0]}
          onClose={() => setShowGeriatria11Modal(false)}
          onSubmitSuccess={() => setShowGeriatria11Modal(false)}
        />
      )}

      {showCarolina14Modal && (
        <CarolinaFormFlow
          doctor={DOCTORS[1]}
          onClose={() => setShowCarolina14Modal(false)}
          onSubmitSuccess={() => setShowCarolina14Modal(false)}
        />
      )}
    </div>
  );
};
