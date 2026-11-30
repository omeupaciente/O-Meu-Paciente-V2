import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  FileCheck2,
  BarChart2
} from 'lucide-react';
import { FullPatientRecord } from '../../types/patient';
import {
  calcularEfca,
  getEfcaBadgeClasses,
  EfcaFenotipoResultado
} from '../../lib/efca';

interface EfcaEvaluationViewProps {
  record: FullPatientRecord;
}

const LIKERT_LABELS: Record<number, string> = {
  1: 'Nunca',
  2: 'Raras vezes',
  3: 'Às vezes',
  4: 'Quase sempre',
  5: 'Sempre',
};

// 16 Perguntas da EFCA
const EFCA_QUESTIONS_CONFIG = [
  {
    number: 1,
    phenotypeId: 'hiperfagia',
    phenotypeName: 'Hiperfagia e saciedade',
    text: 'Como até me sentir muito cheio',
  },
  {
    number: 2,
    phenotypeId: 'emocional',
    phenotypeName: 'Comer emocional',
    text: 'Acalmo as minhas emoções com comida',
  },
  {
    number: 3,
    phenotypeId: 'hiperfagia',
    phenotypeName: 'Hiperfagia e saciedade',
    text: 'Peço mais comida quando termino o meu prato',
  },
  {
    number: 4,
    phenotypeId: 'emocional',
    phenotypeName: 'Comer emocional',
    text: 'Tenho o hábito de beliscar',
    note: 'Beliscar: fazer pequenas ingestões entre as refeições principais (café da manhã, almoço, lanche ou jantar), sem medir a quantidade do que se come.',
  },
  {
    number: 5,
    phenotypeId: 'hedonico',
    phenotypeName: 'Comer hedônico',
    text: 'Quando começo a comer algo que gosto muito, tenho dificuldade em parar',
  },
  {
    number: 6,
    phenotypeId: 'hiperfagia',
    phenotypeName: 'Hiperfagia e saciedade',
    text: 'Costumo comer mais de um prato nas refeições principais',
  },
  {
    number: 7,
    phenotypeId: 'emocional',
    phenotypeName: 'Comer emocional',
    text: 'Belisco entre as refeições por ansiedade, tédio, solidão, medo, raiva, tristeza e/ou cansaço',
  },
  {
    number: 8,
    phenotypeId: 'hedonico',
    phenotypeName: 'Comer hedônico',
    text: 'Sinto-me tentado a comer quando vejo ou sinto o cheiro de comida de que gosto',
    note: 'Vale também quando passo em frente a um quiosque, padaria, pizzaria ou fast food.',
  },
  {
    number: 9,
    phenotypeId: 'desorganizado',
    phenotypeName: 'Desorganização alimentar',
    text: 'Tomo café da manhã todos os dias',
    isInverted: true,
    invertedNote: 'Pergunta com pontuação invertida (6 menos o valor respondido).',
  },
  {
    number: 10,
    phenotypeId: 'emocional',
    phenotypeName: 'Comer emocional',
    text: 'Como nos momentos em que estou aborrecido, ansioso, nervoso, triste, cansado, zangado ou solitário',
  },
  {
    number: 11,
    phenotypeId: 'desorganizado',
    phenotypeName: 'Desorganização alimentar',
    text: 'Pulo algumas ou pelo menos uma das refeições principais',
    note: 'Café da manhã, almoço, lanche ou jantar.',
  },
  {
    number: 12,
    phenotypeId: 'hedonico',
    phenotypeName: 'Comer hedônico',
    text: 'Quando estou diante de algo que gosto muito, mesmo sem fome, acabo por comer',
  },
  {
    number: 13,
    phenotypeId: 'compulsivo',
    phenotypeName: 'Perda de controle alimentar',
    text: 'Como muita comida em pouco tempo',
  },
  {
    number: 14,
    phenotypeId: 'hedonico',
    phenotypeName: 'Comer hedônico',
    text: 'Quando como algo que gosto, finalizo toda a porção',
  },
  {
    number: 15,
    phenotypeId: 'compulsivo',
    phenotypeName: 'Perda de controle alimentar',
    text: 'Quando como algo que gosto muito, como muito rápido',
  },
  {
    number: 16,
    phenotypeId: 'desorganizado',
    phenotypeName: 'Desorganização alimentar',
    text: 'Passo mais de 5 horas no dia sem comer',
  },
];

