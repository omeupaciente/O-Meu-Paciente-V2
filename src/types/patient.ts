/**
 * O Meu Paciente — Tipos de Domínio e Contratos de Dados
 * Versão revisada de acordo com as especificações de arquitetura do ChatGPT e manual v3.1.
 * 
 * Separação rigorosa de responsabilidades:
 * 1. Multi-tenant e Vínculos Clínicos (Tenant, Doctor, Secretary)
 * 2. Paciente & Proteção de Dados LGPD (cpfEncrypted, cpfBlindIndex, cpfMasked)
 * 3. Ciclo de Vida da Pré-Consulta Desacoplado:
 *    - PreConsultaInvitation (Convite temporário com tokenHash e controle de tentativas)
 *    - PreConsultaDraft (Rascunho de preenchimento com número de revisão)
 *    - PreConsultaSubmission (Envio definitivo, imutável e auditado)
 *    - SubmissionReadStatus (Controle de leitura médica sem alterar o convite)
 * 4. Tipagem estrita de respostas e versionamento de formulários (FormVersion)
 */

export type Speciality = 'Endocrinologia' | 'Nutrologia' | 'Geriatria' | 'Oncologia' | 'Clínica Geral';

export type FormType = 'nutrologia' | 'geriatria' | 'endocrinologia' | 'fca';

// ==========================================
// 1. MULTI-TENANT & PROFISSIONAIS
// ==========================================

export interface Tenant {
  id: string; // ex: 'tenant-clinica-alphaville'
  name: string;
  slug: string;
  cnpj?: string;
  active: boolean;
  createdAt: string;
}

export interface Doctor {
  id: string;
  tenantId?: string;
  name: string;
  crm: string;
  rqe?: string;
  specialty: Speciality;
  subSpecialty?: string;
  consultory: string;
  avatarUrl?: string;
  logoPath?: string;
  unreadCount?: number;
  active?: boolean;
}

export interface Secretary {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  active: boolean;
}

// ==========================================
// 2. PACIENTE & SEGURANÇA LGPD
// ==========================================

export interface Patient {
  id: string;
  tenantId?: string;
  name: string;
  // Representações separadas de CPF conforme LGPD:
  cpfMasked: string; // ex: '***.319.420-**' para exibição segura na UI
  cpfEncrypted?: string; // Criptografia reversível (AES-GCM / pgcrypto) para visualização médica autorizada
  cpfBlindIndex?: string; // HMAC-SHA-256 com chave secreta por tenant para busca indexada sem texto claro
  cpfBlindHash?: string; // Alias seguro para blind index em código de teste e mock
  birthDate: string;
  age: number;
  gender: 'Feminino' | 'Masculino' | 'Outro';
  city?: string;
  state?: string;
  profession?: string;
  phone: string;
  email?: string;
}

// ==========================================
// 3. VERSIONAMENTO DE FORMULÁRIOS & RESPOSTAS
// ==========================================

export type AnswerValue =
  | string
  | number
  | boolean
  | null
  | string[]
  | number[];

export type FormAnswers = Record<string, AnswerValue>;

export interface FormAlertRule {
  id: string;
  questionId: string;
  condition: 'equals' | 'greaterThan' | 'contains';
  value: any;
  alertTitle: string;
  alertDescription: string;
}

export interface FormQuestion {
  id: string;
  text: string;
  type: 'text' | 'radio' | 'checkbox' | 'number' | 'scale' | 'file';
  options?: string[];
  required: boolean;
  alerts: FormAlertRule[];
}

export interface FormVersion {
  id: string;
  formType: FormType;
  title: string;
  version: string;
  publishedAt: string;
  active: boolean;
  questions: FormQuestion[];
}

// ==========================================
// 4. CICLO DE VIDA DA PRÉ-CONSULTA (DESACOPLADO)
// ==========================================

