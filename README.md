# O Meu Paciente

Plataforma que prepara a consulta médica. A secretária gera um link individual, o paciente
responde no celular, a resposta entra no painel protegido do médico.

**Leia este arquivo antes de alterar qualquer coisa neste repositório.**

## O que este sistema NÃO é

Não é prontuário. Não é agenda. Não é prescrição. Não é diagnóstico automático.
Não use essas palavras no código, nos comentários nem em texto de interface.

O sistema organiza e apresenta informações. Só o médico interpreta.

## Regras de trabalho

1. Faça exatamente o que o comando pede. Nada além;
2. Não proponha próximos passos. A direção vem da responsável pelo produto, não daqui;
3. Não invente relatório. Se uma tarefa não foi feita, escreva NÃO FEITO e o motivo;
4. Todo relatório traz, por arquivo: caminho completo, resultado real de `wc -l`,
   primeira linha do arquivo, e FEITO ou NÃO FEITO;
5. Não copie código de outros projetos;
6. Não crie a pasta `public/assets/`. Não suba arquivos `.zip` ao repositório.

## Conteúdo clínico — nunca alterar

Perguntas, opções e textos clínicos não podem ser inventados, excluídos, resumidos nem
reescritos. Nem para melhorar a redação.

| Formulário | Situação |
|---|---|
| `src/forms/nutrologia-dr-rodrigo.form.json` | APROVADO pelo médico em 11/10/2026 |
| `CarolinaFormFlow.tsx`, `FcaFormFlow.tsx` | PROVISÓRIO, sem fonte, não aprovado |
| `GeriatriaFormFlow.tsx` | Aprovação não confirmada |

Os três últimos são sobra de protótipo. Não os trate como prontos e não os cite como
funcionalidade entregue.

## Fora da versão 1

Não desenvolver, não melhorar, não citar como entregue:

- Indicadores (`IndicadoresView.tsx`);
- Central de exames (`ExamesView.tsx`);
- Relatório em PDF.

São telas de protótipo que ainda estão no repositório.

## Estado real (09/11/2026)

- As 5 Edge Functions em `supabase/functions/` estão **escritas, não publicadas**.
  Nenhuma roda hoje;
- O banco Supabase tem 17 tabelas com RLS **já ativa**. Não é tarefa pendente;
- Não existe dado de teste: 0 médicos, 0 convites;
- O sistema **não funciona de ponta a ponta** ainda.

As 5 funções são: `patient-open`, `patient-confirm-cpf`, `patient-save-draft`,
`patient-submit`, `patient-upload-file`.

## Segurança

- `service_role` só em Edge Function, nunca no navegador, nunca no repositório;
- Segredos (`CPF_PEPPER` e outros) só em variável de ambiente do servidor;
- Regras de sinal de atenção ficam no servidor, em
  `supabase/functions/_shared/form-rules.ts`. Nunca vindas do navegador: o paciente
  poderia adulterar quais sinais o médico vê;
- Dados de paciente em exemplos são sempre fictícios.

## Onde está a verdade

A documentação oficial do produto não está neste repositório. Em dúvida sobre escopo,
regra de negócio ou conteúdo clínico: **pergunte, não decida**.
