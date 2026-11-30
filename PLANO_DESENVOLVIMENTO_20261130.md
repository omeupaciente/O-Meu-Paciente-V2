# O Meu Paciente — Plano de Desenvolvimento (Versão 30/11/2026)

Com todos os protótipos de telas desenvolvidos, o foco a partir de agora é refinar, ajustar detalhes, fechar a programação e publicar o código.

---

## 10 ETAPAS EM SEQUÊNCIA

### ETAPA 1 — ENTRAR NO SISTEMA
Primeiro porque sem login de verdade nenhuma tela do painel pode ser testada pelo caminho real, e hoje o painel abre logado sem pedir senha.
- Tela de entrar, duas colunas — aprovado, nada programado;
- Botão sair — não existe;
- Sessão que expira por tempo — não existe;
- Troca de senha pelo suporte, no admin — no protótipo;
- Tela de início neutra, com link discreto para a equipe — no protótipo.
Fica fora: Esqueci minha senha (espera serviço de e-mail).

### ETAPA 2 — ESQUELETO DO PAINEL
Toda tela seguinte vive dentro dele.
- Menu lateral: quais áreas e em que ordem — proposta, nunca aprovada;
- Cabeçalho com nome do médico em atendimento — aprovado, não programado;
- Cartão do médico — proposta;
- Tokens de cor, tipo e espaço do manual v3.1 — no protótipo, a conferir;
- Família de ícones — em aberto.
Decisão que não dá para empurrar: painel no celular.

### ETAPA 3 — VISÃO GERAL COM A FILA
Tela de abertura, a mais usada pela equipe.
- Fila, uma linha por envio — no protótipo;
- Três situações: Enviada, Recebida, Visualizada — aprovado;
- 15 mais recentes com "Mostrar mais" — aprovado (protótipo mostra 30);
- Busca por nome ou CPF completo — no protótipo;
- Filtros e faixa de números por situação — aprovado;
- Reenviar revogando o link anterior — a conferir;
- Copiar o link — aprovado;
- Tirar arquivar, descartar e aba Arquivadas — fora do escopo desde 30/11.

### ETAPA 4 — ENVIAR PRÉ-CONSULTA
Sem gerar link não há como testar formulário nem ficha.
- Buscar paciente por CPF — no protótipo;
- Cadastrar paciente novo — no protótipo;
- Escolher formulário do médico em atendimento — no protótipo;
- Mensagem pronta e abrir no WhatsApp — no protótipo;
- Decidir: página inteira ou janela flutuante — em aberto;
- Abrir de qualquer tela do painel — em aberto.

### ETAPA 5 — FORMULÁRIO DO PACIENTE
Coração do produto, única tela que o paciente vê.
- 1 a 3 perguntas por tela, sem abertura, sem avanço automático — no protótipo;
- Confirmação de CPF com bloqueio após cinco erros — no protótipo;
- Rascunho: fechar e voltar pelo mesmo link — no protótipo;
- Anexar arquivo e foto — no protótipo;
- Termo de aceite com versão registrada — no protótipo;
- Avisos de tela — desenhados, aprovados;
- Logo do médico em branco e tema de cinco cores nos pilotos — no protótipo;
- Corrigir falha grave: equipe lê resposta antes do envio, sem registro — impede paciente real.

### ETAPA 6 — FICHA DO PACIENTE
O que o médico usa. Só testa depois de resposta enviada de verdade.
- Cabeçalho, com quem respondeu quando não foi o paciente — no protótipo;
- Aba Resumo em blocos — no protótipo;
- Aba Respostas completas, com "Sem resposta" e aceite no fim — no protótipo;
- Coluna lateral: sinais de atenção, medicamentos, arquivos — no protótipo;
- Exames e arquivos com janela de visualização — no protótipo;
- Aba Avaliações da EFCA, cinco fenótipos com "X de N" — no protótipo;
- Registro de quem abriu ficha e arquivo — no protótipo;
- Marcar Visualizada só quando o médico abre — no protótipo;
- Envios anteriores do mesmo paciente — aprovado;
- Copiar resumo e copiar link — aprovado;
- Desfazer "visualizada", com registro — aprovado.

### ETAPA 7 — SINAIS DE ATENÇÃO PROGRAMADOS
Impedimento clínico. Hoje só nutrologia tem alerta.
- 6 alertas da endocrinologia — esperando Dra. Carolina;
- Alertas da EFCA — em aberto;
- Alertas da geriatria — não programados;
- Sistema recusar formulário sem regra de alerta — não existe, impede paciente real;
- Nomes dos tipos da EFCA conforme ficha da Dra. Carolina — em aberto.

### ETAPA 8 — ADMINISTRAÇÃO
A Helô usa, não o médico. Precisa existir antes do piloto.
- Lista de profissionais e cadastro — no protótipo;
- Página do profissional — no protótipo;
- Abrir ficha de qualquer médico, com registro — no protótipo;
- Cadastrar a Dra. Carolina — depende da Helô;
- Testar perfil de secretária pelo caminho real — nunca testado;
- Tirar recuperar descartado — fora do escopo desde 30/11.

### ETAPA 9 — PORTAS DE PRODUÇÃO
Não é tela. É o que separa protótipo publicado de sistema no ar.
- Banco de produção separado, pago, com cópia de segurança — não existe;
- Conferência antes de publicar — não existe;
- Testes automáticos no repositório — não existem;
- Revisão do código por programador humano — não feita;
- Domínio próprio registrado e ligado — depende da Helô;
- Tirar a maquete do AI Studio do banco de teste — pendente;
- Ler as 8 funções do servidor procurando decisão escrita só no código — pendente.

### ETAPA 10 — DIREITOS DO PACIENTE E PAPEL ASSINADO
É o que o aceite já promete e o sistema não cumpre.
- Apagar dado a pedido, entregar cópia, dizer prazo de guarda — não existe;
- Política de privacidade e termo de uso fora do login — não existem;
- Contrato com os médicos — não existe;
- Parecer de advogado sobre o termo de aceite — não existe;
- Escrito quem atende pedido de troca de senha e em quanto tempo — depende da Helô.

---

## EM PARALELO, HOJE
(Dependem de gente de fora, não esperam a etapa chegar):
1. **À Dra. Carolina:** 6 alertas da endocrinologia, dúvidas da EFCA, nomes dos tipos;
2. **Ao advogado:** parecer sobre o aceite e contrato com os médicos;
3. **A um programador humano:** revisão do código antes do primeiro paciente;
4. **Para Helô (produto):** ZIP do AI Studio, domínio próprio, `anamnese_geriatria_v2.html`, cadastro da Dra. Carolina.

---

## TRAVA A PARTIDA
A maquete do AI Studio no repositório é cópia velha — menu com 2 itens contra 4 no AI Studio. ZIP ou prints antes da Etapa 2.
