import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Camera,
  Upload,
  Check,
  Smartphone,
  Monitor,
  RotateCcw,
  Sparkles,
  Loader2,
  FileCheck,
  AlertCircle,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { Doctor } from '../../types/patient';
import { DoctorBrandHeader, getDoctorTheme } from './DoctorBrandHeader';

interface CarolinaFormFlowProps {
  doctor: Doctor;
  onClose: () => void;
  onSubmitSuccess: (data: any) => void;
}

// AVISO AUDITORIA: CONTEÚDO PROVISÓRIO — NÃO APROVADO PELA DRA. CAROLINA.
const SCREENS_INFO = [
  { id: 1, title: 'Identificação', subtitle: 'Primeiro, quem é você?' },
  { id: 2, title: 'Cidade e profissão', subtitle: 'Onde você mora e o que você faz?' },
  { id: 3, title: 'Origem do paciente', subtitle: 'Como você chegou até a Dra. Carolina?' },
  { id: 4, title: 'Motivo da consulta', subtitle: 'O que te trouxe até aqui?' },
  { id: 5, title: 'Doenças diagnosticadas', subtitle: 'Tem alguma doença diagnosticada?' },
  { id: 6, title: 'Histórico familiar', subtitle: 'E na sua família?' },
  { id: 7, title: 'Medicamentos e suplementos', subtitle: 'Usa algum medicamento?' },
  { id: 8, title: 'Hormônios e emagrecimento', subtitle: 'Reposição hormonal e tratamentos' },
  { id: 9, title: 'Sintomas atuais', subtitle: 'Com que frequência você sente isso?' },
  { id: 10, title: 'Energia e sono', subtitle: 'Como estão sua energia e seu descanso?' },
  { id: 11, title: 'Alimentação', subtitle: 'Como é o seu padrão alimentar?' },
  { id: 12, title: 'Atividade física', subtitle: 'Pratica atividade física?' },
  { id: 13, title: 'Exames recentes', subtitle: 'Tem exames recentes?' },
  { id: 14, title: 'Prioridade da consulta', subtitle: 'Seu objetivo número 1' },
];

const UF_OPTIONS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG',
  'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

const SINTOMAS_LIST = [
  'Cansaço',
  'Sono ruim',
  'Ganho de peso',
  'Dificuldade de concentração',
  'Queda de cabelo',
  'Pele seca',
  'Intestino preso',
  'Sensibilidade ao frio',
  'Calorões',
  'Inchaço',
  'Fome fora de hora',
  'Falta de libido',
];

