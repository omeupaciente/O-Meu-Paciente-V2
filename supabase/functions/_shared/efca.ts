export type EfcaClassificacao = 'Baixo' | 'Médio' | 'Alto';

export interface EfcaFenotipoConfig {
  id: string;
  nome: string;
  questoes: number[];
  maximo: number;
  cortes: [number, number];
}

export const EFCA_FENOTIPOS: EfcaFenotipoConfig[] = [
  { id: 'emocional', nome: 'Comer emocional', questoes: [2, 4, 7, 10], maximo: 20, cortes: [8, 12] },
  { id: 'hedonico', nome: 'Comer hedônico', questoes: [5, 8, 12, 14], maximo: 20, cortes: [11, 14] },
  { id: 'hiperfagia', nome: 'Hiperfagia e saciedade', questoes: [1, 3, 6], maximo: 15, cortes: [5, 8] },
  { id: 'compulsivo', nome: 'Perda de controle alimentar', questoes: [13, 15], maximo: 10, cortes: [3, 6] },
  { id: 'desorganizado', nome: 'Desorganização alimentar', questoes: [9, 11, 16], maximo: 15, cortes: [4, 6] },
];

export interface EfcaFenotipoResultado {
  id: string;
  nome: string;
  soma: number;
  classificacao: EfcaClassificacao;
  classificacaoNivel: number;
  mediaPorPergunta: number;
}

export function calculateEfca(respostas: Record<number, number>): { 
  scores: EfcaFenotipoResultado[]; 
  predominante: string 
} {
  const scores: EfcaFenotipoResultado[] = EFCA_FENOTIPOS.map((f) => {
    let soma = 0;
    let respondidas = 0;
    f.questoes.forEach((numQ) => {
      const resp = respostas[numQ];
      if (typeof resp === 'number' && resp >= 1 && resp <= 5) {
        respondidas++;
        const valorReal = numQ === 9 ? 6 - resp : resp;
        soma += valorReal;
      }
    });
    const mediaPorPergunta = respondidas > 0 ? soma / f.questoes.length : 0;
    let classificacao: EfcaClassificacao = 'Baixo';
    let classificacaoNivel = 1;
    if (soma <= f.cortes[0]) { classificacao = 'Baixo'; classificacaoNivel = 1; }
    else if (soma <= f.cortes[1]) { classificacao = 'Médio'; classificacaoNivel = 2; }
    else { classificacao = 'Alto'; classificacaoNivel = 3; }
    return { id: f.id, nome: f.nome, soma, classificacao, classificacaoNivel, mediaPorPergunta };
  });
  let predominante = 'Não avaliado';
  if (scores.length > 0) {
    const maxNivel = Math.max(...scores.map((s) => s.classificacaoNivel));
    const candidatosNivel = scores.filter((s) => s.classificacaoNivel === maxNivel);
    const maxMedia = Math.max(...candidatosNivel.map((s) => s.mediaPorPergunta));
    const vencedores = candidatosNivel.filter((s) => Math.abs(s.mediaPorPergunta - maxMedia) < 0.001);
    predominante = vencedores.map((v) => v.nome).join(' e ');
  }
  return { scores, predominante };
}