export type InvitationStatus =
  | 'PENDENTE'         // Link gerado, aguardando abertura pelo paciente
  | 'EM_PREENCHIMENTO' // Paciente abriu e está respondendo (rascunho ativo)
  | 'CONCLUIDA'        // Respostas enviadas e token invalidado
  | 'REVOGADA';        // Cancelado pela secretária ou novo link emitido

export interface AccessSecurity {
  failedCpfAttempts: number; // Máximo 5 tentativas (bloqueio de 15 min após 5 erros)
  lockedUntil: string | null; // Bloqueio temporário de 15 minutos em caso de abuso
}

/**
 * PreConsultaInvitation: Controla a credencial e integridade do link.
 * O link não expira por tempo; só fica inválido quando o paciente envia.
 */
export interface PreConsultaInvitation {
  id: string;
  tenantId: string;
  patientId: string;
  doctorId: string;
  formVersionId: string;
  tokenHash: string; // SHA-256 do token aleatório de 256 bits
  status: InvitationStatus;
  security: AccessSecurity;
  createdAt: string;
  completedAt?: string;
  revokedAt?: string;
}

/**
 * PreConsultaDraft: Armazena o rascunho de preenchimento em andamento.
 * Permite que pacientes (especialmente idosos) interrompam e retomem sem perda de dados.
 */
export interface PreConsultaDraft {
  id: string;
  invitationId: string;
  tenantId: string;
  revision: number; // Incrementado a cada autosave
  currentStep: number;
  answers: FormAnswers;
  savedAt: string;
}

/**
 * PreConsultaSubmission: Respostas consolidadas, imutáveis e auditadas.
 * Gravadas em uma única transação atômica que simultaneamente invalida o convite.
 */
export interface PreConsultaSubmission {
  id: string;
  tenantId: string;
  invitationId: string;
  patientId: string;
  doctorId: string;
  formVersionId: string;
  answers: FormAnswers;
  submittedAt: string;
  filledBy: 'paciente' | 'cuidador' | 'familiar';
  filledByName?: string;
  filledByRelation?: string;
  readStatus: SubmissionReadStatus;
}

/**
 * SubmissionReadStatus: Registro desacoplado de visualização pelo médico.
 * Abrir a ficha não altera a segurança do convite original.
 */
export interface SubmissionReadStatus {
  firstViewedAt: string | null;
  lastViewedAt: string | null;
  viewedByDoctorId: string | null;
}

// ==========================================
// 5. ESTRUTURAS AUXILIARES & ADAPTADORES DE UI
// ==========================================

// ==========================================
// 5. ESTRUTURAS AUXILIARES & ADAPTADORES DE UI
// ==========================================

export type PreConsultaStatus = 'AGUARDANDO' | 'RECEBIDA' | 'VISUALIZADA';

export interface AlertSignal {
  id: string;
  title: string;
  description: string;
  questionOrigin: string;
}

export interface ExamFile {
  id: string;
  fileName: string;
  fileType: 'pdf' | 'image';
  fileSize: string;
  uploadedAt: string;
  previewUrl?: string;
  category: 'Hemograma' | 'Hormonal' | 'Ultrassom' | 'Receita' | 'Bioquímica' | 'Imagem / Densitometria' | 'Outros';
}

export type AttachedExam = ExamFile;

export interface ScaleResponse {
  questionId: string;
  label: string;
  value: number; // 1-5
  percentage: number;
  displayText: string;
}

export interface QuestionAnswer {
  questionId: string;
  sectionTitle: string;
  questionText: string;
  answerText: string;
  category?: string;
}