export const CarolinaFormFlow: React.FC<CarolinaFormFlowProps> = ({
  doctor,
  onClose,
  onSubmitSuccess,
}) => {
  const [currentScreen, setCurrentScreen] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [lgpdAceite, setLgpdAceite] = useState<boolean>(false);
  const [lgpdError, setLgpdError] = useState<boolean>(false);

  // Erros de CPF (5 erros = 15 min de bloqueio)
  const [cpfErrorCount, setCpfErrorCount] = useState<number>(0);
  const [cpfLockoutUntil, setCpfLockoutUntil] = useState<number | null>(null);
  const [identificacaoError, setIdentificacaoError] = useState<string | null>(null);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const medFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [currentScreen]);

  // Form states - Abre VAZIO por padrão
  // Screen 1: Identificação
  const [nome, setNome] = useState('');
  const [nascimento, setNascimento] = useState('');
  const [sexo, setSexo] = useState<'Feminino' | 'Masculino' | 'Prefiro não informar' | ''>('');
  const [whatsapp, setWhatsapp] = useState('');

  // Screen 2: Cidade e profissão
  const [cidade, setCidade] = useState('');
  const [uf, setUf] = useState('');
  const [profissao, setProfissao] = useState('');

  // Screen 3: Origem do paciente
  const [origem, setOrigem] = useState<string>('');
  const [origemIndicacaoQuem, setOrigemIndicacaoQuem] = useState('');
  const [origemMedicoQual, setOrigemMedicoQual] = useState('');
  const [origemOutroConte, setOrigemOutroConte] = useState('');

  // Screen 4: Motivo da consulta
  const [motivos, setMotivos] = useState<string[]>([]);
  const [motivoComSuasPalavras, setMotivoComSuasPalavras] = useState('');

  // Screen 5: Doenças diagnosticadas
  const [doencas, setDoencas] = useState<string[]>([]);
  const [doencasOutras, setDoencasOutras] = useState('');

  // Screen 6: Histórico familiar
  const [historicoFamiliar, setHistoricoFamiliar] = useState<string[]>([]);
  const [historicoDetalhes, setHistoricoDetalhes] = useState('');

  // Screen 7: Medicamentos e suplementos
  const [usaMedicamentos, setUsaMedicamentos] = useState<'Sim' | 'Não' | ''>('');
  const [medicamentosQuais, setMedicamentosQuais] = useState('');
  const [medicamentosFotos, setMedicamentosFotos] = useState<string[]>([]);

  // Screen 8: Reposição hormonal e medicamentos para emagrecer
  const [reposicaoHormonal, setReposicaoHormonal] = useState<'Nunca fiz' | 'Já fiz' | 'Faço atualmente' | ''>('');
  const [reposicaoJaFizQual, setReposicaoJaFizQual] = useState('');
  const [reposicaoAtualQual, setReposicaoAtualQual] = useState('');
  const [remediosEmagrecer, setRemediosEmagrecer] = useState<'Nunca usei' | 'Já usei' | 'Uso atualmente' | ''>('');
  const [remediosJaUseiQuais, setRemediosJaUseiQuais] = useState('');
  const [remediosAtualQual, setRemediosAtualQual] = useState('');

  // Validação não-bloqueante de data de nascimento
  const isBirthDateInvalid = () => {
    if (!nascimento.trim()) return false;
    const parts = nascimento.split('/');
    if (parts.length !== 3) return true;
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    const currentYear = new Date().getFullYear();
    if (isNaN(day) || isNaN(month) || isNaN(year)) return true;
    if (day < 1 || day > 31 || month < 1 || month > 12) return true;
    if (year < 1900 || year > currentYear) return true;
    return false;
  };

  const handlePreencherDemonstracao = () => {
    setNome('Helena Sampaio Vasconcelos');
    setNascimento('22/07/1982');
    setSexo('Feminino');
    setWhatsapp('(11) 98765-4321');
    setCidade('São Paulo');
    setUf('SP');
    setProfissao('Arquiteta de Interiores');
    setOrigem('Indicação de outro paciente');
    setOrigemIndicacaoQuem('Camila Albuquerque');
    setMotivos(['Dificuldade para emagrecer', 'Tireoide', 'Cansaço', 'Queda de cabelo']);
    setMotivoComSuasPalavras('Dificuldade de perder peso nos últimos 10 meses e cansaço.');
    setDoencas(['Hipotireoidismo']);
    setHistoricoFamiliar(['Diabetes', 'Tireoide']);
    setHistoricoDetalhes('Mãe tem hipotireoidismo de Hashimoto.');
    setUsaMedicamentos('Sim');
    setMedicamentosQuais('Puran T4 75 mcg em jejum\nVitamina D 2.000 UI');
    setReposicaoHormonal('Já fiz');
    setReposicaoJaFizQual('Progesterona bioidêntica em 2024');
    setRemediosEmagrecer('Já usei');
    setRemediosJaUseiQuais('Semaglutida em 2023');
    setEnergia(2);
    setSono(2);
    setSonoDetalhes('Demoro para pegar no sono.');
    setAlimentacaoOrganizacao(3);
    setProteinaConsumo(2);
    setAlimentacaoDias('Café puro de manhã, salada e frango no almoço.');
    setAtividadeFisica('Sim');
    setAtividadeFrequencia('3 a 4 vezes por semana');
    setAtividadeTipo('Musculação');
    setExamesRecentes('Sim, tenho aqui');
    setPrioridadeConsulta('Descobrir a causa real do meu cansaço e regular minha tireoide.');
    setLgpdAceite(true);
    setLgpdError(false);
  };

  // Screen 9: Sintomas atuais (Matriz Não / Às vezes / Sempre)
  const [sintomasMatriz, setSintomasMatriz] = useState<Record<string, 'Não' | 'Às vezes' | 'Sempre'>>({});

  // Screen 10: Energia e sono
  const [energia, setEnergia] = useState<number | null>(null); // 1 a 5
  const [sono, setSono] = useState<number | null>(null); // 1 a 5
  const [sonoDetalhes, setSonoDetalhes] = useState('');

  // Screen 11: Alimentação
  const [alimentacaoOrganizacao, setAlimentacaoOrganizacao] = useState<number | null>(null); // 1 a 5
  const [proteinaConsumo, setProteinaConsumo] = useState<number | null>(null); // 1 a 5
  const [alimentacaoDias, setAlimentacaoDias] = useState('');

  // Screen 12: Atividade física
  const [atividadeFisica, setAtividadeFisica] = useState<'Sim' | 'Não' | 'Já pratiquei, parei' | ''>('');
  const [atividadeFrequencia, setAtividadeFrequencia] = useState<'1 a 2 vezes por semana' | '3 a 4 vezes por semana' | '5 ou mais vezes por semana' | ''>('');
  const [atividadeTipo, setAtividadeTipo] = useState('');

  // Screen 13: Exames recentes
  const [examesRecentes, setExamesRecentes] = useState<'Sim, tenho aqui' | 'Tenho, mas levo no dia' | 'Não tenho' | ''>('');
  const [examesArquivos, setExamesArquivos] = useState<string[]>([]);

  // Screen 14: Prioridade para a consulta
  const [prioridadeConsulta, setPrioridadeConsulta] = useState('');

  const toggleMotivo = (item: string) => {
    if (motivos.includes(item)) {
      setMotivos(motivos.filter((m) => m !== item));
    } else {
      setMotivos([...motivos, item]);
    }
  };

  const toggleDoenca = (item: string) => {
    if (item === 'Nenhuma') {
      setDoencas(['Nenhuma']);
      return;
    }
    const cleaned = doencas.filter((d) => d !== 'Nenhuma');
    if (cleaned.includes(item)) {
      setDoencas(cleaned.filter((d) => d !== item));
    } else {
      setDoencas([...cleaned, item]);
    }
  };

  const toggleFamiliar = (item: string) => {
    if (item === 'Não sei' || item === 'Nada disso') {
      setHistoricoFamiliar([item]);
      return;
    }
    const cleaned = historicoFamiliar.filter((f) => f !== 'Não sei' && f !== 'Nada disso');
    if (cleaned.includes(item)) {
      setHistoricoFamiliar(cleaned.filter((f) => f !== item));
    } else {
      setHistoricoFamiliar([...cleaned, item]);
    }
  };

  const setSintomaFrequencia = (sintoma: string, freq: 'Não' | 'Às vezes' | 'Sempre') => {
    setSintomasMatriz((prev) => ({
      ...prev,
      [sintoma]: freq,
    }));
  };

  const handleNext = () => {
    if (currentScreen === 13) {
      if (!lgpdAceite) {
        setLgpdError(true);
        return;
      }
      setLgpdError(false);
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setIsSubmitted(true);
      }, 1000);
    } else {
      setCurrentScreen((prev) => Math.min(prev + 1, 13));
    }
  };

  const handleBack = () => {
    if (currentScreen > 0) {
      setCurrentScreen((prev) => prev - 1);
    }
  };

  const handleFinishAndReturn = () => {
    // Generate scale responses
    const visualScales = [
      {
        questionId: 'q-carol-energia',
        label: 'Disposição Diurna',
        value: energia ? energia * 2 : 0,
        percentage: energia ? energia * 20 : 0,
        displayText: energia
          ? energia <= 2
            ? `Baixo (${energia}/5)`
            : energia === 3
            ? `Médio (${energia}/5)`
            : `Alto (${energia}/5)`
          : 'Sem resposta',
      },
      {
        questionId: 'q-carol-sono',
        label: 'Qualidade do Sono',
        value: sono ? sono * 2 : 0,
        percentage: sono ? sono * 20 : 0,
        displayText: sono
          ? sono <= 2
            ? `Ruim (${sono}/5)`
            : sono === 3
            ? `Regular (${sono}/5)`
            : `Bom (${sono}/5)`
          : 'Sem resposta',
      },
      {
        questionId: 'q-carol-alimentacao',
        label: 'Organização Alimentar',
        value: alimentacaoOrganizacao ? alimentacaoOrganizacao * 2 : 0,
        percentage: alimentacaoOrganizacao ? alimentacaoOrganizacao * 20 : 0,
        displayText: alimentacaoOrganizacao ? `${alimentacaoOrganizacao}/5` : 'Sem resposta',
      },
      {
        questionId: 'q-carol-proteina',
        label: 'Consumo de Proteínas',
        value: proteinaConsumo ? proteinaConsumo * 2 : 0,
        percentage: proteinaConsumo ? proteinaConsumo * 20 : 0,
        displayText: proteinaConsumo ? `${proteinaConsumo}/5` : 'Sem resposta',
      },
    ];

    // Filter frequent symptoms
    const frequentSymptoms = Object.entries(sintomasMatriz)
      .filter(([_, freq]) => freq === 'Sempre' || freq === 'Às vezes')
      .map(([sint, freq]) => freq === 'Sempre' ? `${sint} (Frequente)` : sint);

    onSubmitSuccess({
      name: nome,
      cpf: '***.412.870-**',
      primaryGoal: prioridadeConsulta,
      chiefComplaint: motivoComSuasPalavras || motivos.join(', '),
      specialty: 'Endocrinologia',
      selectedSymptoms: frequentSymptoms,
      visualScales,
      doctor: 'Dra. Carolina Ritzmann Ziliotto',
      attachedExams: examesArquivos,
    });
  };

  const currentProgressPercent = Math.round(((currentScreen + 1) / 14) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-[#2A2827]/80 backdrop-blur-sm flex flex-col items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      {/* Top Controller Bar */}
      <div className="w-full max-w-xl mb-3 flex items-center justify-between bg-[#14272D] text-white px-4 py-2.5 rounded-2xl shadow-lg border border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#0F3A45] flex items-center justify-center text-white font-bold text-xs shadow-xs">
            CZ
          </div>
          <div>
            <div className="text-xs font-bold font-jakarta text-white flex items-center gap-1.5">
              <span>Dra. Carolina Ritzmann Ziliotto</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-white/20 text-white font-normal">
                Padrão O Meu Paciente
              </span>
            </div>
            <div className="text-[10px] text-white/70">
              Pré-consulta • Endocrinologia e Metabologia (14 telas)
            </div>
          </div>
        </div>

        {/* Demo Fill & Close */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePreencherDemonstracao}
            className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-white/15 hover:bg-white/25 text-white transition-colors cursor-pointer flex items-center gap-1"
            title="Preencher com dados de teste para demonstração rápida"
          >
            <Sparkles className="w-3 h-3 text-[#9DB2A9]" />
            <span className="hidden sm:inline">Preencher demonstração</span>
            <span className="sm:hidden">Demo</span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            title="Fechar formulário"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Form Device Container */}
      <div className="bg-[#FAF9F6] rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 border border-[#E0DFDA] w-full max-w-[420px] h-[85vh] max-h-[780px]">
        {/* AVISO AUDITORIA PROVISÓRIO */}
        <div className="bg-[#FEF3C7] border-b border-[#F59E0B]/30 px-4 py-2 text-[10px] font-bold text-[#92400E] text-center tracking-wide uppercase">
          CONTEÚDO PROVISÓRIO — NÃO APROVADO PELA DRA. CAROLINA
        </div>

        {/* DOCTOR BRAND HEADER (Full on Screen 1, Compact on Screens 2+) */}
        {!isSubmitted && (
          <DoctorBrandHeader
            doctor={doctor}
            formTitle="Pré-consulta — Endocrinologia e Metabologia"
            subtitle="Queremos conhecer melhor a sua saúde antes da consulta. Preencha com calma as informações."
            isFirstScreen={currentScreen === 0}
          />
        )}

        {/* STAGE HEADER AND SEGMENTED PROGRESS BAR */}
        {!isSubmitted && (
          <div className="bg-white border-b border-[#E0DFDA] px-5 py-2.5 shrink-0">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold font-jakarta text-[#4A4746]">
                {SCREENS_INFO[currentScreen].title}
              </span>
              <span className="text-[#8A8580] font-dm text-[11px]">
                Etapa {currentScreen + 1} de {SCREENS_INFO.length}
              </span>
            </div>

            {/* Segmented Progress Bar */}
            <div className="flex items-center gap-1 w-full">
              {SCREENS_INFO.map((_, idx) => (
                <div
                  key={idx}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-200 ${
                    idx <= currentScreen ? 'bg-[#0F3A45]' : 'bg-[#E5E3DC]'
                  }`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Scrollable Form Body */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto px-5 py-6 font-dm text-[#4A4746] space-y-6"
        >
          {isSubmitted ? (
            /* Sent Screen */
            <div className="text-center py-10 space-y-5 animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-[#E8F1EC] text-[#2D6A4F] mx-auto flex items-center justify-center border border-[#B7D5C5] shadow-sm">
                <FileCheck className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold font-jakarta text-[#4A4746]">
                  Formulário enviado com sucesso!
                </h2>
                <p className="text-sm text-[#736E6A] max-w-xs mx-auto leading-relaxed">
                  A Dra. Carolina Ritzmann Ziliotto já tem acesso às suas informações para estudar o seu caso antes da consulta.
                </p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-[#E0DFDA] text-left text-xs text-[#736E6A] space-y-2 max-w-sm mx-auto shadow-xs">
                <div className="font-bold text-[#4A4746] flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-[#2D6A4F]" />
                  <span>Resumo do envio gravado</span>
                </div>
                <p>• Paciente: <strong className="text-[#4A4746]">{nome}</strong></p>
                <p>• Objetivo nº 1: <strong className="text-[#4A4746] line-clamp-2">{prioridadeConsulta}</strong></p>
                <p>• Anexos: <strong className="text-[#4A4746]">{examesArquivos.length} arquivos salvos</strong></p>
              </div>

              <button
                onClick={handleFinishAndReturn}
                className="w-full py-3.5 bg-[#0F3A45] hover:bg-[#0A2E36] text-white font-bold rounded-xl text-sm transition-all shadow-md cursor-pointer mt-4"
              >
                Abrir ficha no Painel da Dra. Carolina
              </button>
            </div>
          ) : (
            /* Screens 1 to 14 */
            <div className="space-y-5">
              {/* Screen Title with accent underline bar */}
              <div>
                <h2 className="text-xl sm:text-2xl font-bold font-jakarta text-[#4A4746] leading-snug">
                  {SCREENS_INFO[currentScreen].subtitle}
                </h2>
                <div className="w-12 h-1 rounded-full bg-[#0F3A45] mt-2 mb-4" />
              </div>

              {/* TELA 1: Identificação */}
              {currentScreen === 0 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                      Nome completo
                    </label>
                    <input
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      placeholder="Seu nome completo"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                      Data de nascimento
                    </label>
                    <input
                      type="text"
                      value={nascimento}
                      onChange={(e) => setNascimento(e.target.value)}
                      placeholder="DD/MM/AAAA"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                    />
                    {isBirthDateInvalid() && (
                      <div className="mt-1.5 text-[11px] text-[#8C5D23] flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>Data de nascimento com formato ou ano incomum. Você pode continuar ou ajustar.</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4A4746] mb-1.5 font-jakarta">
                      Sexo
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(['Feminino', 'Masculino', 'Prefiro não informar'] as const).map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setSexo(s)}
                          className={`py-2 px-3 text-xs font-medium rounded-xl border text-center transition-all cursor-pointer ${
                            sexo === s
                              ? 'bg-[#0F3A45] text-white border-[#0F3A45] shadow-xs font-bold'
                              : 'bg-white text-[#736E6A] border-[#E0DFDA] hover:bg-[#F3F2EE]'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                      WhatsApp (com DDD)
                    </label>
                    <input
                      type="text"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="(11) 90000-0000"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                    />
                  </div>
                </div>
              )}

              {/* TELA 2: Cidade e profissão */}
              {currentScreen === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                      Cidade
                    </label>
                    <input
                      type="text"
                      value={cidade}
                      onChange={(e) => setCidade(e.target.value)}
                      placeholder="Ex: São Paulo"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                      Estado (UF)
                    </label>
                    <select
                      value={uf}
                      onChange={(e) => setUf(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs cursor-pointer"
                    >
                      {UF_OPTIONS.map((state) => (
                        <option key={state} value={state}>
                          {state}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                      Profissão
                    </label>
                    <input
                      type="text"
                      value={profissao}
                      onChange={(e) => setProfissao(e.target.value)}
                      placeholder="Ex: Arquiteta, Advogado, Autônomo..."
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                    />
                  </div>
                </div>
              )}

              {/* TELA 3: Origem do paciente */}
              {currentScreen === 2 && (
                <div className="space-y-4">
                  <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                    Como você chegou até a Dra. Carolina?
                  </label>
                  <div className="space-y-2">
                    {[
                      'Indicação de outro paciente',
                      'Encaminhamento de outro médico',
                      'Instagram',
                      'Google',
                      'Já sou paciente da clínica',
                      'Outro',
                    ].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setOrigem(opt)}
                        className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all flex items-center justify-between cursor-pointer ${
                          origem === opt
                            ? 'bg-[#0F3A45] text-white border-[#0F3A45] font-bold shadow-xs'
                            : 'bg-white text-[#4A4746] border-[#E0DFDA] hover:bg-[#F3F2EE]'
                        }`}
                      >
                        <span>{opt}</span>
                        {origem === opt && <Check className="w-4 h-4 text-white" />}
                      </button>
                    ))}
                  </div>

                  {/* Condicionais de Origem */}
                  {origem === 'Indicação de outro paciente' && (
                    <div className="pt-2 animate-in fade-in">
                      <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                        Quem indicou você?
                      </label>
                      <input
                        type="text"
                        value={origemIndicacaoQuem}
                        onChange={(e) => setOrigemIndicacaoQuem(e.target.value)}
                        placeholder="Nome de quem te indicou"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                      />
                    </div>
                  )}

                  {origem === 'Encaminhamento de outro médico' && (
                    <div className="pt-2 animate-in fade-in">
                      <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                        Qual médico encaminhou?
                      </label>
                      <input
                        type="text"
                        value={origemMedicoQual}
                        onChange={(e) => setOrigemMedicoQual(e.target.value)}
                        placeholder="Nome e especialidade do médico"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                      />
                    </div>
                  )}

                  {origem === 'Outro' && (
                    <div className="pt-2 animate-in fade-in">
                      <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                        Conte como:
                      </label>
                      <input
                        type="text"
                        value={origemOutroConte}
                        onChange={(e) => setOrigemOutroConte(e.target.value)}
                        placeholder="Descreva brevemente"
                        className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* TELA 4: Motivo da consulta */}
              {currentScreen === 3 && (
                <div className="space-y-4">
                  <p className="text-xs text-[#736E6A]">
                    Pode marcar mais de uma opção se desejar:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      'Dificuldade para emagrecer',
                      'Diabetes ou pré-diabetes',
                      'Tireoide',
                      'Hormônios',
                      'Menopausa ou climatério',
                      'Cansaço',
                      'Queda de cabelo',
                      'Colesterol',
                      'Gordura no fígado',
                      'Acompanhamento de rotina',
                      'Ainda não sei dizer',
                    ].map((m) => {
                      const isSelected = motivos.includes(m);
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() => toggleMotivo(m)}
                          className={`p-2.5 rounded-xl border text-xs text-left font-medium transition-all flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? 'bg-[#0F3A45] text-white border-[#0F3A45] font-bold shadow-xs'
                              : 'bg-white text-[#4A4746] border-[#E0DFDA] hover:bg-[#F3F2EE]'
                          }`}
                        >
                          <span>{m}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-3">
                    <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                      Com suas palavras:
                    </label>
                    <p className="text-[11px] text-[#736E6A] mb-2">
                      O que for importante a Dra. Carolina saber antes de te ver.
                    </p>
                    <textarea
                      rows={4}
                      value={motivoComSuasPalavras}
                      onChange={(e) => setMotivoComSuasPalavras(e.target.value)}
                      placeholder="Descreva o que está sentindo e o que te incomoda mais..."
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs resize-none"
                    />
                  </div>
                </div>
              )}

              {/* TELA 5: Doenças diagnosticadas */}
              {currentScreen === 4 && (
                <div className="space-y-4">
                  <p className="text-xs text-[#736E6A]">
                    Selecione as condições que você já tem diagnóstico confirmado:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      'Hipotireoidismo',
                      'Hipertireoidismo',
                      'Diabetes tipo 2',
                      'Pré-diabetes',
                      'Obesidade',
                      'Hipertensão',
                      'Colesterol alto',
                      'Gordura no fígado',
                      'Ovário policístico',
                      'Osteoporose',
                      'Nenhuma',
                    ].map((d) => {
                      const isSelected = doencas.includes(d);
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => toggleDoenca(d)}
                          className={`p-2.5 rounded-xl border text-xs text-left font-medium transition-all flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? 'bg-[#0F3A45] text-white border-[#0F3A45] font-bold shadow-xs'
                              : 'bg-white text-[#4A4746] border-[#E0DFDA] hover:bg-[#F3F2EE]'
                          }`}
                        >
                          <span>{d}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2">
                    <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                      Outras doenças ou diagnósticos:
                    </label>
                    <input
                      type="text"
                      value={doencasOutras}
                      onChange={(e) => setDoencasOutras(e.target.value)}
                      placeholder="Ex: Gastrite crônica, apneia do sono, enxaqueca..."
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                    />
                  </div>
                </div>
              )}

              {/* TELA 6: Histórico familiar */}
              {currentScreen === 5 && (
                <div className="space-y-4">
                  <p className="text-xs text-[#736E6A]">
                    Considere pais, irmãos, avós e tios de primeiro grau:
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {[
                      'Diabetes',
                      'Obesidade',
                      'Tireoide',
                      'Hipertensão',
                      'Colesterol alto',
                      'Infarto ou AVC',
                      'Câncer',
                      'Osteoporose',
                      'Não sei',
                      'Nada disso',
                    ].map((item) => {
                      const isSelected = historicoFamiliar.includes(item);
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => toggleFamiliar(item)}
                          className={`p-2.5 rounded-xl border text-xs text-left font-medium transition-all flex items-center justify-between cursor-pointer ${
                            isSelected
                              ? 'bg-[#0F3A45] text-white border-[#0F3A45] font-bold shadow-xs'
                              : 'bg-white text-[#4A4746] border-[#E0DFDA] hover:bg-[#F3F2EE]'
                          }`}
                        >
                          <span>{item}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                        </button>
                      );
                    })}
                  </div>

                  <div className="pt-2">
                    <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                      Quer detalhar quem na família tem?
                    </label>
                    <textarea
                      rows={3}
                      value={historicoDetalhes}
                      onChange={(e) => setHistoricoDetalhes(e.target.value)}
                      placeholder="Ex: Mãe teve hipotireoidismo, pai infartou aos 58 anos..."
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs resize-none"
                    />
                  </div>
                </div>
              )}

              {/* TELA 7: Medicamentos e suplementos */}
              {currentScreen === 6 && (
                <div className="space-y-4">
                  <p className="text-xs text-[#736E6A]">
                    Vale qualquer remédio contínuo, vitamina e suplemento que esteja tomando.
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['Sim', 'Não'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setUsaMedicamentos(opt)}
                        className={`py-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          usaMedicamentos === opt
                            ? 'bg-[#0F3A45] text-white border-[#0F3A45] shadow-xs'
                            : 'bg-white text-[#736E6A] border-[#E0DFDA] hover:bg-[#F3F2EE]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  {usaMedicamentos === 'Sim' && (
                    <div className="space-y-4 pt-2 animate-in fade-in">
                      <div>
                        <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                          Quais você usa?
                        </label>
                        <p className="text-[11px] text-[#736E6A] mb-2">
                          Informe um por linha com a dosagem e horário, se souber.
                        </p>
                        <textarea
                          rows={4}
                          value={medicamentosQuais}
                          onChange={(e) => setMedicamentosQuais(e.target.value)}
                          placeholder="Ex:&#10;Puran T4 50mcg em jejum&#10;Vitamina D 2000 UI após almoço&#10;Anticoncepcional à noite"
                          className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs font-mono text-xs leading-relaxed"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#4A4746] mb-1.5 font-jakarta">
                          Ou fotografe as caixas / receita:
                        </label>
                        <input
                          ref={medFileInputRef}
                          type="file"
                          accept="image/*,.pdf"
                          className="hidden"
                          onChange={(e) => {
                            if (e.target.files && e.target.files[0]) {
                              setMedicamentosFotos((prev) => [...prev, e.target.files![0].name]);
                            }
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => medFileInputRef.current?.click()}
                          className="w-full p-4 border-2 border-dashed border-[#E0DFDA] rounded-2xl bg-white hover:border-[#0F3A45] hover:bg-[#F3F2EE] transition-all flex items-center justify-center gap-2.5 text-xs text-[#736E6A] cursor-pointer"
                        >
                          <Camera className="w-5 h-5 text-[#0F3A45]" />
                          <span>Tirar foto ou anexar caixas/receita</span>
                        </button>
                        {medicamentosFotos.length > 0 && (
                          <div className="mt-2 space-y-1">
                            {medicamentosFotos.map((f, i) => (
                              <div key={i} className="text-xs bg-[#E8F1EC] text-[#2D6A4F] px-3 py-1.5 rounded-lg flex items-center justify-between">
                                <span className="truncate">{f}</span>
                                <Check className="w-3.5 h-3.5" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TELA 8: Reposição hormonal e remédios para emagrecer */}
              {currentScreen === 7 && (
                <div className="space-y-6">
                  {/* Pergunta 1 */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold text-[#4A4746] font-jakarta">
                      1. Já fez reposição hormonal?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(['Nunca fiz', 'Já fiz', 'Faço atualmente'] as const).map((r) => (
                        <button
                          key={r}
                          type="button"
                          onClick={() => setReposicaoHormonal(r)}
                          className={`py-2 px-3 text-xs font-medium rounded-xl border text-center transition-all cursor-pointer ${
                            reposicaoHormonal === r
                              ? 'bg-[#0F3A45] text-white border-[#0F3A45] shadow-xs font-bold'
                              : 'bg-white text-[#736E6A] border-[#E0DFDA] hover:bg-[#F3F2EE]'
                          }`}
                        >
                          {r}
                        </button>
                      ))}
                    </div>

                    {reposicaoHormonal === 'Já fiz' && (
                      <div className="pt-2 animate-in fade-in">
                        <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                          Qual e por quanto tempo?
                        </label>
                        <input
                          type="text"
                          value={reposicaoJaFizQual}
                          onChange={(e) => setReposicaoJaFizQual(e.target.value)}
                          placeholder="Ex: Progesterona bioidêntica por 6 meses"
                          className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                        />
                      </div>
                    )}

                    {reposicaoHormonal === 'Faço atualmente' && (
                      <div className="pt-2 animate-in fade-in">
                        <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                          Qual hormônio usa atualmente?
                        </label>
                        <input
                          type="text"
                          value={reposicaoAtualQual}
                          onChange={(e) => setReposicaoAtualQual(e.target.value)}
                          placeholder="Ex: Estradiol gel 1 pump + Utrogestan 100mg"
                          className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                        />
                      </div>
                    )}
                  </div>

                  {/* Pergunta 2 */}
                  <div className="space-y-2 pt-2 border-t border-[#E0DFDA]">
                    <label className="block text-xs font-bold text-[#4A4746] font-jakarta">
                      2. E medicamentos para emagrecer?
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(['Nunca usei', 'Já usei', 'Uso atualmente'] as const).map((u) => (
                        <button
                          key={u}
                          type="button"
                          onClick={() => setRemediosEmagrecer(u)}
                          className={`py-2 px-3 text-xs font-medium rounded-xl border text-center transition-all cursor-pointer ${
                            remediosEmagrecer === u
                              ? 'bg-[#0F3A45] text-white border-[#0F3A45] shadow-xs font-bold'
                              : 'bg-white text-[#736E6A] border-[#E0DFDA] hover:bg-[#F3F2EE]'
                          }`}
                        >
                          {u}
                        </button>
                      ))}
                    </div>

                    {remediosEmagrecer === 'Já usei' && (
                      <div className="pt-2 animate-in fade-in">
                        <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                          Quais já usou no passado?
                        </label>
                        <input
                          type="text"
                          value={remediosJaUseiQuais}
                          onChange={(e) => setRemediosJaUseiQuais(e.target.value)}
                          placeholder="Ex: Ozempic, Saxenda, Sibutramina, Mounjaro..."
                          className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                        />
                      </div>
                    )}

                    {remediosEmagrecer === 'Uso atualmente' && (
                      <div className="pt-2 animate-in fade-in">
                        <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                          Qual medicamento usa atualmente e a dose?
                        </label>
                        <input
                          type="text"
                          value={remediosAtualQual}
                          onChange={(e) => setRemediosAtualQual(e.target.value)}
                          placeholder="Ex: Ozempic 0.5mg semanal"
                          className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TELA 9: Sintomas atuais (Matriz Não / Às vezes / Sempre) */}
              {currentScreen === 8 && (
                <div className="space-y-4">
                  <p className="text-xs text-[#736E6A]">
                    Marque a intensidade para cada sintoma. Deixe em branco se não se aplicar:
                  </p>

                  <div className="bg-white rounded-2xl border border-[#E0DFDA] overflow-hidden shadow-xs divide-y divide-[#EBEAE5]">
                    {SINTOMAS_LIST.map((sintoma) => {
                      const val = sintomasMatriz[sintoma] || 'Não';
                      return (
                        <div key={sintoma} className="p-3 flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#4A4746] leading-tight">
                            {sintoma}
                          </span>
                          <div className="flex items-center gap-1 shrink-0">
                            {(['Não', 'Às vezes', 'Sempre'] as const).map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() => setSintomaFrequencia(sintoma, opt)}
                                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                                  val === opt
                                    ? opt === 'Sempre'
                                      ? 'bg-[#E07A5F] text-white shadow-xs'
                                      : opt === 'Às vezes'
                                      ? 'bg-[#0F3A45] text-white shadow-xs'
                                      : 'bg-[#D5D3CC] text-[#4A4746]'
                                    : 'bg-[#F7F6F2] text-[#736E6A] hover:bg-[#EBEAE5]'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* TELA 10: Energia e sono */}
              {currentScreen === 9 && (
                <div className="space-y-6">
                  {/* Escala 1: Energia */}
                  <div className="space-y-2 bg-white p-4 rounded-2xl border border-[#E0DFDA] shadow-xs">
                    <label className="block text-xs font-bold text-[#4A4746] font-jakarta">
                      Como avalia sua energia no dia a dia?
                    </label>
                    <div className="flex items-center justify-between text-[11px] text-[#736E6A] pt-1">
                      <span>1: Acordo já cansado</span>
                      <span>5: Energia o dia todo</span>
                    </div>
                    <div className="grid grid-cols-5 gap-2 pt-1">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setEnergia(lvl)}
                          className={`py-3 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                            energia === lvl
                              ? 'bg-[#0F3A45] text-white border-[#0F3A45] shadow-xs'
                              : 'bg-[#F7F6F2] text-[#736E6A] border-[#E0DFDA] hover:bg-[#EBEAE5]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Escala 2: Sono */}
                  <div className="space-y-2 bg-white p-4 rounded-2xl border border-[#E0DFDA] shadow-xs">
                    <label className="block text-xs font-bold text-[#4A4746] font-jakarta">
                      E seu sono?
                    </label>
                    <div className="flex items-center justify-between text-[11px] text-[#736E6A] pt-1">
                      <span>1: Durmo muito mal</span>
                      <span>5: Durmo muito bem</span>
                    </div>
                    <div className="grid grid-cols-5 gap-2 pt-1">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setSono(lvl)}
                          className={`py-3 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                            sono === lvl
                              ? 'bg-[#0F3A45] text-white border-[#0F3A45] shadow-xs'
                              : 'bg-[#F7F6F2] text-[#736E6A] border-[#E0DFDA] hover:bg-[#EBEAE5]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Texto livre sono */}
                  <div>
                    <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                      Algo sobre seu sono que queira contar?
                    </label>
                    <p className="text-[11px] text-[#736E6A] mb-2">
                      Ex: Demora para pegar no sono, acorda de madrugada, ronco, sono não restaurador...
                    </p>
                    <textarea
                      rows={3}
                      value={sonoDetalhes}
                      onChange={(e) => setSonoDetalhes(e.target.value)}
                      placeholder="Descreva como é a sua noite de sono..."
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs resize-none"
                    />
                  </div>
                </div>
              )}

              {/* TELA 11: Alimentação */}
              {currentScreen === 10 && (
                <div className="space-y-6">
                  {/* Escala 1: Organização */}
                  <div className="space-y-2 bg-white p-4 rounded-2xl border border-[#E0DFDA] shadow-xs">
                    <label className="block text-xs font-bold text-[#4A4746] font-jakarta">
                      Como é sua alimentação?
                    </label>
                    <div className="flex items-center justify-between text-[11px] text-[#736E6A] pt-1">
                      <span>1: Bem desorganizada</span>
                      <span>5: Bem organizada</span>
                    </div>
                    <div className="grid grid-cols-5 gap-2 pt-1">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setAlimentacaoOrganizacao(lvl)}
                          className={`py-3 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                            alimentacaoOrganizacao === lvl
                              ? 'bg-[#0F3A45] text-white border-[#0F3A45] shadow-xs'
                              : 'bg-[#F7F6F2] text-[#736E6A] border-[#E0DFDA] hover:bg-[#EBEAE5]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Escala 2: Proteínas */}
                  <div className="space-y-2 bg-white p-4 rounded-2xl border border-[#E0DFDA] shadow-xs">
                    <label className="block text-xs font-bold text-[#4A4746] font-jakarta">
                      E seu consumo de proteínas?
                    </label>
                    <div className="flex items-center justify-between text-[11px] text-[#736E6A] pt-1">
                      <span>1: Como muito pouco</span>
                      <span>5: Em todas refeições</span>
                    </div>
                    <div className="grid grid-cols-5 gap-2 pt-1">
                      {[1, 2, 3, 4, 5].map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setProteinaConsumo(lvl)}
                          className={`py-3 rounded-xl border text-sm font-bold transition-all cursor-pointer ${
                            proteinaConsumo === lvl
                              ? 'bg-[#0F3A45] text-white border-[#0F3A45] shadow-xs'
                              : 'bg-[#F7F6F2] text-[#736E6A] border-[#E0DFDA] hover:bg-[#EBEAE5]'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Texto livre dias */}
                  <div>
                    <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                      Quer contar como são seus dias?
                    </label>
                    <p className="text-[11px] text-[#736E6A] mb-2">
                      Horários das refeições, o que costuma comer, o que foge do controle.
                    </p>
                    <textarea
                      rows={4}
                      value={alimentacaoDias}
                      onChange={(e) => setAlimentacaoDias(e.target.value)}
                      placeholder="Conte um pouco da sua rotina alimentar de segunda a domingo..."
                      className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs resize-none"
                    />
                  </div>
                </div>
              )}

              {/* TELA 12: Atividade física */}
              {currentScreen === 11 && (
                <div className="space-y-4">
                  <label className="block text-xs font-bold text-[#4A4746] font-jakarta">
                    Pratica atividade física?
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(['Sim', 'Não', 'Já pratiquei, parei'] as const).map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setAtividadeFisica(opt)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-medium transition-all text-center cursor-pointer ${
                          atividadeFisica === opt
                            ? 'bg-[#0F3A45] text-white border-[#0F3A45] font-bold shadow-xs'
                            : 'bg-white text-[#736E6A] border-[#E0DFDA] hover:bg-[#F3F2EE]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>

                  {atividadeFisica === 'Sim' && (
                    <div className="space-y-4 pt-3 border-t border-[#E0DFDA] animate-in fade-in">
                      <div>
                        <label className="block text-xs font-bold text-[#4A4746] mb-1.5 font-jakarta">
                          Com que frequência?
                        </label>
                        <div className="space-y-2">
                          {[
                            '1 a 2 vezes por semana',
                            '3 a 4 vezes por semana',
                            '5 ou mais vezes por semana',
                          ].map((freq) => (
                            <button
                              key={freq}
                              type="button"
                              onClick={() => setAtividadeFrequencia(freq as any)}
                              className={`w-full text-left p-3 rounded-xl border text-xs font-medium transition-all flex items-center justify-between cursor-pointer ${
                                atividadeFrequencia === freq
                                  ? 'bg-[#0F3A45] text-white border-[#0F3A45] font-bold shadow-xs'
                                  : 'bg-white text-[#4A4746] border-[#E0DFDA] hover:bg-[#F3F2EE]'
                              }`}
                            >
                              <span>{freq}</span>
                              {atividadeFrequencia === freq && <Check className="w-4 h-4 text-white" />}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-[#4A4746] mb-1 font-jakarta">
                          Que tipo?
                        </label>
                        <p className="text-[11px] text-[#736E6A] mb-2">
                          Ex: Musculação, caminhada, pilates, corrida, natação...
                        </p>
                        <input
                          type="text"
                          value={atividadeTipo}
                          onChange={(e) => setAtividadeTipo(e.target.value)}
                          placeholder="Tipos de exercícios praticados"
                          className="w-full px-3.5 py-2.5 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* TELA 13: Exames recentes */}
              {currentScreen === 12 && (
                <div className="space-y-4">
                  <label className="block text-xs font-bold text-[#4A4746] font-jakarta">
                    Tem exames recentes?
                  </label>
                  <div className="space-y-2">
                    {[
                      'Sim, tenho aqui',
                      'Tenho, mas levo no dia',
                      'Não tenho',
                    ].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setExamesRecentes(opt as any)}
                        className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all flex items-center justify-between cursor-pointer ${
                          examesRecentes === opt
                            ? 'bg-[#0F3A45] text-white border-[#0F3A45] font-bold shadow-xs'
                            : 'bg-white text-[#4A4746] border-[#E0DFDA] hover:bg-[#F3F2EE]'
                        }`}
                      >
                        <span>{opt}</span>
                        {examesRecentes === opt && <Check className="w-4 h-4 text-white" />}
                      </button>
                    ))}
                  </div>

                  {examesRecentes === 'Sim, tenho aqui' && (
                    <div className="pt-3 border-t border-[#E0DFDA] space-y-3 animate-in fade-in">
                      <label className="block text-xs font-bold text-[#4A4746] font-jakarta">
                        Anexar exames (PDF ou fotos)
                      </label>
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/*,.pdf"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files) {
                            const newFiles = Array.from(e.target.files).map((f) => f.name);
                            setExamesArquivos((prev) => [...prev, ...newFiles]);
                          }
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full p-5 border-2 border-dashed border-[#E0DFDA] rounded-2xl bg-white hover:border-[#0F3A45] hover:bg-[#F3F2EE] transition-all flex flex-col items-center justify-center gap-2 text-xs text-[#736E6A] cursor-pointer"
                      >
                        <Upload className="w-6 h-6 text-[#0F3A45]" />
                        <span className="font-bold text-[#0F3A45]">Toque para selecionar arquivos</span>
                        <span className="text-[11px] text-[#736E6A]">Hemograma, ultrassom, receitas, PDF ou fotos</span>
                      </button>

                      {examesArquivos.length > 0 && (
                        <div className="space-y-1.5 pt-1">
                          {examesArquivos.map((file, idx) => (
                            <div
                              key={idx}
                              className="px-3.5 py-2 rounded-xl bg-white border border-[#E0DFDA] text-xs flex items-center justify-between"
                            >
                              <span className="font-medium text-[#4A4746] truncate">{file}</span>
                              <button
                                type="button"
                                onClick={() => setExamesArquivos(examesArquivos.filter((_, i) => i !== idx))}
                                className="text-red-500 hover:text-red-700 text-xs ml-2 cursor-pointer"
                              >
                                Remover
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* TELA 14: Prioridade para a consulta */}
              {currentScreen === 13 && (
                <div className="space-y-5">
                  <div className="bg-[#F3F2EE] p-4 rounded-2xl border border-[#E0DFDA] space-y-2">
                    <label className="block text-xs font-bold text-[#4A4746] font-jakarta">
                      Se pudesse resolver uma coisa na sua saúde agora, seria:
                    </label>
                    <p className="text-[11px] text-[#736E6A]">
                      Esta é a resposta mais importante para a Dra. Carolina priorizar na sua primeira consulta.
                    </p>
                    <textarea
                      rows={5}
                      value={prioridadeConsulta}
                      onChange={(e) => setPrioridadeConsulta(e.target.value)}
                      placeholder="Conte com suas palavras o que mais te incomoda ou o que mais deseja alcançar..."
                      className="w-full px-3.5 py-3 bg-white border border-[#E0DFDA] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] shadow-xs resize-none leading-relaxed"
                    />
                  </div>

                  {/* LGPD Consent Checkbox */}
                  <div className="bg-white p-4 rounded-2xl border border-[#E0DFDA] space-y-2 shadow-xs">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={lgpdAceite}
                        onChange={(e) => {
                          setLgpdAceite(e.target.checked);
                          if (e.target.checked) setLgpdError(false);
                        }}
                        className="mt-0.5 w-4 h-4 rounded text-[#0F3A45] focus:ring-[#0F3A45] cursor-pointer"
                      />
                      <span className="text-xs text-[#736E6A] leading-relaxed">
                        Concordo com o compartilhamento seguro e confidencial destas informações exclusivamente com o consultório da <strong>Dra. Carolina Ritzmann Ziliotto</strong> para fins de atendimento médico (LGPD Art. 11, II, f).
                      </span>
                    </label>
                    {lgpdError && (
                      <div className="text-xs text-red-600 font-bold flex items-center gap-1.5 animate-in fade-in">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>Por favor, marque o termo de consentimento acima para enviar.</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Navigation Buttons */}
        {!isSubmitted && (
          <div className="bg-white border-t border-[#E0DFDA] px-5 py-3.5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentScreen === 0 || isSubmitting}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                currentScreen === 0
                  ? 'opacity-40 text-[#736E6A] border-[#E0DFDA] cursor-not-allowed'
                  : 'text-[#0F3A45] border-[#E0DFDA] hover:bg-[#F3F2EE] cursor-pointer'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              disabled={isSubmitting}
              className="flex-1 py-3 bg-[#0F3A45] hover:bg-[#0A2E36] text-white rounded-xl text-xs sm:text-sm font-bold transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  <span>Enviando dados seguros...</span>
                </>
              ) : currentScreen === 13 ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>Concluir e Enviar Pré-Consulta</span>
                </>
              ) : (
                <>
                  <span>Continuar</span>
                  <ChevronRight className="w-4 h-4 text-white" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
