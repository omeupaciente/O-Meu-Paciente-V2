import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  Edit3,
  FileText,
  History,
  MessageCircle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Save,
  Search,
  ShieldAlert,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { Doctor, FullPatientRecord } from '../../types/patient';

export type InteractionFilter = 'pendentes' | 'revisadas' | 'todas';
type DetailTab = 'dados' | 'historico';

export interface EditableChatData {
  nomeCompleto: string;
  telefone: string;
  cpf: string;
  tipoAtendimento:
    | 'Primeira consulta'
    | 'Retorno'
    | 'Remarcação / Cancelamento'
    | 'Receitas e exames'
    | 'Urgência clínica';
  modalidade: 'Particular' | 'Unimed' | 'Cassi' | 'Bradesco Saúde' | 'A confirmar';
  preferenciaHorario: string;
  motivoRelatado: string;
  observacaoRecepcao: string;
}

interface PatientTimelineEvent {
  id: string;
  dateLabel: string;
  time: string;
  origin: 'whatsapp_paciente' | 'automacao_kapso' | 'secretaria' | 'sistema_edicao';
  summary: string;
  detail?: string;
}

export interface WhatsappInteractionItem {
  id: string;
  receivedAtIso: string;
  timeLabel: string;
  dateLabel: string;
  contactName: string;
  phone: string;
  linkedRecordId?: string;
  interactionType: string;
  rawMessage: string;
  channel: string;
  status: 'pendente' | 'revisado' | 'urgencia';
  editedBy?: string;
  editedAt?: string;
  isNewArrival?: boolean;
  extractedData: EditableChatData;
  history: PatientTimelineEvent[];
}

interface PainelSecretariaViewProps {
  doctor: Doctor;
  records: FullPatientRecord[];
  onSelectPatient: (record: FullPatientRecord) => void;
  onOpenConversations: () => void;
  onUpdateLinkedPatient: (
    patientId: string,
    updates: { name: string; phone: string; chiefComplaint?: string }
  ) => void;
  onCreatePatientFromChat: (data: EditableChatData) => string;
}

const FIELD_CLASS =
  'box-border w-full h-[44px] px-3.5 border border-[#C7C6C0] rounded-[10px] bg-white font-dm text-[15px] text-[#172A30] placeholder:text-[#586870] focus:outline-none focus:border-[#2A6478] focus:ring-[3px] focus:ring-[#2A6478]/20 transition-colors';

const TEXTAREA_CLASS =
  'box-border w-full min-h-[82px] px-3.5 py-2.5 border border-[#C7C6C0] rounded-[10px] bg-white font-dm text-[15px] leading-[1.5] text-[#172A30] placeholder:text-[#586870] resize-y focus:outline-none focus:border-[#2A6478] focus:ring-[3px] focus:ring-[#2A6478]/20 transition-colors';

function formatShortTimeNow(): string {
  return new Date().toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function getInitials(name: string): string {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'PC'
  );
}

