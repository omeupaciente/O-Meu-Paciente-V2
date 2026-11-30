import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Check,
  Loader2,
  FileCheck,
  AlertCircle,
  HelpCircle,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import { Doctor } from '../../types/patient';
import { DoctorBrandHeader } from './DoctorBrandHeader';
import { calcularEfca, EFCA_QUESTIONS_CONFIG, EfcaResultado } from '../../lib/efca';

interface FcaFormFlowProps {
  doctor: Doctor;
  onClose: () => void;
  onSubmitSuccess: (data: any) => void;
}

export const FCA_OPCOES = [
  'Nunca',
  'Raras vezes',
  'Às vezes',
  'Quase sempre',
  'Sempre',
];

export const FCA_PERGUNTAS = EFCA_QUESTIONS_CONFIG;

export const FcaFormFlow: React.FC<FcaFormFlowProps> = ({
  doctor,
  onClose,
  onSubmitSuccess,
}) => {
  // currentScreen: 0 = Identificação & Consentimento, 1..16 = Perguntas 1 a 16
  const [currentScreen, setCurrentScreen] = useState<number>(0);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);

  // Form states - Abre VAZIO com LGPD DESMARCADA
  const [nome, setNome] = useState('');
  const [nascimento, setNascimento] = useState('');
  const [cpf, setCpf] = useState('');
  const [aceiteLgpd, setAceiteLgpd] = useState<boolean>(false);
  const [lgpdError, setLgpdError] = useState<boolean>(false);
  const [identificacaoError, setIdentificacaoError] = useState<string | null>(null);

  // Controle de erros de CPF (5 erros = 15 min de bloqueio)
  const [cpfErrorCount, setCpfErrorCount] = useState<number>(0);
  const [cpfLockoutUntil, setCpfLockoutUntil] = useState<number | null>(null);

  // Respostas das 16 perguntas (vazio por padrão)
  const [respostas, setRespostas] = useState<Record<number, number>>({});
  const [questionError, setQuestionError] = useState<boolean>(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
    setQuestionError(false);
  }, [currentScreen]);

  const totalScreens = 17; // 1 de identificação + 16 perguntas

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

  const handleSelectOption = (qId: number, val: number) => {
    setRespostas((prev) => ({
      ...prev,
      [qId]: val,
    }));
    setQuestionError(false);
  };

  // Botão "Preencher demonstração"
  const handlePreencherDemonstracao = () => {
    setNome('Mariana Prado Guimarães');
    setNascimento('14/05/1995');
    setCpf('***.820.491-**');
    setAceiteLgpd(true);
    setLgpdError(false);
    setIdentificacaoError(null);
    setRespostas({
      1: 4,
      2: 5,
      3: 3,
      4: 4,
      5: 4,
      6: 3,
      7: 5,
      8: 4,
      9: 2,
      10: 5,
      11: 4,
      12: 4,
      13: 3,
      14: 4,
      15: 3,
      16: 4,
    });
  };

  const handleNext = () => {
    // Checagem de bloqueio do CPF
    if (cpfLockoutUntil && Date.now() < cpfLockoutUntil) {
      const remainingMinutes = Math.ceil((cpfLockoutUntil - Date.now()) / 60000);
      setIdentificacaoError(`Muitas tentativas incorretas. Aguarde ${remainingMinutes} minutos.`);
      return;
    }

    if (currentScreen === 0) {
      if (!nome.trim()) {
        setIdentificacaoError('Por favor, informe seu nome completo.');
        return;
      }
      if (!aceiteLgpd) {
        setLgpdError(true);
        return;
      }
      setLgpdError(false);
      setIdentificacaoError(null);
      setCurrentScreen(1);
      return;
    }

    // Perguntas 1 a 16: OBRIGATÓRIAS (não pode avançar sem responder)
    const currentQId = currentScreen;
    if (!respostas[currentQId]) {
      setQuestionError(true);
      return;
    }

    if (currentScreen < 16) {
      setCurrentScreen((prev) => prev + 1);
    } else {
      // Screen 16 (Question 16) -> Finish
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setIsSubmitted(true);
      }, 600);
    }
  };

  const handleBack = () => {
    if (currentScreen > 0) {
      setCurrentScreen((prev) => prev - 1);
    }
  };

  const handleCloseAndExport = () => {
    const resultado: EfcaResultado = calcularEfca(respostas);
    onSubmitSuccess({
      name: nome || 'Mariana Prado Guimarães',
      cpf: cpf || '***.820.491-**',
      primaryGoal: `Avaliação EFCA: Predominância de ${resultado.predominante}.`,
      chiefComplaint: 'Avaliação de 16 perguntas da Escala de Fenótipos de Comportamento Alimentar.',
      specialty: 'Endocrinologia',
      doctor: doctor.name,
      fcaEvaluation: {
        fenotipos: resultado.fenotipos,
        predominante: resultado.predominante,
        respostas,
      },
    });
  };

  // Current question data when screen > 0
  const currentQ = currentScreen > 0 ? FCA_PERGUNTAS[currentScreen - 1] : null;
  const currentVal = currentQ ? respostas[currentQ.id] : undefined;

  return (
    <div className="fixed inset-0 z-50 bg-[#172A30]/80 backdrop-blur-sm flex flex-col items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200">
      {/* Top Controller Bar */}
      <div className="w-full max-w-xl mb-3 flex items-center justify-between bg-[#14272D] text-white px-4 py-2.5 rounded-2xl shadow-lg border border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#0F3A45] border border-white/20 flex items-center justify-center text-white font-bold text-xs shadow-xs">
            EFCA
          </div>
          <div>
            <div className="text-xs font-bold font-jakarta text-white flex items-center gap-1.5">
              <span>EFCA — Escala de Fenótipos de Comportamento Alimentar</span>
            </div>
            <div className="text-[10px] text-white/70">
              16 perguntas validadas (soma por fenótipo)
            </div>
          </div>
        </div>

        {/* Demo fill button & Close */}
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

      {/* Main Device Container */}
      <div className="bg-[#FAF9F6] rounded-3xl shadow-2xl flex flex-col overflow-hidden transition-all duration-300 border border-[#E0DFDA] w-full max-w-[420px] h-[85vh] max-h-[780px]">
        {/* DOCTOR BRAND HEADER */}
        {!isSubmitted && (
          <DoctorBrandHeader
            doctor={doctor}
            formTitle="EFCA — Escala de Fenótipos de Comportamento Alimentar"
            subtitle="Este questionário identifica padrões alimentares através de 16 afirmações do dia a dia."
            isFirstScreen={currentScreen === 0}
          />
        )}

        {/* STAGE HEADER AND SEGMENTED PROGRESS BAR */}
        {!isSubmitted && (
          <div className="bg-white border-b border-[#E0DFDA] px-5 py-2.5 shrink-0">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold font-jakarta text-[#4A4746]">
                {currentScreen === 0 ? 'Identificação e Consentimento' : 'Comportamento alimentar'}
              </span>
              <span className="text-[#8A8580] font-dm text-[11px]">
                Etapa {currentScreen + 1} de {totalScreens}
              </span>
            </div>

            {/* Segmented Progress Bar */}
            <div className="flex items-center gap-1 w-full">
              {Array.from({ length: totalScreens }).map((_, idx) => (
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

        {/* SCROLLABLE FORM BODY */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-5 py-6 font-dm text-[#172A30] space-y-5"
        >
          {isSubmitted ? (
            /* Sent / Clinician Results Screen */
            <div className="text-center py-6 space-y-5 animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-[#E8F1EC] text-[#2D6A4F] mx-auto flex items-center justify-center border border-[#B7D5C5] shadow-sm">
                <FileCheck className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <h2 className="text-2xl font-bold font-jakarta text-[#172A30]">
                  Avaliação enviada com sucesso!
                </h2>
                <p className="text-xs sm:text-sm text-[#586870] max-w-xs mx-auto leading-relaxed">
                  As respostas foram computadas e estão disponíveis no painel clínico do consultório.
                </p>
              </div>

              {/* Calculated Phenotypes Summary */}
              {(() => {
                const res = calcularEfca(respostas);
                return (
                  <div className="bg-white p-4 rounded-2xl border border-[#E0DFDA] text-left text-xs space-y-3 max-w-md mx-auto shadow-xs">
                    <div className="flex items-center justify-between pb-2 border-b border-[#E0DFDA]">
                      <span className="font-bold text-[#172A30] font-jakarta">
                        Cálculo dos 5 Fenótipos (EFCA)
                      </span>
                      <span className="text-[10px] bg-[#0F3A45]/10 text-[#0F3A45] px-2 py-0.5 rounded-full font-bold">
                        Validação Brasileira
                      </span>
                    </div>

                    <div className="space-y-2">
                      {Object.values(res.fenotipos).map((fen) => (
                        <div key={fen.nome} className="p-2.5 bg-[#FAF9F6] rounded-xl border border-[#E8E6E0]">
                          <div className="flex items-center justify-between font-semibold mb-1">
                            <span className="text-[#172A30]">{fen.nome}</span>
                            <span
                              className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                fen.classificacao === 'Alto'
                                  ? 'bg-[#0F3A45] text-white'
                                  : fen.classificacao === 'Médio'
                                  ? 'bg-[#2A6478] text-white'
                                  : 'bg-[#E8EFF1] text-[#134E5E] border border-[#CCD8D6]'
                              }`}
                            >
                              {fen.classificacao} ({fen.displaySoma})
                            </span>
                          </div>

                          {/* Progress Bar em tons petróleo */}
                          <div className="w-full bg-[#E5E3DC] h-1.5 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${
                                fen.classificacao === 'Alto'
                                  ? 'bg-[#0F3A45]'
                                  : fen.classificacao === 'Médio'
                                  ? 'bg-[#2A6478]'
                                  : 'bg-[#587F8B]'
                              }`}
                              style={{ width: `${(fen.soma / fen.totalMaximo) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="pt-2 text-[11px] text-[#586870] leading-relaxed border-t border-[#E0DFDA]">
                      <strong>Fenótipo Predominante:</strong> {res.predominante}
                      <p className="text-[10px] text-[#8A8580] mt-0.5">
                        * Pergunta 9 invertida (6 − resposta). Pontuação pela soma das perguntas.
                      </p>
                    </div>
                  </div>
                );
              })()}

              <button
                type="button"
                onClick={handleCloseAndExport}
                className="w-full py-3.5 bg-[#0F3A45] hover:bg-[#0A2E36] text-white font-bold rounded-xl text-xs sm:text-sm transition-all shadow-md cursor-pointer mt-2"
              >
                Abrir ficha no Painel Clínico
              </button>
            </div>
          ) : currentScreen === 0 ? (
            /* SCREEN 0: IDENTIFICAÇÃO E CONSENTIMENTO */
            <div className="space-y-5 animate-in fade-in">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
                  Sobre você
                </h2>
                <div className="w-12 h-1 rounded-full bg-[#0F3A45] mt-2 mb-3" />
                <p className="text-xs text-[#736E6A] leading-relaxed">
                  Informe seus dados para vincular a avaliação do comportamento alimentar à sua consulta médica.
                </p>
              </div>

              {identificacaoError && (
                <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-xs text-[#991B1B] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{identificacaoError}</span>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#172A30] mb-1 font-jakarta">
                    Nome completo
                  </label>
                  <input
                    type="text"
                    value={nome}
                    onChange={(e) => {
                      setNome(e.target.value);
                      if (identificacaoError) setIdentificacaoError(null);
                    }}
                    placeholder="Seu nome completo"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D5D3CC] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] focus:ring-1 focus:ring-[#0F3A45] shadow-xs text-[#172A30]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#172A30] mb-1 font-jakarta">
                    Data de nascimento
                  </label>
                  <input
                    type="text"
                    value={nascimento}
                    onChange={(e) => setNascimento(e.target.value)}
                    placeholder="DD/MM/AAAA"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D5D3CC] rounded-xl text-sm focus:outline-none focus:border-[#0F3A45] focus:ring-1 focus:ring-[#0F3A45] shadow-xs text-[#172A30]"
                  />
                  {isBirthDateInvalid() && (
                    <div className="mt-1.5 text-[11px] text-[#8C5D23] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                      <span>Data de nascimento com formato ou ano incomum. Você pode continuar ou ajustar.</span>
                    </div>
                  )}
                </div>

                {/* LGPD Consent Box (Desmarcado por padrão) */}
                <div className="bg-white p-4 rounded-2xl border border-[#D5D3CC] space-y-2 shadow-xs">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={aceiteLgpd}
                      onChange={(e) => {
                        setAceiteLgpd(e.target.checked);
                        if (e.target.checked) setLgpdError(false);
                      }}
                      className="mt-0.5 w-4 h-4 rounded text-[#0F3A45] focus:ring-[#0F3A45] accent-[#0F3A45] cursor-pointer"
                    />
                    <span className="text-xs text-[#586870] leading-relaxed">
                      Concordo com o armazenamento e processamento seguro destas informações exclusivamente pelo consultório médico para fins de acompanhamento clínico (LGPD Art. 11, II, f).
                    </span>
                  </label>
                  {lgpdError && (
                    <div className="text-xs text-[#A3302B] font-bold flex items-center gap-1.5 animate-in fade-in">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>Por favor, marque o termo de consentimento acima para continuar.</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : currentQ ? (
            /* SCREENS 1 TO 16: AS 16 AFIRMAÇÕES DA ESCALA EFCA */
            <div className="space-y-4 animate-in fade-in">
              <div>
                <div className="text-[11px] font-bold text-[#0F3A45] tracking-wider uppercase font-jakarta mb-1">
                  Pergunta {currentQ.id} de 16
                </div>
                <h2 className="text-xl sm:text-2xl font-bold font-jakarta text-[#172A30] leading-snug">
                  "{currentQ.q}"
                </h2>
                <div className="w-12 h-1 rounded-full bg-[#0F3A45] mt-2 mb-3" />
                <p className="text-xs text-[#586870]">
                  Com que frequência isso acontece na sua rotina?
                </p>
              </div>

              {currentQ.nota && (
                <div className="p-3 bg-white rounded-xl border border-[#E0DFDA] text-xs text-[#586870] flex items-start gap-2 shadow-xs">
                  <HelpCircle className="w-4 h-4 text-[#0F3A45] shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{currentQ.nota}</span>
                </div>
              )}

              {questionError && (
                <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] rounded-xl text-xs text-[#991B1B] font-bold flex items-center gap-2 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Selecione uma opção para continuar.</span>
                </div>
              )}

              {/* 5 Standard Choices */}
              <div className="space-y-2 pt-2">
                {FCA_OPCOES.map((rotulo, idx) => {
                  const val = idx + 1; // 1 to 5
                  const isSelected = currentVal === val;

                  return (
                    <button
                      key={val}
                      type="button"
                      onClick={() => handleSelectOption(currentQ.id, val)}
                      className={`w-full p-3.5 rounded-xl border text-left text-xs sm:text-sm font-medium transition-all flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-[#0F3A45] text-white border-[#0F3A45] font-bold shadow-xs'
                          : 'bg-white text-[#172A30] border-[#D5D3CC] hover:bg-[#F3F2EE]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold border transition-colors ${
                            isSelected
                              ? 'bg-white text-[#0F3A45] border-white'
                              : 'border-[#D5D3CC] text-[#586870]'
                          }`}
                        >
                          {val}
                        </span>
                        <span>{rotulo}</span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-white" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>

        {/* BOTTOM FIXED NAVIGATION */}
        {!isSubmitted && (
          <div className="bg-white border-t border-[#E0DFDA] px-5 py-3.5 flex items-center justify-between gap-3 shrink-0">
            <button
              type="button"
              onClick={handleBack}
              disabled={currentScreen === 0 || isSubmitting}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                currentScreen === 0
                  ? 'opacity-40 text-[#8A8580] border-[#E0DFDA] cursor-not-allowed'
                  : 'text-[#0F3A45] border-[#D5D3CC] hover:bg-[#F3F2EE] cursor-pointer'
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
                  <span>Enviando dados...</span>
                </>
              ) : currentScreen === 16 ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  <span>Finalizar e Calcular Fenótipos</span>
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
