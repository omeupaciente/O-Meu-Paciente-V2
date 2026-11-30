import nutrologiaJson from './nutrologia-dr-rodrigo.form.json';

export type BuilderQuestionType =
  | 'text'
  | 'textarea'
  | 'date_text'
  | 'phone'
  | 'city_uf'
  | 'yes_no'
  | 'single'
  | 'segmented'
  | 'chips'
  | 'scale_5'
  | 'upload'
  | 'note';

export interface BuilderShowIf {
  question: string;
  equals: string;
}

export interface BuilderOptionDetails {
  key: string;
  type: 'text' | 'textarea';
  label: string;
  placeholder?: string;
}

export interface BuilderQuestionOption {
  label: string;
  details?: BuilderOptionDetails;
  exclusive?: boolean;
  separate?: boolean;
  show_if?: BuilderShowIf;
}

export interface BuilderQuestion {
  key: string;
  type: BuilderQuestionType;
  label?: string;
  text?: string;
  placeholder?: string;
  help?: string;
  options?: (string | BuilderQuestionOption)[];
  show_if?: BuilderShowIf;
  autocomplete?: string;
  uf_key?: string;
  cta?: string;
  category?: string;
  optional?: boolean;
  patient_field?: string;
  uf_patient_field?: string;
}

export interface BuilderScreen {
  id: string;
  stage: string;
  title?: string;
  questions: BuilderQuestion[];
  final?: boolean;
}

export interface BuilderStage {
  id: string;
  title: string;
}

export interface BuilderRule {
  key: string;
  when: {
    question: string;
    equals?: string;
    has_any_except?: string[];
  };
  level: 'atencao';
  label: string;
  show_answer_of?: string[];
  approvedAt?: string;
}

export interface ClinicFormDefinition {
  id: string;
  doctorId: string;
  key: string;
  version: string;
  publishedAtLabel?: string;
  approvedByLabel?: string;
  status: 'published' | 'draft';
  title: string;
  specialty: string;
  intro: string;
  theme?: string;
  stages: BuilderStage[];
  screens: BuilderScreen[];
  rules: BuilderRule[];
  closing: {
    how_found?: string;
    consent_text_version?: string;
    consent_text: string;
    submit_label: string;
  };
}

export const QUESTION_TYPE_LABELS: Record<BuilderQuestionType, string> = {
  yes_no: 'Não | Sim',
  single: 'Lista de opções (escolha única)',
  chips: 'Múltipla escolha (chips)',
  segmented: 'Seleção rápida (segmentado)',
  scale_5: 'Escala de 1 a 5',
  text: 'Texto curto',
  textarea: 'Texto longo',
  date_text: 'Data (DD/MM/AAAA)',
  phone: 'Telefone (WhatsApp)',
  city_uf: 'Cidade e UF',
  upload: 'Envio de arquivo / foto',
  note: 'Texto informativo',
};

const nutrologiaForm: ClinicFormDefinition = {
  id: 'form-nutro-rodrigo',
  doctorId: 'doc-rodrigo',
  key: nutrologiaJson.key,
  version: nutrologiaJson.version,
  publishedAtLabel: '11/10/2026',
  approvedByLabel: 'Dr. Rodrigo',
  status: 'published',
  title: nutrologiaJson.title,
  specialty: nutrologiaJson.specialty,
  intro: nutrologiaJson.intro,
  theme: 'default',
  stages: nutrologiaJson.stages as BuilderStage[],
  screens: nutrologiaJson.screens as BuilderScreen[],
  rules: (nutrologiaJson.rules as BuilderRule[]).map((r) => ({
    ...r,
    approvedAt: '11/10/2026',
  })),
  closing: nutrologiaJson.closing,
};