function buildInitialInteractions(
  doctor: Doctor,
  records: FullPatientRecord[]
): WhatsappInteractionItem[] {
  const firstPatient = records[0];
  const secondPatient = records[1];

  const items: WhatsappInteractionItem[] = [
    {
      id: 'int-01',
      receivedAtIso: '2026-11-25T09:42:18',
      timeLabel: '09:42',
      dateLabel: 'Hoje',
      contactName: 'Carlos Henrique Mendes',
      phone: '(44) 99812-4410',
      interactionType: 'Trava clínica acionada',
      rawMessage:
        'Bom dia, estou com tontura forte e minha pressão deu 18 por 11 agora cedo. Posso tomar outro comprimido?',
      channel: 'WhatsApp · Coexistência',
      status: 'urgencia',
      extractedData: {
        nomeCompleto: 'Carlos Henrique Mendes',
        telefone: '(44) 99812-4410',
        cpf: '***.412.889-**',
        tipoAtendimento: 'Urgência clínica',
        modalidade: 'Particular',
        preferenciaHorario: 'Contato imediato',
        motivoRelatado: 'Tontura forte e PA 180x110 mmHg pela manhã; esposa levando para UPA.',
        observacaoRecepcao: 'Trava clínica orientou pronto-atendimento. Ligar para acompanhar.',
      },
      history: [
        {
          id: 'h-u3',
          dateLabel: 'Hoje',
          time: '09:42',
          origin: 'whatsapp_paciente',
          summary: 'Paciente respondeu pelo WhatsApp',
          detail: 'Minha esposa está me levando para a UPA agora, obrigado.',
        },
        {
          id: 'h-u2',
          dateLabel: 'Hoje',
          time: '09:41',
          origin: 'automacao_kapso',
          summary: 'Trava de segurança clínica ativada',
          detail: 'Robô pausado automaticamente e orientação de pronto-atendimento/192 enviada.',
        },
        {
          id: 'h-u1',
          dateLabel: 'Hoje',
          time: '09:41',
          origin: 'whatsapp_paciente',
          summary: 'Mensagem recebida via WhatsApp',
          detail:
            'Bom dia, estou com tontura forte e minha pressão deu 18 por 11 agora cedo. Posso tomar outro comprimido?',
        },
      ],
    },
    {
      id: 'int-02',
      receivedAtIso: '2026-11-25T09:34:09',
      timeLabel: '09:34',
      dateLabel: 'Hoje',
      contactName: 'Fernanda Oliveira',
      phone: '(44) 99741-8820',
      interactionType: 'Agendamento · Primeira consulta',
      rawMessage:
        'Fernanda Oliveira, particular. Prefiro quinta-feira de manhã se tiver horário. Quero avaliar cansaço e exames da tireoide.',
      channel: 'WhatsApp · Menu interativo',
      status: 'pendente',
      extractedData: {
        nomeCompleto: 'Fernanda Oliveira',
        telefone: '(44) 99741-8820',
        cpf: '',
        tipoAtendimento: 'Primeira consulta',
        modalidade: 'Particular',
        preferenciaHorario: 'Quinta-feira · período da manhã',
        motivoRelatado: 'Avaliação de cansaço persistente e revisão de exames de tireoide.',
        observacaoRecepcao: 'Confirmar encaixe de quinta às 09h30 e enviar link da pré-consulta.',
      },
      history: [
        {
          id: 'h-f4',
          dateLabel: 'Hoje',
          time: '09:34',
          origin: 'automacao_kapso',
          summary: 'Triagem concluída e robô pausado por 12h',
          detail: 'Dados estruturados encaminhados para confirmação da recepção.',
        },
        {
          id: 'h-f3',
          dateLabel: 'Hoje',
          time: '09:34',
          origin: 'whatsapp_paciente',
          summary: 'Enviou dados de agendamento',
          detail:
            'Fernanda Oliveira, particular. Prefiro quinta-feira de manhã se tiver horário. Quero avaliar cansaço e exames da tireoide.',
        },
        {
          id: 'h-f2',
          dateLabel: 'Hoje',
          time: '09:33',
          origin: 'whatsapp_paciente',
          summary: 'Tocou em “Primeira consulta”',
        },
        {
          id: 'h-f1',
          dateLabel: 'Hoje',
          time: '09:32',
          origin: 'whatsapp_paciente',
          summary: 'Escolheu “Agendar consulta” no menu interativo',
        },
      ],
    },
  ];

  if (firstPatient) {
    items.push({
      id: `int-rec-${firstPatient.patient.id}`,
      receivedAtIso: '2026-11-25T09:15:44',
      timeLabel: '09:15',
      dateLabel: 'Hoje',
      contactName: firstPatient.patient.name,
      phone: firstPatient.patient.phone || '(44) 99912-3044',
      linkedRecordId: firstPatient.patient.id,
      interactionType: 'Receitas e exames',
      rawMessage:
        'Sim, por favor! Acabei de pegar o hemograma e a vitamina D no laboratório. Meu telefone mudou para este número novo.',
      channel: 'WhatsApp · Coexistência',
      status: 'pendente',
      extractedData: {
        nomeCompleto: firstPatient.patient.name,
        telefone: firstPatient.patient.phone || '(44) 99912-3044',
        cpf: firstPatient.patient.cpfMasked,
        tipoAtendimento: 'Receitas e exames',
        modalidade: 'Particular',
        preferenciaHorario: 'Antes da próxima consulta',
        motivoRelatado:
          firstPatient.preConsulta?.chiefComplaint ||
          'Envio de novos exames laboratoriais (hemograma e vitamina D).',
        observacaoRecepcao: 'Atualizar telefone no cadastro e reenviar link seguro.',
      },
      history: [
        {
          id: 'h-p3',
          dateLabel: 'Hoje',
          time: '09:15',
          origin: 'whatsapp_paciente',
          summary: 'Paciente confirmou envio de novos exames',
          detail:
            'Sim, por favor! Acabei de pegar o hemograma e a vitamina D no laboratório. Meu telefone mudou para este número novo.',
        },
        {
          id: 'h-p2',
          dateLabel: 'Hoje',
          time: '09:11',
          origin: 'secretaria',
          summary: 'Juliana respondeu pelo celular (Coexistência)',
          detail: 'Ofereceu reenvio do link da pré-consulta; automação pausada por 12h.',
        },
        {
          id: 'h-p1',
          dateLabel: 'Hoje',
          time: '09:08',
          origin: 'whatsapp_paciente',
          summary: 'Escolheu “Receitas e exames” no menu interativo',
        },
      ],
    });
  }

  items.push({
    id: 'int-04',
    receivedAtIso: '2026-11-25T08:52:11',
    timeLabel: '08:52',
    dateLabel: 'Hoje',
    contactName: 'Patrícia Alencar',
    phone: '(44) 99603-1922',
    interactionType: 'Valores e convênios',
    rawMessage: 'Bom dia! Vocês atendem Unimed? Queria saber o valor particular também.',
    channel: 'WhatsApp · Automação Kapso',
    status: 'revisado',
    editedBy: 'Automação Kapso',
    editedAt: '08:52',
    extractedData: {
      nomeCompleto: 'Patrícia Alencar',
      telefone: '(44) 99603-1922',
      cpf: '',
      tipoAtendimento: 'Primeira consulta',
      modalidade: 'Unimed',
      preferenciaHorario: 'Não informado',
      motivoRelatado: 'Dúvida inicial sobre aceitação do convênio Unimed e valor particular.',
      observacaoRecepcao: 'Respondido automaticamente pelo menu; aguardando retorno.',
    },
    history: [
      {
        id: 'h-pa2',
        dateLabel: 'Hoje',
        time: '08:52',
        origin: 'automacao_kapso',
        summary: 'Enviou resposta automática de valores e convênios',
        detail: `Informações do consultório de ${doctor.name} + botões rápidos de agendamento.`,
      },
      {
        id: 'h-pa1',
        dateLabel: 'Hoje',
        time: '08:51',
        origin: 'whatsapp_paciente',
        summary: 'Escolheu “Valores e convênios”',
        detail: 'Bom dia! Vocês atendem Unimed? Queria saber o valor particular também.',
      },
    ],
  });

  if (secondPatient) {
    items.push({
      id: `int-rec-${secondPatient.patient.id}`,
      receivedAtIso: '2026-11-24T16:24:03',
      timeLabel: '16:24',
      dateLabel: 'Ontem',
      contactName: secondPatient.patient.name,
      phone: secondPatient.patient.phone || '(44) 99804-5511',
      linkedRecordId: secondPatient.patient.id,
      interactionType: 'Confirmação de consulta',
      rawMessage: 'Perfeito, muito obrigado! Vou preencher a pré-consulta hoje à noite.',
      channel: 'WhatsApp · Coexistência',
      status: 'revisado',
      editedBy: 'Juliana Prado',
      editedAt: 'Ontem às 16:26',
      extractedData: {
        nomeCompleto: secondPatient.patient.name,
        telefone: secondPatient.patient.phone || '(44) 99804-5511',
        cpf: secondPatient.patient.cpfMasked,
        tipoAtendimento:
          secondPatient.preConsulta?.evaluationType === 'Retorno'
            ? 'Retorno'
            : 'Primeira consulta',
        modalidade: 'Particular',
        preferenciaHorario: 'Sexta-feira às 14h30 (confirmado)',
        motivoRelatado:
          secondPatient.preConsulta?.chiefComplaint || 'Acompanhamento ambulatorial agendado.',
        observacaoRecepcao: 'Link de pré-consulta enviado e confirmado no chat.',
      },
      history: [
        {
          id: 'h-s3',
          dateLabel: 'Ontem',
          time: '16:26',
          origin: 'sistema_edicao',
          summary: 'Juliana Prado revisou e validou os dados',
          detail: 'Horário confirmado e cadastro sincronizado com a ficha.',
        },
        {
          id: 'h-s2',
          dateLabel: 'Ontem',
          time: '16:24',
          origin: 'whatsapp_paciente',
          summary: 'Paciente confirmou recebimento do link',
          detail: 'Perfeito, muito obrigado! Vou preencher a pré-consulta hoje à noite.',
        },
        {
          id: 'h-s1',
          dateLabel: 'Ontem',
          time: '16:20',
          origin: 'secretaria',
          summary: 'Link seguro da pré-consulta enviado no WhatsApp',
        },
      ],
    });
  }

  return items;
}