export const EfcaEvaluationView: React.FC<EfcaEvaluationViewProps> = ({ record }) => {
  const { avaliacaoAlimentar } = record;
  const [viewMode, setViewMode] = useState<'phenotype' | 'sequential'>('phenotype');
  const [openAccordions, setOpenAccordions] = useState<Record<string, boolean>>({
    emocional: true,
    hedonico: false,
    hiperfagia: false,
    compulsivo: false,
    desorganizado: false,
  });

  const toggleAccordion = (id: string) => {
    setOpenAccordions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const respostas: Record<number, number> =
    avaliacaoAlimentar?.efcaEvaluation?.respostas ||
    avaliacaoAlimentar?.fcaEvaluation?.respostas ||
    {};

  const resultado = calcularEfca(respostas);

  if (!resultado.temRespostasValidas) {
    return (
      <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-10 md:p-14 text-center shadow-2xs font-dm">
        <div className="w-14 h-14 mx-auto rounded-full bg-[#EAE8E3] text-[#586870] flex items-center justify-center mb-4">
          <FileCheck2 className="w-6 h-6" />
        </div>
        <h3 className="text-lg font-bold font-jakarta text-[#172A30] mb-2">
          A EFCA ainda não foi respondida
        </h3>
        <p className="text-xs text-[#586870] max-w-md mx-auto leading-relaxed">
          Quando o paciente enviar a EFCA — Escala de Fenótipos de Comportamento Alimentar, o resultado calculado aparecerá automaticamente aqui.
        </p>
      </div>
    );
  }

  // Identificar pontuação do fenótipo predominante para o bloco de destaque
  const predominanteScore =
    resultado.scores.find((s) => s.nome === resultado.predominante) ||
    resultado.scores[0];

  const renderTriSegmentBar = (classificacao: 'Baixo' | 'Médio' | 'Alto') => {
    let filled = 1;
    if (classificacao === 'Alto') filled = 3;
    else if (classificacao === 'Médio') filled = 2;

    return (
      <div className="flex items-center gap-1.5 w-full max-w-[140px]">
        {[1, 2, 3].map((seg) => (
          <div
            key={seg}
            className={`h-2 flex-1 rounded-sm transition-colors ${
              seg <= filled ? 'bg-[#0F3A45]' : 'bg-[#E5E3DC]'
            }`}
          />
        ))}
      </div>
    );
  };

  const renderLikertDots = (val: number | undefined) => {
    return (
      <div className="flex items-center gap-1.5">
        {[1, 2, 3, 4, 5].map((dot) => (
          <span
            key={dot}
            className={`w-2.5 h-2.5 rounded-full inline-block ${
              dot === val
                ? 'bg-[#0F3A45] ring-2 ring-[#0F3A45]/30'
                : 'border border-[#C5C4BD] bg-transparent'
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6 font-dm">
      {/* 1. Header de Avaliação */}
      <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-6 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl font-bold font-jakarta text-[#172A30]">
              EFCA — Escala de Fenótipos de Comportamento Alimentar
            </h2>
          </div>
          <span className="text-xs text-[#586870]">
            16 perguntas · Validação brasileira
          </span>
        </div>

        {/* Hero Card Petróleo com Destaque do Fenótipo Predominante */}
        <div className="bg-[#0F3A45] text-white rounded-xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs relative overflow-hidden">
          <div className="space-y-2 z-10">
            <span className="text-xs text-[#C5D5D2] font-medium block">
              Fenótipo predominante
            </span>
            <div className="w-8 h-0.5 bg-[#C5D5D2] mb-2 rounded-full" />
            <h3 className="text-2xl sm:text-3xl md:text-4xl font-bold font-jakarta text-white tracking-tight">
              {resultado.predominante}
            </h3>
          </div>

          {predominanteScore && (
            <div className="flex flex-col items-start md:items-end gap-2 z-10 shrink-0">
              <span className="text-xs text-[#C5D5D2] font-medium">Pontuação no fenótipo</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl sm:text-4xl font-extrabold font-jakarta text-white leading-none">
                  {predominanteScore.displaySoma}
                </span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-white text-[#0F3A45]">
                <BarChart2 className="w-3.5 h-3.5" />
                <span>Classificação: {predominanteScore.classificacao}</span>
              </div>
            </div>
          )}
        </div>

        {/* Tabela dos 5 Fenótipos */}
        <div className="mt-8 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E0DFDA] text-[#586870]">
                <th className="py-3 px-3 font-bold font-jakarta">Fenótipo</th>
                <th className="py-3 px-3 font-bold font-jakarta">Pontuação</th>
                <th className="py-3 px-3 font-bold font-jakarta">Escala</th>
                <th className="py-3 px-3 font-bold font-jakarta">Classificação</th>
                <th className="py-3 px-3 font-bold font-jakarta">Nível</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBEAE5]">
              {resultado.scores.map((score: EfcaFenotipoResultado) => {
                let escalaDesc = '';
                if (score.id === 'emocional') escalaDesc = 'Baixo até 8 · Médio 9 a 12 · Alto 13+';
                else if (score.id === 'hedonico') escalaDesc = 'Baixo até 11 · Médio 12 a 14 · Alto 15+';
                else if (score.id === 'hiperfagia') escalaDesc = 'Baixo até 5 · Médio 6 a 8 · Alto 9+';
                else if (score.id === 'compulsivo') escalaDesc = 'Baixo até 3 · Médio 4 a 6 · Alto 7+';
                else if (score.id === 'desorganizado') escalaDesc = 'Baixo até 4 · Médio 5 a 6 · Alto 7+';

                return (
                  <tr key={score.id} className="hover:bg-[#FAF9F5] transition-colors">
                    <td className="py-3.5 px-3 font-semibold text-[#172A30] font-jakarta">
                      {score.nome}
                    </td>
                    <td className="py-3.5 px-3 font-bold text-[#172A30]">
                      {score.displaySoma}
                    </td>
                    <td className="py-3.5 px-3 text-[#586870]">
                      {escalaDesc}
                    </td>
                    <td className="py-3.5 px-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded-md text-[11px] ${getEfcaBadgeClasses(score.classificacao)}`}>
                        {score.classificacao}
                      </span>
                    </td>
                    <td className="py-3.5 px-3">
                      {renderTriSegmentBar(score.classificacao)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Visualização das 16 Respostas Individuais */}
      <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#E0DFDA]">
          <div>
            <h3 className="text-sm font-bold font-jakarta text-[#172A30]">
              Respostas às 16 Perguntas da EFCA
            </h3>
            <p className="text-xs text-[#586870] mt-0.5">
              Valores registrados pelo paciente na escala Likert de 1 (Nunca) a 5 (Sempre)
            </p>
          </div>

          <div className="flex items-center gap-1 bg-[#EBEAE5] p-1 rounded-lg text-xs self-start">
            <button
              onClick={() => setViewMode('phenotype')}
              className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                viewMode === 'phenotype'
                  ? 'bg-white text-[#0F3A45] shadow-xs'
                  : 'text-[#586870] hover:text-[#172A30]'
              }`}
            >
              Por Fenótipo
            </button>
            <button
              onClick={() => setViewMode('sequential')}
              className={`px-3 py-1 rounded-md font-semibold transition-all cursor-pointer ${
                viewMode === 'sequential'
                  ? 'bg-white text-[#0F3A45] shadow-xs'
                  : 'text-[#586870] hover:text-[#172A30]'
              }`}
            >
              Sequencial (1 a 16)
            </button>
          </div>
        </div>

        {viewMode === 'sequential' ? (
          <div className="divide-y divide-[#EBEAE5]">
            {EFCA_QUESTIONS_CONFIG.map((q) => {
              const val = respostas[q.number];
              const displayVal = val ? LIKERT_LABELS[val] : 'Não respondida';

              return (
                <div key={q.number} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-0.5 max-w-xl">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-[#EBEAE5] text-[#0F3A45] text-[11px] font-bold flex items-center justify-center shrink-0">
                        {q.number}
                      </span>
                      <span className="text-xs font-medium text-[#172A30]">
                        {q.text}
                      </span>
                    </div>
                    {q.note && (
                      <p className="text-[11px] text-[#586870] pl-7 italic">
                        {q.note}
                      </p>
                    )}
                    {q.isInverted && (
                      <p className="text-[11px] text-[#0F3A45] pl-7">
                        {q.invertedNote}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-4 pl-7 sm:pl-0 shrink-0">
                    {renderLikertDots(val)}
                    <span className="text-xs font-semibold text-[#172A30] w-24 text-right">
                      {val ? `${val} — ${displayVal}` : 'Não respondida'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {resultado.scores.map((score: EfcaFenotipoResultado) => {
              const isOpen = !!openAccordions[score.id];
              const questoesFenotipo = EFCA_QUESTIONS_CONFIG.filter((q) =>
                score.questoes.includes(q.number)
              );

              return (
                <div key={score.id} className="border border-[#E0DFDA] rounded-xl overflow-hidden bg-white">
                  <button
                    onClick={() => toggleAccordion(score.id)}
                    className="w-full px-4 py-3 bg-[#FAF9F5] hover:bg-[#F3F2EE] transition-colors flex items-center justify-between text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold font-jakarta text-[#172A30]">
                        {score.nome}
                      </span>
                      <span className="text-xs font-bold text-[#0F3A45]">
                        {score.displaySoma}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] ${getEfcaBadgeClasses(score.classificacao)}`}>
                        {score.classificacao}
                      </span>
                    </div>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#586870]" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#586870]" />
                    )}
                  </button>

                  {isOpen && (
                    <div className="p-4 divide-y divide-[#EBEAE5]">
                      {questoesFenotipo.map((q) => {
                        const val = respostas[q.number];
                        const displayVal = val ? LIKERT_LABELS[val] : 'Não respondida';

                        return (
                          <div key={q.number} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                            <div className="space-y-0.5 max-w-lg">
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-[#EBEAE5] text-[#0F3A45] text-[11px] font-bold flex items-center justify-center shrink-0">
                                  {q.number}
                                </span>
                                <span className="text-xs text-[#172A30]">
                                  {q.text}
                                </span>
                              </div>
                              {q.note && (
                                <p className="text-[11px] text-[#586870] pl-7 italic">
                                  {q.note}
                                </p>
                              )}
                              {q.isInverted && (
                                <p className="text-[11px] text-[#0F3A45] pl-7">
                                  {q.invertedNote}
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-3 pl-7 sm:pl-0 shrink-0">
                              {renderLikertDots(val)}
                              <span className="text-xs font-semibold text-[#172A30] w-24 text-right">
                                {val ? `${val} — ${displayVal}` : 'Não respondida'}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
