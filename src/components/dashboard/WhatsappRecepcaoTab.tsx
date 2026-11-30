import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCheck,
  ChevronRight,
  Copy,
  List,
  MessageSquare,
  MoreVertical,
  PauseCircle,
  Phone,
  PlayCircle,
  Plus,
  RotateCcw,
  Send,
  ShieldAlert,
  Smartphone,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import { Doctor } from '../../types/patient';

type OperationMode = 'coexistencia' | 'dedicada';
type PauseDuration = '4h' | '12h' | '24h';
type ReplyEditorTab = 'agendamento' | 'valores' | 'endereco' | 'receitas';

interface MenuOptionItem {
  id: string;
  title: string;
  description: string;
  enabled: boolean;
  actionType: 'agendar' | 'remarcar' | 'valores' | 'endereco' | 'receitas' | 'recepcao' | 'personalizada';
  customReply?: string;
}

interface WhatsappReceptionConfig {
  active: boolean;
  mode: OperationMode;
  businessName: string;
  phoneNumber: string;
  pauseDuration: PauseDuration;
  clinicalSafetyGuard: boolean;
  sendPreConsultaLink: boolean;
  welcomeMessage: string;
  listButtonText: string;
  menuOptions: MenuOptionItem[];
  pricingReply: string;
  addressReply: string;
  prescriptionsReply: string;
  schedulingPrompt: string;
}

interface QuickReplyButton {
  id: string;
  label: string;
}

interface ChatMessage {
  id: string;
  sender: 'patient' | 'bot' | 'secretary' | 'system';
  text: string;
  time: string;
  showListTrigger?: boolean;
  quickReplies?: QuickReplyButton[];
  preConsultaCard?: {
    title: string;
    subtitle: string;
    url: string;
  };
}

interface WhatsappRecepcaoTabProps {
  doctor: Doctor;
  clinicName: string;
  clinicAddress: string;
  clinicPhone: string;
}

const FIELD_CLASS =
  'box-border w-full h-[44px] px-3.5 border border-[#C7C6C0] rounded-[10px] bg-white font-dm text-[15px] text-[#172A30] placeholder:text-[#586870] focus:outline-none focus:border-[#2A6478] focus:ring-[3px] focus:ring-[#2A6478]/20 transition-colors';

const TEXTAREA_CLASS =
  'box-border w-full min-h-[84px] px-3.5 py-2.5 border border-[#C7C6C0] rounded-[10px] bg-white font-dm text-[15px] leading-[1.5] text-[#172A30] placeholder:text-[#586870] resize-y focus:outline-none focus:border-[#2A6478] focus:ring-[3px] focus:ring-[#2A6478]/20 transition-colors';

const GHOST_BTN_CLASS =
  'inline-flex items-center justify-center gap-2 h-[42px] px-4 rounded-[10px] border border-[#E0DFDA] bg-[#FBFBF9] text-[#0F3A45] font-dm text-[14px] font-semibold hover:bg-[#EBEAE5] focus-visible:outline-2 focus-visible:outline-[#2A6478] focus-visible:outline-offset-2 transition-colors cursor-pointer whitespace-nowrap shrink-0';

const PRIMARY_BTN_CLASS =
  'inline-flex items-center justify-center gap-2 h-[42px] px-5 rounded-[10px] border-0 bg-[#0F3A45] text-white font-dm text-[14px] font-semibold hover:bg-[#164D5B] focus-visible:outline-2 focus-visible:outline-[#2A6478] focus-visible:outline-offset-2 transition-colors cursor-pointer whitespace-nowrap shrink-0';