const geriatriaForm: ClinicFormDefinition = {
  id: 'form-geriatria-rodrigo',
  doctorId: 'doc-rodrigo',
  key: 'geriatria-dr-rodrigo',
  version: '2026-11-12',
  publishedAtLabel: '12/11/2026',
  approvedByLabel: 'Dr. Rodrigo',
  status: 'published',
  title: 'Pré-consulta — Geriatria',
  specialty: 'Geriatria',
  intro: 'Queremos conhecer o paciente e sua rotina antes da consulta. Pode ser preenchido pelo próprio paciente, familiar ou cuidador.',
  theme: 'default',
  stages: [
    { id: 'dados', title: 'Dados do paciente' },
    { id: 'motivo', title: 'Motivo da consulta' },
    { id: 'historico', title: 'Histórico de saúde' },
    { id: 'medicamentos', title: 'Medicamentos' },
    { id: 'cognicao', title: 'Memória, humor e sono' },
    { id: 'nutricao', title: 'Alimentação e intestino' },
    { id: 'mobilidade', title: 'Mobilidade e independência' },
    { id: 'exames', title: 'Hábitos, exames e envio' },
  ],
  screens: [
    {
      id: 'g-identificacao',
      stage: 'dados',
      title: 'Dados do paciente',
      questions: [
        {
          key: 'g_informante',
          type: 'single',
          label: 'Quem está preenchendo este formulário?',
          options: [
            'O próprio paciente',
            {
              label: 'Familiar ou acompanhante',
              details: { key: 'g_parentesco', type: 'text', label: 'Seu nome e grau de parentesco', placeholder: 'Ex.: Maria (filha)' },
            },
            'Cuidador',
          ],
        },
        {
          key: 'g_nome',
          type: 'text',
          label: 'Nome completo do paciente',
          placeholder: 'Nome completo',
        },
        {
          key: 'g_nascimento',
          type: 'date_text',
          label: 'Data de nascimento',
          placeholder: 'DD/MM/AAAA',
        },
      ],
    },
    {
      id: 'g-motivo',
      stage: 'motivo',
      title: 'Motivo da consulta',
      questions: [
        {
          key: 'g_motivo',
          type: 'textarea',
          label: 'Qual é o principal motivo desta consulta?',
          placeholder: 'Descreva com suas palavras',
        },
        {
          key: 'g_tempo',
          type: 'text',
          label: 'Há quanto tempo apresenta esta queixa?',
          placeholder: 'Ex.: 6 meses',
        },
      ],
    },
    {
      id: 'g-preocupacao',
      stage: 'motivo',
      questions: [
        {
          key: 'g_preocupacao',
          type: 'textarea',
          label: 'O que mais preocupa você ou sua família na saúde hoje?',
          placeholder: 'Ex.: risco de quedas, esquecimento, perda de peso',
        },
      ],
    },
    {
      id: 'g-doencas',
      stage: 'historico',
      questions: [
        {
          key: 'g_doencas',
          type: 'chips',
          label: 'O paciente já recebeu diagnóstico de alguma destas condições?',
          help: 'Marque todas que se aplicam.',
          options: [
            'Hipertensão',
            'Diabetes',
            'Doença cardíaca',
            'AVC',
            'Doença renal',
            'Alteração da tireoide',
            'Demência ou alteração de memória',
            'Parkinson',
            'Osteoporose',
            'Depressão ou ansiedade',
            { label: 'Outra', details: { key: 'g_doencas_outra', type: 'text', label: 'Qual?' } },
            { label: 'Nenhuma', exclusive: true },
          ],
        },
      ],
    },
    {
      id: 'g-alergia-cirurgia',
      stage: 'historico',
      title: 'Alergias e internações',
      questions: [
        {
          key: 'g_alergia',
          type: 'yes_no',
          label: 'Tem alergia a algum medicamento?',
          options: [
            'Não',
            { label: 'Sim', details: { key: 'g_alergia_qual', type: 'text', label: 'Qual medicamento e reação?' } },
          ],
        },
        {
          key: 'g_cirurgia',
          type: 'yes_no',
          label: 'Fez cirurgia ou ficou internado(a) nos últimos 2 anos?',
          options: [
            'Não',
            { label: 'Sim', details: { key: 'g_cirurgia_qual', type: 'text', label: 'Qual cirurgia ou motivo?' } },
          ],
        },
      ],
    },
    {
      id: 'g-medicamentos',
      stage: 'medicamentos',
      title: 'Medicamentos em uso',
      questions: [
        {
          key: 'g_meds_lista',
          type: 'textarea',
          label: 'Quais medicamentos ou suplementos utiliza atualmente?',
          help: 'Se preferir, pode enviar foto da receita na próxima tela.',
          placeholder: 'Ex.: Losartana 50 mg pela manhã',
        },
        {
          key: 'g_meds_admin',
          type: 'segmented',
          label: 'Quem organiza e administra os medicamentos?',
          options: ['Paciente', 'Familiar', 'Cuidador'],
        },
      ],
    },
    {
      id: 'g-cognicao',
      stage: 'cognicao',
      title: 'Memória e humor',
      questions: [
        {
          key: 'g_memoria',
          type: 'yes_no',
          label: 'Percebeu piora recente da memória no dia a dia?',
          options: ['Não', 'Sim'],
        },
        {
          key: 'g_humor',
          type: 'yes_no',
          label: 'Houve mudança recente de humor, desânimo ou irritabilidade?',
          options: ['Não', 'Sim'],
        },
        {
          key: 'g_sono',
          type: 'segmented',
          label: 'Como é a qualidade do sono?',
          options: ['Bom', 'Regular', 'Ruim'],
        },
      ],
    },
    {
      id: 'g-nutricao',
      stage: 'nutricao',
      title: 'Apetite e peso',
      questions: [
        {
          key: 'g_apetite',
          type: 'segmented',
          label: 'Como está o apetite atualmente?',
          options: ['Normal', 'Reduzido', 'Aumentado'],
        },
        {
          key: 'g_perda_peso',
          type: 'yes_no',
          label: 'Houve perda de peso sem querer nos últimos 6 meses?',
          options: ['Não', 'Sim'],
        },
        {
          key: 'g_degluticao',
          type: 'yes_no',
          label: 'Tem dificuldade para mastigar, engolir ou engasgos?',
          options: ['Não', 'Sim'],
        },
      ],
    },
    {
      id: 'g-intestino',
      stage: 'nutricao',
      questions: [
        {
          key: 'g_intestino',
          type: 'chips',
          label: 'Como funciona o intestino do paciente?',
          help: 'Marque todas que se aplicam.',
          options: [
            'Funciona bem, quase todos os dias',
            'Preso / constipação',
            'Diarreia com frequência',
            'Alterna entre preso e solto',
            'Usa laxante com frequência',
            'Perda de controle / escapes',
          ],
        },
      ],
    },
    {
      id: 'g-mobilidade',
      stage: 'mobilidade',
      title: 'Mobilidade e quedas',
      questions: [
        {
          key: 'g_auxilio',
          type: 'single',
          label: 'O paciente caminha sem auxílio ou usa algum apoio?',
          options: ['Caminha sem auxílio', 'Bengala', 'Andador', 'Cadeira de rodas'],
        },
        {
          key: 'g_quedas',
          type: 'yes_no',
          label: 'Teve alguma queda nos últimos 12 meses?',
          options: ['Não', 'Sim'],
        },
        {
          key: 'g_levantar',
          type: 'yes_no',
          label: 'Tem dificuldade para levantar da cadeira ou subir escadas?',
          options: ['Não', 'Sim'],
        },
      ],
    },
    {
      id: 'g-independencia',
      stage: 'mobilidade',
      questions: [
        {
          key: 'g_avds',
          type: 'chips',
          label: 'Precisa de ajuda para alguma atividade do dia a dia?',
          help: 'Marque todas que se aplicam.',
          options: [
            { label: 'Não precisa de ajuda', exclusive: true },
            'Banho ou vestir-se',
            'Alimentação',
            'Higiene ou uso do banheiro',
            'Organizar ou tomar medicamentos',
            'Cuidar das finanças',
            'Fazer compras',
            'Sair de casa',
          ],
        },
      ],
    },
    {
      id: 'g-habitos',
      stage: 'exames',
      title: 'Hábitos e atividade física',
      questions: [
        {
          key: 'g_fumo',
          type: 'single',
          label: 'Sobre o tabagismo:',
          options: ['Nunca fumou', 'Já fumou, mas parou', 'Fuma atualmente'],
        },
        {
          key: 'g_atividade',
          type: 'segmented',
          label: 'Pratica alguma atividade física ou fisioterapia?',
          options: ['Não', '1 a 2x/semana', '3x ou mais'],
        },
      ],
    },
    {
      id: 'g-exames-envio',
      stage: 'exames',
      final: true,
      title: 'Exames e observações',
      questions: [
        {
          key: 'g_exames_arquivos',
          type: 'upload',
          label: 'Se tiver exames ou receitas recentes, anexe aqui:',
          cta: 'Toque para enviar foto ou PDF',
          category: 'exames',
          optional: true,
        },
        {
          key: 'g_observacoes',
          type: 'textarea',
          label: 'Alguma observação importante que gostaria de compartilhar?',
          placeholder: 'Opcional',
          optional: true,
        },
      ],
    },
  ],
  rules: [],
  closing: {
    consent_text_version: 'v1',
    consent_text: 'Li e autorizo o uso dos dados de saúde para o atendimento médico, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).',
    submit_label: 'Enviar pré-consulta',
  },
};

