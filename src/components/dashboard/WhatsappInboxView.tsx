import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Check,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  ExternalLink,
  PanelRightClose,
  PanelRightOpen,
  PauseCircle,
  PlayCircle,
  Search,
  Send,
  Settings,
  ShieldAlert,
  Smartphone,
  Sparkles,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { Doctor, FullPatientRecord } from '../../types/patient';

type InboxFilter = 'aguardando' | 'robo' | 'todas';
type ThreadStatus = 'urgencia' | 'aguardando_humano' | 'robo_ativo' | 'resolvida';

interface InboxMessage {
  id: string;
  sender: 'patient' | 'bot' | 'secretary' | 'system';
  viaPhone?: boolean;
  text: string;
  time: string;
  selectedOptionLabel?: string;
  preConsultaCard?: {
    title: string;
    subtitle: string;
    url: string;
  };
}

interface TriageSummary {
  assunto: string;
  tipoConsulta?: string;
  modalidade?: string;
  preferencia?: string;
}

interface InboxConversation {
  id: string;
  contactName: string;
  phone: string;
  linkedRecordId?: string;
  status: ThreadStatus;
  botPaused: boolean;
  pauseReason?: string;
  unreadCount: number;
  lastTime: string;
  channelNote: string;
  triage: TriageSummary;
  internalNote: string;
  preConsultaSentInChat: boolean;
  messages: InboxMessage[];
}

interface WhatsappInboxViewProps {
  doctor: Doctor;
  records: FullPatientRecord[];
  onSelectPatient: (record: FullPatientRecord) => void;
  onOpenSendModal: () => void;
  onOpenWhatsappSettings: () => void;
}