const SIMULATED_INCOMING_QUEUE: Array<{
  contactName: string;
  phone: string;
  interactionType: string;
  rawMessage: string;
  status: 'pendente' | 'urgencia';
  extractedData: EditableChatData;
}> = [
  {
    contactName: 'Roberto Augusto Silva',
    phone: '(44) 99831-2204',
    interactionType: 'Remarcação · Cassi',
    rawMessage:
      'Oi, sou o Roberto Silva. Preciso remarcar minha consulta de quarta à tarde para semana que vem de manhã, convênio Cassi.',
    status: 'pendente',
    extractedData: {
      nomeCompleto: 'Roberto Augusto Silva',
      telefone: '(44) 99831-2204',
      cpf: '',
      tipoAtendimento: 'Remarcação / Cancelamento',
      modalidade: 'Cassi',
      preferenciaHorario: 'Próxima semana · manhã',
      motivoRelatado: 'Solicitação de remarcação da consulta de quarta-feira à tarde.',
      observacaoRecepcao: 'Checar disponibilidade na agenda da próxima semana.',
    },
  },
  {
    contactName: 'Luciana Ferreira Costa',
    phone: '(44) 99945-7712',
    interactionType: 'Agendamento · Retorno',
    rawMessage:
      'Olá! Meu nome é Luciana Costa, quero marcar retorno com exames de glicemia. Pode ser terça no fim da tarde, Unimed.',
    status: 'pendente',
    extractedData: {
      nomeCompleto: 'Luciana Ferreira Costa',
      telefone: '(44) 99945-7712',
      cpf: '',
      tipoAtendimento: 'Retorno',
      modalidade: 'Unimed',
      preferenciaHorario: 'Terça-feira · final da tarde',
      motivoRelatado: 'Retorno com novos resultados de glicemia.',
      observacaoRecepcao: 'Verificar prazo de retorno e solicitar guia Unimed.',
    },
  },
];

