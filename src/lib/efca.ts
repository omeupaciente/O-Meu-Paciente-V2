/**
 * EFCA — Escala de Fenótipos de Comportamento Alimentar
 * Validação brasileira oficial:
 * - Pontuação por SOMA das perguntas de cada fenótipo (sem média)
 * - Pergunta 9 invertida (6 - resposta)
 * - Classificação estrita: Baixo | Médio | Alto
 * - Sem percentuais. Exibição no formato "X de N".
 * - Sem interpretação clínica automática.
 */

export type EfcaClassificacao = 'Baixo' | 'Médio' | 'Alto';

export interface EfcaFenotipoConfig {
  id: string;
  nome: string;
  questoes: number[];
  maximo: number;
  // Regras de corte da validação brasileira:
  // [maxBaixo, maxMedio]
  // <= maxBaixo -> Baixo; <= maxMedio -> Médio; senao -> Alto
  cortes: [number, number];
}

export const EFCA_FENOTIPOS: EfcaFenotipoConfig[] = [
  {
    id: 'emocional',
    nome: 'Comer emocional',
    questoes: [2, 4, 7, 10],
    maximo: 20,
    cortes: [8, 12], // Baixo até 8 · Médio 9 a 12 · Alto 13 ou mais
  },
  {
    id: 'hedonico',
    nome: 'Comer hedônico',
    questoes: [5, 8, 12, 14],
    maximo: 20,
    cortes: [11, 14], // Baixo até 11 · Médio 12 a 14 · Alto 15 ou mais
  },
  {
    id: 'hiperfagia',
    nome: 'Hiperfagia e saciedade',
    questoes: [1, 3, 6],
    maximo: 15,
    cortes: [5, 8], // Baixo até 5 · Médio 6 a 8 · Alto 9 ou mais
  },
  {
    id: 'compulsivo',
    nome: 'Perda de controle alimentar',
    questoes: [13, 15],
    maximo: 10,
    cortes: [3, 6], // Baixo até 3 · Médio 4 a 6 · Alto 7 ou mais
  },
  {
    id: 'desorganizado',
    nome: 'Desorganização alimentar',
    questoes: [9, 11, 16],
    maximo: 15,
    cortes: [4, 6], // Baixo até 4 · Médio 5 a 6 · Alto 7 ou mais
  },
];

export interface EfcaFenotipoResultado {
  id: string;
  nome: string;
  soma: number;
  totalMaximo: number;
  numQuestoes: number;
  mediaPorPergunta: number;
  classificacao: EfcaClassificacao;
  classificacaoNivel: number; // 1: Baixo, 2: Médio, 3: Alto
  questoes: number[];
  displaySoma: string; // Ex: "13 de 20"
  faixas: {
    baixo: number;
    medioMin: number;
    medioMax: number;
    altoMin: number;
  };
}

export interface EfcaResultadoCompleto {
  scores: EfcaFenotipoResultado[];
  fenotipos: Record<string, EfcaFenotipoResultado>;
  predominante: string;
  empate: boolean;
  respostas: Record<number, number>;
  temRespostasValidas: boolean;
}

export type EfcaResultado = EfcaResultadoCompleto;

/**
 * Calcula a pontuação e classificação da EFCA a partir de um mapa de respostas 1 a 16.
 * Valores esperados de resposta: 1 (Nunca), 2 (Raras vezes), 3 (Às vezes), 4 (Quase sempre), 5 (Sempre).
 */