function getInitials(name: string): string {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'PC'
  );
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function buildInitialConversations(
  doctor: Doctor,
  records: FullPatientRecord[]
): InboxConversation[] {
  const shortDoctor = doctor.name.split(' ').slice(0, 2).join(' ');
  const firstPatient = records[0];
  const secondPatient = records[1];

  return [
    {
      id: 'conv-urgencia',
      contactName: 'Carlos Henrique Mendes',
      phone: '(44) 99812-4410',
      status: 'urgencia',
      botPaused: true,
      pauseReason: 'Trava clínica acionada · Prioridade humana',
      unreadCount: 2,
      lastTime: '09:42',
      channelNote: 'WhatsApp · Coexistência',
      triage: {
        assunto: 'Relato de sintoma agudo (trava clínica)',
        tipoConsulta: 'Não informado',
        modalidade: 'Paciente do consultório',
      },
      internalNote: 'Ligar imediatamente para verificar se já procurou pronto-atendimento.',
      preConsultaSentInChat: false,
      messages: [
        {
          id: 'u1',
          sender: 'patient',
          text: 'Bom dia, estou com tontura forte e minha pressão deu 18 por 11 agora cedo. Posso tomar outro comprimido?',
          time: '09:41',
        },
        {
          id: 'u2',
          sender: 'bot',
          text: 'Para sua segurança, este atendimento automático não avalia sintomas nem indica medicações.\n\nSe você estiver com mal-estar agudo, dor no peito, falta de ar ou pressão muito elevada, procure um pronto-atendimento imediatamente ou ligue 192 (SAMU).\n\nJá sinalizei sua mensagem com prioridade para a nossa equipe.',
          time: '09:41',
        },
        {
          id: 'u3',
          sender: 'system',
          text: 'Trava de segurança clínica acionada · Automação pausada',
          time: '09:41',
        },
        {
          id: 'u4',
          sender: 'patient',
          text: 'Minha esposa está me levando para a UPA agora, obrigado.',
          time: '09:42',
        },
      ],
    },
    {
      id: 'conv-fernanda',
      contactName: 'Fernanda Oliveira',
      phone: '(44) 99741-8820',
      status: 'aguardando_humano',
      botPaused: true,
      pauseReason: 'Triagem concluída · Robô pausado por 12h',
      unreadCount: 1,
      lastTime: '09:34',
      channelNote: 'WhatsApp · Coexistência',
      triage: {
        assunto: 'Agendar consulta',
        tipoConsulta: 'Primeira consulta',
        modalidade: 'Particular',
        preferencia: 'Quinta-feira pela manhã',
      },
      internalNote: '',
      preConsultaSentInChat: false,
      messages: [
        {
          id: 'f1',
          sender: 'patient',
          text: 'Olá, gostaria de marcar uma consulta.',
          time: '09:31',
        },
        {
          id: 'f2',
          sender: 'bot',
          text: `Olá! Bem-vindo(a) ao consultório de ${doctor.name}. Como podemos te ajudar hoje?`,
          time: '09:31',
        },
        {
          id: 'f3',
          sender: 'patient',
          text: 'Agendar consulta',
          selectedOptionLabel: 'Menu interativo',
          time: '09:32',
        },
        {
          id: 'f5',
          sender: 'patient',
          text: 'Primeira consulta',
          selectedOptionLabel: 'Botão rápido',
          time: '09:33',
        },
        {
          id: 'f7',
          sender: 'patient',
          text: 'Fernanda Oliveira, particular. Prefiro quinta-feira de manhã se tiver horário.',
          time: '09:34',
        },
        {
          id: 'f8',
          sender: 'bot',
          text: 'Recebi seus dados! Já passei para a Juliana na recepção confirmar o melhor horário na agenda.',
          time: '09:34',
        },
        {
          id: 'f9',
          sender: 'system',
          text: 'Automação pausada por 12h · Aguardando confirmação da recepção',
          time: '09:34',
        },
      ],
    },
    ...(firstPatient
      ? [
          {
            id: `conv-rec-${firstPatient.patient.id}`,
            contactName: firstPatient.patient.name,
            phone: firstPatient.patient.phone || '(44) 99912-3044',
            linkedRecordId: firstPatient.patient.id,
            status: 'aguardando_humano' as ThreadStatus,
            botPaused: true,
            pauseReason: 'Secretária respondeu no celular · Robô pausado',
            unreadCount: 1,
            lastTime: '09:15',
            channelNote: 'WhatsApp · Coexistência (Celular)',
            triage: {
              assunto: 'Receitas e exames',
              tipoConsulta: firstPatient.preConsulta?.evaluationType || 'Retorno',
              modalidade: 'Paciente cadastrado',
            },
            internalNote: 'Confirmar se os exames novos já subiram na pré-consulta.',
            preConsultaSentInChat: false,
            messages: [
              {
                id: 'p1',
                sender: 'patient' as const,
                text: 'Receitas e exames',
                selectedOptionLabel: 'Menu interativo',
                time: '09:08',
              },
              {
                id: 'p3',
                sender: 'secretary' as const,
                viaPhone: true,
                text: `Oi ${firstPatient.patient.name.split(' ')[0]}! Aqui é a Juliana. Vi que sua consulta está próxima — quer que eu reenvie o link para anexar os exames novos?`,
                time: '09:11',
              },
              {
                id: 'p4',
                sender: 'system' as const,
                text: 'Coexistência: secretária respondeu pelo celular · Robô pausado por 12h',
                time: '09:11',
              },
              {
                id: 'p5',
                sender: 'patient' as const,
                text: 'Sim, por favor! Acabei de pegar o hemograma e a vitamina D no laboratório.',
                time: '09:15',
              },
            ],
          },
        ]
      : []),
    {
      id: 'conv-patricia',
      contactName: 'Patrícia Alencar',
      phone: '(44) 99603-1922',
      status: 'robo_ativo',
      botPaused: false,
      unreadCount: 0,
      lastTime: '08:52',
      channelNote: 'WhatsApp · Automação Kapso',
      triage: {
        assunto: 'Valores e convênios',
        modalidade: 'Consulta de informação',
      },
      internalNote: '',
      preConsultaSentInChat: false,
      messages: [
        {
          id: 'pa1',
          sender: 'patient',
          text: 'Bom dia! Vocês atendem Unimed?',
          time: '08:51',
        },
        {
          id: 'pa3',
          sender: 'patient',
          text: 'Valores e convênios',
          selectedOptionLabel: 'Menu interativo',
          time: '08:52',
        },
        {
          id: 'pa4',
          sender: 'bot',
          text: 'Atendemos consultas particulares (com nota fiscal para reembolso) e os convênios Unimed e Cassi.\n\n• Consulta particular: R$ 450,00 (Pix ou cartão)\n• Retorno incluído em até 30 dias.',
          time: '08:52',
        },
      ],
    },
    ...(secondPatient
      ? [
          {
            id: `conv-rec-${secondPatient.patient.id}`,
            contactName: secondPatient.patient.name,
            phone: secondPatient.patient.phone || '(44) 99804-5511',
            linkedRecordId: secondPatient.patient.id,
            status: 'resolvida' as ThreadStatus,
            botPaused: false,
            unreadCount: 0,
            lastTime: 'Ontem',
            channelNote: 'WhatsApp · Coexistência',
            triage: {
              assunto: 'Agendar consulta',
              tipoConsulta: secondPatient.preConsulta?.evaluationType || '1ª vez',
              modalidade: 'Confirmada',
            },
            internalNote: 'Consulta confirmada e link de pré-consulta enviado.',
            preConsultaSentInChat: true,
            messages: [
              {
                id: 's1',
                sender: 'secretary' as const,
                text: `Tudo confirmado para sexta-feira às 14h30 com ${shortDoctor}! Segue o link seguro da pré-consulta:`,
                time: '16:20',
                preConsultaCard: {
                  title: `Pré-consulta · ${shortDoctor}`,
                  subtitle: 'Preencha com calma antes da consulta e anexe seus exames.',
                  url: `omeupaciente.com.br/p/${secondPatient.patient.id.slice(-6)}`,
                },
              },
              {
                id: 's2',
                sender: 'patient' as const,
                text: 'Perfeito, muito obrigado! Vou preencher hoje à noite.',
                time: '16:24',
              },
            ],
          },
        ]
      : []),
  ];
}

