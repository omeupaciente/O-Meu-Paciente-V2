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

## Plano de Desenvolvimento (Versão 30/11/2026 — 10 etapas em sequência)

O protótipo de todas as telas foi desenvolvido. O roteiro oficial para refinamento, fechamento da programação e publicação do código está registrado em `PLANO_DESENVOLVIMENTO_20261130.md`:
- Etapa 1: Entrar no sistema (login real, expiração, saída);
- Etapa 2: Esqueleto do painel (menu, cabeçalho, médico, tokens v3.1, mobile);
- Etapa 3: Visão geral com a fila (15 itens, busca, status, remoção de arquivados);
- Etapa 4: Enviar pré-consulta (busca/cadastro CPF, WhatsApp, link);
- Etapa 5: Formulário do paciente (bloqueio CPF, rascunho, anexos, termo, blindagem de leitura pré-envio);
- Etapa 6: Ficha do paciente (resumo, respostas, sinais, anexos, visualização médica);
- Etapa 7: Sinais de atenção programados (endocrinologia, EFCA, geriatria, trava de cadastro);
- Etapa 8: Administração (gestão de profissionais, auditoria de acesso);
- Etapa 9: Portas de produção (banco de produção, testes, conferência, domínio);
- Etapa 10: Direitos do paciente e papel assinado (LGPD, termos, contratos).

Trava de partida: conferir sincronização da maquete (menu 4 itens vs 2 itens) antes da Etapa 2.

## Estado atual do projeto (Dezembro de 2026)

- **Etapas 1 a 10 100% concluídas, testadas e commitadas:**
  - Etapa 1: Entrar no sistema & Troca de senha pelo suporte
  - Etapa 2: Esqueleto do painel & Menu lateral adaptativo
  - Etapa 3: Visão geral com a fila e gerenciamento de links
  - Etapa 4: Envio de pré-consulta e geração de links seguros via WhatsApp
  - Etapa 5: Formulário do paciente (telas guiadas, validação de CPF, anexos, termo de aceite)
  - Etapa 6: Ficha do paciente (resumo, respostas em 15 seções, escalas visuais EFCA/Diabetes e mobile responsivo)
  - Etapa 7: Sinais de atenção programados e regras clínicas
  - Etapa 8: Administração central (gestão de equipes, consultórios e suporte)
  - Etapa 9: Portas de produção (banco dedicado, cópia de segurança, domínio e SSL)
  - Etapa 10: Direitos do paciente e conformidade LGPD / CFM
- As 5 Edge Functions em `supabase/functions/` estão escritas e alinhadas ao schema;
- Banco Supabase estruturado com RLS e bucket privado de exames.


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