export function calcularEfca(respostas: Record<number, number>): EfcaResultadoCompleto {
  const scores: EfcaFenotipoResultado[] = EFCA_FENOTIPOS.map((f) => {
    let soma = 0;
    let respondidas = 0;

    f.questoes.forEach((numQ) => {
      const resp = respostas[numQ];
      if (typeof resp === 'number' && resp >= 1 && resp <= 5) {
        respondidas++;
        // Pergunta 9 invertida: 6 - resposta
        const valorReal = numQ === 9 ? 6 - resp : resp;
        soma += valorReal;
      }
    });

    const numQuestoes = f.questoes.length;
    const mediaPorPergunta = respondidas > 0 ? Number((soma / numQuestoes).toFixed(3)) : 0;

    let classificacao: EfcaClassificacao = 'Baixo';
    let classificacaoNivel = 1;

    if (soma <= f.cortes[0]) {
      classificacao = 'Baixo';
      classificacaoNivel = 1;
    } else if (soma <= f.cortes[1]) {
      classificacao = 'Médio';
      classificacaoNivel = 2;
    } else {
      classificacao = 'Alto';
      classificacaoNivel = 3;
    }

    return {
      id: f.id,
      nome: f.nome,
      soma,
      totalMaximo: f.maximo,
      numQuestoes,
      mediaPorPergunta,
      classificacao,
      classificacaoNivel,
      questoes: f.questoes,
      displaySoma: `${soma} de ${f.maximo}`,
      faixas: {
        baixo: f.cortes[0],
        medioMin: f.cortes[0] + 1,
        medioMax: f.cortes[1],
        altoMin: f.cortes[1] + 1,
      },
    };
  });

  const fenotipos: Record<string, EfcaFenotipoResultado> = {};
  scores.forEach((s) => {
    fenotipos[s.id] = s;
  });

  const temRespostasValidas = Object.keys(respostas).length >= 1;

  // Fenótipo predominante:
  // 1. Vence a maior classificação (Alto > Médio > Baixo)
  // 2. No empate, a maior média por pergunta (soma ÷ número de perguntas do fenótipo)
  // 3. Empate total: mostrar os fenótipos empatados, sem escolher um arbitrariamente
  let predominante = 'Não avaliado';
  let empate = false;

  if (temRespostasValidas && scores.length > 0) {
    // Encontrar maior nível de classificação
    const maxNivel = Math.max(...scores.map((s) => s.classificacaoNivel));
    const candidatosNivel = scores.filter((s) => s.classificacaoNivel === maxNivel);

    // Dentre eles, encontrar maior média por pergunta
    const maxMedia = Math.max(...candidatosNivel.map((s) => s.mediaPorPergunta));
    const vencedores = candidatosNivel.filter((s) => Math.abs(s.mediaPorPergunta - maxMedia) < 0.001);

    if (vencedores.length === 1) {
      predominante = vencedores[0].nome;
      empate = false;
    } else {
      // Empate total: listar todos os empatados sem escolher um
      predominante = vencedores.map((v) => v.nome).join(' e ');
      empate = true;
    }
  }

  return {
    scores,
    fenotipos,
    predominante,
    empate,
    respostas,
    temRespostasValidas,
  };
}

/**
 * Cores semânticas oficiais da EFCA em tons de petróleo (sem âmbar nem vermelho):
 * - Baixo: com contorno, fundo transparente
 * - Médio: cinza #EBEAE5
 * - Alto: petróleo #0F3A45 cheio
 */
export function getEfcaBadgeClasses(classificacao: EfcaClassificacao): string {
  switch (classificacao) {
    case 'Alto':
      return 'bg-[#0F3A45] text-white border border-[#0F3A45] font-semibold';
    case 'Médio':
      return 'bg-[#EBEAE5] text-[#0F3A45] border border-[#D5D3CC] font-medium';
    case 'Baixo':
    default:
      return 'bg-transparent text-[#0F3A45] border border-[#0F3A45]/30 font-normal';
  }
}

