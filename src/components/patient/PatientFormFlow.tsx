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
  AlertCircle
} from 'lucide-react';
import { Doctor } from '../../types/patient';
import { DoctorBrandHeader } from './DoctorBrandHeader';

interface PatientFormFlowProps {
  doctor: Doctor;
  onClose: () => void;
  onSubmitSuccess: (data: any) => void;
}

// 7 Approved Etapas from Dr. Rodrigo Ziliotto Prototype
const STAGES = [
  'Você e a consulta',
  'Sua saúde',
  'Medicamentos e tratamentos',
  'Sintomas, energia e sono',
  'Alimentação',
  'Hábitos e atividade física',
  'Exames e envio',
];

// Mapping of the 18 Screens to their respective Etapa
const SCREEN_STAGE_MAP = [
  0, 0, 0, 0, // Telas 0, 1, 2, 3: Você e a consulta
  1, 1, 1,    // Telas 4, 5, 6: Sua saúde
  2, 2, 2,    // Telas 7, 8, 9: Medicamentos e tratamentos
  3, 3,       // Telas 10, 11: Sintomas, energia e sono
  4, 4,       // Telas 12, 13: Alimentação
  5, 5,       // Telas 14, 15: Hábitos e atividade física
  6, 6,       // Telas 16, 17: Exames e envio
];

