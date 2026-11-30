import React, { useMemo, useState } from 'react';
import {
  X,
  Copy,
  Check,
  Lock,
  User,
  CreditCard,
  Phone,
  CheckCircle2,
  Link2,
} from 'lucide-react';
import { Doctor } from '../../types/patient';
import { DoctorLogo, formatDoctorRegistration } from '../common/DoctorLogo';

export interface SendPreConsultaInitialPatient {
  id?: string;
  name: string;
  cpfMasked?: string;
  phone?: string;
  specialty?: string;
}

interface SendPreConsultaModalProps {
  doctor: Doctor;
  initialPatient?: SendPreConsultaInitialPatient | null;
  onClose: () => void;
  onLinkCreated: (newPatientRecord: {
    existingPatientId?: string;
    name: string;
    cpf: string;
    cpfMasked: string;
    phone: string;
    evaluationType: '1ª vez' | 'Retorno' | 'Acompanhamento';
    template: string;
    link: string;
    token: string;
  }) => void;
}

function getDefaultTemplate(doctor: Doctor, specialty?: string): string {
  if (specialty === 'Geriatria') {
    return 'Geriatria — Dr. Rodrigo Ziliotto (v1.0)';
  }
  if (doctor.id === 'doc-carolina' || specialty === 'Endocrinologia') {
    return 'Endocrinologia e Metabologia — Dra. Carolina Ritzmann Ziliotto (v1.0)';
  }
  return 'Nutrologia — Dr. Rodrigo Ziliotto (v1.0)';
}