export const EFCA_QUESTIONS_CONFIG = [
  {
    id: 1,
    number: 1,
    phenotypeId: 'hiperfagia',
    phenotypeName: 'Hiperfagia e saciedade',
    q: 'Como até me sentir muito cheio',
    text: 'Como até me sentir muito cheio',
  },
  {
    id: 2,
    number: 2,
    phenotypeId: 'emocional',
    phenotypeName: 'Comer emocional',
    q: 'Acalmo as minhas emoções com comida',
    text: 'Acalmo as minhas emoções com comida',
  },
  {
    id: 3,
    number: 3,
    phenotypeId: 'hiperfagia',
    phenotypeName: 'Hiperfagia e saciedade',
    q: 'Peço mais comida quando termino o meu prato',
    text: 'Peço mais comida quando termino o meu prato',
  },
  {
    id: 4,
    number: 4,
    phenotypeId: 'emocional',
    phenotypeName: 'Comer emocional',
    q: 'Tenho o hábito de beliscar',
    text: 'Tenho o hábito de beliscar',
    nota: 'Beliscar: fazer pequenas ingestões entre as refeições principais (café da manhã, almoço, lanche ou jantar), sem medir a quantidade do que se come.',
    note: 'Beliscar: fazer pequenas ingestões entre as refeições principais (café da manhã, almoço, lanche ou jantar), sem medir a quantidade do que se come.',
  },
  {
    id: 5,
    number: 5,
    phenotypeId: 'hedonico',
    phenotypeName: 'Comer hedônico',
    q: 'Quando começo a comer algo que gosto muito, tenho dificuldade em parar',
    text: 'Quando começo a comer algo que gosto muito, tenho dificuldade em parar',
  },
  {
    id: 6,
    number: 6,
    phenotypeId: 'hiperfagia',
    phenotypeName: 'Hiperfagia e saciedade',
    q: 'Costumo comer mais de um prato nas refeições principais',
    text: 'Costumo comer mais de um prato nas refeições principais',
  },
  {
    id: 7,
    number: 7,
    phenotypeId: 'emocional',
    phenotypeName: 'Comer emocional',
    q: 'Belisco entre as refeições por ansiedade, tédio, solidão, medo, raiva, tristeza e/ou cansaço',
    text: 'Belisco entre as refeições por ansiedade, tédio, solidão, medo, raiva, tristeza e/ou cansaço',
  },
  {
    id: 8,
    number: 8,
    phenotypeId: 'hedonico',
    phenotypeName: 'Comer hedônico',
    q: 'Sinto-me tentado a comer quando vejo ou sinto o cheiro de comida de que gosto',
    text: 'Sinto-me tentado a comer quando vejo ou sinto o cheiro de comida de que gosto',
    nota: 'Vale também quando passo em frente a um quiosque, padaria, pizzaria ou fast food.',
    note: 'Vale também quando passo em frente a um quiosque, padaria, pizzaria ou fast food.',
  },
  {
    id: 9,
    number: 9,
    phenotypeId: 'desorganizado',
    phenotypeName: 'Desorganização alimentar',
    q: 'Tomo café da manhã todos os dias',
    text: 'Tomo café da manhã todos os dias',
    isInverted: true,
    invertedNote: 'Pergunta com pontuação invertida (6 menos o valor respondido).',
  },
  {
    id: 10,
    number: 10,
    phenotypeId: 'emocional',
    phenotypeName: 'Comer emocional',
    q: 'Como nos momentos em que estou aborrecido, ansioso, nervoso, triste, cansado, zangado ou solitário',
    text: 'Como nos momentos em que estou aborrecido, ansioso, nervoso, triste, cansado, zangado ou solitário',
  },
  {
    id: 11,
    number: 11,
    phenotypeId: 'desorganizado',
    phenotypeName: 'Desorganização alimentar',
    q: 'Pulo algumas ou pelo menos uma das refeições principais',
    text: 'Pulo algumas ou pelo menos uma das refeições principais',
    nota: 'Café da manhã, almoço, lanche ou jantar.',
    note: 'Café da manhã, almoço, lanche ou jantar.',
  },
  {
    id: 12,
    number: 12,
    phenotypeId: 'hedonico',
    phenotypeName: 'Comer hedônico',
    q: 'Quando estou diante de algo que gosto muito, mesmo sem fome, acabo por comer',
    text: 'Quando estou diante de algo que gosto muito, mesmo sem fome, acabo por comer',
  },
  {
    id: 13,
    number: 13,
    phenotypeId: 'compulsivo',
    phenotypeName: 'Perda de controle alimentar',
    q: 'Como muita comida em pouco tempo',
    text: 'Como muita comida em pouco tempo',
  },
  {
    id: 14,
    number: 14,
    phenotypeId: 'hedonico',
    phenotypeName: 'Comer hedônico',
    q: 'Quando como algo que gosto, finalizo toda a porção',
    text: 'Quando como algo que gosto, finalizo toda a porção',
  },
  {
    id: 15,
    number: 15,
    phenotypeId: 'compulsivo',
    phenotypeName: 'Perda de controle alimentar',
    q: 'Quando como algo que gosto muito, como muito rápido',
    text: 'Quando como algo que gosto muito, como muito rápido',
  },
  {
    id: 16,
    number: 16,
    phenotypeId: 'desorganizado',
    phenotypeName: 'Desorganização alimentar',
    q: 'Passo mais de 5 horas no dia sem comer',
    text: 'Passo mais de 5 horas no dia sem comer',
  },
];