function getStatusDisplay(status: WhatsappInteractionItem['status']): {
  label: string;
  textClass: string;
} {
  switch (status) {
    case 'urgencia':
      return { label: 'Urgência clínica', textClass: 'text-[#A3302B]' };
    case 'pendente':
      return { label: 'Revisar dados', textClass: 'text-[#7A500C]' };
    case 'revisado':
      return { label: 'Revisado', textClass: 'text-[#3B5C51]' };
  }
}

export const PainelSecretariaView: React.FC<PainelSecretariaViewProps> = ({
  doctor,
  records,
  onSelectPatient,
  onOpenConversations,
  onUpdateLinkedPatient,
  onCreatePatientFromChat,
}) => {
  const [interactions, setInteractions] = useState<WhatsappInteractionItem[]>(() =>
    buildInitialInteractions(doctor, records)
  );
  const [selectedId, setSelectedId] = useState<string>('int-02');
  const [filter, setFilter] = useState<InteractionFilter>('pendentes');
  const [searchQuery, setSearchQuery] = useState('');
  const [detailTab, setDetailTab] = useState<DetailTab>('dados');
  const [liveStreamEnabled, setLiveStreamEnabled] = useState(true);
  const [simIndex, setSimIndex] = useState(0);

  const [draftData, setDraftData] = useState<EditableChatData | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);

  useEffect(() => {
    const fresh = buildInitialInteractions(doctor, records);
    setInteractions(fresh);
    setSelectedId(fresh[1]?.id || fresh[0]?.id || '');
    setDetailTab('dados');
    setSaveFeedback(null);
  }, [doctor.id]);

  const selectedInteraction = useMemo(
    () => interactions.find((item) => item.id === selectedId) || interactions[0] || null,
    [interactions, selectedId]
  );

  useEffect(() => {
    if (selectedInteraction) {
      setDraftData({ ...selectedInteraction.extractedData });
      setHasUnsavedChanges(false);
      setSaveFeedback(null);
    }
  }, [selectedInteraction?.id]);

  const linkedRecord = useMemo(() => {
    if (!selectedInteraction?.linkedRecordId) return null;
    return records.find((r) => r.patient.id === selectedInteraction.linkedRecordId) || null;
  }, [records, selectedInteraction]);

  const pendingCount = useMemo(
    () =>
      interactions.filter((i) => i.status === 'pendente' || i.status === 'urgencia').length,
    [interactions]
  );

  const filteredInteractions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return interactions.filter((item) => {
      if (filter === 'pendentes' && item.status !== 'pendente' && item.status !== 'urgencia') {
        return false;
      }
      if (filter === 'revisadas' && item.status !== 'revisado') {
        return false;
      }
      if (!q) return true;
      return (
        item.contactName.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.interactionType.toLowerCase().includes(q)
      );
    });
  }, [interactions, filter, searchQuery]);

  const handleSimulateIncoming = () => {
    const template = SIMULATED_INCOMING_QUEUE[simIndex % SIMULATED_INCOMING_QUEUE.length];
    const shortTime = formatShortTimeNow();
    const newId = `int-live-${Date.now()}`;

    const newItem: WhatsappInteractionItem = {
      id: newId,
      receivedAtIso: new Date().toISOString(),
      timeLabel: shortTime,
      dateLabel: 'Agora',
      contactName: template.contactName,
      phone: template.phone,
      interactionType: template.interactionType,
      rawMessage: template.rawMessage,
      channel: 'WhatsApp · Tempo real (Kapso)',
      status: template.status,
      isNewArrival: true,
      extractedData: { ...template.extractedData },
      history: [
        {
          id: `hist-live-2-${Date.now()}`,
          dateLabel: 'Hoje',
          time: shortTime,
          origin: 'automacao_kapso',
          summary: 'Dados estruturados e enviados para conferência',
          detail: 'Automação pausada por 12h aguardando a recepção.',
        },
        {
          id: `hist-live-1-${Date.now()}`,
          dateLabel: 'Hoje',
          time: shortTime,
          origin: 'whatsapp_paciente',
          summary: 'Mensagem recebida via WhatsApp',
          detail: template.rawMessage,
        },
      ],
    };

    setInteractions((prev) => [
      newItem,
      ...prev.map((item) => ({ ...item, isNewArrival: false })),
    ]);
    setSimIndex((prev) => prev + 1);
    setFilter('pendentes');
    setSelectedId(newId);
    setDetailTab('dados');
  };

  const handleFieldChange = <K extends keyof EditableChatData>(
    key: K,
    value: EditableChatData[K]
  ) => {
    setDraftData((prev) => (prev ? { ...prev, [key]: value } : prev));
    setHasUnsavedChanges(true);
    setSaveFeedback(null);
  };

  const handleSaveEditedData = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedInteraction || !draftData) return;

    const editTime = formatShortTimeNow();
    const nextName = draftData.nomeCompleto.trim() || selectedInteraction.contactName;
    const nextPhone = draftData.telefone.trim() || selectedInteraction.phone;

    const auditEntry: PatientTimelineEvent = {
      id: `audit-${Date.now()}`,
      dateLabel: 'Hoje',
      time: editTime,
      origin: 'sistema_edicao',
      summary: 'Juliana Prado editou e salvou os dados do chat',
      detail: `${draftData.tipoAtendimento} · ${draftData.modalidade}${
        draftData.preferenciaHorario ? ` · ${draftData.preferenciaHorario}` : ''
      }`,
    };

    setInteractions((prev) =>
      prev.map((item) => {
        if (item.id !== selectedInteraction.id) return item;
        return {
          ...item,
          contactName: nextName,
          phone: nextPhone,
          status: 'revisado',
          editedBy: 'Juliana Prado',
          editedAt: `Hoje às ${editTime}`,
          isNewArrival: false,
          extractedData: { ...draftData, nomeCompleto: nextName, telefone: nextPhone },
          history: [auditEntry, ...item.history],
        };
      })
    );

    if (selectedInteraction.linkedRecordId) {
      onUpdateLinkedPatient(selectedInteraction.linkedRecordId, {
        name: nextName,
        phone: nextPhone,
        chiefComplaint: draftData.motivoRelatado,
      });
    }

    setHasUnsavedChanges(false);
    setSaveFeedback(
      selectedInteraction.linkedRecordId
        ? 'Dados salvos e sincronizados na ficha do paciente.'
        : 'Dados revisados e salvos.'
    );
  };

  const handleCreateAndLinkRecord = () => {
    if (!selectedInteraction || !draftData) return;
    const createdPatientId = onCreatePatientFromChat(draftData);
    const editTime = formatShortTimeNow();

    setInteractions((prev) =>
      prev.map((item) => {
        if (item.id !== selectedInteraction.id) return item;
        return {
          ...item,
          linkedRecordId: createdPatientId,
          contactName: draftData.nomeCompleto.trim() || item.contactName,
          phone: draftData.telefone.trim() || item.phone,
          status: 'revisado',
          editedBy: 'Juliana Prado',
          editedAt: `Hoje às ${editTime}`,
          extractedData: { ...draftData },
          history: [
            {
              id: `link-${Date.now()}`,
              dateLabel: 'Hoje',
              time: editTime,
              origin: 'sistema_edicao',
              summary: 'Cadastro criado no consultório a partir do WhatsApp',
            },
            ...item.history,
          ],
        };
      })
    );
    setHasUnsavedChanges(false);
    setSaveFeedback('Paciente cadastrado e vinculado a esta interação.');
  };

  const handleResetDraft = () => {
    if (!selectedInteraction) return;
    setDraftData({ ...selectedInteraction.extractedData });
    setHasUnsavedChanges(false);
    setSaveFeedback(null);
  };

  return (
    <div className="min-h-full bg-[#F3F2EE] text-[#172A30] font-dm px-6 md:px-10 py-7 max-w-[1380px] mx-auto space-y-7">
      {/* Spacious Page Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="m-0 font-jakarta text-[28px] font-semibold tracking-[-0.02em] text-[#0F3A45]">
            Painel da Secretária
          </h1>
          <p className="m-0 mt-1 text-[15px] text-[#586870]">
            {doctor.name} · Interações recebidas pelo WhatsApp em ordem cronológica ·{' '}
            {liveStreamEnabled ? 'Tempo real ativo' : 'Tempo real pausado'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setLiveStreamEnabled((prev) => !prev)}
            className="inline-flex items-center gap-2 h-[42px] px-4 rounded-[10px] border border-[#E0DFDA] bg-[#FBFBF9] hover:bg-[#EBEAE5] text-[#0F3A45] text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            {liveStreamEnabled ? (
              <>
                <Pause className="w-4 h-4 text-[#2A6478]" />
                <span>Pausar tempo real</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 text-[#3B5C51]" />
                <span>Retomar tempo real</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSimulateIncoming}
            className="inline-flex items-center gap-2 h-[42px] px-4 rounded-[10px] bg-[#0F3A45] hover:bg-[#164D5B] text-white text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Simular chegada</span>
          </button>
        </div>
      </header>

      {/* Balanced 2-Column Layout with Generous Spacing */}
      <div className="grid grid-cols-1 lg:grid-cols-[340px_minmax(0,1fr)] gap-7 items-start">
        {/* LEFT COLUMN: Clean Chronological Queue */}
        <section
          aria-label="Lista cronológica de interações WhatsApp"
          className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] overflow-hidden"
        >
          <div className="p-4 border-b border-[#EBEAE5] space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#586870] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar paciente ou assunto..."
                className="w-full h-[40px] pl-10 pr-3.5 rounded-[9px] border border-[#D4D3CE] bg-white text-[14px] text-[#172A30] placeholder:text-[#586870] focus:outline-none focus:border-[#2A6478]"
              />
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 bg-[#EBEAE5] rounded-[9px]">
              {(
                [
                  { id: 'pendentes' as InteractionFilter, label: `Revisar (${pendingCount})` },
                  { id: 'revisadas' as InteractionFilter, label: 'Salvas' },
                  { id: 'todas' as InteractionFilter, label: 'Todas' },
                ] as const
              ).map((tab) => {
                const active = filter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilter(tab.id)}
                    className={`h-[32px] px-2 rounded-[7px] text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap tabular-nums ${
                      active
                        ? 'bg-white text-[#0F3A45]'
                        : 'text-[#586870] hover:text-[#172A30]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-[#EBEAE5] max-h-[680px] overflow-y-auto">
            {filteredInteractions.length === 0 ? (
              <div className="p-8 text-center text-[14px] text-[#586870]">
                Nenhuma interação neste filtro.
              </div>
            ) : (
              filteredInteractions.map((item) => {
                const isSelected = selectedInteraction?.id === item.id;
                const statusInfo = getStatusDisplay(item.status);

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full text-left px-4 py-4 flex items-start gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#EBEAE5]/80'
                        : item.isNewArrival
                        ? 'bg-[#E8F2EE]/60 hover:bg-[#EBEAE5]/50'
                        : 'bg-transparent hover:bg-[#F3F2EE]'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-jakarta text-[13px] font-bold ${
                        item.status === 'urgencia'
                          ? 'bg-[#FCE8E6] text-[#A3302B]'
                          : isSelected
                          ? 'bg-[#0F3A45] text-white'
                          : 'bg-[#E5EAE8] text-[#0F3A45]'
                      }`}
                    >
                      {getInitials(item.contactName)}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[14.5px] font-semibold text-[#172A30] truncate">
                          {item.contactName}
                        </span>
                        <span className="text-[12px] text-[#586870] tabular-nums shrink-0">
                          {item.timeLabel}
                        </span>
                      </div>

                      <div className="text-[13px] text-[#586870] truncate">
                        {item.interactionType}
                      </div>

                      <div className={`text-[12px] font-semibold ${statusInfo.textClass}`}>
                        {statusInfo.label}
                        {item.dateLabel === 'Agora' ? ' · Nova' : ''}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* RIGHT COLUMN: Spacious Patient History & Chat Data Editor */}
        {selectedInteraction && draftData && (
          <section
            aria-label="Detalhes do paciente e edição de dados do chat"
            className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] overflow-hidden"
          >
            {/* Patient Header */}
            <div className="px-7 py-6 border-b border-[#EBEAE5] flex flex-wrap items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="m-0 font-jakarta text-[22px] font-semibold text-[#0F3A45]">
                  {selectedInteraction.contactName}
                </h2>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[13.5px] text-[#586870]">
                  <span className="tabular-nums">{selectedInteraction.phone}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {selectedInteraction.dateLabel} às {selectedInteraction.timeLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {linkedRecord ? 'Paciente cadastrado' : 'Novo contato'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onOpenConversations}
                  className="inline-flex items-center gap-2 h-[40px] px-4 rounded-[9px] border border-[#E0DFDA] bg-white hover:bg-[#EBEAE5] text-[#0F3A45] text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Abrir chat</span>
                </button>

                {linkedRecord ? (
                  <button
                    type="button"
                    onClick={() => onSelectPatient(linkedRecord)}
                    className="inline-flex items-center gap-1.5 h-[40px] px-4 rounded-[9px] bg-[#0F3A45] hover:bg-[#164D5B] text-white text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Ver ficha clínica</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleCreateAndLinkRecord}
                    className="inline-flex items-center gap-1.5 h-[40px] px-4 rounded-[9px] bg-[#0F3A45] hover:bg-[#164D5B] text-white text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Cadastrar paciente</span>
                  </button>
                )}
              </div>
            </div>

            {selectedInteraction.status === 'urgencia' && (
              <div className="px-7 py-3.5 bg-[#FCE8E6] border-b border-[#F2C7C3] flex items-center gap-2.5 text-[14px] text-[#8C231F]">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span>
                  <strong>Trava clínica acionada:</strong> o robô pausou e orientou
                  pronto-atendimento. Registre o acompanhamento da recepção abaixo.
                </span>
              </div>
            )}

            {/* Clear Underline Tabs */}
            <div
              role="tablist"
              aria-label="Seções do paciente"
              className="px-7 flex items-center gap-4 border-b border-[#EBEAE5]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={detailTab === 'dados'}
                onClick={() => setDetailTab('dados')}
                className={`inline-flex items-center gap-2 h-[50px] px-1 -mb-px border-b-[2.5px] text-[15px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  detailTab === 'dados'
                    ? 'border-[#0F3A45] text-[#0F3A45]'
                    : 'border-transparent text-[#586870] hover:text-[#172A30]'
                }`}
              >
                <Edit3 className="w-4 h-4" />
                <span>Revisar e editar dados do chat</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={detailTab === 'historico'}
                onClick={() => setDetailTab('historico')}
                className={`inline-flex items-center gap-2 h-[50px] px-1 -mb-px border-b-[2.5px] text-[15px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  detailTab === 'historico'
                    ? 'border-[#0F3A45] text-[#0F3A45]'
                    : 'border-transparent text-[#586870] hover:text-[#172A30]'
                }`}
              >
                <History className="w-4 h-4" />
                <span>Histórico do paciente ({selectedInteraction.history.length})</span>
              </button>
            </div>

            {/* TAB 1: CLEAN EDITABLE FORM */}
            {detailTab === 'dados' && (
              <form onSubmit={handleSaveEditedData} className="divide-y divide-[#EBEAE5]">
                {/* Original Message Context */}
                <div className="px-7 py-5 bg-[#F3F2EE]/55">
                  <div className="text-[12.5px] font-semibold text-[#586870]">
                    Mensagem enviada pelo paciente no WhatsApp
                  </div>
                  <p className="m-0 mt-1.5 text-[15px] leading-[1.55] text-[#172A30]">
                    “{selectedInteraction.rawMessage}”
                  </p>
                </div>

                {/* Form Group 1: Identification */}
                <div className="p-7 space-y-5">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="sec-nome"
                        className="block text-[13.5px] font-semibold text-[#172A30] mb-1.5"
                      >
                        Nome completo
                      </label>
                      <input
                        id="sec-nome"
                        type="text"
                        value={draftData.nomeCompleto}
                        onChange={(e) => handleFieldChange('nomeCompleto', e.target.value)}
                        className={FIELD_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="sec-tel"
                        className="block text-[13.5px] font-semibold text-[#172A30] mb-1.5"
                      >
                        Telefone / WhatsApp
                      </label>
                      <input
                        id="sec-tel"
                        type="tel"
                        value={draftData.telefone}
                        onChange={(e) => handleFieldChange('telefone', e.target.value)}
                        className={`${FIELD_CLASS} tabular-nums`}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="sec-tipo"
                        className="block text-[13.5px] font-semibold text-[#172A30] mb-1.5"
                      >
                        Tipo de atendimento
                      </label>
                      <select
                        id="sec-tipo"
                        value={draftData.tipoAtendimento}
                        onChange={(e) =>
                          handleFieldChange(
                            'tipoAtendimento',
                            e.target.value as EditableChatData['tipoAtendimento']
                          )
                        }
                        className={`${FIELD_CLASS} cursor-pointer`}
                      >
                        <option value="Primeira consulta">Primeira consulta</option>
                        <option value="Retorno">Retorno</option>
                        <option value="Remarcação / Cancelamento">Remarcação / Cancelamento</option>
                        <option value="Receitas e exames">Receitas e exames</option>
                        <option value="Urgência clínica">Urgência clínica</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="sec-mod"
                        className="block text-[13.5px] font-semibold text-[#172A30] mb-1.5"
                      >
                        Convênio / Modalidade
                      </label>
                      <select
                        id="sec-mod"
                        value={draftData.modalidade}
                        onChange={(e) =>
                          handleFieldChange(
                            'modalidade',
                            e.target.value as EditableChatData['modalidade']
                          )
                        }
                        className={`${FIELD_CLASS} cursor-pointer`}
                      >
                        <option value="Particular">Particular</option>
                        <option value="Unimed">Unimed</option>
                        <option value="Cassi">Cassi</option>
                        <option value="Bradesco Saúde">Bradesco Saúde</option>
                        <option value="A confirmar">A confirmar</option>
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="sec-pref"
                        className="block text-[13.5px] font-semibold text-[#172A30] mb-1.5"
                      >
                        Preferência de horário
                      </label>
                      <input
                        id="sec-pref"
                        type="text"
                        value={draftData.preferenciaHorario}
                        onChange={(e) => handleFieldChange('preferenciaHorario', e.target.value)}
                        placeholder="Ex.: Quinta-feira pela manhã"
                        className={FIELD_CLASS}
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="sec-cpf"
                        className="block text-[13.5px] font-semibold text-[#172A30] mb-1.5"
                      >
                        CPF <span className="font-normal text-[#586870]">(opcional)</span>
                      </label>
                      <input
                        id="sec-cpf"
                        type="text"
                        value={draftData.cpf}
                        placeholder="000.000.000-00"
                        onChange={(e) => handleFieldChange('cpf', e.target.value)}
                        className={`${FIELD_CLASS} tabular-nums`}
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="sec-motivo"
                      className="block text-[13.5px] font-semibold text-[#172A30] mb-1.5"
                    >
                      Motivo / dados relatados no chat
                    </label>
                    <textarea
                      id="sec-motivo"
                      rows={2}
                      value={draftData.motivoRelatado}
                      onChange={(e) => handleFieldChange('motivoRelatado', e.target.value)}
                      className={TEXTAREA_CLASS}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="sec-obs"
                      className="block text-[13.5px] font-semibold text-[#172A30] mb-1.5"
                    >
                      Observação interna da recepção
                    </label>
                    <textarea
                      id="sec-obs"
                      rows={2}
                      value={draftData.observacaoRecepcao}
                      onChange={(e) => handleFieldChange('observacaoRecepcao', e.target.value)}
                      placeholder="Registre horário reservado ou pendência..."
                      className={TEXTAREA_CLASS}
                    />
                  </div>
                </div>

                {/* Action Bar */}
                <div className="px-7 py-4 bg-[#F3F2EE]/45 flex flex-wrap items-center justify-between gap-4">
                  <div className="text-[14px] font-medium">
                    {saveFeedback ? (
                      <span className="inline-flex items-center gap-1.5 text-[#3B5C51]">
                        <CheckCircle2 className="w-4 h-4" />
                        {saveFeedback}
                      </span>
                    ) : hasUnsavedChanges ? (
                      <span className="inline-flex items-center gap-1.5 text-[#7A500C]">
                        <AlertTriangle className="w-4 h-4" />
                        Alterações ainda não salvas.
                      </span>
                    ) : selectedInteraction.editedAt ? (
                      <span className="text-[#586870]">
                        Última revisão: {selectedInteraction.editedAt}
                      </span>
                    ) : (
                      <span className="text-[#586870]">
                        Revise os dados e salve para confirmar.
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2.5 ml-auto">
                    <button
                      type="button"
                      disabled={!hasUnsavedChanges}
                      onClick={handleResetDraft}
                      className="inline-flex items-center gap-1.5 h-[42px] px-4 rounded-[10px] border border-[#E0DFDA] bg-white hover:bg-[#EBEAE5] disabled:opacity-45 text-[#0F3A45] text-[14px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                    >
                      <RotateCcw className="w-4 h-4" />
                      <span>Descartar</span>
                    </button>

                    <button
                      type="submit"
                      className="inline-flex items-center gap-1.5 h-[42px] px-5 rounded-[10px] bg-[#0F3A45] hover:bg-[#164D5B] text-white text-[14px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Save className="w-4 h-4" />
                      <span>Salvar dados</span>
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* TAB 2: PATIENT HISTORY */}
            {detailTab === 'historico' && (
              <div className="divide-y divide-[#EBEAE5]">
                <div className="p-7 space-y-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="m-0 font-jakarta text-[16px] font-semibold text-[#0F3A45]">
                      Resumo no consultório
                    </h3>
                    {linkedRecord && (
                      <button
                        type="button"
                        onClick={() => onSelectPatient(linkedRecord)}
                        className="text-[13.5px] font-semibold text-[#2A6478] hover:text-[#0F3A45] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <span>Abrir ficha completa</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {linkedRecord ? (
                    <dl className="m-0 grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div>
                        <dt className="text-[13px] text-[#586870]">Pré-consulta</dt>
                        <dd className="m-0 mt-1 text-[15px] font-semibold text-[#172A30]">
                          {linkedRecord.preConsulta?.status === 'RECEBIDA'
                            ? 'Recebida'
                            : linkedRecord.preConsulta?.status === 'VISUALIZADA'
                            ? 'Visualizada'
                            : 'Aguardando'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[13px] text-[#586870]">Exames anexados</dt>
                        <dd className="m-0 mt-1 text-[15px] font-semibold text-[#172A30] tabular-nums">
                          {linkedRecord.preConsulta?.attachedExams.length || 0} arquivo(s)
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[13px] text-[#586870]">Sinais de atenção</dt>
                        <dd className="m-0 mt-1 text-[15px] font-semibold text-[#172A30] tabular-nums">
                          {linkedRecord.preConsulta?.alerts.length || 0} alerta(s)
                        </dd>
                      </div>
                      <div className="sm:col-span-3 pt-3 border-t border-[#EBEAE5]">
                        <dt className="text-[13px] text-[#586870]">Queixa principal</dt>
                        <dd className="m-0 mt-1 text-[14.5px] text-[#172A30] leading-[1.5]">
                          {linkedRecord.preConsulta?.chiefComplaint || 'Sem queixa registrada.'}
                        </dd>
                      </div>
                    </dl>
                  ) : (
                    <div className="flex flex-wrap items-center justify-between gap-3 py-3.5 px-4 rounded-[10px] bg-[#F3F2EE] text-[14px] text-[#586870]">
                      <span>Contato ainda não cadastrado no consultório.</span>
                      <button
                        type="button"
                        onClick={handleCreateAndLinkRecord}
                        className="font-semibold text-[#0F3A45] underline cursor-pointer whitespace-nowrap"
                      >
                        Criar cadastro agora
                      </button>
                    </div>
                  )}
                </div>

                <div className="p-7 space-y-4">
                  <h3 className="m-0 font-jakarta text-[16px] font-semibold text-[#0F3A45]">
                    Linha do tempo de interações
                  </h3>

                  <ol className="m-0 p-0 list-none divide-y divide-[#EBEAE5]">
                    {selectedInteraction.history.map((event) => {
                      const OriginIcon =
                        event.origin === 'whatsapp_paciente'
                          ? MessageCircle
                          : event.origin === 'automacao_kapso'
                          ? Bot
                          : event.origin === 'secretaria'
                          ? UserCheck
                          : FileText;

                      return (
                        <li key={event.id} className="py-4 first:pt-0 last:pb-0 flex gap-3.5">
                          <div className="w-9 h-9 rounded-[9px] bg-[#EBEAE5] text-[#0F3A45] flex items-center justify-center shrink-0 mt-0.5">
                            <OriginIcon className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="text-[14.5px] font-semibold text-[#172A30]">
                                {event.summary}
                              </span>
                              <span className="text-[12.5px] text-[#586870] tabular-nums shrink-0">
                                {event.dateLabel} · {event.time}
                              </span>
                            </div>
                            {event.detail && (
                              <p className="mt-1 mb-0 text-[14px] text-[#586870] leading-[1.5]">
                                {event.detail}
                              </p>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};