const endocrinologiaCarolinaForm: ClinicFormDefinition = {
  id: 'form-endo-carolina',
  doctorId: 'doc-carolina',
  key: 'endocrinologia-dra-carolina',
  version: '2026-10-15',
  publishedAtLabel: '15/10/2026',
  approvedByLabel: 'Dra. Carolina Ritzmann Ziliotto',
  status: 'published',
  title: 'Pré-consulta — Endocrinologia e Metabologia',
  specialty: 'Endocrinologia e Metabologia',
  intro: 'Queremos entender seus sintomas, metabolismo e rotina antes da consulta. Preencha com calma.',
  theme: 'default',
  stages: [
    { id: 'identificacao', title: 'Sobre você' },
    { id: 'motivo', title: 'Motivo da consulta' },
    { id: 'historico', title: 'Saúde e hormônios' },
    { id: 'sintomas', title: 'Sintomas, energia e sono' },
    { id: 'rotina', title: 'Alimentação e exames' },
  ],
  screens: [
    {
      id: 'c-sobre',
      stage: 'identificacao',
      title: 'Sobre você',
      questions: [
        { key: 'c_nome', type: 'text', label: 'Qual é seu nome completo?', placeholder: 'Seu nome completo' },
        { key: 'c_nascimento', type: 'date_text', label: 'Qual é sua data de nascimento?', placeholder: 'DD/MM/AAAA' },
        { key: 'c_sexo', type: 'yes_no', label: 'Qual é seu sexo biológico?', options: ['Feminino', 'Masculino'] },
      ],
    },
    {
      id: 'c-motivo',
      stage: 'motivo',
      questions: [
        {
          key: 'c_motivo',
          type: 'chips',
          label: 'O que te trouxe até a Dra. Carolina?',
          help: 'Marque todas que se aplicam.',
          options: [
            'Dificuldade para emagrecer',
            'Tireoide',
            'Cansaço',
            'Queda de cabelo',
            'Alterações hormonais / menopausa',
            'Diabetes ou resistência à insulina',
            { label: 'Outro', details: { key: 'c_motivo_outro', type: 'text', label: 'Qual?' } },
          ],
        },
      ],
    },
    {
      id: 'c-doencas',
      stage: 'historico',
      questions: [
        {
          key: 'c_doencas',
          type: 'chips',
          label: 'Você já recebeu diagnóstico de alguma destas condições?',
          options: [
            'Hipotireoidismo',
            'Hipertireoidismo',
            'Diabetes tipo 2',
            'Resistência à insulina',
            'SOP (Ovários Policísticos)',
            'Colesterol elevado',
            { label: 'Nenhuma', exclusive: true },
          ],
        },
      ],
    },
    {
      id: 'c-medicamentos',
      stage: 'historico',
      title: 'Medicamentos e hormônios',
      questions: [
        {
          key: 'c_usa_meds',
          type: 'yes_no',
          label: 'Usa algum medicamento ou hormônio atualmente?',
          options: [
            'Não',
            { label: 'Sim', details: { key: 'c_meds_quais', type: 'textarea', label: 'Quais medicamentos e doses?' } },
          ],
        },
        {
          key: 'c_emagrecer',
          type: 'yes_no',
          label: 'Já usou medicação para emagrecer?',
          options: [
            'Não',
            { label: 'Sim', details: { key: 'c_emagrecer_qual', type: 'text', label: 'Qual medicação?' } },
          ],
        },
      ],
    },
    {
      id: 'c-sintomas',
      stage: 'sintomas',
      title: 'Energia e sono',
      questions: [
        {
          key: 'c_energia',
          type: 'scale_5',
          label: 'Como você avalia sua energia no dia a dia?',
          options: ['Muito baixa', 'Baixa', 'Regular', 'Boa', 'Muito boa'],
        },
        {
          key: 'c_sono',
          type: 'scale_5',
          label: 'Como você avalia a qualidade do seu sono?',
          options: ['Muito ruim', 'Ruim', 'Regular', 'Bom', 'Muito bom'],
        },
      ],
    },
    {
      id: 'c-exames',
      stage: 'rotina',
      final: true,
      title: 'Exames e envio',
      questions: [
        {
          key: 'c_exames',
          type: 'upload',
          label: 'Anexe seus exames recentes (opcional)',
          cta: 'Toque para enviar os exames',
          category: 'exames',
          optional: true,
        },
      ],
    },
  ],
  rules: [
    {
      key: 'c_hipotireoidismo',
      when: { question: 'c_doencas', has_any_except: ['Nenhuma'] },
      level: 'atencao',
      label: 'Condição endócrina pré-existente',
    },
    {
      key: 'c_uso_med_emagrecer',
      when: { question: 'c_emagrecer', equals: 'Sim' },
      level: 'atencao',
      label: 'Uso prévio de medicação para emagrecer',
    },
  ],
  closing: {
    consent_text_version: 'v1',
    consent_text: 'Li e autorizo o uso dos meus dados de saúde para o meu atendimento, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).',
    submit_label: 'Enviar pré-consulta',
  },
};

export const INITIAL_CLINIC_FORMS: ClinicFormDefinition[] = [
  nutrologiaForm,
  geriatriaForm,
  endocrinologiaCarolinaForm,
];

export function cloneFormDefinition(form: ClinicFormDefinition): ClinicFormDefinition {
  return JSON.parse(JSON.stringify(form));
}