function getStatusMeta(status: ThreadStatus): { label: string; colorClass: string } {
  switch (status) {
    case 'urgencia':
      return { label: 'Urgência clínica', colorClass: 'text-[#A3302B]' };
    case 'aguardando_humano':
      return { label: 'Aguardando recepção', colorClass: 'text-[#7A500C]' };
    case 'robo_ativo':
      return { label: 'Robô atendendo', colorClass: 'text-[#2A6478]' };
    case 'resolvida':
      return { label: 'Finalizada', colorClass: 'text-[#3B5C51]' };
  }
}

export const WhatsappInboxView: React.FC<WhatsappInboxViewProps> = ({
  doctor,
  records,
  onSelectPatient,
  onOpenSendModal,
  onOpenWhatsappSettings,
}) => {
  const [conversations, setConversations] = useState<InboxConversation[]>(() =>
    buildInitialConversations(doctor, records)
  );
  const [selectedId, setSelectedId] = useState<string>(() => {
    const initial = buildInitialConversations(doctor, records);
    return initial[1]?.id || initial[0]?.id || '';
  });
  const [filter, setFilter] = useState<InboxFilter>('aguardando');
  const [searchTerm, setSearchTerm] = useState('');
  const [draftReply, setDraftReply] = useState('');
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);

  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fresh = buildInitialConversations(doctor, records);
    setConversations(fresh);
    setSelectedId(fresh[1]?.id || fresh[0]?.id || '');
    setDraftReply('');
    setFeedbackToast(null);
  }, [doctor.id]);

  const selectedConversation = useMemo(
    () => conversations.find((c) => c.id === selectedId) || conversations[0] || null,
    [conversations, selectedId]
  );

  const linkedRecord = useMemo(() => {
    if (!selectedConversation?.linkedRecordId) return null;
    return records.find((r) => r.patient.id === selectedConversation.linkedRecordId) || null;
  }, [records, selectedConversation]);

  const waitingCount = useMemo(
    () =>
      conversations.filter(
        (c) => c.status === 'urgencia' || c.status === 'aguardando_humano'
      ).length,
    [conversations]
  );

  const botCount = useMemo(
    () => conversations.filter((c) => c.status === 'robo_ativo').length,
    [conversations]
  );

  const filteredConversations = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return conversations.filter((conv) => {
      if (filter === 'aguardando') {
        if (conv.status !== 'urgencia' && conv.status !== 'aguardando_humano') return false;
      } else if (filter === 'robo') {
        if (conv.status !== 'robo_ativo') return false;
      }
      if (!q) return true;
      return (
        conv.contactName.toLowerCase().includes(q) ||
        conv.phone.toLowerCase().includes(q) ||
        conv.triage.assunto.toLowerCase().includes(q)
      );
    });
  }, [conversations, filter, searchTerm]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [selectedConversation?.messages.length, selectedConversation?.id]);

  const showNotice = (msg: string) => {
    setFeedbackToast(msg);
    window.setTimeout(() => setFeedbackToast(null), 2600);
  };

  const handleSelectThread = (id: string) => {
    setSelectedId(id);
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c))
    );
  };

  const handleSendSecretaryMessage = (
    customText?: string,
    includePreConsulta?: boolean
  ) => {
    if (!selectedConversation) return;
    const text = (customText ?? draftReply).trim();
    if (!text) return;

    const time = nowTimeLabel();
    const shortDoctor = doctor.name.split(' ').slice(0, 2).join(' ');
    const wasBotActive = !selectedConversation.botPaused;

    const newMessages: InboxMessage[] = [
      {
        id: `sec-${Date.now()}`,
        sender: 'secretary',
        text,
        time,
        preConsultaCard: includePreConsulta
          ? {
              title: `Pré-consulta · ${shortDoctor}`,
              subtitle: 'Preencha seus dados e anexe exames com segurança antes da consulta.',
              url: `omeupaciente.com.br/p/${selectedConversation.id.slice(-6)}`,
            }
          : undefined,
      },
    ];

    if (wasBotActive) {
      newMessages.push({
        id: `sys-pause-${Date.now()}`,
        sender: 'system',
        text: 'Secretária assumiu a conversa · Automação pausada por 12h',
        time,
      });
    }

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== selectedConversation.id) return c;
        return {
          ...c,
          botPaused: true,
          pauseReason: 'Em atendimento pela secretária · Robô pausado por 12h',
          status: c.status === 'robo_ativo' ? 'aguardando_humano' : c.status,
          lastTime: time,
          unreadCount: 0,
          preConsultaSentInChat: c.preConsultaSentInChat || Boolean(includePreConsulta),
          messages: [...c.messages, ...newMessages],
        };
      })
    );

    if (!customText) setDraftReply('');
    if (includePreConsulta) {
      showNotice('Link de pré-consulta enviado no chat.');
    }
  };

  const handleToggleBotPause = () => {
    if (!selectedConversation) return;
    const time = nowTimeLabel();
    const nextPaused = !selectedConversation.botPaused;

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== selectedConversation.id) return c;
        return {
          ...c,
          botPaused: nextPaused,
          pauseReason: nextPaused
            ? 'Secretária assumiu a conversa · Robô pausado por 12h'
            : undefined,
          status: nextPaused
            ? c.status === 'robo_ativo' || c.status === 'resolvida'
              ? 'aguardando_humano'
              : c.status
            : 'robo_ativo',
          lastTime: time,
          messages: [
            ...c.messages,
            {
              id: `sys-toggle-${Date.now()}`,
              sender: 'system',
              text: nextPaused
                ? 'Secretária assumiu o atendimento · Automação pausada'
                : 'Automação retomada para novas mensagens deste contato',
              time,
            },
          ],
        };
      })
    );
  };

  const handleToggleResolve = () => {
    if (!selectedConversation) return;
    const time = nowTimeLabel();
    const resolving = selectedConversation.status !== 'resolvida';

    setConversations((prev) =>
      prev.map((c) => {
        if (c.id !== selectedConversation.id) return c;
        return {
          ...c,
          status: resolving ? 'resolvida' : 'aguardando_humano',
          botPaused: resolving ? false : true,
          pauseReason: resolving ? undefined : 'Conversa reaberta pela recepção',
          lastTime: time,
          messages: [
            ...c.messages,
            {
              id: `sys-res-${Date.now()}`,
              sender: 'system',
              text: resolving
                ? 'Atendimento finalizado pela recepção · Automação liberada'
                : 'Conversa reaberta pela recepção',
              time,
            },
          ],
        };
      })
    );
    showNotice(resolving ? 'Conversa finalizada.' : 'Conversa reaberta.');
  };

  const handleUpdateNote = (value: string) => {
    if (!selectedConversation) return;
    setConversations((prev) =>
      prev.map((c) =>
        c.id === selectedConversation.id ? { ...c, internalNote: value } : c
      )
    );
  };

  const shortDoctor = doctor.name.split(' ').slice(0, 2).join(' ');

  return (
    <div className="h-full flex flex-col bg-[#F3F2EE] text-[#172A30] font-dm overflow-hidden">
      {/* Clean Single-Row Top Bar */}
      <header className="px-7 py-4 bg-[#FBFBF9] border-b border-[#E0DFDA] flex items-center justify-between gap-6 shrink-0">
        <div className="flex items-baseline gap-3 min-w-0">
          <h1 className="m-0 font-jakarta text-[20px] font-semibold tracking-[-0.015em] text-[#0F3A45] whitespace-nowrap">
            Conversas
          </h1>
          <span className="text-[13.5px] text-[#586870] truncate">
            {doctor.name} · WhatsApp Coexistência ·{' '}
            <span className="tabular-nums">{waitingCount} na fila</span>
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {feedbackToast && (
            <span className="text-[13px] font-medium text-[#3B5C51] inline-flex items-center gap-1.5">
              <Check className="w-4 h-4" />
              {feedbackToast}
            </span>
          )}
          <button
            type="button"
            onClick={onOpenWhatsappSettings}
            className="inline-flex items-center gap-2 h-[38px] px-4 rounded-[9px] border border-[#E0DFDA] bg-white hover:bg-[#EBEAE5] text-[#0F3A45] text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            <Settings className="w-4 h-4" />
            <span>Configurar WhatsApp</span>
          </button>
        </div>
      </header>

      {/* Spacious 2-Column Main Workspace (+ Slide-Over Context Drawer) */}
      <div className="relative flex-1 min-h-0 flex overflow-hidden">
        {/* LEFT COLUMN: Clean Conversation Queue */}
        <aside className="w-[310px] shrink-0 bg-[#FBFBF9] border-r border-[#E0DFDA] flex flex-col min-h-0">
          <div className="p-4 border-b border-[#EBEAE5] space-y-3 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-[#586870] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar conversa..."
                className="w-full h-[40px] pl-10 pr-3.5 rounded-[9px] border border-[#D4D3CE] bg-white text-[14px] text-[#172A30] placeholder:text-[#586870] focus:outline-none focus:border-[#2A6478]"
              />
            </div>

            <div className="grid grid-cols-3 gap-1 p-1 bg-[#EBEAE5] rounded-[9px]">
              {(
                [
                  { id: 'aguardando' as InboxFilter, label: `Fila (${waitingCount})` },
                  { id: 'robo' as InboxFilter, label: `Robô (${botCount})` },
                  { id: 'todas' as InboxFilter, label: 'Todas' },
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

          <div className="flex-1 overflow-y-auto divide-y divide-[#EBEAE5]">
            {filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-[14px] text-[#586870]">
                Nenhuma conversa neste filtro.
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isSelected = selectedConversation?.id === conv.id;
                const lastMsg = conv.messages[conv.messages.length - 1];
                const statusMeta = getStatusMeta(conv.status);

                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleSelectThread(conv.id)}
                    className={`w-full text-left px-4 py-4 flex items-start gap-3 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#EBEAE5]/80' : 'bg-transparent hover:bg-[#F3F2EE]'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-jakarta text-[13px] font-bold ${
                        conv.status === 'urgencia'
                          ? 'bg-[#FCE8E6] text-[#A3302B]'
                          : isSelected
                          ? 'bg-[#0F3A45] text-white'
                          : 'bg-[#E5EAE8] text-[#0F3A45]'
                      }`}
                    >
                      {getInitials(conv.contactName)}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[14.5px] font-semibold text-[#172A30] truncate">
                          {conv.contactName}
                        </span>
                        <span className="text-[12px] text-[#586870] tabular-nums shrink-0">
                          {conv.lastTime}
                        </span>
                      </div>

                      <div className="text-[13px] text-[#586870] truncate">
                        {lastMsg?.text}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-0.5">
                        <span className={`text-[12px] font-semibold truncate ${statusMeta.colorClass}`}>
                          {statusMeta.label}
                        </span>
                        {conv.unreadCount > 0 && (
                          <span className="min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#0F3A45] text-white text-[11px] font-bold inline-flex items-center justify-center tabular-nums shrink-0">
                            {conv.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* RIGHT MAIN AREA: Spacious Active Chat */}
        {selectedConversation && (
          <section className="flex-1 min-w-0 flex flex-col bg-[#EFEAE2] min-h-0">
            {/* Clean Thread Header */}
            <div className="px-6 py-3.5 bg-[#FBFBF9] border-b border-[#E0DFDA] flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-full shrink-0 flex items-center justify-center font-jakarta text-[13px] font-bold ${
                    selectedConversation.status === 'urgencia'
                      ? 'bg-[#FCE8E6] text-[#A3302B]'
                      : 'bg-[#0F3A45] text-white'
                  }`}
                >
                  {getInitials(selectedConversation.contactName)}
                </div>
                <div className="min-w-0">
                  <div className="text-[15.5px] font-semibold text-[#0F3A45] truncate">
                    {selectedConversation.contactName}
                  </div>
                  <div className="text-[12.5px] text-[#586870] truncate tabular-nums">
                    {selectedConversation.phone} · {selectedConversation.triage.assunto}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleBotPause}
                  className={`inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-[9px] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedConversation.botPaused
                      ? 'border border-[#E0DFDA] bg-white hover:bg-[#EBEAE5] text-[#0F3A45]'
                      : 'bg-[#0F3A45] hover:bg-[#164D5B] text-white'
                  }`}
                >
                  {selectedConversation.botPaused ? (
                    <>
                      <PlayCircle className="w-4 h-4 text-[#3B5C51]" />
                      <span>Retomar robô</span>
                    </>
                  ) : (
                    <>
                      <PauseCircle className="w-4 h-4" />
                      <span>Assumir</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleToggleResolve}
                  className="inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-[9px] border border-[#E0DFDA] bg-white hover:bg-[#EBEAE5] text-[#172A30] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#3B5C51]" />
                  <span>
                    {selectedConversation.status === 'resolvida' ? 'Reabrir' : 'Finalizar'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsDetailsOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 h-[38px] px-3.5 rounded-[9px] border text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    isDetailsOpen
                      ? 'border-[#0F3A45] bg-[#0F3A45] text-white'
                      : 'border-[#E0DFDA] bg-white hover:bg-[#EBEAE5] text-[#0F3A45]'
                  }`}
                >
                  {isDetailsOpen ? (
                    <PanelRightClose className="w-4 h-4" />
                  ) : (
                    <PanelRightOpen className="w-4 h-4" />
                  )}
                  <span>Ficha e triagem</span>
                </button>
              </div>
            </div>

            {/* Subtle Contextual Banner (only shown for urgency or paused human state) */}
            {selectedConversation.status === 'urgencia' ? (
              <div className="px-6 py-2.5 bg-[#FCE8E6] border-b border-[#F2C7C3] flex items-center gap-2 text-[13px] text-[#8C231F] shrink-0">
                <ShieldAlert className="w-4 h-4 shrink-0" />
                <span className="font-medium">
                  Trava clínica acionada — robô pausado e orientação de pronto-atendimento enviada.
                </span>
              </div>
            ) : selectedConversation.botPaused ? (
              <div className="px-6 py-2 bg-[#FEF7E0] border-b border-[#EED79B] flex items-center gap-2 text-[12.5px] text-[#6E4908] shrink-0">
                <Smartphone className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {selectedConversation.pauseReason ||
                    'Automação pausada por 12h · Sincronizado com o celular da clínica.'}
                </span>
              </div>
            ) : null}

            {/* Breathable Message Stream */}
            <div
              className="flex-1 overflow-y-auto px-6 md:px-10 py-6"
              style={{
                backgroundImage:
                  'radial-gradient(rgba(15, 58, 69, 0.05) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            >
              <div className="max-w-[780px] mx-auto space-y-3.5">
                {selectedConversation.messages.map((msg) => {
                  if (msg.sender === 'system') {
                    return (
                      <div key={msg.id} className="flex justify-center py-1">
                        <span className="bg-white/90 border border-[#E0DFDA] text-[#586870] text-[12px] font-medium px-3.5 py-1 rounded-[8px] text-center">
                          {msg.text}
                        </span>
                      </div>
                    );
                  }

                  const isPatient = msg.sender === 'patient';
                  const isBot = msg.sender === 'bot';

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isPatient ? 'items-start' : 'items-end'}`}
                    >
                      <div
                        className={`max-w-[76%] rounded-[12px] shadow-2xs overflow-hidden ${
                          isPatient
                            ? 'bg-white text-[#172A30] rounded-tl-[3px]'
                            : isBot
                            ? 'bg-[#E5F0EC] text-[#172A30] rounded-tr-[3px] border border-[#CFE2DB]'
                            : 'bg-[#D9FDD3] text-[#111B21] rounded-tr-[3px]'
                        }`}
                      >
                        {!isPatient && (
                          <div className="px-4 pt-2.5 pb-0.5 text-[11.5px] font-semibold flex items-center gap-1.5 text-[#3B5C51]">
                            {isBot ? (
                              <>
                                <Bot className="w-3.5 h-3.5" />
                                <span>Automação Kapso</span>
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>
                                  Juliana {msg.viaPhone ? '· pelo celular' : '· pelo painel'}
                                </span>
                              </>
                            )}
                          </div>
                        )}

                        {isPatient && msg.selectedOptionLabel && (
                          <div className="px-4 pt-2 pb-0.5 text-[11.5px] font-medium text-[#2A6478]">
                            {msg.selectedOptionLabel}
                          </div>
                        )}

                        <div className="px-4 py-2.5 text-[14.5px] leading-[1.5] whitespace-pre-line break-words">
                          {msg.text}
                          <span className="inline-flex items-center gap-1 float-right ml-3 mt-1.5 text-[11px] text-[#586870] tabular-nums">
                            {msg.time}
                            {!isPatient && (
                              <CheckCheck className="w-3.5 h-3.5 text-[#2A6478]" />
                            )}
                          </span>
                        </div>

                        {msg.preConsultaCard && (
                          <div className="mx-3.5 mb-3.5 p-3 rounded-[9px] bg-[#FBFBF9] border border-[#D4DDD9]">
                            <div className="text-[13px] font-semibold text-[#0F3A45]">
                              {msg.preConsultaCard.title}
                            </div>
                            <div className="text-[12px] text-[#586870] mt-0.5">
                              {msg.preConsultaCard.subtitle}
                            </div>
                            <div className="text-[12px] font-medium text-[#2A6478] mt-1">
                              https://{msg.preConsultaCard.url}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
                <div ref={chatEndRef} />
              </div>
            </div>

            {/* Clean Composer Footer */}
            <div className="bg-[#FBFBF9] border-t border-[#E0DFDA] px-6 py-4 shrink-0">
              <div className="max-w-[780px] mx-auto space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleSendSecretaryMessage(
                        `Olá ${selectedConversation.contactName.split(' ')[0]}! Temos horário nesta quinta-feira às 09h30 com ${shortDoctor}. Posso confirmar para você?`
                      )
                    }
                    className="h-[32px] px-3 rounded-[8px] bg-[#EBEAE5] hover:bg-[#DFDDD6] text-[#0F3A45] text-[12.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors"
                  >
                    Oferecer horário
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleSendSecretaryMessage(
                        `Consulta confirmada com ${shortDoctor}! Para adiantar seus dados e exames antes do atendimento, segue o link seguro da pré-consulta:`,
                        true
                      )
                    }
                    className="h-[32px] px-3 rounded-[8px] bg-[#E5F0EC] hover:bg-[#D5E6DF] text-[#0F3A45] text-[12.5px] font-semibold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#3B5C51]" />
                    <span>Enviar link de pré-consulta</span>
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendSecretaryMessage();
                  }}
                  className="flex items-center gap-3"
                >
                  <input
                    type="text"
                    value={draftReply}
                    onChange={(e) => setDraftReply(e.target.value)}
                    placeholder={`Responder para ${selectedConversation.contactName.split(' ')[0]}...`}
                    className="flex-1 h-[44px] px-4 rounded-[10px] border border-[#C7C6C0] bg-white text-[14.5px] text-[#172A30] placeholder:text-[#586870] focus:outline-none focus:border-[#2A6478]"
                  />
                  <button
                    type="submit"
                    disabled={!draftReply.trim()}
                    className="inline-flex items-center justify-center gap-2 h-[44px] px-5 rounded-[10px] bg-[#0F3A45] hover:bg-[#164D5B] disabled:bg-[#9DB2A9] text-white text-[14px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap shrink-0"
                  >
                    <Send className="w-4 h-4" />
                    <span>Enviar</span>
                  </button>
                </form>
              </div>
            </div>
          </section>
        )}

        {/* SLIDE-OVER DRAWER: Patient Context & Triage (on demand so chat never feels cramped) */}
        {isDetailsOpen && selectedConversation && (
          <aside className="absolute right-0 top-0 bottom-0 z-20 w-[340px] max-w-[90vw] bg-[#FBFBF9] border-l border-[#E0DFDA] shadow-xl flex flex-col overflow-y-auto divide-y divide-[#EBEAE5]">
            <div className="px-5 py-4 flex items-center justify-between gap-2">
              <span className="font-jakarta text-[15px] font-semibold text-[#0F3A45]">
                Ficha e triagem
              </span>
              <button
                type="button"
                onClick={() => setIsDetailsOpen(false)}
                aria-label="Fechar painel lateral"
                className="p-1.5 rounded-lg text-[#586870] hover:bg-[#EBEAE5] hover:text-[#172A30] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5">
              <div>
                <div className="font-jakarta text-[16px] font-semibold text-[#0F3A45]">
                  {selectedConversation.contactName}
                </div>
                <div className="mt-0.5 text-[13px] text-[#586870]">
                  {linkedRecord
                    ? `Paciente cadastrado · ${linkedRecord.patient.age} anos`
                    : 'Novo contato da recepção'}
                </div>
              </div>

              {linkedRecord ? (
                <button
                  type="button"
                  onClick={() => onSelectPatient(linkedRecord)}
                  className="w-full h-[40px] px-4 rounded-[9px] bg-[#0F3A45] hover:bg-[#164D5B] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Abrir ficha clínica</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onOpenSendModal}
                  className="w-full h-[40px] px-4 rounded-[9px] bg-[#0F3A45] hover:bg-[#164D5B] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Cadastrar e gerar pré-consulta</span>
                </button>
              )}

              <button
                type="button"
                onClick={() =>
                  handleSendSecretaryMessage(
                    `Olá ${selectedConversation.contactName.split(' ')[0]}! Segue o link seguro da sua pré-consulta com ${shortDoctor}:`,
                    true
                  )
                }
                className="w-full h-[40px] px-4 rounded-[9px] border border-[#E0DFDA] bg-white hover:bg-[#EBEAE5] text-[#0F3A45] text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ClipboardList className="w-4 h-4" />
                <span>Enviar pré-consulta no chat</span>
              </button>
            </div>

            <div className="p-5 space-y-3">
              <div className="text-[12.5px] font-semibold text-[#586870]">
                Triagem coletada pelo robô
              </div>
              <dl className="m-0 space-y-2.5 text-[13.5px]">
                <div>
                  <dt className="text-[#586870]">Assunto</dt>
                  <dd className="m-0 font-semibold text-[#172A30] mt-0.5">
                    {selectedConversation.triage.assunto}
                  </dd>
                </div>
                {selectedConversation.triage.tipoConsulta && (
                  <div>
                    <dt className="text-[#586870]">Tipo</dt>
                    <dd className="m-0 font-semibold text-[#172A30] mt-0.5">
                      {selectedConversation.triage.tipoConsulta}
                    </dd>
                  </div>
                )}
                {selectedConversation.triage.modalidade && (
                  <div>
                    <dt className="text-[#586870]">Modalidade</dt>
                    <dd className="m-0 font-semibold text-[#172A30] mt-0.5">
                      {selectedConversation.triage.modalidade}
                    </dd>
                  </div>
                )}
                {selectedConversation.triage.preferencia && (
                  <div>
                    <dt className="text-[#586870]">Preferência</dt>
                    <dd className="m-0 font-semibold text-[#172A30] mt-0.5">
                      {selectedConversation.triage.preferencia}
                    </dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="p-5 space-y-2.5">
              <label
                htmlFor="inbox-internal-note"
                className="block text-[12.5px] font-semibold text-[#586870]"
              >
                Nota interna (não enviada ao paciente)
              </label>
              <textarea
                id="inbox-internal-note"
                rows={3}
                value={selectedConversation.internalNote}
                onChange={(e) => handleUpdateNote(e.target.value)}
                placeholder="Anotação para a equipe..."
                className="w-full p-3 rounded-[9px] border border-[#D4D3CE] bg-white text-[13.5px] leading-[1.45] text-[#172A30] placeholder:text-[#586870] resize-none focus:outline-none focus:border-[#2A6478]"
              />
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};