export interface GeriatriaEvaluation {
  informante: 'O próprio paciente' | 'Familiar ou acompanhante' | 'Cuidador';
  acompanhanteParentesco?: string;
  motivoConsulta: string;
  tempoQueixa: string;
  preocupacaoPrincipal: string;
  doencas: string[];
  doencasOutras?: string;
  alergiaMedicamento: { tem: boolean; qual?: string };
  cirurgiaInternacao: { tem: boolean; qual?: string };
  medicamentosLista: string;
  quemAdministraMedicamentos: 'Paciente' | 'Familiar' | 'Cuidador';
  fotosReceitaOuEmbalagem?: string[];
  memoriaPiora: boolean;
  mudancaComportamentoHumor: boolean;
  sono: 'Bom' | 'Regular' | 'Ruim';
  apetite: 'Normal' | 'Reduzido' | 'Aumentado';
  perdaPesoRecente: boolean;
  reducaoAlimentar: boolean;
  dificuldadeMastigarEngolir: boolean;
  funcionamentoIntestino: string[];
  caminhaSemAuxilio: boolean;
  auxilioCaminhar: 'Não' | 'Bengala' | 'Andador' | 'Cadeira de rodas' | 'Outro';
  auxilioCaminharOutro?: string;
  quedaUltimos12Meses: boolean;
  dificuldadeLevantarOuSubirEscadas: boolean;
  ajudaAtividadesDia: string[];
  ajudaAtividadesOutras?: string;
  fumo: 'Nunca fumou' | 'Fuma atualmente' | 'Já fumou, mas parou';
  bebidaAlcoolica: boolean;
  atividadeFisica: 'Não' | 'Sim, 1 a 2 vezes por semana' | 'Sim, 3 a 4 vezes por semana' | 'Sim, 5 vezes ou mais por semana';
  possuiExames: boolean;
  examesArquivos?: string[];
  observacoesLivres?: string;
}

export interface AvaliacaoAlimentarResponse {
  id: string;
  patientId: string;
  doctorId: string;
  respondedAt: string;
  dietPattern: string;
  efcaEvaluation?: {
    scores: Array<{
      id: string;
      nome: string;
      soma: number;
      totalMaximo: number;
      mediaPorPergunta?: number;
      displaySoma: string;
      classificacao: 'Baixo' | 'Médio' | 'Alto';
    }>;
    predominante: string;
    respostas?: Record<number, number>;
  };
  fcaEvaluation?: {
    scores: Array<{
      id: string;
      nome: string;
      soma: number;
      totalMaximo: number;
      mediaPorPergunta?: number;
      displaySoma: string;
      classificacao: 'Baixo' | 'Médio' | 'Alto';
    }>;
    predominante: string;
    respostas?: Record<number, number>;
  };
}

/**
 * PreConsultaResponse: Adaptador de apresentação para compatibilidade
 * com as visualizações aprovadas do médico e secretária no front-end.
 */
export interface PreConsultaResponse {
  id: string;
  patientId: string;
  doctorId: string;
  tenantId?: string;
  status: PreConsultaStatus;
  sentAt: string;
  respondedAt?: string;
  viewedAt?: string;
  specialty: Speciality;
  primaryGoal: string;
  chiefComplaint: string;
  declaredComorbidities: string[];
  medicationsInUse: Array<{ name: string; dosage: string; frequency: string }>;
  symptomsTags: string[];
  lifestyleHabits: {
    sleep: string;
    exercise: string;
    bowelHabit: string;
    stressLevel: string;
    dietPattern: string;
    waterIntake: string;
  };
  visualScales: ScaleResponse[];
  alerts: AlertSignal[];
  attachedExams: ExamFile[];
  fullResponses: QuestionAnswer[];
  evaluationType?: '1ª vez' | 'Retorno' | 'Acompanhamento';
  formName?: string;
  receivedDisplay?: string;
  isDuplicateWarning?: boolean;
  needsConfirmation?: boolean;
  archived?: boolean;
  inviteToken?: string;
  geriatriaEvaluation?: GeriatriaEvaluation;
}

export interface FullPatientRecord {
  patient: Patient;
  preConsulta?: PreConsultaResponse;
  avaliacaoAlimentar?: AvaliacaoAlimentarResponse;
}
