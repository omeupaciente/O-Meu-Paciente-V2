import type { Rule } from './rules.ts';

// Regras de sinal de atenção, por form_key.
//
// IMPORTANTE: estas regras devem espelhar exatamente o bloco "rules" de
// src/forms/<form_key>.form.json. Elas ficam aqui porque as Edge Functions
// rodam em Deno e não enxergam a pasta src/ do frontend.
//
// Não confiar nas regras enviadas pelo navegador: o paciente poderia
// adulterá-las. Por isso ficam no servidor.
//
// nutrologia-dr-rodrigo: APROVADO em 11/10/2026. Nível único (atencao).
//
// Etapa 2c move os formulários para o banco e elimina esta duplicação.

export const FORM_RULES: Record<string, Rule[]> = {
  'nutrologia-dr-rodrigo': [
    {
      rule_key: 'doencas_preexistentes',
      label: 'Doenças pré-existentes',
      question: 'diagnosticos',
      operator: 'has_any_except',
      exceptions: ['Nenhuma'],
      show_answer_of: ['diagnosticos', 'diagnosticos_outra'],
      sort_order: 1,
    },
    {
      rule_key: 'cirurgia_internacao',
      label: 'Cirurgia ou internação',
      question: 'cirurgia',
      operator: 'equals',
      value: 'Sim',
      sort_order: 2,
    },
    {
      rule_key: 'historico_familiar',
      label: 'Histórico familiar',
      question: 'historico_familiar',
      operator: 'has_any_except',
      exceptions: ['Nenhuma', 'Não sei'],
      show_answer_of: ['historico_familiar', 'historico_familiar_outra'],
      sort_order: 3,
    },
    {
      rule_key: 'medicamentos_em_uso',
      label: 'Medicamentos em uso',
      question: 'usa_medicamentos',
      operator: 'equals',
      value: 'Sim',
      sort_order: 4,
    },
  ],
};