export const PatientFormFlow: React.FC<PatientFormFlowProps> = ({
  doctor,
  onClose,
  onSubmitSuccess,
}) => {
  // Screen index: 0 to 17, plus submission states
  const [currentScreen, setCurrentScreen] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [lgpdError, setLgpdError] = useState<boolean>(false);

  // Scroll ref to scroll content to top on screen change
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [currentScreen]);

  // Form State Values - Abre VAZIO por padrão
  // Screen 0: Sobre você
  const [nome, setNome] = useState('');
  const [nascimento, setNascimento] = useState('');
  const [sexo, setSexo] = useState<'Feminino' | 'Masculino' | ''>('');

  // Screen 1: Celular, cidade e profissão
  const [celular, setCelular] = useState('');
  const [cidade, setCidade] = useState('');
  const [uf, setUf] = useState('');
  const [profissao, setProfissao] = useState('');

  // Screen 2: O que você busca com a consulta?
  const [objetivos, setObjetivos] = useState<string[]>([]);
  const [objetivosOutro, setObjetivosOutro] = useState('');

  // Screen 3: Se pudesse resolver uma coisa...
  const [resolver, setResolver] = useState('');

  // Screen 4: Diagnósticos conhecidos
  const [diagnosticos, setDiagnosticos] = useState<string[]>([]);
  const [diagnosticosOutra, setDiagnosticosOutra] = useState('');

  // Screen 5: Alergia e cirurgias
  const [alergiaMed, setAlergiaMed] = useState<'Não' | 'Sim' | ''>('');
  const [alergiaMedQual, setAlergiaMedQual] = useState('');
  const [cirurgia, setCirurgia] = useState<'Não' | 'Sim' | ''>('');

  // Screen 6: Histórico familiar
  const [historicoFamiliar, setHistoricoFamiliar] = useState<string[]>([]);
  const [historicoFamiliarOutra, setHistoricoFamiliarOutra] = useState('');

  // Screen 7: Medicamentos atuais
  const [usaMedicamentos, setUsaMedicamentos] = useState<'Não' | 'Sim' | ''>('');
  const [medicamentosQuais, setMedicamentosQuais] = useState('');
  const [medicamentosFotos, setMedicamentosFotos] = useState<string[]>([]);

  // Screen 8: Suplementos e emagrecimento
  const [suplementos, setSuplementos] = useState<'Não' | 'Sim' | ''>('');
  const [suplementosQuais, setSuplementosQuais] = useState('');
  const [remedioEmagrecer, setRemedioEmagrecer] = useState<'Não' | 'Sim' | ''>('');
  const [remedioEmagrecerQual, setRemedioEmagrecerQual] = useState('');

  // Screen 9: Reposição hormonal
  const [reposicao, setReposicao] = useState<string>('');
  const [reposicaoQual, setReposicaoQual] = useState('');

  // Screen 10: Sintomas frequentes
  const [sintomas, setSintomas] = useState<string[]>([]);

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

  // Screen 11: Energia e sono (Scales 1-5)
  const [energia, setEnergia] = useState<number | null>(null);
  const [sono, setSono] = useState<number | null>(null);

  // Screen 12: Restrição alimentar e intestino
  const [restricao, setRestricao] = useState<'Não' | 'Sim' | ''>('');
  const [restricaoQual, setRestricaoQual] = useState('');
  const [intestino, setIntestino] = useState<string>('');

  // Screen 13: Proteína e água
  const [proteina, setProteina] = useState<string>('');
  const [agua, setAgua] = useState<string>('');

  // Screen 14: Hábitos (álcool e fumo)
  const [alcool, setAlcool] = useState<string>('');
  const [fuma, setFuma] = useState<'Não' | 'Sim' | ''>('');

  // Screen 15: Atividade física
  const [atividade, setAtividade] = useState<'Não' | 'Sim' | ''>('');
  const [atividadeFreq, setAtividadeFreq] = useState<string>('');
  const [atividadeTipos, setAtividadeTipos] = useState<string[]>([]);
  const [atividadeTiposOutra, setAtividadeTiposOutra] = useState('');

  // Screen 16: Exames recentes
  const [exames, setExames] = useState<'Não' | 'Sim' | ''>('');
  const [examesArquivos, setExamesArquivos] = useState<string[]>([]);

  // Screen 17: Para encerrar
  const [comoConheceu, setComoConheceu] = useState<string[]>([]);
  const [comoConheceuOutro, setComoConheceuOutro] = useState('');
  const [lgpdAceite, setLgpdAceite] = useState<boolean>(false);

  // Current stage index (0 to 6)
  const currentStage = SCREEN_STAGE_MAP[currentScreen] ?? 0;

  // Handle Multi-choice Chips toggle
  const toggleChip = (
    list: string[],
    setList: React.Dispatch<React.SetStateAction<string[]>>,
    value: string,
    exclusiveValues: string[] = []
  ) => {
    if (exclusiveValues.includes(value)) {
      if (list.includes(value)) {
        setList([]);
      } else {
        setList([value]);
      }
      return;
    }

    // If regular chip clicked, remove any active exclusive values
    const cleaned = list.filter((item) => !exclusiveValues.includes(item));
    if (cleaned.includes(value)) {
      setList(cleaned.filter((item) => item !== value));
    } else {
      setList([...cleaned, value]);
    }
  };

  // Quick action: Load Demo Data
  const loadDemoData = () => {
    setNome('Marina Exemplo');
    setNascimento('14/03/1979');
    setSexo('Feminino');
    setCelular('(44) 99812-3456');
    setCidade('Umuarama');
    setUf('PR');
    setProfissao('Professora');
    setObjetivos(['Mais energia e disposição', 'Emagrecer', 'Outro']);
    setObjetivosOutro('Dormir melhor');
    setResolver(
      'Ter disposição para trabalhar e cuidar da casa sem me sentir cansada à tarde.'
    );
    setDiagnosticos(['Colesterol alto', 'Hipotireoidismo']);
    setAlergiaMed('Sim');
    setAlergiaMedQual('Dipirona');
    setCirurgia('Não');
    setHistoricoFamiliar(['Diabetes', 'Infarto ou AVC']);
    setUsaMedicamentos('Sim');
    setMedicamentosQuais('Levotiroxina 50 mcg, 1 vez ao dia');
    setSuplementos('Sim');
    setSuplementosQuais('Vitamina D');
    setRemedioEmagrecer('Não');
    setReposicao('Faço atualmente');
    setReposicaoQual('Estradiol em gel');
    setSintomas(['Inchaço', 'Queda de cabelo', 'Dificuldade de concentração']);
    setEnergia(2);
    setSono(3);
    setRestricao('Sim');
    setRestricaoQual('Lactose');
    setIntestino('A cada 2 ou 3 dias');
    setProteina('1 ou 2 vezes por dia');
    setAgua('De 1 a 2 litros');
    setAlcool('Ocasionalmente');
    setFuma('Não');
    setAtividade('Sim');
    setAtividadeFreq('1 a 2');
    setAtividadeTipos(['Caminhada', 'Pilates ou yoga']);
    setExames('Sim');
    setComoConheceu(['Indicação']);
    setLgpdAceite(true);
    setLgpdError(false);
  };

  // Quick action: Clear
  const resetForm = () => {
    setNome('');
    setNascimento('');
    setSexo('');
    setCelular('');
    setCidade('');
    setUf('');
    setProfissao('');
    setObjetivos([]);
    setObjetivosOutro('');
    setResolver('');
    setDiagnosticos([]);
    setDiagnosticosOutra('');
    setAlergiaMed('');
    setAlergiaMedQual('');
    setCirurgia('');
    setHistoricoFamiliar([]);
    setHistoricoFamiliarOutra('');
    setUsaMedicamentos('');
    setMedicamentosQuais('');
    setMedicamentosFotos([]);
    setSuplementos('');
    setSuplementosQuais('');
    setRemedioEmagrecer('');
    setRemedioEmagrecerQual('');
    setReposicao('');
    setReposicaoQual('');
    setSintomas([]);
    setEnergia(null);
    setSono(null);
    setRestricao('');
    setRestricaoQual('');
    setIntestino('');
    setProteina('');
    setAgua('');
    setAlcool('');
    setFuma('');
    setAtividade('');
    setAtividadeFreq('');
    setAtividadeTipos([]);
    setAtividadeTiposOutra('');
    setExames('');
    setExamesArquivos([]);
    setComoConheceu([]);
    setComoConheceuOutro('');
    setLgpdAceite(false);
    setLgpdError(false);
    setCurrentScreen(0);
    setIsSubmitted(false);
    setIsSubmitting(false);
  };

  const handleNext = () => {
    if (currentScreen === 17) {
      if (!lgpdAceite) {
        setLgpdError(true);
        return;
      }
      setLgpdError(false);
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setIsSubmitted(true);
      }, 1200);
    } else {
      setCurrentScreen((prev) => Math.min(prev + 1, 17));
    }
  };

  const handleBack = () => {
    if (currentScreen > 0) {
      setCurrentScreen((prev) => prev - 1);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const fileName = e.target.files[0].name;
      if (currentScreen === 7) {
        setMedicamentosFotos((prev) => [...prev, fileName]);
      } else if (currentScreen === 16) {
        setExamesArquivos((prev) => [...prev, fileName]);
      }
    }
  };

  const handleFinishAndReturn = () => {
    onSubmitSuccess({
      name: nome || 'Marina Exemplo',
      cpf: '***.812.345-**',
      primaryGoal: resolver || 'Melhorar disposição no dia a dia',
      selectedSymptoms: sintomas,
      doctor: doctor.name,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0A161A]/80 backdrop-blur-sm flex flex-col items-center justify-center p-2 sm:p-4 overflow-y-auto">
      {/* SIMULATOR TOP CONTROL BAR */}
      <div className="w-full max-w-4xl bg-[#14272D] text-white rounded-2xl px-4 py-2.5 mb-3 flex flex-wrap items-center justify-between gap-3 shadow-xl border border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#0F3A45] border border-white/20 flex items-center justify-center p-1 shrink-0">
            <img
              src="/assets/aistudio/1_363af023.png"
              alt="Dr. Rodrigo Ziliotto"
              className="w-5 h-5 object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm tracking-tight text-white font-jakarta">
                Simulador de Pré-consulta
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#7B4A37]/30 text-[#C99B89] font-medium border border-[#7B4A37]/40">
                Dr. Rodrigo Ziliotto
              </span>
            </div>
            <p className="text-[11px] text-[#9DB2A9]">
              Nutrologia · 7 Etapas (18 telas) · Sem tela de revisão
            </p>
          </div>
        </div>

        {/* Quick jump to Etapas */}
        <div className="hidden lg:flex items-center gap-1 text-xs">
          <span className="text-[#9DB2A9] mr-1">Ir para:</span>
          {STAGES.map((stg, idx) => {
            // Find first screen for stage
            const firstScreen = SCREEN_STAGE_MAP.indexOf(idx);
            const isCurrent = currentStage === idx;
            return (
              <button
                key={stg}
                type="button"
                onClick={() => {
                  setCurrentScreen(firstScreen);
                  setIsSubmitted(false);
                }}
                className={`w-6 h-6 rounded-md font-bold text-[11px] cursor-pointer transition-all ${
                  isCurrent
                    ? 'bg-[#7B4A37] text-white'
                    : 'bg-white/5 text-[#9DB2A9] hover:bg-white/15 hover:text-white'
                }`}
                title={`Etapa ${idx + 1}: ${stg}`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {/* Utility buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadDemoData}
            title="Preencher com respostas exemplo de demonstração"
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-[#FAF9F5] cursor-pointer transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#C99B89]" />
            <span className="hidden sm:inline">Preencher demonstração</span>
          </button>

          <button
            type="button"
            onClick={resetForm}
            title="Reiniciar formulário"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs text-[#FAF9F5] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-red-500/80 text-white cursor-pointer ml-1"
            title="Fechar simulador"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* VIEWPORT SIMULATOR WRAPPER */}
      <div className="transition-all duration-300 flex flex-col justify-center items-center my-auto w-full max-w-[420px] py-4">
        {/* Device Container */}
        <div className="w-full bg-[#F3F2EE] text-[#172A30] flex flex-col overflow-hidden shadow-2xl transition-all duration-300 h-[844px] min-h-[844px] max-h-[844px] rounded-[36px] border border-[#E0DFDA]">
          {/* Phone Top Notch / Speaker */}
          <div className="h-7 bg-[#0F3A45] flex items-center justify-between px-7 text-white text-[11px] font-semibold select-none shrink-0 border-b border-black/10">
            <span>09:41</span>
            <div className="w-20 h-4 bg-black/40 rounded-full flex items-center justify-center">
              <div className="w-2.5 h-2.5 bg-black/80 rounded-full mr-2"></div>
              <div className="w-1.5 h-1.5 bg-[#4B6B60] rounded-full"></div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[10px]">5G</span>
              <div className="w-4 h-2 border border-white rounded-[2px] p-[1px] flex items-center">
                <div className="w-full h-full bg-white rounded-[1px]"></div>
              </div>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* HEADER: Full header on Tela 0, Compact header on Telas 1 to 17            */}
          {/* ========================================================================= */}
          {!isSubmitted && (
            <>
              <DoctorBrandHeader
                doctor={doctor}
                formTitle="Pré-consulta — Nutrologia"
                subtitle="Queremos conhecer melhor a sua saúde antes da consulta. Preencha com calma as informações."
                isFirstScreen={currentScreen === 0}
              />

              {/* Progress Indicator: 7 Segmented Bars + Stage Name */}
              <div className="bg-[#FAF9F5] border-b border-[#E0DFDA] px-6 py-2.5 shrink-0">
                <div className="flex items-center justify-between text-xs text-[#586870] font-medium mb-1.5">
                  <span className="font-bold text-[#172A30]">
                    Etapa {currentStage + 1} de 7
                  </span>
                  <span>{STAGES[currentStage]}</span>
                </div>
                {/* 7 Segments */}
                <div className="grid grid-cols-7 gap-1.5 h-1.5">
                  {STAGES.map((_, idx) => (
                    <div
                      key={idx}
                      className={`h-full rounded-full transition-all duration-300 ${
                        idx <= currentStage ? 'bg-[#7B4A37]' : 'bg-[#E0DFDA]'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ========================================================================= */}
          {/* SCROLLABLE MAIN CONTENT BODY                                              */}
          {/* ========================================================================= */}
          <div
            ref={scrollContainerRef}
            className="flex-1 overflow-y-auto px-6 py-6 flex flex-col justify-between"
          >
            {/* ----------------------------------------------------------------------- */}
            {/* SUCCESS CONFIRMATION STATE (Tela Enviado)                               */}
            {/* ----------------------------------------------------------------------- */}
            {isSubmitted ? (
              <div className="flex-1 flex flex-col justify-between py-8 text-center">
                <div className="my-auto space-y-5">
                  <div className="w-20 h-20 bg-[#0F3A45] text-white rounded-full flex items-center justify-center mx-auto shadow-lg ring-8 ring-[#0F3A45]/10">
                    <FileCheck className="w-10 h-10 text-white" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold font-jakarta text-[#172A30]">
                      Tudo certo!
                    </h2>
                    <p className="text-base text-[#172A30] max-w-sm mx-auto leading-relaxed">
                      Suas informações foram enviadas ao <strong>Dr. Rodrigo</strong>. Obrigado por responder.
                    </p>
                    <p className="text-sm text-[#586870]">
                      Você já pode fechar esta página.
                    </p>
                  </div>
                </div>

                <div className="pt-6 space-y-4">
                  <button
                    type="button"
                    onClick={handleFinishAndReturn}
                    className="w-full h-14 bg-[#0F3A45] hover:bg-[#1A4550] text-white font-jakarta font-bold text-base rounded-xl cursor-pointer shadow-sm active:scale-[0.99] transition-all"
                  >
                    Concluir e ver ficha no painel
                  </button>

                  <div className="text-center flex items-center justify-center gap-1.5 text-xs text-[#586870]">
                    <span>tecnologia</span>
                    <strong className="text-[#172A30]">O Meu Paciente</strong>
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* ------------------------------------------------------------------- */}
                {/* TELA 0: Sobre você                                                  */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 0 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Sobre você
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    {/* Nome Completo */}
                    <div className="space-y-2">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Qual é seu nome completo?
                      </label>
                      <input
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        placeholder="Seu nome completo"
                        className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30] placeholder-[#586870]/60"
                      />
                    </div>

                    {/* Data de Nascimento */}
                    <div className="space-y-2">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Qual é sua data de nascimento?
                      </label>
                      <input
                        type="text"
                        value={nascimento}
                        onChange={(e) => setNascimento(e.target.value)}
                        placeholder="DD/MM/AAAA"
                        className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                      />
                      {isBirthDateInvalid() && (
                        <div className="mt-1 text-[12px] text-[#8C5D23] flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Data de nascimento com formato ou ano incomum. Você pode continuar ou ajustar.</span>
                        </div>
                      )}
                    </div>

                    {/* Sexo Biológico (pair) */}
                    <div className="space-y-2">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Qual é seu sexo biológico?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['Feminino', 'Masculino'] as const).map((s) => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setSexo(s)}
                            className={`h-[58px] rounded-xl font-medium text-[17px] transition-all cursor-pointer ${
                              sexo === s
                                ? 'bg-[#0F3A45] text-white shadow-xs font-semibold'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {s}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 1: Celular, cidade e profissão                                */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 1 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Celular, cidade e profissão
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    {/* Celular com DDD */}
                    <div className="space-y-2">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Qual é seu celular com DDD?
                      </label>
                      <input
                        type="text"
                        value={celular}
                        onChange={(e) => setCelular(e.target.value)}
                        placeholder="(DDD) 00000-0000"
                        className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                      />
                    </div>

                    {/* Cidade e UF */}
                    <div className="space-y-2">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Em qual cidade você mora?
                      </label>
                      <div className="grid grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={cidade}
                          onChange={(e) => setCidade(e.target.value)}
                          placeholder="Cidade"
                          className="col-span-2 h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                        />
                        <input
                          type="text"
                          value={uf}
                          onChange={(e) => setUf(e.target.value.toUpperCase())}
                          placeholder="UF"
                          maxLength={2}
                          className="col-span-1 h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30] text-center uppercase"
                        />
                      </div>
                    </div>

                    {/* Profissão */}
                    <div className="space-y-2">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Qual é sua profissão ou ocupação?
                      </label>
                      <input
                        type="text"
                        value={profissao}
                        onChange={(e) => setProfissao(e.target.value)}
                        placeholder="Ex.: professora, aposentada"
                        className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                      />
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 2: O que você busca com a consulta?                            */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 2 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        O que você busca com a consulta?
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                      <p className="text-sm text-[#586870] mt-2">
                        Marque todas que se aplicam.
                      </p>
                    </div>

                    {/* Pills Grid */}
                    <div className="flex flex-wrap gap-2.5">
                      {[
                        'Mais energia e disposição',
                        'Emagrecer',
                        'Ganhar massa ou desempenho físico',
                        'Check-up e prevenção',
                        'Envelhecer com saúde',
                        'Questões hormonais',
                        ...(sexo === 'Feminino' ? ['Menopausa'] : []),
                        'Mudar a alimentação',
                        'Outro',
                      ].map((item) => {
                        const isSelected = objetivos.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleChip(objetivos, setObjetivos, item)}
                            className={`min-h-[50px] px-5 py-2.5 rounded-full text-[16px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#0F3A45] text-white shadow-xs'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {isSelected && <Check className="w-4 h-4 shrink-0" />}
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Outro detalhe */}
                    {objetivos.includes('Outro') && (
                      <div className="pt-2 space-y-1.5 animate-fadeIn">
                        <label className="block text-sm font-medium text-[#172A30]">
                          Qual outro objetivo?
                        </label>
                        <input
                          type="text"
                          value={objetivosOutro}
                          onChange={(e) => setObjetivosOutro(e.target.value)}
                          placeholder="Escreva do seu jeito"
                          className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 3: Se pudesse resolver uma coisa na sua saúde...               */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 3 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Se pudesse resolver uma coisa na sua saúde agora, o que seria?
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                      <p className="text-sm text-[#586870] mt-2">
                        Escreva com suas próprias palavras.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <textarea
                        rows={5}
                        value={resolver}
                        onChange={(e) => setResolver(e.target.value)}
                        placeholder="Escreva do seu jeito..."
                        className="w-full p-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30] leading-relaxed resize-none shadow-xs"
                      />
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 4: Diagnósticos conhecidos                                     */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 4 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Você já recebeu diagnóstico de alguma destas condições?
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                      <p className="text-sm text-[#586870] mt-2">
                        Marque todas que se aplicam.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      {[
                        'Diabetes',
                        'Pré-diabetes',
                        'Hipertensão',
                        'Colesterol alto',
                        'Hipotireoidismo',
                        'Gordura no fígado (esteatose)',
                        'Doença cardiovascular',
                        'Doença renal',
                        'Osteoporose',
                        'Artrose',
                        'Depressão ou ansiedade',
                        'Outra',
                        'Nenhuma',
                      ].map((cond) => {
                        const isSelected = diagnosticos.includes(cond);
                        return (
                          <button
                            key={cond}
                            type="button"
                            onClick={() =>
                              toggleChip(diagnosticos, setDiagnosticos, cond, ['Nenhuma'])
                            }
                            className={`min-h-[50px] px-5 py-2.5 rounded-full text-[16px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#0F3A45] text-white shadow-xs'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {isSelected && <Check className="w-4 h-4 shrink-0" />}
                            <span>{cond}</span>
                          </button>
                        );
                      })}
                    </div>

                    {diagnosticos.includes('Outra') && (
                      <div className="pt-2 space-y-1.5 animate-fadeIn">
                        <label className="block text-sm font-medium text-[#172A30]">
                          Qual outra condição?
                        </label>
                        <input
                          type="text"
                          value={diagnosticosOutra}
                          onChange={(e) => setDiagnosticosOutra(e.target.value)}
                          placeholder="Ex.: anemia crônica"
                          className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 5: Alergia e cirurgias                                         */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 5 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Alergia e cirurgias
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    {/* Alergia a medicamento */}
                    <div className="space-y-3">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Tem alergia a algum medicamento?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setAlergiaMed(opt)}
                            className={`h-[58px] rounded-xl font-medium text-[17px] transition-all cursor-pointer ${
                              alergiaMed === opt
                                ? 'bg-[#0F3A45] text-white font-semibold'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>

                      {alergiaMed === 'Sim' && (
                        <div className="pt-2 space-y-1.5 animate-fadeIn">
                          <label className="block text-sm font-medium text-[#172A30]">
                            Qual medicamento?
                          </label>
                          <input
                            type="text"
                            value={alergiaMedQual}
                            onChange={(e) => setAlergiaMedQual(e.target.value)}
                            placeholder="Ex.: Dipirona, Penicilina"
                            className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                          />
                        </div>
                      )}
                    </div>

                    {/* Cirurgia ou internação */}
                    <div className="space-y-3 pt-3">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Já fez alguma cirurgia ou ficou internado(a)?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setCirurgia(opt)}
                            className={`h-[58px] rounded-xl font-medium text-[17px] transition-all cursor-pointer ${
                              cirurgia === opt
                                ? 'bg-[#0F3A45] text-white font-semibold'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 6: Histórico familiar                                          */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 6 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Existe histórico destas condições na sua família?
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                      <p className="text-sm text-[#586870] mt-2">
                        Marque todas que se aplicam.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      {[
                        'Diabetes',
                        'Infarto ou AVC',
                        'Câncer',
                        'Obesidade',
                        'Osteoporose',
                        'Alzheimer ou demência',
                        'Outra',
                        'Nenhuma',
                        'Não sei',
                      ].map((item) => {
                        const isSelected = historicoFamiliar.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() =>
                              toggleChip(historicoFamiliar, setHistoricoFamiliar, item, [
                                'Nenhuma',
                                'Não sei',
                              ])
                            }
                            className={`min-h-[50px] px-5 py-2.5 rounded-full text-[16px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#0F3A45] text-white shadow-xs'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {isSelected && <Check className="w-4 h-4 shrink-0" />}
                            <span>{item}</span>
                          </button>
                        );
                      })}
                    </div>

                    {historicoFamiliar.includes('Outra') && (
                      <div className="pt-2 space-y-1.5 animate-fadeIn">
                        <label className="block text-sm font-medium text-[#172A30]">
                          Qual outra condição familiar?
                        </label>
                        <input
                          type="text"
                          value={historicoFamiliarOutra}
                          onChange={(e) => setHistoricoFamiliarOutra(e.target.value)}
                          placeholder="Ex.: glaucoma"
                          className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 7: Medicamentos atuais                                         */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 7 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Você usa medicamentos atualmente?
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {(['Não', 'Sim'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setUsaMedicamentos(opt)}
                          className={`h-[58px] rounded-xl font-medium text-[17px] transition-all cursor-pointer ${
                            usaMedicamentos === opt
                              ? 'bg-[#0F3A45] text-white font-semibold'
                              : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>

                    {usaMedicamentos === 'Sim' && (
                      <div className="space-y-4 pt-2 animate-fadeIn">
                        <div className="space-y-1.5">
                          <label className="block text-[17px] font-medium text-[#172A30]">
                            Quais medicamentos?
                          </label>
                          <p className="text-sm text-[#586870]">
                            Escreva o nome e a dose, se souber.
                          </p>
                          <textarea
                            rows={3}
                            value={medicamentosQuais}
                            onChange={(e) => setMedicamentosQuais(e.target.value)}
                            placeholder="Ex.: Losartana 50 mg, 1 vez ao dia"
                            className="w-full p-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30] resize-none"
                          />
                        </div>

                        {/* Foto da receita ou das caixas */}
                        <div className="space-y-2 pt-2">
                          <label className="block text-sm font-medium text-[#172A30]">
                            Ou envie uma foto da receita ou das caixas
                          </label>
                          <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                            className="hidden"
                            accept="image/*,.pdf"
                          />
                          <div
                            onClick={() => fileInputRef.current?.click()}
                            className="border-2 border-dashed border-[#0F3A45]/40 hover:border-[#0F3A45] rounded-2xl p-6 text-center bg-white/70 hover:bg-white transition-all cursor-pointer space-y-2"
                          >
                            <Camera className="w-8 h-8 text-[#0F3A45] mx-auto" />
                            <p className="font-semibold text-sm text-[#0F3A45]">
                              Toque para enviar a foto
                            </p>
                            <p className="text-xs text-[#586870]">
                              Foto ou PDF, até 15 MB
                            </p>
                          </div>

                          {medicamentosFotos.length > 0 && (
                            <div className="space-y-1.5 pt-1">
                              {medicamentosFotos.map((fn, i) => (
                                <div
                                  key={i}
                                  className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-[#E0DFDA] text-xs text-[#172A30]"
                                >
                                  <Camera className="w-4 h-4 text-[#4B6B60] shrink-0" />
                                  <span className="truncate flex-1">{fn}</span>
                                  <Check className="w-4 h-4 text-[#4B6B60] shrink-0" />
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 8: Suplementos e emagrecimento                                 */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 8 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Suplementos e emagrecimento
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    {/* Suplementos */}
                    <div className="space-y-3">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Você usa suplementos ou vitaminas?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSuplementos(opt)}
                            className={`h-[58px] rounded-xl font-medium text-[17px] transition-all cursor-pointer ${
                              suplementos === opt
                                ? 'bg-[#0F3A45] text-white font-semibold'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>

                      {suplementos === 'Sim' && (
                        <div className="pt-2 space-y-1.5 animate-fadeIn">
                          <label className="block text-sm font-medium text-[#172A30]">
                            Quais suplementos ou vitaminas?
                          </label>
                          <textarea
                            rows={2}
                            value={suplementosQuais}
                            onChange={(e) => setSuplementosQuais(e.target.value)}
                            placeholder="Ex.: vitamina D, ômega 3, creatina"
                            className="w-full p-3 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30] resize-none"
                          />
                        </div>
                      )}
                    </div>

                    {/* Remédio para emagrecer */}
                    <div className="space-y-3 pt-3">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Usa ou já usou remédio para emagrecer?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setRemedioEmagrecer(opt)}
                            className={`h-[58px] rounded-xl font-medium text-[17px] transition-all cursor-pointer ${
                              remedioEmagrecer === opt
                                ? 'bg-[#0F3A45] text-white font-semibold'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>

                      {remedioEmagrecer === 'Sim' && (
                        <div className="pt-2 space-y-1.5 animate-fadeIn">
                          <label className="block text-sm font-medium text-[#172A30]">
                            Qual remédio?
                          </label>
                          <input
                            type="text"
                            value={remedioEmagrecerQual}
                            onChange={(e) => setRemedioEmagrecerQual(e.target.value)}
                            placeholder="Ex.: Ozempic, Mounjaro, sibutramina"
                            className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 9: Reposição hormonal                                          */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 9 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Já fez reposição hormonal?
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    <div className="space-y-3">
                      {[
                        'Nunca fiz',
                        'Já fiz e parei',
                        'Faço atualmente',
                      ].map((item) => {
                        const isSelected = reposicao === item;
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => setReposicao(item)}
                            className={`w-full min-h-[58px] px-5 py-3 rounded-xl text-left text-[17px] font-medium flex items-center justify-between transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#FBFBF9] border-2 border-[#0F3A45] text-[#0F3A45] font-semibold shadow-xs'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            <span>{item}</span>
                            <div
                              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                isSelected
                                  ? 'border-[#0F3A45] bg-[#0F3A45]'
                                  : 'border-[#7F8C91]'
                              }`}
                            >
                              {isSelected && (
                                <div className="w-2 h-2 rounded-full bg-white" />
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {reposicao === 'Faço atualmente' && (
                      <div className="pt-2 space-y-1.5 animate-fadeIn">
                        <label className="block text-sm font-medium text-[#172A30]">
                          Qual reposição você faz?
                        </label>
                        <input
                          type="text"
                          value={reposicaoQual}
                          onChange={(e) => setReposicaoQual(e.target.value)}
                          placeholder="Ex.: estradiol, testosterona, progesterona"
                          className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 10: Sintomas frequentes                                        */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 10 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Quais destes sintomas você sente com frequência?
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                      <p className="text-sm text-[#586870] mt-2">
                        Marque todas que se aplicam.
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                      {[
                        'Inchaço',
                        'Ganho de peso',
                        'Perda de força',
                        'Queda de cabelo',
                        'Queda de libido',
                        'Ondas de calor ou suor noturno',
                        'Gases ou estufamento',
                        'Refluxo',
                        'Alterações de humor',
                        'Dificuldade de concentração',
                        'Dor nas articulações ou músculos',
                      ].map((sint) => {
                        const isSelected = sintomas.includes(sint);
                        return (
                          <button
                            key={sint}
                            type="button"
                            onClick={() =>
                              toggleChip(sintomas, setSintomas, sint, ['Nenhum destes'])
                            }
                            className={`min-h-[50px] px-5 py-2.5 rounded-full text-[16px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
                              isSelected
                                ? 'bg-[#0F3A45] text-white shadow-xs'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {isSelected && <Check className="w-4 h-4 shrink-0" />}
                            <span>{sint}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Separated Exclusive option */}
                    <div className="pt-2 border-t border-[#E0DFDA]">
                      <button
                        type="button"
                        onClick={() =>
                          toggleChip(sintomas, setSintomas, 'Nenhum destes', [
                            'Nenhum destes',
                          ])
                        }
                        className={`min-h-[50px] px-5 py-2.5 rounded-full text-[16px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
                          sintomas.includes('Nenhum destes')
                            ? 'bg-[#0F3A45] text-white shadow-xs'
                            : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                        }`}
                      >
                        {sintomas.includes('Nenhum destes') && (
                          <Check className="w-4 h-4 shrink-0" />
                        )}
                        <span>Nenhum destes</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 11: Energia e sono (Escalas 1 a 5)                             */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 11 && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Energia e sono
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    {/* Escala 1: Energia no dia a dia */}
                    <div className="space-y-4">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Como você avalia sua energia no dia a dia?
                      </label>

                      {/* 1 to 5 Circles connected by horizontal line */}
                      <div className="relative py-2">
                        <div className="absolute top-1/2 left-6 right-6 h-0.5 bg-[#D5D4CE] -translate-y-1/2 z-0" />
                        <div className="relative z-10 flex items-center justify-between">
                          {[1, 2, 3, 4, 5].map((val) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setEnergia(val)}
                              className={`w-12 h-12 rounded-full font-bold text-lg flex items-center justify-center transition-all cursor-pointer shadow-xs ${
                                energia === val
                                  ? 'bg-[#0F3A45] border-2 border-[#0F3A45] text-white scale-110 shadow-md ring-4 ring-[#0F3A45]/20'
                                  : 'bg-white border-2 border-[#7F8C91] text-[#172A30] hover:border-[#0F3A45]'
                              }`}
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#586870] font-medium px-1">
                        <span>1 Muito baixa</span>
                        <span className="font-bold text-[#0F3A45]">
                          {energia === 1 && 'Muito baixa'}
                          {energia === 2 && 'Baixa'}
                          {energia === 3 && 'Regular'}
                          {energia === 4 && 'Boa'}
                          {energia === 5 && 'Muito boa'}
                        </span>
                        <span>5 Muito boa</span>
                      </div>
                    </div>

                    {/* Escala 2: Qualidade do sono */}
                    <div className="space-y-4 pt-2">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Como você avalia a qualidade do seu sono?
                      </label>

                      <div className="relative py-2">
                        <div className="absolute top-1/2 left-6 right-6 h-0.5 bg-[#D5D4CE] -translate-y-1/2 z-0" />
                        <div className="relative z-10 flex items-center justify-between">
                          {[1, 2, 3, 4, 5].map((val) => (
                            <button
                              key={val}
                              type="button"
                              onClick={() => setSono(val)}
                              className={`w-12 h-12 rounded-full font-bold text-lg flex items-center justify-center transition-all cursor-pointer shadow-xs ${
                                sono === val
                                  ? 'bg-[#0F3A45] border-2 border-[#0F3A45] text-white scale-110 shadow-md ring-4 ring-[#0F3A45]/20'
                                  : 'bg-white border-2 border-[#7F8C91] text-[#172A30] hover:border-[#0F3A45]'
                              }`}
                            >
                              {val}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-[#586870] font-medium px-1">
                        <span>1 Muito ruim</span>
                        <span className="font-bold text-[#0F3A45]">
                          {sono === 1 && 'Muito ruim'}
                          {sono === 2 && 'Ruim'}
                          {sono === 3 && 'Regular'}
                          {sono === 4 && 'Bom'}
                          {sono === 5 && 'Muito bom'}
                        </span>
                        <span>5 Muito bom</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 12: Alimentação e intestino                                    */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 12 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Alimentação
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    {/* Restrição Alimentar */}
                    <div className="space-y-3">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Você tem alguma restrição alimentar?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setRestricao(opt)}
                            className={`h-[58px] rounded-xl font-medium text-[17px] transition-all cursor-pointer ${
                              restricao === opt
                                ? 'bg-[#0F3A45] text-white font-semibold'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>

                      {restricao === 'Sim' && (
                        <div className="pt-2 space-y-1.5 animate-fadeIn">
                          <label className="block text-sm font-medium text-[#172A30]">
                            Qual restrição?
                          </label>
                          <input
                            type="text"
                            value={restricaoQual}
                            onChange={(e) => setRestricaoQual(e.target.value)}
                            placeholder="Ex.: lactose, glúten, vegetariana"
                            className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                          />
                        </div>
                      )}
                    </div>

                    {/* Frequência do Intestino (Cards) */}
                    <div className="space-y-3 pt-3">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Com que frequência seu intestino funciona?
                      </label>
                      <div className="space-y-2.5">
                        {[
                          'Todo dia',
                          'A cada 2 ou 3 dias',
                          'Menos de 2 vezes por semana',
                          'Varia muito',
                        ].map((item) => {
                          const isSelected = intestino === item;
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => setIntestino(item)}
                              className={`w-full h-[58px] px-5 rounded-xl text-left text-[17px] font-medium flex items-center justify-between transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#FBFBF9] border-2 border-[#0F3A45] text-[#0F3A45] font-semibold'
                                  : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                              }`}
                            >
                              <span>{item}</span>
                              <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'border-[#0F3A45] bg-[#0F3A45]'
                                    : 'border-[#7F8C91]'
                                }`}
                              >
                                {isSelected && (
                                  <div className="w-2 h-2 rounded-full bg-white" />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 13: Proteína e água                                            */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 13 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Proteína e água
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    {/* Proteína */}
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[17px] font-medium text-[#172A30]">
                          Com que frequência você come alimentos com proteína?
                        </label>
                        <p className="text-xs text-[#586870] mt-1">
                          Carne, frango, peixe, ovo, leite, iogurte, queijo, feijão.
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {[
                          'Em quase todas as refeições',
                          '1 ou 2 vezes por dia',
                          'Nem todos os dias',
                          'Não sei',
                        ].map((opt) => {
                          const isSelected = proteina === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setProteina(opt)}
                              className={`w-full h-[58px] px-5 rounded-xl text-left text-[17px] font-medium flex items-center justify-between transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#FBFBF9] border-2 border-[#0F3A45] text-[#0F3A45] font-semibold'
                                  : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                              }`}
                            >
                              <span>{opt}</span>
                              <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'border-[#0F3A45] bg-[#0F3A45]'
                                    : 'border-[#7F8C91]'
                                }`}
                              >
                                {isSelected && (
                                  <div className="w-2 h-2 rounded-full bg-white" />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Água (Segmented side by side) */}
                    <div className="space-y-3 pt-3">
                      <div>
                        <label className="block text-[17px] font-medium text-[#172A30]">
                          Quanto de água você bebe por dia?
                        </label>
                        <p className="text-xs text-[#586870] mt-1">
                          1 litro dá cerca de 5 copos.
                        </p>
                      </div>

                      <div className="space-y-2.5">
                        {[
                          'Menos de 1 litro',
                          'De 1 a 2 litros',
                          'Mais de 2 litros',
                        ].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() => setAgua(val)}
                            className={`w-full h-[58px] px-5 rounded-xl text-left text-[17px] font-medium flex items-center justify-between transition-all cursor-pointer ${
                              agua === val
                                ? 'bg-[#0F3A45] text-white font-semibold'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            <span>{val}</span>
                            {agua === val && <Check className="w-5 h-5 shrink-0" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 14: Hábitos                                                    */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 14 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Hábitos
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    {/* Bebida alcoólica */}
                    <div className="space-y-3">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Com que frequência você consome bebida alcoólica?
                      </label>
                      <div className="space-y-2.5">
                        {[
                          'Não consumo',
                          'Ocasionalmente',
                          '1 a 2 vezes por semana',
                          '3 ou mais vezes por semana',
                        ].map((opt) => {
                          const isSelected = alcool === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setAlcool(opt)}
                              className={`w-full h-[58px] px-5 rounded-xl text-left text-[17px] font-medium flex items-center justify-between transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#FBFBF9] border-2 border-[#0F3A45] text-[#0F3A45] font-semibold'
                                  : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                              }`}
                            >
                              <span>{opt}</span>
                              <div
                                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'border-[#0F3A45] bg-[#0F3A45]'
                                    : 'border-[#7F8C91]'
                                }`}
                              >
                                {isSelected && (
                                  <div className="w-2 h-2 rounded-full bg-white" />
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Fumo */}
                    <div className="space-y-3 pt-3">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Você fuma?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setFuma(opt)}
                            className={`h-[58px] rounded-xl font-medium text-[17px] transition-all cursor-pointer ${
                              fuma === opt
                                ? 'bg-[#0F3A45] text-white font-semibold'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 15: Atividade física                                           */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 15 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Atividade física
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    <div className="space-y-3">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Você pratica atividade física?
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setAtividade(opt)}
                            className={`h-[58px] rounded-xl font-medium text-[17px] transition-all cursor-pointer ${
                              atividade === opt
                                ? 'bg-[#0F3A45] text-white font-semibold'
                                : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {atividade === 'Sim' && (
                      <div className="space-y-5 pt-3 animate-fadeIn">
                        {/* Quantas vezes por semana */}
                        <div className="space-y-2">
                          <label className="block text-[17px] font-medium text-[#172A30]">
                            Quantas vezes por semana?
                          </label>
                          <div className="grid grid-cols-3 gap-3">
                            {['1 a 2', '3 a 4', '5 ou mais'].map((f) => (
                              <button
                                key={f}
                                type="button"
                                onClick={() => setAtividadeFreq(f)}
                                className={`h-[58px] rounded-xl font-medium text-[17px] transition-all cursor-pointer ${
                                  atividadeFreq === f
                                    ? 'bg-[#0F3A45] text-white font-semibold'
                                    : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                                }`}
                              >
                                {f}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Quais atividades você faz? */}
                        <div className="space-y-2 pt-2">
                          <label className="block text-[17px] font-medium text-[#172A30]">
                            Quais atividades você faz?
                          </label>
                          <p className="text-xs text-[#586870]">
                            Marque todas que se aplicam.
                          </p>
                          <div className="flex flex-wrap gap-2.5 pt-1">
                            {[
                              'Caminhada',
                              'Corrida',
                              'Musculação',
                              'Bicicleta',
                              'Natação ou hidroginástica',
                              'Pilates ou yoga',
                              'Dança',
                              'Funcional',
                              'Lutas',
                              'Outra',
                            ].map((atv) => {
                              const isSelected = atividadeTipos.includes(atv);
                              return (
                                <button
                                key={atv}
                                type="button"
                                onClick={() =>
                                  toggleChip(atividadeTipos, setAtividadeTipos, atv)
                                }
                                className={`min-h-[50px] px-5 py-2.5 rounded-full text-[16px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
                                  isSelected
                                    ? 'bg-[#0F3A45] text-white shadow-xs'
                                    : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                                }`}
                              >
                                {isSelected && <Check className="w-4 h-4 shrink-0" />}
                                <span>{atv}</span>
                              </button>
                              );
                            })}
                          </div>

                          {atividadeTipos.includes('Outra') && (
                            <div className="pt-2 space-y-1.5 animate-fadeIn">
                              <label className="block text-sm font-medium text-[#172A30]">
                                Qual outra atividade?
                              </label>
                              <input
                                type="text"
                                value={atividadeTiposOutra}
                                onChange={(e) => setAtividadeTiposOutra(e.target.value)}
                                placeholder="Ex.: tênis, crossfit"
                                className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 16: Exames recentes                                            */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 16 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Você tem exames recentes?
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {(['Não', 'Sim'] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setExames(opt)}
                          className={`h-[58px] rounded-xl font-medium text-[17px] transition-all cursor-pointer ${
                            exames === opt
                              ? 'bg-[#0F3A45] text-white font-semibold'
                              : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                          }`}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>

                    {exames === 'Sim' && (
                      <div className="space-y-4 pt-3 animate-fadeIn">
                        {/* Note */}
                        <div className="p-4 rounded-xl bg-[#FAF9F5] border border-[#E0DFDA] text-[#172A30] text-sm">
                          <p className="font-medium">Apresente em sua consulta.</p>
                          <p className="text-xs text-[#586870] mt-0.5">
                            Ou, anexe os resultados aqui se preferir que o Dr. Rodrigo já visualize com antecedência:
                          </p>
                        </div>

                        {/* Upload box */}
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileSelect}
                          className="hidden"
                          accept="image/*,.pdf"
                        />
                        <div
                          onClick={() => fileInputRef.current?.click()}
                          className="border-2 border-dashed border-[#0F3A45]/40 hover:border-[#0F3A45] rounded-2xl p-6 text-center bg-white/70 hover:bg-white transition-all cursor-pointer space-y-2"
                        >
                          <Upload className="w-8 h-8 text-[#0F3A45] mx-auto" />
                          <p className="font-semibold text-sm text-[#0F3A45]">
                            Toque para enviar os exames
                          </p>
                          <p className="text-xs text-[#586870]">
                            Foto ou PDF, até 15 MB
                          </p>
                        </div>

                        {examesArquivos.length > 0 && (
                          <div className="space-y-1.5 pt-1">
                            {examesArquivos.map((fn, i) => (
                              <div
                                key={i}
                                className="flex items-center gap-2 p-2.5 rounded-lg bg-white border border-[#E0DFDA] text-xs text-[#172A30]"
                              >
                                <Upload className="w-4 h-4 text-[#4B6B60] shrink-0" />
                                <span className="truncate flex-1">{fn}</span>
                                <Check className="w-4 h-4 text-[#4B6B60] shrink-0" />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* ------------------------------------------------------------------- */}
                {/* TELA 17: Para encerrar (Envio e autorização LGPD)                   */}
                {/* ------------------------------------------------------------------- */}
                {currentScreen === 17 && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                        Para encerrar
                      </h2>
                      <div className="w-8 h-1 bg-[#7B4A37] rounded-full mt-2"></div>
                    </div>

                    {/* Como conheceu o Dr. Rodrigo? (opcional) */}
                    <div className="space-y-2.5">
                      <label className="block text-[17px] font-medium text-[#172A30]">
                        Como conheceu o Dr. Rodrigo? <span className="text-[#586870] font-normal text-sm">(opcional)</span>
                      </label>
                      <div className="flex flex-wrap gap-2.5">
                        {[
                          'Indicação',
                          'Encaminhamento médico',
                          'Redes sociais',
                          'Google',
                          'Outro',
                        ].map((opt) => {
                          const isSelected = comoConheceu.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleChip(comoConheceu, setComoConheceu, opt)}
                              className={`min-h-[50px] px-5 py-2.5 rounded-full text-[16px] font-medium flex items-center gap-2 transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#0F3A45] text-white shadow-xs'
                                  : 'bg-white border-[1.5px] border-[#7F8C91] text-[#172A30] hover:bg-[#FAF9F5]'
                              }`}
                            >
                              {isSelected && <Check className="w-4 h-4 shrink-0" />}
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      {comoConheceu.includes('Outro') && (
                        <div className="pt-2 space-y-1.5 animate-fadeIn">
                          <label className="block text-sm font-medium text-[#172A30]">
                            Como conheceu?
                          </label>
                          <input
                            type="text"
                            value={comoConheceuOutro}
                            onChange={(e) => setComoConheceuOutro(e.target.value)}
                            placeholder="Escreva do seu jeito"
                            className="w-full h-[58px] px-4 rounded-xl border-[1.5px] border-[#7F8C91] focus:border-[#0F3A45] focus:outline-none bg-white text-[17px] text-[#172A30]"
                          />
                        </div>
                      )}
                    </div>

                    {/* LGPD Consent Block (Discreto, conforme o protótipo aprovado) */}
                    <div className="pt-4 border-t border-[#E0DFDA] space-y-3">
                      <label className="flex items-start gap-3.5 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={lgpdAceite}
                          onChange={(e) => {
                            setLgpdAceite(e.target.checked);
                            if (e.target.checked) setLgpdError(false);
                          }}
                          className="w-6 h-6 rounded-md border-2 border-[#7F8C91] text-[#0F3A45] focus:ring-0 mt-0.5 shrink-0 cursor-pointer"
                        />
                        <span className="text-[15px] text-[#586870] leading-snug">
                          Li e autorizo o uso dos meus dados de saúde para o meu atendimento, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).
                        </span>
                      </label>

                      {/* Validation message if tried to submit without LGPD */}
                      {lgpdError && (
                        <div className="flex items-center gap-2 text-sm text-[#A3302B] font-medium pt-1">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>Para enviar, marque a autorização.</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* ========================================================================= */}
          {/* FIXED BOTTOM NAVIGATION BAR (Voltar + Continuar / Enviar)                 */}
          {/* ========================================================================= */}
          {!isSubmitted && (
            <div className="bg-white border-t border-[#E0DFDA] px-6 py-4 flex items-center gap-3 shrink-0 shadow-xs">
              {/* Voltar button: 38% width, hidden on Screen 0 */}
              {currentScreen > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={isSubmitting}
                  className="w-[38%] h-[52px] rounded-xl border border-[#D5D4CE] bg-white text-[#0F3A45] font-medium text-[16px] flex items-center justify-center gap-1.5 hover:bg-[#F3F2EE] active:scale-95 transition-all cursor-pointer disabled:opacity-40"
                >
                  <ChevronLeft className="w-5 h-5 text-[#0F3A45]" />
                  <span>Voltar</span>
                </button>
              )}

              {/* Continuar or Enviar pré-consulta */}
              <button
                type="button"
                onClick={handleNext}
                disabled={isSubmitting}
                className={`flex-1 h-[52px] rounded-xl font-jakarta font-bold text-[16px] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm active:scale-[0.99] ${
                  currentScreen === 17 && !lgpdAceite
                    ? 'bg-[#0F3A45]/70 hover:bg-[#0F3A45] text-white'
                    : 'bg-[#0F3A45] hover:bg-[#1A4550] text-white'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Enviando...</span>
                  </>
                ) : currentScreen === 17 ? (
                  <span>Enviar pré-consulta</span>
                ) : (
                  <>
                    <span>Continuar</span>
                    <ChevronRight className="w-5 h-5" />
                  </>
                )}
              </button>
            </div>
          )}

          {/* Submitting Warning Overlay */}
          {isSubmitting && (
            <div className="absolute inset-x-0 bottom-16 bg-[#14272D]/90 text-white py-2 text-center text-xs animate-fadeIn">
              Não feche esta página. Gravando suas respostas...
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