function generateInviteToken(): string {
  const bytes = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export const SendPreConsultaModal: React.FC<SendPreConsultaModalProps> = ({
  doctor,
  initialPatient,
  onClose,
  onLinkCreated,
}) => {
  const isResend = Boolean(initialPatient);

  const [patientName, setPatientName] = useState(initialPatient?.name || '');
  const [patientCpf, setPatientCpf] = useState('');
  const [patientPhone, setPatientPhone] = useState(initialPatient?.phone || '');
  const [evaluationType, setEvaluationType] = useState<'1ª vez' | 'Retorno' | 'Acompanhamento'>('1ª vez');
  const [selectedTemplate, setSelectedTemplate] = useState(() =>
    getDefaultTemplate(doctor, initialPatient?.specialty)
  );

  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const [step, setStep] = useState<'form' | 'ready'>('form');

  const token = useMemo(() => generateInviteToken(), []);
  const generatedLink = `https://omeupaciente.com.br/p/${token}`;

  const isCpfValid = (cpf: string) => {
    const raw = cpf.replace(/\D/g, '');
    if (isResend && raw.length === 0 && initialPatient?.cpfMasked) {
      return true;
    }
    return raw.length === 11;
  };

  const handleCpfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 11);
    let masked = raw;
    if (raw.length > 3 && raw.length <= 6) {
      masked = `${raw.slice(0, 3)}.${raw.slice(3)}`;
    } else if (raw.length > 6 && raw.length <= 9) {
      masked = `${raw.slice(0, 3)}.${raw.slice(3, 6)}.${raw.slice(6)}`;
    } else if (raw.length > 9) {
      masked = `${raw.slice(0, 3)}.${raw.slice(3, 6)}.${raw.slice(6, 9)}-${raw.slice(9)}`;
    }
    setPatientCpf(masked);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, '').slice(0, 11);
    let masked = raw;
    if (raw.length > 0 && raw.length <= 2) {
      masked = `(${raw}`;
    } else if (raw.length > 2 && raw.length <= 7) {
      masked = `(${raw.slice(0, 2)}) ${raw.slice(2)}`;
    } else if (raw.length > 7) {
      masked = `(${raw.slice(0, 2)}) ${raw.slice(2, 7)}-${raw.slice(7)}`;
    }
    setPatientPhone(masked);
  };

  const whatsappMessage = `Olá, ${patientName.trim() || 'paciente'}! Aqui é da equipe do ${doctor.name}.\n\nPara preparar sua próxima consulta médica e conhecermos seu histórico com antecedência, enviamos seu formulário seguro de pré-consulta através deste link:\n\n${generatedLink}\n\n*Atenção:* Por segurança, tenha em mãos o CPF de ${patientName.trim() || 'quem vai à consulta'} para confirmar a abertura. O link é individual e é invalidado após o envio.\n\nQualquer dúvida, estamos à disposição no consultório!`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(generatedLink);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(whatsappMessage);
    } catch {
      // Fallback ignored if clipboard permission denied
    }
    setCopiedMessage(true);
    setTimeout(() => setCopiedMessage(false), 2500);
  };

  const handleGenerateLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim() || !isCpfValid(patientCpf)) return;
    setStep('ready');
  };

  const handleFinishAndSave = () => {
    const cleanCpf = patientCpf.replace(/\D/g, '');
    const cpfMasked =
      cleanCpf.length === 11
        ? `***.${cleanCpf.slice(3, 6)}.${cleanCpf.slice(6, 9)}-**`
        : initialPatient?.cpfMasked || '***.000.000-**';

    onLinkCreated({
      existingPatientId: initialPatient?.id,
      name: patientName.trim(),
      cpf: patientCpf,
      cpfMasked,
      phone: patientPhone,
      evaluationType,
      template: selectedTemplate,
      link: generatedLink,
      token,
    });
    onClose();
  };

  const canSubmitForm =
    patientName.trim().length > 0 &&
    isCpfValid(patientCpf) &&
    patientPhone.replace(/\D/g, '').length >= 10;

  return (
    <div
      className="fixed inset-0 bg-[#0F3A45]/70 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden my-auto font-dm"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-[#EBEAE5]/60 border-b border-[#E0DFDA] px-6 py-4 flex items-start justify-between">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#586870]">
              <span className="font-semibold text-[#0F3A45]">
                {isResend ? 'Reenviar convite' : 'Novo convite'}
              </span>
              {!doctor.logoPath && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{doctor.name}</span>
                </>
              )}
            </div>
            {doctor.logoPath && (
              <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                <DoctorLogo
                  logoPath={doctor.logoPath}
                  alt={doctor.name}
                  height={28}
                  variant="original"
                />
                {formatDoctorRegistration(doctor.crm, doctor.rqe) && (
                  <span className="text-[11px] font-medium text-[#586870]">
                    {formatDoctorRegistration(doctor.crm, doctor.rqe)}
                  </span>
                )}
              </div>
            )}
            <h2 className="text-lg sm:text-xl font-bold font-jakarta text-[#172A30] leading-tight">
              {isResend ? 'Reenviar pré-consulta' : 'Enviar pré-consulta'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="p-1.5 rounded-lg text-[#586870] hover:text-[#172A30] hover:bg-[#E0DFDA]/50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {step === 'form' ? (
          <form onSubmit={handleGenerateLink} className="p-6 space-y-4">
            <p className="text-xs text-[#586870] leading-relaxed">
              {isResend
                ? 'Um novo link individual será gerado e substituirá o link anterior caso ainda esteja pendente.'
                : 'Cadastre o paciente para gerar o link individual e seguro. O formulário é preenchido no celular sem necessidade de senha.'}
            </p>

            <div className="space-y-3 pt-1">
              {/* Nome completo */}
              <div>
                <label className="block text-xs font-semibold font-jakarta text-[#172A30] mb-1">
                  Nome completo do paciente *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#7F8C91]">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Ex: Maria José de Oliveira"
                    className="w-full pl-9 pr-3 py-2 bg-white border border-[#E0DFDA] rounded-lg text-sm text-[#172A30] placeholder-[#7F8C91] focus:outline-none focus:border-[#0F3A45] focus:ring-1 focus:ring-[#0F3A45]"
                  />
                </div>
              </div>

              {/* CPF com validação de dígitos */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold font-jakarta text-[#172A30]">
                    CPF do paciente {isResend && initialPatient?.cpfMasked ? '(opcional ao reenviar)' : '*'}
                  </label>
                  <span className="text-[10px] text-[#586870]">
                    {isResend && initialPatient?.cpfMasked
                      ? `Cadastrado: ${initialPatient.cpfMasked}`
                      : 'Usado para o paciente confirmar na abertura'}
                  </span>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#7F8C91]">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required={!isResend || !initialPatient?.cpfMasked}
                    value={patientCpf}
                    onChange={handleCpfChange}
                    placeholder={
                      isResend && initialPatient?.cpfMasked
                        ? `Manter ${initialPatient.cpfMasked} ou informar novo`
                        : '000.000.000-00'
                    }
                    maxLength={14}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-[#E0DFDA] rounded-lg text-sm text-[#172A30] placeholder-[#7F8C91] focus:outline-none focus:border-[#0F3A45] focus:ring-1 focus:ring-[#0F3A45] tabular-nums"
                  />
                </div>
                {patientCpf && patientCpf.replace(/\D/g, '').length !== 11 && (
                  <p className="text-[11px] text-[#A3302B] mt-1">
                    Digite os 11 dígitos do CPF para evitar bloqueio do paciente.
                  </p>
                )}
              </div>

              {/* Telefone / WhatsApp */}
              <div>
                <label className="block text-xs font-semibold font-jakarta text-[#172A30] mb-1">
                  WhatsApp com DDD *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-[#7F8C91]">
                    <Phone className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    required
                    value={patientPhone}
                    onChange={handlePhoneChange}
                    placeholder="(00) 00000-0000"
                    maxLength={15}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-[#E0DFDA] rounded-lg text-sm text-[#172A30] placeholder-[#7F8C91] focus:outline-none focus:border-[#0F3A45] focus:ring-1 focus:ring-[#0F3A45] tabular-nums"
                  />
                </div>
              </div>

              {/* Tipo de Pré-consulta */}
              <div>
                <label className="block text-xs font-semibold font-jakarta text-[#172A30] mb-1.5">
                  Pré-consulta
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['1ª vez', 'Retorno', 'Acompanhamento'] as const).map((tipo) => (
                    <button
                      key={tipo}
                      type="button"
                      onClick={() => setEvaluationType(tipo)}
                      className={`py-2 px-2.5 rounded-lg border text-xs font-semibold font-jakarta transition-colors cursor-pointer ${
                        evaluationType === tipo
                          ? 'bg-[#0F3A45] text-white border-[#0F3A45]'
                          : 'bg-white text-[#172A30] border-[#E0DFDA] hover:bg-[#EBEAE5]/60'
                      }`}
                    >
                      {tipo}
                    </button>
                  ))}
                </div>
              </div>

              {/* Template do Formulário */}
              <div>
                <label className="block text-xs font-semibold font-jakarta text-[#172A30] mb-1">
                  Formulário a ser enviado
                </label>
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#E0DFDA] rounded-lg text-xs text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
                >
                  <option value="Nutrologia — Dr. Rodrigo Ziliotto (v1.0)">
                    Nutrologia — Dr. Rodrigo Ziliotto (7 Etapas)
                  </option>
                  <option value="Geriatria — Dr. Rodrigo Ziliotto (v1.0)">
                    Geriatria — Dr. Rodrigo Ziliotto (11 Etapas / Acessível)
                  </option>
                  <option value="Endocrinologia e Metabologia — Dra. Carolina Ritzmann Ziliotto (v1.0)">
                    Endocrinologia e Metabologia — Dra. Carolina Ritzmann Ziliotto
                  </option>
                  <option value="FCA — Escala de Fenótipos de Comportamento Alimentar (v1.0)">
                    FCA — Comportamento Alimentar (16 perguntas)
                  </option>
                </select>
              </div>
            </div>

            {/* Aviso de segurança */}
            <div className="p-3 bg-[#EBEAE5]/50 border border-[#E0DFDA] rounded-lg flex items-center gap-2.5 text-xs text-[#586870]">
              <Lock className="w-4 h-4 text-[#0F3A45] shrink-0" />
              <span>O link é individual e é invalidado imediatamente após o envio pelo paciente.</span>
            </div>

            {/* Ações */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E0DFDA]">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-[#586870] hover:text-[#172A30] rounded-lg cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={!canSubmitForm}
                className="px-5 py-2.5 bg-[#0F3A45] hover:bg-[#1A4D5B] disabled:opacity-50 text-white text-xs font-semibold font-jakarta rounded-lg transition-colors cursor-pointer"
              >
                Gerar link individual
              </button>
            </div>
          </form>
        ) : (
          /* Step 2: Link gerado — Copiar link em vez de abrir WhatsApp */
          <div className="p-6 space-y-5">
            <div className="p-4 bg-[#EAEFEA] border border-[#D5E0D7] rounded-xl flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#3B5C51] shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold font-jakarta text-[#3B5C51]">
                  Link pronto para envio
                </h4>
                <p className="text-xs text-[#586870] mt-0.5">
                  Copie o link abaixo para enviar a {patientName} pelo WhatsApp ou canal do consultório.
                </p>
              </div>
            </div>

            {/* Link gerado */}
            <div>
              <span className="text-xs font-semibold text-[#172A30] block mb-1.5 font-jakarta">
                Link individual do paciente
              </span>
              <div className="flex items-center gap-2">
                <div className="relative flex-1 min-w-0">
                  <Link2 className="w-3.5 h-3.5 text-[#7F8C91] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    readOnly
                    value={generatedLink}
                    className="w-full pl-8 pr-3 py-2 bg-white border border-[#E0DFDA] rounded-lg text-xs font-mono text-[#172A30]"
                  />
                </div>
              </div>
            </div>

            {/* Mensagem pronta opcional */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-[#172A30] font-jakarta">
                  Sugestão de mensagem (opcional)
                </span>
                <button
                  type="button"
                  onClick={handleCopyMessage}
                  className="text-xs font-semibold text-[#0F3A45] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  {copiedMessage ? (
                    <Check className="w-3.5 h-3.5 text-[#3B5C51]" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedMessage ? 'Mensagem copiada!' : 'Copiar mensagem'}</span>
                </button>
              </div>
              <div className="p-3 bg-white border border-[#E0DFDA] rounded-lg text-xs text-[#172A30] whitespace-pre-line leading-relaxed max-h-36 overflow-y-auto">
                {whatsappMessage}
              </div>
            </div>

            {/* Ação principal: Copiar o link */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={handleCopyLink}
                className="w-full py-3 bg-[#0F3A45] hover:bg-[#1A4D5B] text-white font-bold font-jakarta text-sm rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {copiedLink ? (
                  <Check className="w-4 h-4 text-[#9DB2A9]" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                <span>{copiedLink ? 'Link copiado para a área de transferência!' : 'Copiar link'}</span>
              </button>

              <button
                type="button"
                onClick={handleFinishAndSave}
                className="w-full py-2.5 bg-[#FBFBF9] hover:bg-[#EBEAE5] text-[#172A30] border border-[#E0DFDA] font-semibold text-xs rounded-xl transition-colors cursor-pointer text-center"
              >
                Concluir e atualizar fila
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