function getCurrentTimeLabel(): string {
  const now = new Date();
  return now.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

function getDoctorInitials(name: string): string {
  return (
    name
      .split(' ')
      .filter((p) => !p.toLowerCase().startsWith('dr'))
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'CZ'
  );
}

function buildDefaultConfig(
  doctor: Doctor,
  clinicName: string,
  clinicAddress: string,
  clinicPhone: string
): WhatsappReceptionConfig {
  const shortDoctor = doctor.name.split(' ').slice(0, 2).join(' ');
  const isFemale = doctor.name.startsWith('Dra.');
  const prefix = isFemale ? 'da' : 'do';

  return {
    active: true,
    mode: 'coexistencia',
    businessName: `${clinicName} · ${shortDoctor}`,
    phoneNumber: clinicPhone || '(44) 99999-0000',
    pauseDuration: '12h',
    clinicalSafetyGuard: true,
    sendPreConsultaLink: true,
    welcomeMessage: `Olá! Bem-vindo(a) ao consultório ${prefix} ${doctor.name}.\n\nComo podemos te ajudar hoje? Toque no botão abaixo para escolher o tipo de atendimento:`,
    listButtonText: 'Escolher opção',
    menuOptions: [
      {
        id: 'opt-agendar',
        title: 'Agendar consulta',
        description: 'Primeira consulta ou retorno',
        enabled: true,
        actionType: 'agendar',
      },
      {
        id: 'opt-remarcar',
        title: 'Remarcar ou cancelar',
        description: 'Alterar uma consulta já marcada',
        enabled: true,
        actionType: 'remarcar',
      },
      {
        id: 'opt-valores',
        title: 'Valores e convênios',
        description: 'Particular, planos e formas de pagamento',
        enabled: true,
        actionType: 'valores',
      },
      {
        id: 'opt-endereco',
        title: 'Endereço e horários',
        description: 'Localização, estacionamento e horário',
        enabled: true,
        actionType: 'endereco',
      },
      {
        id: 'opt-receitas',
        title: 'Receitas e exames',
        description: 'Renovação de receita, laudos ou exames',
        enabled: true,
        actionType: 'receitas',
      },
      {
        id: 'opt-recepcao',
        title: 'Falar com a recepção',
        description: 'Atendimento direto com nossa equipe',
        enabled: true,
        actionType: 'recepcao',
      },
    ],
    pricingReply:
      'Atendemos consultas particulares (com emissão de nota fiscal para reembolso) e os convênios Unimed e Cassi.\n\n• Consulta particular: R$ 450,00 (Pix, cartão de débito ou crédito em até 2x)\n• Retorno: incluído em até 30 dias após a consulta.',
    addressReply: `${clinicAddress || 'Av. Paraná, 1200 — sala 4, Umuarama - PR'}\n\n• Horário: segunda a sexta, das 08h às 18h\n• Estacionamento conveniado ao lado do prédio.`,
    prescriptionsReply:
      'Solicitações de renovação de receita e laudos são analisadas pela equipe médica em até 2 dias úteis.\n\nSe você já tem consulta agendada e quer enviar seus exames antes, pode anexá-los direto pelo link de pré-consulta.',
    schedulingPrompt:
      'Perfeito! Para agilizar seu agendamento, me envie em uma única mensagem:\n\n1. Seu nome completo\n2. Se será particular ou convênio\n3. Melhor período (manhã ou tarde)',
  };
}

function buildInitialMessages(config: WhatsappReceptionConfig): ChatMessage[] {
  return [
    {
      id: 'msg-init-patient',
      sender: 'patient',
      text: 'Olá, bom dia!',
      time: '09:40',
    },
    {
      id: 'msg-init-welcome',
      sender: 'bot',
      text: config.welcomeMessage,
      time: '09:40',
      showListTrigger: true,
    },
  ];
}

const CLINICAL_URGENCY_KEYWORDS = [
  'dor no peito',
  'falta de ar',
  'desmaio',
  'desmaiei',
  'passando mal',
  'urgencia',
  'urgência',
  'emergencia',
  'emergência',
  'pressao alta',
  'pressão alta',
  'febre alta',
  'sangramento',
  'tontura forte',
  'infarto',
  'avc',
  'remedio',
  'remédio',
  'dosagem',
  'posso tomar',
];

export const WhatsappRecepcaoTab: React.FC<WhatsappRecepcaoTabProps> = ({
  doctor,
  clinicName,
  clinicAddress,
  clinicPhone,
}) => {
  const [config, setConfig] = useState<WhatsappReceptionConfig>(() =>
    buildDefaultConfig(doctor, clinicName, clinicAddress, clinicPhone)
  );
  const [replyTab, setReplyTab] = useState<ReplyEditorTab>('valores');
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);

  // Simulator state
  const [messages, setMessages] = useState<ChatMessage[]>(() =>
    buildInitialMessages(buildDefaultConfig(doctor, clinicName, clinicAddress, clinicPhone))
  );
  const [isListSheetOpen, setIsListSheetOpen] = useState(false);
  const [selectedSheetOptionId, setSelectedSheetOptionId] = useState<string | null>(null);
  const [isTyping, setIsTyping] = useState(false);
  const [humanPaused, setHumanPaused] = useState(false);
  const [pauseReason, setPauseReason] = useState<string | null>(null);
  const [awaitingDetailsFor, setAwaitingDetailsFor] = useState<
    null | 'agendar' | 'remarcar' | 'receitas'
  >(null);
  const [patientInput, setPatientInput] = useState('');

  const chatScrollRef = useRef<HTMLDivElement>(null);
  const replyTimerRef = useRef<number | null>(null);

  // Re-sync when switching doctors
  useEffect(() => {
    const fresh = buildDefaultConfig(doctor, clinicName, clinicAddress, clinicPhone);
    setConfig(fresh);
    setMessages(buildInitialMessages(fresh));
    setIsListSheetOpen(false);
    setSelectedSheetOptionId(null);
    setHumanPaused(false);
    setPauseReason(null);
    setAwaitingDetailsFor(null);
    setSavedNotice(null);
  }, [doctor.id, clinicName, clinicAddress, clinicPhone]);

  // Keep the initial welcome message synced live when user edits welcome text
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === 'msg-init-welcome' ? { ...m, text: config.welcomeMessage } : m
      )
    );
  }, [config.welcomeMessage]);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    };
  }, []);

  const enabledOptions = useMemo(
    () => config.menuOptions.filter((opt) => opt.enabled && opt.title.trim().length > 0),
    [config.menuOptions]
  );

  const shortDoctorName = useMemo(
    () => doctor.name.split(' ').slice(0, 2).join(' '),
    [doctor.name]
  );

  const queueBotMessages = (newBotMsgs: Omit<ChatMessage, 'id' | 'time'>[], afterCb?: () => void) => {
    if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    setIsTyping(true);
    replyTimerRef.current = window.setTimeout(() => {
      const time = getCurrentTimeLabel();
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        ...newBotMsgs.map((msg, idx) => ({
          ...msg,
          id: `msg-${Date.now()}-${idx}`,
          time,
        })),
      ]);
      if (afterCb) afterCb();
    }, 320);
  };

  const handleRestartSimulation = () => {
    if (replyTimerRef.current) window.clearTimeout(replyTimerRef.current);
    setIsTyping(false);
    setIsListSheetOpen(false);
    setSelectedSheetOptionId(null);
    setHumanPaused(false);
    setPauseReason(null);
    setAwaitingDetailsFor(null);
    setPatientInput('');
    setMessages(buildInitialMessages(config));
  };

  const handleSelectMenuOption = (option: MenuOptionItem) => {
    setIsListSheetOpen(false);
    setSelectedSheetOptionId(null);

    const time = getCurrentTimeLabel();
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-pat-${Date.now()}`,
        sender: 'patient',
        text: option.title,
        time,
      },
    ]);

    if (!config.active || humanPaused) return;

    if (option.actionType === 'agendar') {
      setAwaitingDetailsFor(null);
      queueBotMessages([
        {
          sender: 'bot',
          text: 'Ótimo! Qual tipo de consulta você gostaria de agendar?',
          quickReplies: [
            { id: 'qr-primeira', label: 'Primeira consulta' },
            { id: 'qr-retorno', label: 'Retorno' },
            { id: 'qr-recepcao', label: 'Falar com recepção' },
          ],
        },
      ]);
      return;
    }

    if (option.actionType === 'remarcar') {
      setAwaitingDetailsFor('remarcar');
      queueBotMessages([
        {
          sender: 'bot',
          text: 'Claro! Me informe seu nome completo, a data da consulta atual e qual o melhor período caso queira remarcar.',
        },
      ]);
      return;
    }

    if (option.actionType === 'valores') {
      setAwaitingDetailsFor(null);
      queueBotMessages([
        {
          sender: 'bot',
          text: config.pricingReply,
          quickReplies: [
            { id: 'qr-agendar', label: 'Agendar consulta' },
            { id: 'qr-menu', label: 'Voltar ao menu' },
            { id: 'qr-recepcao', label: 'Falar com recepção' },
          ],
        },
      ]);
      return;
    }

    if (option.actionType === 'endereco') {
      setAwaitingDetailsFor(null);
      queueBotMessages([
        {
          sender: 'bot',
          text: config.addressReply,
          quickReplies: [
            { id: 'qr-agendar', label: 'Agendar consulta' },
            { id: 'qr-menu', label: 'Voltar ao menu' },
          ],
        },
      ]);
      return;
    }

    if (option.actionType === 'receitas') {
      setAwaitingDetailsFor('receitas');
      queueBotMessages([
        {
          sender: 'bot',
          text: config.prescriptionsReply,
          preConsultaCard: config.sendPreConsultaLink
            ? {
                title: `Pré-consulta · ${shortDoctorName}`,
                subtitle: 'Envie seus exames com segurança antes da consulta',
                url: 'omeupaciente.com.br/p/pre-consulta',
              }
            : undefined,
        },
        {
          sender: 'bot',
          text: 'Se precisar solicitar renovação de receita ou laudo, digite seu nome completo e qual medicamento/documento precisa que já encaminho para a recepção.',
        },
      ]);
      return;
    }

    if (option.actionType === 'recepcao') {
      setAwaitingDetailsFor(null);
      queueBotMessages(
        [
          {
            sender: 'bot',
            text: 'Certo! Já avisei nossa equipe e em breve uma atendente continua por aqui.',
          },
          {
            sender: 'system',
            text: `Automação pausada por ${config.pauseDuration} · Transferido para a recepção`,
          },
        ],
        () => {
          setHumanPaused(true);
          setPauseReason('Transferido para atendimento humano');
        }
      );
      return;
    }

    // Custom option
    setAwaitingDetailsFor(null);
    queueBotMessages([
      {
        sender: 'bot',
        text:
          option.customReply?.trim() ||
          'Recebemos sua escolha! Nossa equipe vai te responder em instantes.',
        quickReplies: [
          { id: 'qr-menu', label: 'Voltar ao menu' },
          { id: 'qr-recepcao', label: 'Falar com recepção' },
        ],
      },
    ]);
  };

  const handleQuickReply = (btn: QuickReplyButton) => {
    const time = getCurrentTimeLabel();
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-qr-${Date.now()}`,
        sender: 'patient',
        text: btn.label,
        time,
      },
    ]);

    if (!config.active || humanPaused) return;

    if (btn.id === 'qr-primeira' || btn.id === 'qr-retorno') {
      setAwaitingDetailsFor('agendar');
      queueBotMessages([
        {
          sender: 'bot',
          text: config.schedulingPrompt,
        },
      ]);
      return;
    }

    if (btn.id === 'qr-agendar') {
      setAwaitingDetailsFor(null);
      queueBotMessages([
        {
          sender: 'bot',
          text: 'Ótimo! Qual tipo de consulta você gostaria de agendar?',
          quickReplies: [
            { id: 'qr-primeira', label: 'Primeira consulta' },
            { id: 'qr-retorno', label: 'Retorno' },
            { id: 'qr-recepcao', label: 'Falar com recepção' },
          ],
        },
      ]);
      return;
    }

    if (btn.id === 'qr-menu') {
      setAwaitingDetailsFor(null);
      queueBotMessages([
        {
          sender: 'bot',
          text: 'Sem problemas! Toque abaixo para escolher outra opção:',
          showListTrigger: true,
        },
      ]);
      return;
    }

    if (btn.id === 'qr-recepcao') {
      setAwaitingDetailsFor(null);
      queueBotMessages(
        [
          {
            sender: 'bot',
            text: 'Certo! Já chamei a recepção. Em instantes nossa secretária continua seu atendimento por aqui.',
          },
          {
            sender: 'system',
            text: `Automação pausada por ${config.pauseDuration} · Transferido para a recepção`,
          },
        ],
        () => {
          setHumanPaused(true);
          setPauseReason('Transferido para atendimento humano');
        }
      );
    }
  };

  const sendFreePatientMessage = (rawText: string) => {
    const text = rawText.trim();
    if (!text) return;

    const time = getCurrentTimeLabel();
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-free-${Date.now()}`,
        sender: 'patient',
        text,
        time,
      },
    ]);
    setPatientInput('');

    if (!config.active || humanPaused) {
      return;
    }

    const normalized = text.toLowerCase();
    const isUrgentOrClinical =
      config.clinicalSafetyGuard &&
      CLINICAL_URGENCY_KEYWORDS.some((kw) => normalized.includes(kw));

    if (isUrgentOrClinical) {
      setAwaitingDetailsFor(null);
      queueBotMessages(
        [
          {
            sender: 'bot',
            text: 'Para sua segurança, este atendimento automático não avalia sintomas nem indica medicações.\n\nSe você estiver com dor intensa, falta de ar ou mal-estar agudo, procure um pronto-atendimento imediatamente ou ligue 192 (SAMU).\n\nJá sinalizei sua mensagem com prioridade para a nossa equipe.',
          },
          {
            sender: 'system',
            text: 'Trava clínica acionada · Automação pausada e equipe alertada',
          },
        ],
        () => {
          setHumanPaused(true);
          setPauseReason('Trava de segurança clínica acionada');
        }
      );
      return;
    }

    if (awaitingDetailsFor === 'agendar') {
      setAwaitingDetailsFor(null);
      const msgs: Omit<ChatMessage, 'id' | 'time'>[] = [
        {
          sender: 'bot',
          text: 'Recebi seus dados! Já passei para a Juliana na recepção confirmar o melhor horário na agenda.',
          preConsultaCard: config.sendPreConsultaLink
            ? {
                title: `Pré-consulta · ${shortDoctorName}`,
                subtitle: 'Assim que confirmarmos seu horário, você receberá este link para adiantar seus dados.',
                url: 'omeupaciente.com.br/p/pre-consulta',
              }
            : undefined,
        },
        {
          sender: 'system',
          text: `Automação pausada por ${config.pauseDuration} · Aguardando confirmação da recepção`,
        },
      ];
      queueBotMessages(msgs, () => {
        setHumanPaused(true);
        setPauseReason('Dados de agendamento coletados');
      });
      return;
    }

    if (awaitingDetailsFor === 'remarcar' || awaitingDetailsFor === 'receitas') {
      const label =
        awaitingDetailsFor === 'remarcar' ? 'pedido de remarcação' : 'solicitação';
      setAwaitingDetailsFor(null);
      queueBotMessages(
        [
          {
            sender: 'bot',
            text: `Perfeito, registrei seu ${label}. Nossa equipe já vai conferir e te responder por aqui.`,
          },
          {
            sender: 'system',
            text: `Automação pausada por ${config.pauseDuration} · Aguardando equipe`,
          },
        ],
        () => {
          setHumanPaused(true);
          setPauseReason('Encaminhado para a recepção');
        }
      );
      return;
    }

    queueBotMessages([
      {
        sender: 'bot',
        text: 'Para te atender mais rápido, toque no botão abaixo e escolha o assunto, ou selecione “Falar com a recepção”:',
        showListTrigger: true,
      },
    ]);
  };

  const handleSimulateSecretaryTakeover = () => {
    if (humanPaused) {
      setHumanPaused(false);
      setPauseReason(null);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-sys-resume-${Date.now()}`,
          sender: 'system',
          text: 'Automação retomada para novas mensagens',
          time: getCurrentTimeLabel(),
        },
      ]);
      return;
    }

    const time = getCurrentTimeLabel();
    setIsListSheetOpen(false);
    setHumanPaused(true);
    setPauseReason(
      config.mode === 'coexistencia'
        ? 'Secretária respondeu no WhatsApp Business do celular'
        : 'Secretária assumiu na Inbox Kapso'
    );
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-sec-${Date.now()}`,
        sender: 'secretary',
        text: 'Oi! Aqui é a Juliana da recepção. Já estou vendo um horário para você na agenda, só um minutinho.',
        time,
      },
      {
        id: `msg-sys-pause-${Date.now()}`,
        sender: 'system',
        text:
          config.mode === 'coexistencia'
            ? `Coexistência: secretária respondeu no celular · Robô pausado por ${config.pauseDuration}`
            : `Atendimento humano assumido · Robô pausado por ${config.pauseDuration}`,
        time,
      },
    ]);
  };

  const handleUpdateOption = (id: string, patch: Partial<MenuOptionItem>) => {
    setConfig((prev) => ({
      ...prev,
      menuOptions: prev.menuOptions.map((opt) =>
        opt.id === id ? { ...opt, ...patch } : opt
      ),
    }));
    setSavedNotice(null);
  };

  const handleAddOption = () => {
    if (config.menuOptions.length >= 10) return;
    const newOpt: MenuOptionItem = {
      id: `opt-custom-${Date.now()}`,
      title: 'Nova opção',
      description: 'Descreva este tipo de atendimento',
      enabled: true,
      actionType: 'personalizada',
      customReply: 'Obrigado pelo contato! Nossa equipe vai te ajudar com essa solicitação.',
    };
    setConfig((prev) => ({
      ...prev,
      menuOptions: [...prev.menuOptions, newOpt],
    }));
    setSavedNotice(null);
  };

  const handleRemoveOption = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      menuOptions: prev.menuOptions.filter((opt) => opt.id !== id),
    }));
    setSavedNotice(null);
  };

  const handleCopyKapsoJson = async () => {
    const payload = {
      messaging_product: 'whatsapp',
      type: 'interactive',
      interactive: {
        type: 'list',
        body: { text: config.welcomeMessage },
        action: {
          button: config.listButtonText.slice(0, 20) || 'Escolher opção',
          sections: [
            {
              title: 'Atendimento',
              rows: enabledOptions.slice(0, 10).map((opt) => ({
                id: opt.id,
                title: opt.title.slice(0, 24),
                description: opt.description.slice(0, 72),
              })),
            },
          ],
        },
      },
    };
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopiedNotice(true);
      window.setTimeout(() => setCopiedNotice(false), 2600);
    } catch {
      setSavedNotice('Não foi possível copiar automaticamente neste navegador.');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedNotice('Configuração da recepção salva na prévia.');
  };

  return (
    <section
      role="tabpanel"
      aria-label="WhatsApp da recepção"
      className="flex flex-col gap-6"
    >
      {/* Intro Line */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-[740px]">
          <p className="m-0 text-[16px] text-[#586870] leading-[1.5]">
            Configure o menu interativo do atendimento inicial via <strong>Kapso</strong> (API
            oficial do WhatsApp) e teste ao lado exatamente como o paciente vê e interage no
            celular.
          </p>
        </div>
        <div className="flex items-center gap-2 text-[13px] text-[#586870]">
          <span>Canal: API Oficial Meta</span>
          <span aria-hidden="true">·</span>
          <span>
            Modo: {config.mode === 'coexistencia' ? 'Coexistência (Celular + API)' : 'API Dedicada'}
          </span>
        </div>
      </div>

      {/* Main 2-Column Split: Configuration Left + Sticky Live Phone Preview Right */}
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_408px] gap-8 items-start">
        {/* LEFT COLUMN: Configuration Form */}
        <form
          onSubmit={handleSave}
          className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] divide-y divide-[#EBEAE5]"
        >
          {/* Section 1: Operation Mode & Coexistence Rules */}
          <div className="p-6 md:p-7 space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="m-0 font-jakarta text-[20px] font-semibold text-[#0F3A45]">
                  1. Conexão e regras de coexistência
                </h2>
                <p className="mt-1 mb-0 text-[14px] text-[#586870]">
                  Defina como o número da clínica funciona junto à equipe da recepção.
                </p>
              </div>

              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={config.active}
                  onChange={(e) => {
                    setConfig((prev) => ({ ...prev, active: e.target.checked }));
                    setSavedNotice(null);
                  }}
                  className="w-5 h-5 accent-[#0F3A45] cursor-pointer"
                />
                <span className="text-[14px] font-semibold text-[#172A30]">
                  {config.active ? 'Automação ativa' : 'Automação desligada'}
                </span>
              </label>
            </div>

            {/* Segmented Mode Control */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  {
                    id: 'coexistencia' as OperationMode,
                    title: 'Coexistência (Celular + Kapso)',
                    desc: 'A secretária continua usando o WhatsApp Business no celular no mesmo número.',
                  },
                  {
                    id: 'dedicada' as OperationMode,
                    title: 'API dedicada (somente painel)',
                    desc: 'Número exclusivo na API oficial, atendido pela Inbox web sem celular.',
                  },
                ] as const
              ).map((item) => {
                const selected = config.mode === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setConfig((prev) => ({ ...prev, mode: item.id }));
                      setSavedNotice(null);
                    }}
                    className={`text-left p-3.5 rounded-[10px] border transition-colors cursor-pointer ${
                      selected
                        ? 'border-[#0F3A45] bg-[#EBEAE5]/55'
                        : 'border-[#E0DFDA] bg-white hover:border-[#7F8C91]'
                    }`}
                  >
                    <div className="text-[14px] font-semibold text-[#0F3A45]">{item.title}</div>
                    <div className="mt-0.5 text-[13px] text-[#586870] leading-[1.4]">
                      {item.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="wa-business-name"
                  className="block text-[13px] font-semibold text-[#172A30] mb-1.5"
                >
                  Nome exibido no WhatsApp
                </label>
                <input
                  id="wa-business-name"
                  type="text"
                  value={config.businessName}
                  onChange={(e) => {
                    setConfig((prev) => ({ ...prev, businessName: e.target.value }));
                    setSavedNotice(null);
                  }}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="wa-pause"
                  className="block text-[13px] font-semibold text-[#172A30] mb-1.5"
                >
                  Pausar robô quando a secretária responder
                </label>
                <select
                  id="wa-pause"
                  value={config.pauseDuration}
                  onChange={(e) => {
                    setConfig((prev) => ({
                      ...prev,
                      pauseDuration: e.target.value as PauseDuration,
                    }));
                    setSavedNotice(null);
                  }}
                  className={`${FIELD_CLASS} cursor-pointer`}
                >
                  <option value="4h">Pausar por 4 horas</option>
                  <option value="12h">Pausar por 12 horas (recomendado)</option>
                  <option value="24h">Pausar por 24 horas</option>
                </select>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center gap-4 pt-1">
              <label className="inline-flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.clinicalSafetyGuard}
                  onChange={(e) => {
                    setConfig((prev) => ({ ...prev, clinicalSafetyGuard: e.target.checked }));
                    setSavedNotice(null);
                  }}
                  className="w-[18px] h-[18px] mt-0.5 accent-[#0F3A45] cursor-pointer shrink-0"
                />
                <span className="text-[14px] text-[#172A30] leading-[1.4]">
                  <strong>Trava de segurança clínica:</strong> pausa o robô e orienta
                  pronto-atendimento se o paciente relatar sintomas agudos ou pedir conduta médica.
                </span>
              </label>

              <label className="inline-flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.sendPreConsultaLink}
                  onChange={(e) => {
                    setConfig((prev) => ({ ...prev, sendPreConsultaLink: e.target.checked }));
                    setSavedNotice(null);
                  }}
                  className="w-[18px] h-[18px] mt-0.5 accent-[#0F3A45] cursor-pointer shrink-0"
                />
                <span className="text-[14px] text-[#172A30] leading-[1.4]">
                  <strong>Integrar pré-consulta:</strong> exibir o link seguro do O Meu Paciente no
                  agendamento e envio de exames.
                </span>
              </label>
            </div>
          </div>

          {/* Section 2: Welcome Message & Interactive List */}
          <div className="p-6 md:p-7 space-y-5">
            <div>
              <h2 className="m-0 font-jakarta text-[20px] font-semibold text-[#0F3A45]">
                2. Boas-vindas e menu interativo
              </h2>
              <p className="mt-1 mb-0 text-[14px] text-[#586870]">
                Na API oficial do WhatsApp, listas interativas aceitam até 10 opções (título de 24
                caracteres e descrição de 72).
              </p>
            </div>

            <div>
              <label
                htmlFor="wa-welcome"
                className="block text-[13px] font-semibold text-[#172A30] mb-1.5"
              >
                Mensagem inicial da recepção
              </label>
              <textarea
                id="wa-welcome"
                rows={3}
                value={config.welcomeMessage}
                onChange={(e) => {
                  setConfig((prev) => ({ ...prev, welcomeMessage: e.target.value }));
                  setSavedNotice(null);
                }}
                className={TEXTAREA_CLASS}
              />
            </div>

            <div className="max-w-[320px]">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="wa-list-btn"
                  className="text-[13px] font-semibold text-[#172A30]"
                >
                  Texto do botão da lista
                </label>
                <span className="text-[12px] text-[#586870] tabular-nums">
                  {config.listButtonText.length}/20
                </span>
              </div>
              <input
                id="wa-list-btn"
                type="text"
                maxLength={20}
                value={config.listButtonText}
                onChange={(e) => {
                  setConfig((prev) => ({ ...prev, listButtonText: e.target.value }));
                  setSavedNotice(null);
                }}
                className={FIELD_CLASS}
              />
            </div>

            {/* Menu Options List */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-semibold text-[#172A30]">
                  Opções exibidas ao tocar no botão ({enabledOptions.length} ativas de{' '}
                  <span className="tabular-nums">{config.menuOptions.length}</span>)
                </span>
                <button
                  type="button"
                  disabled={config.menuOptions.length >= 10}
                  onClick={handleAddOption}
                  className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#2A6478] hover:text-[#0F3A45] disabled:opacity-45 cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" />
                  <span>Adicionar opção</span>
                </button>
              </div>

              <div className="divide-y divide-[#EBEAE5] border border-[#E0DFDA] rounded-[10px] bg-white overflow-hidden">
                {config.menuOptions.map((opt, idx) => (
                  <div
                    key={opt.id}
                    className={`p-3.5 flex flex-col sm:flex-row sm:items-start gap-3 transition-colors ${
                      opt.enabled ? 'bg-white' : 'bg-[#F3F2EE]/70 opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 pt-2 shrink-0">
                      <input
                        type="checkbox"
                        checked={opt.enabled}
                        aria-label={`Ativar opção ${opt.title}`}
                        onChange={(e) =>
                          handleUpdateOption(opt.id, { enabled: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#0F3A45] cursor-pointer"
                      />
                      <span className="text-[12px] font-semibold text-[#586870] tabular-nums w-4">
                        {idx + 1}.
                      </span>
                    </div>

                    <div className="flex-1 grid grid-cols-1 md:grid-cols-[210px_1fr] gap-2.5 min-w-0">
                      <div>
                        <input
                          type="text"
                          maxLength={24}
                          value={opt.title}
                          aria-label="Título da opção"
                          onChange={(e) =>
                            handleUpdateOption(opt.id, { title: e.target.value })
                          }
                          placeholder="Título (até 24 car.)"
                          className="w-full h-[38px] px-3 border border-[#D4D3CE] rounded-[8px] bg-[#FBFBF9] text-[14px] font-semibold text-[#172A30] focus:outline-none focus:border-[#2A6478]"
                        />
                        <div className="mt-0.5 text-[11px] text-[#586870] tabular-nums text-right">
                          {opt.title.length}/24
                        </div>
                      </div>

                      <div>
                        <input
                          type="text"
                          maxLength={72}
                          value={opt.description}
                          aria-label="Descrição da opção"
                          onChange={(e) =>
                            handleUpdateOption(opt.id, { description: e.target.value })
                          }
                          placeholder="Breve descrição (até 72 caracteres)"
                          className="w-full h-[38px] px-3 border border-[#D4D3CE] rounded-[8px] bg-[#FBFBF9] text-[13px] text-[#172A30] focus:outline-none focus:border-[#2A6478]"
                        />
                        <div className="mt-0.5 text-[11px] text-[#586870] tabular-nums text-right">
                          {opt.description.length}/72
                        </div>
                      </div>
                    </div>

                    {opt.actionType === 'personalizada' && (
                      <button
                        type="button"
                        onClick={() => handleRemoveOption(opt.id)}
                        aria-label={`Remover ${opt.title}`}
                        className="self-start mt-1.5 p-2 rounded-lg text-[#586870] hover:text-[#A3302B] hover:bg-[#F3F2EE] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Section 3: Automated Clinic Replies */}
          <div className="p-6 md:p-7 space-y-4">
            <div>
              <h2 className="m-0 font-jakarta text-[20px] font-semibold text-[#0F3A45]">
                3. Respostas automáticas da clínica
              </h2>
              <p className="mt-1 mb-0 text-[14px] text-[#586870]">
                Edite os textos enviados quando o paciente escolhe cada opção — a prévia ao lado
                atualiza na hora.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EBEAE5] rounded-[10px] w-fit">
              {(
                [
                  { id: 'valores' as ReplyEditorTab, label: 'Valores e convênios' },
                  { id: 'endereco' as ReplyEditorTab, label: 'Endereço e horários' },
                  { id: 'receitas' as ReplyEditorTab, label: 'Receitas e exames' },
                  { id: 'agendamento' as ReplyEditorTab, label: 'Triagem de agenda' },
                ] as const
              ).map((tab) => {
                const active = replyTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setReplyTab(tab.id)}
                    className={`px-3 py-1.5 rounded-[7px] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-[#0F3A45] shadow-xs'
                        : 'text-[#586870] hover:text-[#172A30]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {replyTab === 'valores' && (
              <textarea
                rows={4}
                value={config.pricingReply}
                onChange={(e) => {
                  setConfig((prev) => ({ ...prev, pricingReply: e.target.value }));
                  setSavedNotice(null);
                }}
                className={TEXTAREA_CLASS}
              />
            )}

            {replyTab === 'endereco' && (
              <textarea
                rows={4}
                value={config.addressReply}
                onChange={(e) => {
                  setConfig((prev) => ({ ...prev, addressReply: e.target.value }));
                  setSavedNotice(null);
                }}
                className={TEXTAREA_CLASS}
              />
            )}

            {replyTab === 'receitas' && (
              <textarea
                rows={4}
                value={config.prescriptionsReply}
                onChange={(e) => {
                  setConfig((prev) => ({ ...prev, prescriptionsReply: e.target.value }));
                  setSavedNotice(null);
                }}
                className={TEXTAREA_CLASS}
              />
            )}

            {replyTab === 'agendamento' && (
              <textarea
                rows={4}
                value={config.schedulingPrompt}
                onChange={(e) => {
                  setConfig((prev) => ({ ...prev, schedulingPrompt: e.target.value }));
                  setSavedNotice(null);
                }}
                className={TEXTAREA_CLASS}
              />
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-6 md:px-7 py-4 flex flex-wrap items-center justify-between gap-3 bg-[#F3F2EE]/45 rounded-b-[12px]">
            <div className="text-[13px] font-medium text-[#3B5C51]">
              {savedNotice && (
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  {savedNotice}
                </span>
              )}
              {copiedNotice && !savedNotice && (
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-4 h-4" />
                  JSON do menu copiado para colar no Kapso.
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2.5 ml-auto">
              <button
                type="button"
                onClick={() => {
                  const fresh = buildDefaultConfig(
                    doctor,
                    clinicName,
                    clinicAddress,
                    clinicPhone
                  );
                  setConfig(fresh);
                  setMessages(buildInitialMessages(fresh));
                  setHumanPaused(false);
                  setPauseReason(null);
                  setAwaitingDetailsFor(null);
                  setSavedNotice('Padrão restaurado.');
                }}
                className={GHOST_BTN_CLASS}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restaurar padrão</span>
              </button>

              <button
                type="button"
                onClick={handleCopyKapsoJson}
                className={GHOST_BTN_CLASS}
              >
                <Copy className="w-4 h-4" />
                <span>{copiedNotice ? 'JSON copiado' : 'Copiar JSON Kapso'}</span>
              </button>

              <button type="submit" className={PRIMARY_BTN_CLASS}>
                <span>Salvar prévia</span>
              </button>
            </div>
          </div>
        </form>

        {/* RIGHT COLUMN: Sticky Interactive WhatsApp Phone Preview */}
        <aside className="xl:sticky xl:top-6 flex flex-col gap-3.5 items-center xl:items-stretch">
          <div className="w-full max-w-[408px] flex items-center justify-between px-1">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#0F3A45]" />
              <span className="font-jakarta text-[15px] font-semibold text-[#0F3A45]">
                Prévia no WhatsApp do paciente
              </span>
            </div>
            <button
              type="button"
              onClick={handleRestartSimulation}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#2A6478] hover:text-[#0F3A45] cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar</span>
            </button>
          </div>

          {/* Phone Frame */}
          <div className="w-full max-w-[408px] rounded-[34px] bg-[#172A30] p-[10px] shadow-xl border border-[#243B42]">
            <div className="relative h-[640px] rounded-[25px] overflow-hidden flex flex-col bg-[#EFEAE2]">
              {/* Status Bar */}
              <div className="bg-[#054D44] text-white/90 px-5 pt-2 pb-1 flex items-center justify-between text-[11px] font-semibold tabular-nums select-none">
                <span>09:41</span>
                <div className="flex items-center gap-1.5">
                  <span>5G</span>
                  <span>100%</span>
                </div>
              </div>

              {/* WhatsApp Header */}
              <div className="bg-[#075E54] text-white px-3 py-2.5 flex items-center gap-2.5 shrink-0">
                <ArrowLeft className="w-5 h-5 text-white/90 shrink-0" />
                <div className="w-9 h-9 rounded-full bg-[#128C7E] text-white font-jakarta font-bold text-[13px] flex items-center justify-center shrink-0 border border-white/20">
                  {getDoctorInitials(doctor.name)}
                </div>
                <div className="min-w-0 flex-1 leading-tight">
                  <div className="text-[14px] font-semibold truncate">
                    {config.businessName || clinicName}
                  </div>
                  <div className="text-[11px] text-white/80 truncate">
                    {isTyping ? 'digitando...' : 'Conta comercial'}
                  </div>
                </div>
                <Phone className="w-4 h-4 text-white/85 shrink-0 mr-1" />
                <MoreVertical className="w-4 h-4 text-white/85 shrink-0" />
              </div>

              {/* Coexistence / Pause State Banner inside simulator */}
              {(!config.active || humanPaused) && (
                <div className="bg-[#FEF7E0] border-b border-[#EED79B] px-3 py-2 flex items-center justify-between gap-2 text-[11.5px] text-[#6E4908] shrink-0">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <PauseCircle className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate font-medium">
                      {!config.active
                        ? 'Automação desligada nas configurações'
                        : pauseReason || `Robô pausado (${config.pauseDuration})`}
                    </span>
                  </div>
                  {config.active && humanPaused && (
                    <button
                      type="button"
                      onClick={handleSimulateSecretaryTakeover}
                      className="text-[11px] font-bold text-[#0F3A45] underline shrink-0 cursor-pointer"
                    >
                      Retomar
                    </button>
                  )}
                </div>
              )}

              {/* Chat Messages Area */}
              <div
                ref={chatScrollRef}
                className="flex-1 overflow-y-auto px-3 py-3 space-y-2.5"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(15, 58, 69, 0.06) 1px, transparent 1px)',
                  backgroundSize: '18px 18px',
                }}
              >
                {/* Date Divider */}
                <div className="flex justify-center">
                  <span className="bg-white/85 text-[#54656F] text-[11px] font-medium px-2.5 py-0.5 rounded-[6px] shadow-2xs">
                    Hoje
                  </span>
                </div>

                {/* Business account encryption notice */}
                <div className="mx-auto max-w-[92%] bg-[#FFF5C4]/90 text-[#54656F] text-[11px] leading-[1.35] text-center px-3 py-1.5 rounded-[8px]">
                  Esta conta comercial usa a API oficial do WhatsApp para agilizar seu atendimento.
                </div>

                {messages.map((msg) => {
                  if (msg.sender === 'system') {
                    return (
                      <div key={msg.id} className="flex justify-center py-0.5">
                        <span className="bg-[#E2EDF0] text-[#0F3A45] text-[11px] font-medium px-3 py-1 rounded-[8px] text-center max-w-[92%]">
                          {msg.text}
                        </span>
                      </div>
                    );
                  }

                  const isPatient = msg.sender === 'patient';
                  const isSecretary = msg.sender === 'secretary';

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isPatient ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[86%] rounded-[10px] shadow-2xs overflow-hidden ${
                          isPatient
                            ? 'bg-[#D9FDD3] text-[#111B21] rounded-tr-[3px]'
                            : 'bg-white text-[#111B21] rounded-tl-[3px]'
                        }`}
                      >
                        {isSecretary && (
                          <div className="px-3 pt-2 pb-0.5 text-[11px] font-bold text-[#075E54] flex items-center gap-1">
                            <UserCheck className="w-3 h-3" />
                            <span>Juliana · Recepção (pelo celular)</span>
                          </div>
                        )}

                        <div className="px-3 py-2 text-[13.5px] leading-[1.42] whitespace-pre-line break-words">
                          {msg.text}
                          <span className="inline-flex items-center gap-0.5 float-right ml-2.5 mt-1.5 text-[10.5px] text-[#667781] tabular-nums">
                            {msg.time}
                            {isPatient && (
                              <CheckCheck className="w-3.5 h-3.5 text-[#53BDEB]" />
                            )}
                          </span>
                        </div>

                        {/* Embedded O Meu Paciente Pre-Consulta Preview Card */}
                        {msg.preConsultaCard && (
                          <div className="mx-2.5 mb-2.5 p-2.5 rounded-[8px] bg-[#F3F2EE] border border-[#E0DFDA]">
                            <div className="text-[12px] font-semibold text-[#0F3A45]">
                              {msg.preConsultaCard.title}
                            </div>
                            <div className="text-[11px] text-[#586870] mt-0.5 leading-[1.35]">
                              {msg.preConsultaCard.subtitle}
                            </div>
                            <div className="text-[11.5px] font-medium text-[#027EB5] mt-1 truncate">
                              https://{msg.preConsultaCard.url}
                            </div>
                          </div>
                        )}

                        {/* Native WhatsApp Interactive List Trigger */}
                        {msg.showListTrigger && (
                          <button
                            type="button"
                            onClick={() => setIsListSheetOpen(true)}
                            className="w-full py-2.5 px-3 border-t border-[#E9EDEF] bg-white hover:bg-[#F5F6F6] text-[#027EB5] text-[13.5px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <List className="w-4 h-4" />
                            <span>{config.listButtonText.trim() || 'Escolher opção'}</span>
                          </button>
                        )}
                      </div>

                      {/* Native WhatsApp Quick Reply Buttons below bubble */}
                      {msg.quickReplies && msg.quickReplies.length > 0 && (
                        <div className="mt-1.5 w-[86%] flex flex-col gap-1">
                          {msg.quickReplies.map((qr) => (
                            <button
                              key={qr.id}
                              type="button"
                              onClick={() => handleQuickReply(qr)}
                              className="w-full py-2 px-3 rounded-[9px] bg-white hover:bg-[#F5F6F6] text-[#027EB5] text-[13px] font-semibold shadow-2xs border border-[#E9EDEF] text-center transition-colors cursor-pointer"
                            >
                              {qr.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="bg-white text-[#667781] text-[12px] px-3 py-2 rounded-[10px] rounded-tl-[3px] shadow-2xs">
                      digitando...
                    </div>
                  </div>
                )}
              </div>

              {/* WhatsApp Bottom Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendFreePatientMessage(patientInput);
                }}
                className="bg-[#F0F2F5] px-2.5 py-2 flex items-center gap-2 shrink-0 border-t border-[#E2E5E8]"
              >
                <input
                  type="text"
                  value={patientInput}
                  onChange={(e) => setPatientInput(e.target.value)}
                  placeholder="Digite como paciente..."
                  aria-label="Digite uma mensagem como paciente"
                  className="flex-1 h-[38px] px-3.5 rounded-full bg-white text-[13.5px] text-[#111B21] placeholder:text-[#667781] focus:outline-none border border-[#E2E5E8]"
                />
                <button
                  type="submit"
                  aria-label="Enviar mensagem"
                  className="w-[38px] h-[38px] rounded-full bg-[#00A884] hover:bg-[#008F70] text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>

              {/* Native WhatsApp Interactive List Bottom Sheet Overlay */}
              {isListSheetOpen && (
                <div
                  className="absolute inset-0 z-20 bg-black/45 flex flex-col justify-end"
                  onClick={() => setIsListSheetOpen(false)}
                >
                  <div
                    className="bg-white rounded-t-[18px] max-h-[82%] flex flex-col overflow-hidden shadow-2xl"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-4 py-3 border-b border-[#E9EDEF] flex items-center justify-between">
                      <span className="font-jakarta text-[15px] font-semibold text-[#111B21]">
                        {config.listButtonText.trim() || 'Escolher opção'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsListSheetOpen(false)}
                        aria-label="Fechar lista"
                        className="p-1 text-[#54656F] hover:text-[#111B21] cursor-pointer"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="overflow-y-auto divide-y divide-[#F0F2F5] px-2 py-1">
                      <div className="px-3 py-2 text-[12px] font-semibold text-[#008069]">
                        Tipos de atendimento
                      </div>

                      {enabledOptions.length === 0 ? (
                        <div className="px-3 py-6 text-center text-[13px] text-[#667781]">
                          Ative pelo menos uma opção no editor ao lado.
                        </div>
                      ) : (
                        enabledOptions.map((opt) => {
                          const isSelected = selectedSheetOptionId === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => setSelectedSheetOptionId(opt.id)}
                              className="w-full px-3 py-3 text-left flex items-center justify-between gap-3 hover:bg-[#F5F6F6] rounded-[8px] transition-colors cursor-pointer"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="text-[14px] font-medium text-[#111B21] truncate">
                                  {opt.title}
                                </div>
                                {opt.description && (
                                  <div className="text-[12px] text-[#667781] truncate mt-0.5">
                                    {opt.description}
                                  </div>
                                )}
                              </div>
                              <span
                                className={`w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'border-[#00A884]'
                                    : 'border-[#8696A0]'
                                }`}
                              >
                                {isSelected && (
                                  <span className="w-2.5 h-2.5 rounded-full bg-[#00A884]" />
                                )}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>

                    <div className="p-3 border-t border-[#E9EDEF] bg-[#F7F8FA] flex items-center justify-between gap-3">
                      <span className="text-[12px] text-[#667781] truncate">
                        {selectedSheetOptionId
                          ? enabledOptions.find((o) => o.id === selectedSheetOptionId)?.title
                          : 'Toque em uma opção acima'}
                      </span>
                      <button
                        type="button"
                        disabled={!selectedSheetOptionId}
                        onClick={() => {
                          const chosen = enabledOptions.find(
                            (o) => o.id === selectedSheetOptionId
                          );
                          if (chosen) handleSelectMenuOption(chosen);
                        }}
                        className="px-4 py-2 rounded-full bg-[#00A884] hover:bg-[#008F70] disabled:bg-[#B8C4C2] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
                      >
                        <span>Enviar</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick Scenario Test Buttons below phone */}
          <div className="w-full max-w-[408px] flex flex-col gap-2">
            <div className="text-[12px] font-semibold text-[#586870] px-1">
              Testar cenários reais da clínica
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleSimulateSecretaryTakeover}
                className="inline-flex items-center justify-center gap-1.5 h-[38px] px-3 rounded-[10px] border border-[#E0DFDA] bg-[#FBFBF9] hover:bg-[#EBEAE5] text-[#0F3A45] text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                {humanPaused ? (
                  <>
                    <PlayCircle className="w-3.5 h-3.5 text-[#3B5C51]" />
                    <span>Retomar robô</span>
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-3.5 h-3.5 text-[#2A6478]" />
                    <span>Secretária no celular</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() =>
                  sendFreePatientMessage('Estou com falta de ar e dor no peito desde cedo')
                }
                className="inline-flex items-center justify-center gap-1.5 h-[38px] px-3 rounded-[10px] border border-[#E0DFDA] bg-[#FBFBF9] hover:bg-[#EBEAE5] text-[#7A500C] text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-[#B4541E]" />
                <span>Testar urgência clínica</span>
              </button>
            </div>
          </div>

          {/* Subtle Coexistence Reminder */}
          {config.mode === 'coexistencia' && (
            <div className="w-full max-w-[408px] flex items-start gap-2.5 px-3.5 py-3 rounded-[10px] bg-[#EBEAE5] text-[12.5px] leading-[1.45] text-[#172A30]">
              <AlertTriangle className="w-4 h-4 text-[#7A500C] shrink-0 mt-0.5" />
              <span>
                No modo <strong>Coexistência</strong>, a secretária deve abrir o WhatsApp Business
                no celular pelo menos 1x por semana para manter a sessão da Meta ativa.
              </span>
            </div>
          )}
        </aside>
      </div>
    </section>
  );
};
