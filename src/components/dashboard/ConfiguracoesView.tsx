import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Check,
  ClipboardList,
  Eye,
  EyeOff,
  Heart,
  Image as ImageIcon,
  Info,
  KeyRound,
  Lock,
  Palette,
  Pencil,
  Plus,
  SlidersHorizontal,
  Smartphone,
  Star,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { Doctor } from '../../types/patient';
import { ClinicFormDefinition, cloneFormDefinition } from '../../forms/clinicForms';
import { DoctorLogo, formatDoctorRegistration } from '../common/DoctorLogo';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';

type SettingsTab = 'lista' | 'medico' | 'clinica' | 'equipe' | 'conta';
type AccessRole = 'Médico' | 'Secretária';
type NewOrigin = 'branco' | 'copiar' | 'padrao';
type PermissionKey = 'Pacientes' | 'Formulários' | 'Publicar' | 'Configurações';
type DoctorThemeId = 'petroleo' | 'salvia_dourado' | 'ardosia' | 'terracota';

interface DoctorProfileData {
  nome: string;
  crm: string;
  rqe: string;
  especialidades: string;
  celular: string;
  email: string;
  tema: DoctorThemeId;
  logoFileName: string | null;
  assinaturaFileName: string | null;
}

const DOCTOR_THEMES: Array<{
  id: DoctorThemeId;
  label: string;
  principal: string;
  acento: string;
  desc: string;
}> = [
  {
    id: 'petroleo',
    label: 'Petróleo (Padrão)',
    principal: '#0F3A45',
    acento: '#2A6478',
    desc: 'Identidade institucional oficial',
  },
  {
    id: 'salvia_dourado',
    label: 'Verde & Dourado',
    principal: '#0D231A',
    acento: '#C9A47C',
    desc: 'Clássico sob medida',
  },
  {
    id: 'ardosia',
    label: 'Azul Ardósia',
    principal: '#1E4A5A',
    acento: '#587F8B',
    desc: 'Suave e contemporâneo',
  },
  {
    id: 'terracota',
    label: 'Terracota & Areia',
    principal: '#5C3728',
    acento: '#C99B89',
    desc: 'Acolhedor e orgânico',
  },
];

interface ClinicProfileData {
  nome: string;
  cnpj: string;
  telefone: string;
  email: string;
  endereco: string;
  cidade: string;
  uf: string;
  cep: string;
}

interface TeamMember {
  id: string;
  ini: string;
  nome: string;
  email: string;
  papel: 'Médico' | 'Secretária' | 'Enfermeira';
  dono: boolean;
  gerenciavel: boolean;
  acessos: PermissionKey[];
}

interface ConfiguracoesViewProps {
  doctor: Doctor;
  forms: ClinicFormDefinition[];
  userEmail?: string | null;
  onEditForm: (formId: string) => void;
  onTestForm: (form: ClinicFormDefinition) => void;
  onCreateForm: (newForm: ClinicFormDefinition) => void;
}

const ALL_PERMISSIONS: PermissionKey[] = [
  'Pacientes',
  'Formulários',
  'Publicar',
  'Configurações',
];

function getInitials(name: string): string {
  return (
    name
      .split(' ')
      .filter((p) => !p.toLowerCase().startsWith('dr'))
      .map((n) => n[0])
      .slice(0, 2)
      .join('')
      .toUpperCase() || 'RZ'
  );
}

function getInitialDoctorProfile(doctor: Doctor): DoctorProfileData {
  const isRodrigo =
    doctor.id === 'doc-rodrigo' || doctor.name.toLowerCase().includes('rodrigo');
  if (isRodrigo) {
    return {
      nome: doctor.name,
      crm: 'CRM-PR 12345',
      rqe: 'RQE 6789',
      especialidades: doctor.subSpecialty || doctor.specialty,
      celular: '(44) 99999-0000',
      email: 'rodrigo@consultorioziliotto.com',
      tema: 'salvia_dourado',
      logoFileName: null,
      assinaturaFileName: null,
    };
  }
  return {
    nome: doctor.name,
    crm: doctor.crm || 'CRM/PR: 27609',
    rqe: doctor.rqe || 'RQE: 19460',
    especialidades: doctor.subSpecialty || 'Endocrinologia e Metabologia',
    celular: '(44) 99888-1122',
    email: 'carolina@consultorioziliotto.com',
    tema: 'petroleo',
    logoFileName: doctor.logoPath ? 'LOGO - CAROLINA RITZMANN ZILIOTTO.png' : null,
    assinaturaFileName: null,
  };
}

function getInitialClinicProfile(doctor: Doctor): ClinicProfileData {
  return {
    nome: 'Clínica Ziliotto',
    cnpj: '12.345.678/0001-90',
    telefone: '(44) 3056-0000',
    email:
      doctor.id === 'doc-rodrigo'
        ? 'contato@clinicaziliotto.com'
        : 'atendimento@clinicaziliotto.com',
    endereco: 'Av. Paraná, 1200 — sala 4',
    cidade: 'Umuarama',
    uf: 'PR',
    cep: '87500-000',
  };
}

function getInitialTeam(doctor: Doctor): TeamMember[] {
  const isRodrigo =
    doctor.id === 'doc-rodrigo' || doctor.name.toLowerCase().includes('rodrigo');
  return [
    {
      id: `owner-${doctor.id}`,
      ini: getInitials(doctor.name),
      nome: doctor.name,
      email: isRodrigo
        ? 'rodrigo@consultorioziliotto.com'
        : 'carolina@consultorioziliotto.com',
      papel: 'Médico',
      dono: true,
      gerenciavel: false,
      acessos: ['Pacientes', 'Formulários', 'Publicar', 'Configurações'],
    },
    {
      id: 'sec-juliana',
      ini: 'JP',
      nome: 'Juliana Prado',
      email: 'juliana@consultorioziliotto.com',
      papel: 'Secretária',
      dono: false,
      gerenciavel: true,
      acessos: ['Pacientes', 'Formulários', 'Publicar'],
    },
  ];
}

const FIELD_CLASS =
  'box-border w-full h-[48px] px-[14px] border-[1.5px] border-[#7F8C91] rounded-[10px] bg-[#FBFBF9] font-dm text-[16px] text-[#172A30] placeholder:text-[#586870] focus:outline-none focus:border-[#2A6478] focus:ring-[3px] focus:ring-[#2A6478]/25 disabled:bg-[#EBEAE5] disabled:border-[#E0DFDA] disabled:text-[#586870] disabled:cursor-not-allowed transition-colors';

const TEXTAREA_CLASS =
  'box-border w-full min-h-[88px] px-[14px] py-[12px] border-[1.5px] border-[#7F8C91] rounded-[10px] bg-[#FBFBF9] font-dm text-[16px] leading-[1.5] text-[#172A30] placeholder:text-[#586870] resize-y focus:outline-none focus:border-[#2A6478] focus:ring-[3px] focus:ring-[#2A6478]/25 disabled:bg-[#EBEAE5] disabled:border-[#E0DFDA] disabled:text-[#586870] transition-colors';

const GHOST_BTN_CLASS =
  'inline-flex items-center justify-center gap-2 h-[44px] px-4 rounded-[10px] border border-[#E0DFDA] bg-[#FBFBF9] text-[#0F3A45] font-dm text-[15px] font-semibold hover:bg-[#EBEAE5] focus-visible:outline-3 focus-visible:outline-[#2A6478] focus-visible:outline-offset-2 disabled:opacity-55 disabled:cursor-not-allowed disabled:hover:bg-[#FBFBF9] transition-colors cursor-pointer whitespace-nowrap shrink-0';

const PRIMARY_BTN_CLASS =
  'inline-flex items-center justify-center gap-2 h-[48px] px-5 rounded-[10px] border-0 bg-[#0F3A45] text-white font-dm text-[16px] font-semibold hover:bg-[#164D5B] focus-visible:outline-3 focus-visible:outline-[#2A6478] focus-visible:outline-offset-2 disabled:bg-[#9DB2A9] disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0';

export const ConfiguracoesView: React.FC<ConfiguracoesViewProps> = ({
  doctor,
  forms,
  userEmail,
  onEditForm,
  onTestForm,
  onCreateForm,
}) => {
  const [activeTab, setActiveTab] = useState<SettingsTab>('lista');
  const [showNewFormCreator, setShowNewFormCreator] = useState(false);
  const [role, setRole] = useState<AccessRole>('Médico');

  const doctorForms = forms.filter((f) => f.doctorId === doctor.id);
  const consultorySpecialties = doctor.subSpecialty
    ? doctor.subSpecialty.split('·').map((s) => s.trim()).filter(Boolean)
    : [doctor.specialty];

  // Novo formulário (unificado dentro da aba Formulários)
  const [origem, setOrigem] = useState<NewOrigin>('branco');
  const [baseFormId, setBaseFormId] = useState<string>(
    doctorForms[0]?.id || forms[0]?.id || ''
  );
  const [newName, setNewName] = useState('');
  const [newSpecialty, setNewSpecialty] = useState<string>(
    consultorySpecialties[0] || doctor.specialty
  );
  const [newIntro, setNewIntro] = useState('');

  // Tab: Médico (dados, tema e logo)
  const [savedDoctorProfile, setSavedDoctorProfile] = useState<DoctorProfileData>(() =>
    getInitialDoctorProfile(doctor)
  );
  const [doctorForm, setDoctorForm] = useState<DoctorProfileData>(() =>
    getInitialDoctorProfile(doctor)
  );
  const [doctorSavedMsg, setDoctorSavedMsg] = useState<string | null>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);
  const doctorLogoInputRef = useRef<HTMLInputElement>(null);

  // Tab: Clínica (dados cadastrais)
  const [savedClinicProfile, setSavedClinicProfile] = useState<ClinicProfileData>(() =>
    getInitialClinicProfile(doctor)
  );
  const [clinicForm, setClinicForm] = useState<ClinicProfileData>(() =>
    getInitialClinicProfile(doctor)
  );
  const [clinicSavedMsg, setClinicSavedMsg] = useState<string | null>(null);

  // Tab: Equipe e acessos
  const [team, setTeam] = useState<TeamMember[]>(() => getInitialTeam(doctor));
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'Secretária' | 'Enfermeira'>('Secretária');
  const [invitePerms, setInvitePerms] = useState<PermissionKey[]>([
    'Pacientes',
    'Formulários',
  ]);
  const [managingMemberId, setManagingMemberId] = useState<string | null>(null);
  const [editingPerms, setEditingPerms] = useState<PermissionKey[]>([]);

  // Tab: Conta e senha
  const [newAccountPassword, setNewAccountPassword] = useState('');
  const [confirmAccountPassword, setConfirmAccountPassword] = useState('');
  const [showAccountPassword, setShowAccountPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [accountPassError, setAccountPassError] = useState<string | null>(null);
  const [accountPassSuccess, setAccountPassSuccess] = useState<string | null>(null);

  // Re-sync doctor-scoped defaults when doctor switches
  useEffect(() => {
    const nextDocProfile = getInitialDoctorProfile(doctor);
    const nextClinicProfile = getInitialClinicProfile(doctor);
    setSavedDoctorProfile(nextDocProfile);
    setDoctorForm(nextDocProfile);
    setDoctorSavedMsg(null);
    setSavedClinicProfile(nextClinicProfile);
    setClinicForm(nextClinicProfile);
    setClinicSavedMsg(null);
    setTeam(getInitialTeam(doctor));
    setShowNewFormCreator(false);
    const specs = doctor.subSpecialty
      ? doctor.subSpecialty.split('·').map((s) => s.trim()).filter(Boolean)
      : [doctor.specialty];
    setNewSpecialty(specs[0] || doctor.specialty);
    const firstDocForm = forms.find((f) => f.doctorId === doctor.id) || forms[0];
    setBaseFormId(firstDocForm?.id || '');
  }, [doctor.id]);

  const isSecretary = role === 'Secretária';
  const isFemaleDoctor = doctor.name.startsWith('Dra.');
  const consultorySubtitle = isFemaleDoctor
    ? `Consultório da ${doctor.name}`
    : `Consultório do ${doctor.name}`;
  const doctorInitials = getInitials(doctor.name);

  const handleCreateDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const today = new Date();
    const isoDate = today.toISOString().split('T')[0];
    const brDate = today.toLocaleDateString('pt-BR');
    const title = newName.trim() || `Pré-consulta — ${newSpecialty}`;

    const baseForm =
      origem === 'copiar'
        ? doctorForms.find((f) => f.id === baseFormId) ||
          forms.find((f) => f.id === baseFormId)
        : undefined;

    let created: ClinicFormDefinition;
    if (baseForm) {
      const cloned = cloneFormDefinition(baseForm);
      created = {
        ...cloned,
        id: `form-${Date.now()}`,
        doctorId: doctor.id,
        key: `custom-${Date.now()}`,
        version: isoDate,
        publishedAtLabel: brDate,
        approvedByLabel: doctor.name.split(' ').slice(0, 2).join(' '),
        status: 'draft',
        title,
        specialty: newSpecialty,
        intro: newIntro.trim() || cloned.intro,
      };
    } else {
      created = {
        id: `form-${Date.now()}`,
        doctorId: doctor.id,
        key: `custom-${Date.now()}`,
        version: isoDate,
        publishedAtLabel: brDate,
        approvedByLabel: doctor.name.split(' ').slice(0, 2).join(' '),
        status: 'draft',
        title,
        specialty: newSpecialty,
        intro:
          newIntro.trim() ||
          'Queremos conhecer melhor a sua saúde antes da consulta. Preencha com calma as informações.',
        theme: 'default',
        stages: [{ id: 'sobre-voce', title: 'Você e a consulta' }],
        screens: [
          {
            id: `scr-${Date.now()}`,
            stage: 'sobre-voce',
            title: 'Primeira tela',
            final: true,
            questions: [
              {
                key: 'queixa_principal',
                type: 'textarea',
                label: 'O que você gostaria de resolver nesta consulta?',
                placeholder: 'Escreva do seu jeito',
              },
            ],
          },
        ],
        rules: [],
        closing: {
          consent_text_version: 'v1',
          consent_text:
            'Li e autorizo o uso dos meus dados de saúde para o meu atendimento, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).',
          submit_label: 'Enviar pré-consulta',
        },
      };
    }

    onCreateForm(created);
  };

  const handleSaveDoctor = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSecretary) return;
    setSavedDoctorProfile(doctorForm);
    setDoctorSavedMsg('Alterações salvas.');
  };

  const handleSaveClinic = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedClinicProfile(clinicForm);
    setClinicSavedMsg('Dados da clínica salvos.');
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSecretary || !inviteName.trim() || !inviteEmail.trim()) return;
    const newMember: TeamMember = {
      id: `member-${Date.now()}`,
      ini: getInitials(inviteName.trim()),
      nome: inviteName.trim(),
      email: inviteEmail.trim(),
      papel: inviteRole,
      dono: false,
      gerenciavel: true,
      acessos: invitePerms.length > 0 ? invitePerms : ['Pacientes'],
    };
    setTeam((prev) => [...prev, newMember]);
    setInviteName('');
    setInviteEmail('');
    setInviteRole('Secretária');
    setInvitePerms(['Pacientes', 'Formulários']);
    setIsInviteOpen(false);
  };

  const openManageMember = (member: TeamMember) => {
    if (isSecretary) return;
    setManagingMemberId(member.id);
    setEditingPerms([...member.acessos]);
  };

  const handleSaveMemberPermissions = () => {
    if (!managingMemberId) return;
    setTeam((prev) =>
      prev.map((m) =>
        m.id === managingMemberId ? { ...m, acessos: editingPerms } : m
      )
    );
    setManagingMemberId(null);
  };

  const handleRemoveMember = (id: string) => {
    setTeam((prev) => prev.filter((m) => m.id !== id));
    setManagingMemberId(null);
  };

  const handleChangeLoggedPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAccountPassError(null);
    setAccountPassSuccess(null);

    if (newAccountPassword.length < 6) {
      setAccountPassError('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }

    if (newAccountPassword !== confirmAccountPassword) {
      setAccountPassError('As duas senhas digitadas não coincidem.');
      return;
    }

    if (!isSupabaseConfigured || !supabase || !userEmail) {
      setAccountPassError(
        'No modo de demonstração não há senha vinculada. Para alterar sua senha, acesse com uma conta autenticada do Supabase.'
      );
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newAccountPassword,
      });
      if (error) {
        setAccountPassError('Não foi possível atualizar a senha agora. Tente novamente.');
        return;
      }
      setNewAccountPassword('');
      setConfirmAccountPassword('');
      setAccountPassSuccess('Senha atualizada com sucesso.');
    } catch {
      setAccountPassError('Erro inesperado ao atualizar a senha.');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const managingMember = team.find((m) => m.id === managingMemberId) || null;

  return (
    <div className="min-h-full bg-[#F3F2EE] text-[#172A30] font-dm px-6 md:px-14 pt-6 pb-14 flex flex-col gap-6">
      {/* Top Bar: Role Switch + Doctor Lockup */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="inline-flex items-center gap-1 p-1 rounded-[10px] bg-[#EBEAE5] border border-[#E0DFDA]"
          role="group"
          aria-label="Perfil de visualização"
        >
          <span className="text-[12px] font-semibold text-[#586870] px-2.5 whitespace-nowrap">
            Visualizando como:
          </span>
          {(['Médico', 'Secretária'] as AccessRole[]).map((option) => {
            const active = role === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setRole(option)}
                className={`px-3 py-1.5 rounded-[7px] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#0F3A45] text-white'
                    : 'text-[#586870] hover:text-[#172A30]'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 ml-auto">
          {doctor.logoPath ? (
            <div className="flex flex-col items-end leading-[1.3]">
              <div className="text-[11px] font-semibold tracking-[0.06em] uppercase text-[#586870] mb-1">
                Médico responsável
              </div>
              <DoctorLogo
                logoPath={doctor.logoPath}
                alt={doctorForm.nome}
                height={36}
                variant="original"
              />
              {formatDoctorRegistration(doctorForm.crm, doctorForm.rqe) && (
                <div className="text-[12px] font-medium text-[#586870] mt-1">
                  {formatDoctorRegistration(doctorForm.crm, doctorForm.rqe)}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="text-right leading-[1.3]">
                <div className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#586870]">
                  Médico responsável
                </div>
                <div className="text-[16px] font-semibold text-[#172A30]">
                  {doctorForm.nome}
                </div>
                <div className="text-[14px] text-[#586870]">
                  {doctorForm.especialidades}
                  {formatDoctorRegistration(doctorForm.crm, doctorForm.rqe)
                    ? ` · ${formatDoctorRegistration(doctorForm.crm, doctorForm.rqe)}`
                    : ''}
                </div>
              </div>
              <div
                aria-hidden="true"
                className="w-11 h-11 shrink-0 rounded-full bg-[#EBEAE5] text-[#0F3A45] flex items-center justify-center font-semibold text-[15px]"
              >
                {doctorInitials}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Page Heading */}
      <div>
        <h1 className="m-0 font-jakarta text-[34px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#0F3A45]">
          Configurações
        </h1>
        <p className="mt-2 mb-0 text-[17px] text-[#586870]">
          {consultorySubtitle}
        </p>
      </div>

      {/* Underline Tablist — V1: Formulários, Médico, Clínica, Equipe e acessos, Conta e senha */}
      <div
        role="tablist"
        aria-label="Configurações"
        className="flex flex-wrap gap-1 border-b border-[#E0DFDA]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'lista'}
          onClick={() => {
            setActiveTab('lista');
            setShowNewFormCreator(false);
          }}
          className={`inline-flex items-center gap-2 h-[52px] px-[18px] -mb-px border-0 border-b-[3px] bg-transparent font-dm text-[17px] cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-3 focus-visible:outline-[#2A6478] focus-visible:outline-offset-2 ${
            activeTab === 'lista'
              ? 'border-[#0F3A45] text-[#0F3A45] font-semibold'
              : 'border-transparent text-[#586870] font-medium hover:text-[#0F3A45]'
          }`}
        >
          <ClipboardList className="w-[18px] h-[18px]" />
          <span>Formulários</span>
          <span className="text-[13px] font-semibold text-[#586870] tabular-nums">
            ({doctorForms.length})
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'medico'}
          onClick={() => setActiveTab('medico')}
          className={`inline-flex items-center gap-2 h-[52px] px-[18px] -mb-px border-0 border-b-[3px] bg-transparent font-dm text-[17px] cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-3 focus-visible:outline-[#2A6478] focus-visible:outline-offset-2 ${
            activeTab === 'medico'
              ? 'border-[#0F3A45] text-[#0F3A45] font-semibold'
              : 'border-transparent text-[#586870] font-medium hover:text-[#0F3A45]'
          }`}
        >
          <Heart className="w-[18px] h-[18px]" />
          <span>Médico</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'clinica'}
          onClick={() => setActiveTab('clinica')}
          className={`inline-flex items-center gap-2 h-[52px] px-[18px] -mb-px border-0 border-b-[3px] bg-transparent font-dm text-[17px] cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-3 focus-visible:outline-[#2A6478] focus-visible:outline-offset-2 ${
            activeTab === 'clinica'
              ? 'border-[#0F3A45] text-[#0F3A45] font-semibold'
              : 'border-transparent text-[#586870] font-medium hover:text-[#0F3A45]'
          }`}
        >
          <Building2 className="w-[18px] h-[18px]" />
          <span>Clínica</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'equipe'}
          onClick={() => setActiveTab('equipe')}
          className={`inline-flex items-center gap-2 h-[52px] px-[18px] -mb-px border-0 border-b-[3px] bg-transparent font-dm text-[17px] cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-3 focus-visible:outline-[#2A6478] focus-visible:outline-offset-2 ${
            activeTab === 'equipe'
              ? 'border-[#0F3A45] text-[#0F3A45] font-semibold'
              : 'border-transparent text-[#586870] font-medium hover:text-[#0F3A45]'
          }`}
        >
          <Users className="w-[18px] h-[18px]" />
          <span>Equipe e acessos</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'conta'}
          onClick={() => setActiveTab('conta')}
          className={`inline-flex items-center gap-2 h-[52px] px-[18px] -mb-px border-0 border-b-[3px] bg-transparent font-dm text-[17px] cursor-pointer whitespace-nowrap shrink-0 transition-colors focus-visible:outline-3 focus-visible:outline-[#2A6478] focus-visible:outline-offset-2 ${
            activeTab === 'conta'
              ? 'border-[#0F3A45] text-[#0F3A45] font-semibold'
              : 'border-transparent text-[#586870] font-medium hover:text-[#0F3A45]'
          }`}
        >
          <KeyRound className="w-[18px] h-[18px]" />
          <span>Conta e senha</span>
        </button>
      </div>

      {/* TAB 1: FORMULÁRIOS (Lista, editor, simulador e criação unificada) */}
      {activeTab === 'lista' && !showNewFormCreator && (
        <section role="tabpanel" aria-label="Formulários" className="flex flex-col gap-[18px]">
          <div className="flex flex-wrap items-center justify-between gap-4 max-w-[1040px]">
            <p className="m-0 text-[16px] text-[#586870] max-w-[680px] leading-[1.5]">
              Os formulários que a equipe envia aos pacientes deste consultório. Médico e secretária
              criam, editam, testam e publicam. Cada versão guarda quem publicou.
            </p>
            <button
              type="button"
              onClick={() => setShowNewFormCreator(true)}
              className={PRIMARY_BTN_CLASS}
            >
              <Plus className="w-[18px] h-[18px]" strokeWidth={2.4} />
              <span>Novo formulário</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 max-w-[1040px]">
            {doctorForms.map((form) => {
              const rulesCount = form.rules.length;
              const rulesText =
                rulesCount === 0
                  ? 'Ainda não definidos'
                  : form.rules.some((r) => r.approvedAt)
                  ? `${rulesCount} ${rulesCount === 1 ? 'regra aprovada' : 'regras aprovadas'}`
                  : `${rulesCount} ${rulesCount === 1 ? 'regra configurada' : 'regras configuradas'}`;

              return (
                <article
                  key={form.id}
                  className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] px-6 py-[22px] flex flex-col gap-[14px]"
                >
                  <div className="flex items-start gap-[14px]">
                    <span
                      aria-hidden="true"
                      className="w-11 h-11 shrink-0 rounded-[10px] bg-[#EBEAE5] text-[#0F3A45] flex items-center justify-center"
                    >
                      <ClipboardList className="w-[22px] h-[22px]" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <h2 className="m-0 font-jakarta text-[20px] font-semibold leading-[1.3] text-[#0F3A45]">
                        {form.title}
                      </h2>
                      <div className="mt-1 text-[14px] font-medium text-[#586870]">
                        <span
                          className={
                            form.status === 'published'
                              ? 'text-[#3B5C51] font-semibold'
                              : 'text-[#7A500C] font-semibold'
                          }
                        >
                          {form.status === 'published' ? 'Publicado' : 'Rascunho'}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span>
                          versão <span className="tabular-nums">{form.version}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <dl className="m-0 grid grid-cols-2 gap-x-4 gap-y-2.5">
                    <div>
                      <dt className="text-[13px] text-[#586870]">Telas</dt>
                      <dd className="m-0 text-[17px] font-semibold text-[#172A30] tabular-nums">
                        {form.screens.length}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[13px] text-[#586870]">Sinais de atenção</dt>
                      <dd className="m-0 text-[16px] font-semibold text-[#172A30]">
                        {rulesText}
                      </dd>
                    </div>
                  </dl>

                  <div className="pt-[14px] border-t border-[#EBEAE5] flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => onEditForm(form.id)}
                      className={GHOST_BTN_CLASS}
                    >
                      <Pencil className="w-[17px] h-[17px]" />
                      <span>Editar perguntas</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onTestForm(form)}
                      className={GHOST_BTN_CLASS}
                    >
                      <Smartphone className="w-[17px] h-[17px]" />
                      <span>Testar como paciente</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex items-start gap-3 px-[18px] py-4 rounded-[12px] bg-[#EBEAE5] max-w-[860px]">
            <Info className="w-5 h-5 text-[#2A6478] shrink-0 mt-0.5" />
            <p className="m-0 text-[15px] leading-[1.55] text-[#172A30]">
              “Testar como paciente” abre o formulário como o paciente vê; as respostas de teste não
              entram em Pacientes. Mudança de pergunta vira versão nova; cada resposta continua
              ligada à versão em que o paciente respondeu.
            </p>
          </div>
        </section>
      )}

      {/* NOVO FORMULÁRIO (aberto pelo botão dentro de Formulários) */}
      {activeTab === 'lista' && showNewFormCreator && (
        <section role="tabpanel" aria-label="Novo formulário" className="max-w-[760px]">
          <form
            onSubmit={handleCreateDraft}
            className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] px-7 pt-[26px] pb-7 flex flex-col gap-[22px]"
          >
            <div>
              <h2 className="m-0 font-jakarta text-[22px] font-semibold text-[#0F3A45]">
                Novo formulário
              </h2>
              <p className="mt-1 mb-0 text-[15px] text-[#586870]">
                Ele nasce como rascunho. Só aparece em “Enviar pré-consulta” depois de publicado.
              </p>
            </div>

            <fieldset className="m-0 p-0 border-0 flex flex-col gap-2.5">
              <legend className="p-0 mb-2.5 text-[15px] font-bold text-[#172A30]">
                Como começar
              </legend>

              {(
                [
                  {
                    id: 'branco' as NewOrigin,
                    title: 'Em branco',
                    desc: 'Começa sem perguntas, com a primeira tela vazia.',
                    disabled: false,
                  },
                  {
                    id: 'copiar' as NewOrigin,
                    title: 'Copiar um formulário deste consultório',
                    desc: 'Bom para criar uma variação de um formulário que já existe.',
                    disabled: false,
                  },
                  {
                    id: 'padrao' as NewOrigin,
                    title: 'Usar um padrão do sistema',
                    desc: 'Ainda não há padrões. Eles virão dos formulários validados nos pilotos.',
                    disabled: true,
                  },
                ] as const
              ).map((item) => {
                const selected = origem === item.id;
                return (
                  <label
                    key={item.id}
                    className={`flex items-start gap-[14px] px-4 py-[14px] rounded-[10px] transition-colors focus-within:outline-3 focus-within:outline-[#2A6478] focus-within:outline-offset-2 ${
                      item.disabled
                        ? 'border border-dashed border-[#E0DFDA] bg-[#F3F2EE] cursor-not-allowed opacity-75'
                        : selected
                        ? 'border-2 border-[#0F3A45] bg-[#FBFBF9] cursor-pointer'
                        : 'border border-[#E0DFDA] bg-[#FBFBF9] hover:border-[#7F8C91] cursor-pointer'
                    }`}
                  >
                    <input
                      type="radio"
                      name="origem"
                      checked={selected}
                      disabled={item.disabled}
                      onChange={() => !item.disabled && setOrigem(item.id)}
                      className="w-[22px] h-[22px] mt-0.5 shrink-0 accent-[#0F3A45] cursor-pointer disabled:cursor-not-allowed"
                    />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[16px] font-semibold text-[#172A30]">
                        {item.title}
                      </span>
                      <span className="block text-[14px] text-[#586870] mt-0.5">
                        {item.desc}
                      </span>
                    </span>
                  </label>
                );
              })}
            </fieldset>

            {origem === 'copiar' && (
              <div>
                <label
                  htmlFor="n-base"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  Copiar de
                </label>
                <select
                  id="n-base"
                  value={baseFormId}
                  onChange={(e) => setBaseFormId(e.target.value)}
                  className={`${FIELD_CLASS} cursor-pointer`}
                >
                  {(doctorForms.length > 0 ? doctorForms : forms).map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.title}
                    </option>
                  ))}
                </select>
                <div className="mt-1 text-[13px] text-[#586870]">
                  A cópia leva perguntas e sinais. O formulário original não muda.
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-[18px] gap-y-4">
              <div>
                <label
                  htmlFor="n-nome"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  Nome do formulário
                </label>
                <input
                  id="n-nome"
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Pré-consulta — especialidade"
                  aria-describedby="n-nome-ajuda"
                  className={FIELD_CLASS}
                />
                <div id="n-nome-ajuda" className="mt-1 text-[13px] text-[#586870]">
                  O paciente vê este nome no topo do formulário.
                </div>
              </div>

              <div>
                <label
                  htmlFor="n-esp"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  Especialidade
                </label>
                <select
                  id="n-esp"
                  value={newSpecialty}
                  onChange={(e) => setNewSpecialty(e.target.value)}
                  className={`${FIELD_CLASS} cursor-pointer`}
                >
                  {consultorySpecialties.map((spec) => (
                    <option key={spec} value={spec}>
                      {spec}
                    </option>
                  ))}
                </select>
                <div className="mt-1 text-[13px] text-[#586870]">
                  Só as especialidades deste consultório.
                </div>
              </div>
            </div>

            <div>
              <label
                htmlFor="n-abre"
                className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
              >
                Texto de abertura{' '}
                <span className="font-normal text-[#586870]">(opcional)</span>
              </label>
              <textarea
                id="n-abre"
                rows={3}
                value={newIntro}
                onChange={(e) => setNewIntro(e.target.value)}
                placeholder="Aparece no cabeçalho da primeira tela"
                className={TEXTAREA_CLASS}
              />
            </div>

            <div className="flex flex-wrap gap-2.5 justify-end pt-[18px] border-t border-[#EBEAE5]">
              <button
                type="button"
                onClick={() => setShowNewFormCreator(false)}
                className={`${GHOST_BTN_CLASS} h-[48px] px-[18px] text-[16px]`}
              >
                Cancelar
              </button>
              <button type="submit" className={PRIMARY_BTN_CLASS}>
                <span>Criar rascunho e abrir o editor</span>
                <ArrowRight className="w-[18px] h-[18px]" strokeWidth={2.4} />
              </button>
            </div>
          </form>
        </section>
      )}

      {/* TAB 3: MÉDICO */}
      {activeTab === 'medico' && (
        <section
          role="tabpanel"
          aria-label="Médico"
          className="max-w-[820px] flex flex-col gap-[18px]"
        >
          {isSecretary && (
            <div className="flex items-start gap-3 px-[18px] py-[14px] rounded-[12px] bg-[#EBEAE5]">
              <Lock className="w-5 h-5 text-[#2A6478] shrink-0 mt-0.5" />
              <p className="m-0 text-[15px] leading-[1.55] text-[#172A30]">
                Como secretária, você vê estes dados, mas só o médico pode alterá-los.
              </p>
            </div>
          )}

          <form
            onSubmit={handleSaveDoctor}
            className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] px-7 py-[26px] flex flex-col gap-[22px]"
          >
            <div className="flex items-center gap-4">
              <div
                aria-hidden="true"
                className="w-16 h-16 shrink-0 rounded-full bg-[#EBEAE5] text-[#0F3A45] flex items-center justify-center font-jakarta font-bold text-[22px]"
              >
                {getInitials(doctorForm.nome)}
              </div>
              <div>
                <h2 className="m-0 font-jakarta text-[22px] font-semibold text-[#0F3A45]">
                  Dados do médico
                </h2>
                <p className="mt-1 mb-0 text-[15px] text-[#586870]">
                  Aparecem no cabeçalho da ficha e no topo dos formulários enviados ao paciente.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="m-nome"
                className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
              >
                Nome completo
              </label>
              <input
                id="m-nome"
                type="text"
                value={doctorForm.nome}
                disabled={isSecretary}
                onChange={(e) => {
                  setDoctorForm((prev) => ({ ...prev, nome: e.target.value }));
                  setDoctorSavedMsg(null);
                }}
                className={FIELD_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-[18px] gap-y-4">
              <div>
                <label
                  htmlFor="m-crm"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  CRM
                </label>
                <input
                  id="m-crm"
                  type="text"
                  value={doctorForm.crm}
                  disabled={isSecretary}
                  onChange={(e) => {
                    setDoctorForm((prev) => ({ ...prev, crm: e.target.value }));
                    setDoctorSavedMsg(null);
                  }}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="m-rqe"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  RQE <span className="font-normal text-[#586870]">(opcional)</span>
                </label>
                <input
                  id="m-rqe"
                  type="text"
                  value={doctorForm.rqe}
                  disabled={isSecretary}
                  onChange={(e) => {
                    setDoctorForm((prev) => ({ ...prev, rqe: e.target.value }));
                    setDoctorSavedMsg(null);
                  }}
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="m-esp"
                className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
              >
                Especialidades
              </label>
              <input
                id="m-esp"
                type="text"
                value={doctorForm.especialidades}
                disabled={isSecretary}
                onChange={(e) => {
                  setDoctorForm((prev) => ({ ...prev, especialidades: e.target.value }));
                  setDoctorSavedMsg(null);
                }}
                className={FIELD_CLASS}
              />
              <div className="mt-1 text-[13px] text-[#586870]">
                Aparecem como a área de atuação do médico.
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-[18px] gap-y-4">
              <div>
                <label
                  htmlFor="m-cel"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  Celular / WhatsApp
                </label>
                <input
                  id="m-cel"
                  type="tel"
                  value={doctorForm.celular}
                  disabled={isSecretary}
                  onChange={(e) => {
                    setDoctorForm((prev) => ({ ...prev, celular: e.target.value }));
                    setDoctorSavedMsg(null);
                  }}
                  className={FIELD_CLASS}
                />
                <div className="mt-1 text-[13px] text-[#586870]">
                  Usado quando o paciente precisa falar com o consultório.
                </div>
              </div>

              <div>
                <label
                  htmlFor="m-email"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  E-mail
                </label>
                <input
                  id="m-email"
                  type="email"
                  value={doctorForm.email}
                  disabled={isSecretary}
                  onChange={(e) => {
                    setDoctorForm((prev) => ({ ...prev, email: e.target.value }));
                    setDoctorSavedMsg(null);
                  }}
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div>
              <span className="block text-[14px] font-semibold text-[#172A30] mb-2">
                Tema visual do consultório
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {DOCTOR_THEMES.map((themeOption) => {
                  const selected = doctorForm.tema === themeOption.id;
                  return (
                    <button
                      key={themeOption.id}
                      type="button"
                      disabled={isSecretary}
                      onClick={() => {
                        setDoctorForm((prev) => ({ ...prev, tema: themeOption.id }));
                        setDoctorSavedMsg(null);
                      }}
                      className={`p-3.5 rounded-[10px] border text-left flex items-center gap-3 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                        selected
                          ? 'border-2 border-[#0F3A45] bg-[#F3F2EE]'
                          : 'border-[#E0DFDA] bg-white hover:border-[#7F8C91]'
                      }`}
                    >
                      <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
                        <span
                          className="w-5 h-5 rounded-md border border-black/10"
                          style={{ backgroundColor: themeOption.principal }}
                        />
                        <span
                          className="w-5 h-5 rounded-md border border-black/10"
                          style={{ backgroundColor: themeOption.acento }}
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-[#172A30] flex items-center gap-1.5">
                          <Palette className="w-3.5 h-3.5 text-[#586870] shrink-0" />
                          <span className="truncate">{themeOption.label}</span>
                        </div>
                        <div className="text-[12px] text-[#586870] truncate">
                          {themeOption.desc}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="block text-[14px] font-semibold text-[#172A30] mb-1.5">
                Logo do médico / consultório{' '}
                <span className="font-normal text-[#586870]">(opcional)</span>
              </span>
              <input
                ref={doctorLogoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/svg+xml"
                disabled={isSecretary}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setDoctorForm((prev) => ({ ...prev, logoFileName: file.name }));
                    setDoctorSavedMsg(null);
                  }
                }}
              />
              <div className="flex flex-wrap items-center gap-[14px] p-4 border-[1.5px] border-dashed border-[#C7C6C0] rounded-[10px] bg-[#F3F2EE]">
                {doctor.logoPath && doctorForm.logoFileName ? (
                  <div className="bg-white border border-[#E0DFDA] rounded-lg px-3 py-2 shrink-0">
                    <DoctorLogo
                      logoPath={doctor.logoPath}
                      alt={doctor.name}
                      height={36}
                      variant="original"
                    />
                  </div>
                ) : (
                  <ImageIcon className="w-6 h-6 text-[#586870] shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-semibold text-[#172A30]">
                    {doctorForm.logoFileName ? doctorForm.logoFileName : 'Enviar logo'}
                  </div>
                  <div className="text-[13px] text-[#586870]">
                    Aparece no topo do formulário enviado ao paciente.
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                  {doctorForm.logoFileName && !isSecretary && (
                    <button
                      type="button"
                      onClick={() => {
                        setDoctorForm((prev) => ({ ...prev, logoFileName: null }));
                        if (doctorLogoInputRef.current) doctorLogoInputRef.current.value = '';
                      }}
                      className="text-[13px] font-semibold text-[#586870] hover:text-[#172A30] px-2 cursor-pointer"
                    >
                      Remover
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isSecretary}
                    onClick={() => doctorLogoInputRef.current?.click()}
                    className={GHOST_BTN_CLASS}
                  >
                    Escolher arquivo
                  </button>
                </div>
              </div>
            </div>

            <div>
              <span className="block text-[14px] font-semibold text-[#172A30] mb-1.5">
                Assinatura e carimbo{' '}
                <span className="font-normal text-[#586870]">(opcional)</span>
              </span>
              <input
                ref={signatureInputRef}
                type="file"
                accept="image/png,image/jpeg"
                disabled={isSecretary}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setDoctorForm((prev) => ({ ...prev, assinaturaFileName: file.name }));
                    setDoctorSavedMsg(null);
                  }
                }}
              />
              <div className="flex flex-wrap items-center gap-[14px] p-4 border-[1.5px] border-dashed border-[#C7C6C0] rounded-[10px] bg-[#F3F2EE]">
                <Upload className="w-6 h-6 text-[#586870] shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="text-[15px] font-semibold text-[#172A30]">
                    {doctorForm.assinaturaFileName
                      ? doctorForm.assinaturaFileName
                      : 'Enviar imagem'}
                  </div>
                  <div className="text-[13px] text-[#586870]">
                    PNG ou JPG, de preferência com fundo transparente.
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                  {doctorForm.assinaturaFileName && !isSecretary && (
                    <button
                      type="button"
                      onClick={() => {
                        setDoctorForm((prev) => ({ ...prev, assinaturaFileName: null }));
                        if (signatureInputRef.current) signatureInputRef.current.value = '';
                      }}
                      className="text-[13px] font-semibold text-[#586870] hover:text-[#172A30] px-2 cursor-pointer"
                    >
                      Remover
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isSecretary}
                    onClick={() => signatureInputRef.current?.click()}
                    className={GHOST_BTN_CLASS}
                  >
                    Escolher arquivo
                  </button>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-[18px] border-t border-[#EBEAE5]">
              <div className="text-[14px] font-medium text-[#3B5C51]">
                {doctorSavedMsg && (
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    {doctorSavedMsg}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5 ml-auto">
                <button
                  type="button"
                  disabled={isSecretary}
                  onClick={() => {
                    setDoctorForm(savedDoctorProfile);
                    setDoctorSavedMsg(null);
                  }}
                  className={`${GHOST_BTN_CLASS} h-[48px] px-[18px] text-[16px]`}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSecretary}
                  className={PRIMARY_BTN_CLASS}
                >
                  Salvar alterações
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* TAB 4: CLÍNICA */}
      {activeTab === 'clinica' && (
        <section
          role="tabpanel"
          aria-label="Clínica"
          className="max-w-[820px] flex flex-col gap-[18px]"
        >
          <form
            onSubmit={handleSaveClinic}
            className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] px-7 py-[26px] flex flex-col gap-[22px]"
          >
            <div>
              <h2 className="m-0 font-jakarta text-[22px] font-semibold text-[#0F3A45]">
                Dados da clínica
              </h2>
              <p className="mt-1 mb-0 text-[15px] text-[#586870]">
                Endereço e contato que o paciente vê no convite da pré-consulta e nos lembretes.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-[18px] gap-y-4">
              <div>
                <label
                  htmlFor="c-nome"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  Nome da clínica
                </label>
                <input
                  id="c-nome"
                  type="text"
                  value={clinicForm.nome}
                  onChange={(e) => {
                    setClinicForm((prev) => ({ ...prev, nome: e.target.value }));
                    setClinicSavedMsg(null);
                  }}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="c-cnpj"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  CNPJ
                </label>
                <input
                  id="c-cnpj"
                  type="text"
                  value={clinicForm.cnpj}
                  onChange={(e) => {
                    setClinicForm((prev) => ({ ...prev, cnpj: e.target.value }));
                    setClinicSavedMsg(null);
                  }}
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-[18px] gap-y-4">
              <div>
                <label
                  htmlFor="c-tel"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  Telefone da clínica
                </label>
                <input
                  id="c-tel"
                  type="tel"
                  value={clinicForm.telefone}
                  onChange={(e) => {
                    setClinicForm((prev) => ({ ...prev, telefone: e.target.value }));
                    setClinicSavedMsg(null);
                  }}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="c-email"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  E-mail
                </label>
                <input
                  id="c-email"
                  type="email"
                  value={clinicForm.email}
                  onChange={(e) => {
                    setClinicForm((prev) => ({ ...prev, email: e.target.value }));
                    setClinicSavedMsg(null);
                  }}
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="c-end"
                className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
              >
                Endereço
              </label>
              <input
                id="c-end"
                type="text"
                value={clinicForm.endereco}
                onChange={(e) => {
                  setClinicForm((prev) => ({ ...prev, endereco: e.target.value }));
                  setClinicSavedMsg(null);
                }}
                className={FIELD_CLASS}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[2fr_0.8fr_1.2fr] gap-x-[18px] gap-y-4">
              <div>
                <label
                  htmlFor="c-cidade"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  Cidade
                </label>
                <input
                  id="c-cidade"
                  type="text"
                  value={clinicForm.cidade}
                  onChange={(e) => {
                    setClinicForm((prev) => ({ ...prev, cidade: e.target.value }));
                    setClinicSavedMsg(null);
                  }}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="c-uf"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  UF
                </label>
                <input
                  id="c-uf"
                  type="text"
                  maxLength={2}
                  value={clinicForm.uf}
                  onChange={(e) => {
                    setClinicForm((prev) => ({
                      ...prev,
                      uf: e.target.value.toUpperCase(),
                    }));
                    setClinicSavedMsg(null);
                  }}
                  className={FIELD_CLASS}
                />
              </div>

              <div>
                <label
                  htmlFor="c-cep"
                  className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                >
                  CEP
                </label>
                <input
                  id="c-cep"
                  type="text"
                  value={clinicForm.cep}
                  onChange={(e) => {
                    setClinicForm((prev) => ({ ...prev, cep: e.target.value }));
                    setClinicSavedMsg(null);
                  }}
                  className={FIELD_CLASS}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-[18px] border-t border-[#EBEAE5]">
              <div className="text-[14px] font-medium text-[#3B5C51]">
                {clinicSavedMsg && (
                  <span className="inline-flex items-center gap-1.5">
                    <Check className="w-4 h-4" />
                    {clinicSavedMsg}
                  </span>
                )}
              </div>
              <div className="flex flex-wrap gap-2.5 ml-auto">
                <button
                  type="button"
                  onClick={() => {
                    setClinicForm(savedClinicProfile);
                    setClinicSavedMsg(null);
                  }}
                  className={`${GHOST_BTN_CLASS} h-[48px] px-[18px] text-[16px]`}
                >
                  Cancelar
                </button>
                <button type="submit" className={PRIMARY_BTN_CLASS}>
                  Salvar alterações
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* TAB 5: EQUIPE E ACESSOS */}
      {activeTab === 'equipe' && (
        <section
          role="tabpanel"
          aria-label="Equipe e acessos"
          className="max-w-[860px] flex flex-col gap-[18px]"
        >
          <div className="flex flex-wrap items-end justify-between gap-[14px]">
            <div>
              <h2 className="m-0 font-jakarta text-[22px] font-semibold text-[#0F3A45]">
                Equipe e acessos
              </h2>
              <p className="mt-1 mb-0 text-[15px] text-[#586870] max-w-[560px]">
                Quem trabalha neste consultório e o que cada um pode fazer. Os dados dos pacientes
                ficam isolados por médico.
              </p>
            </div>
            <button
              type="button"
              disabled={isSecretary}
              onClick={() => setIsInviteOpen(true)}
              className={PRIMARY_BTN_CLASS}
            >
              <Plus className="w-[18px] h-[18px]" strokeWidth={2.4} />
              <span>Convidar membro</span>
            </button>
          </div>

          {isSecretary && (
            <div className="flex items-start gap-3 px-[18px] py-[14px] rounded-[12px] bg-[#EBEAE5]">
              <Lock className="w-5 h-5 text-[#2A6478] shrink-0 mt-0.5" />
              <p className="m-0 text-[15px] leading-[1.55] text-[#172A30]">
                Só o médico (dono do consultório) convida membros e altera acessos.
              </p>
            </div>
          )}

          {/* Inline Invite Form */}
          {isInviteOpen && !isSecretary && (
            <form
              onSubmit={handleInviteSubmit}
              className="bg-[#FBFBF9] border-2 border-[#0F3A45] rounded-[12px] p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="m-0 font-jakarta text-[18px] font-semibold text-[#0F3A45]">
                  Convidar membro para a equipe
                </h3>
                <button
                  type="button"
                  onClick={() => setIsInviteOpen(false)}
                  aria-label="Fechar convite"
                  className="p-1.5 rounded-lg text-[#586870] hover:bg-[#EBEAE5] hover:text-[#172A30] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label
                    htmlFor="inv-nome"
                    className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                  >
                    Nome completo
                  </label>
                  <input
                    id="inv-nome"
                    type="text"
                    required
                    value={inviteName}
                    onChange={(e) => setInviteName(e.target.value)}
                    placeholder="Ex.: Mariana Souza"
                    className={FIELD_CLASS}
                  />
                </div>
                <div>
                  <label
                    htmlFor="inv-email"
                    className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                  >
                    E-mail
                  </label>
                  <input
                    id="inv-email"
                    type="email"
                    required
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="mariana@consultorio.com"
                    className={FIELD_CLASS}
                  />
                </div>
                <div>
                  <label
                    htmlFor="inv-papel"
                    className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
                  >
                    Função
                  </label>
                  <select
                    id="inv-papel"
                    value={inviteRole}
                    onChange={(e) =>
                      setInviteRole(e.target.value as 'Secretária' | 'Enfermeira')
                    }
                    className={`${FIELD_CLASS} cursor-pointer`}
                  >
                    <option value="Secretária">Secretária</option>
                    <option value="Enfermeira">Enfermeira</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="text-[14px] font-semibold text-[#172A30] mb-2">
                  Acessos permitidos
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {ALL_PERMISSIONS.map((perm) => {
                    const checked = invitePerms.includes(perm);
                    return (
                      <label
                        key={perm}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] border text-[14px] font-semibold cursor-pointer ${
                          checked
                            ? 'border-[#0F3A45] bg-[#E3EBE8] text-[#0F3A45]'
                            : 'border-[#E0DFDA] bg-[#FBFBF9] text-[#586870]'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setInvitePerms((prev) =>
                              prev.includes(perm)
                                ? prev.filter((p) => p !== perm)
                                : [...prev, perm]
                            )
                          }
                          className="w-4 h-4 accent-[#0F3A45]"
                        />
                        <span>{perm}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t border-[#EBEAE5]">
                <button
                  type="button"
                  onClick={() => setIsInviteOpen(false)}
                  className={GHOST_BTN_CLASS}
                >
                  Cancelar
                </button>
                <button type="submit" className={PRIMARY_BTN_CLASS}>
                  Enviar convite
                </button>
              </div>
            </form>
          )}

          {/* Team List */}
          <div className="flex flex-col gap-[14px]">
            {team.map((member) => (
              <article
                key={member.id}
                className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] px-6 py-5 flex flex-wrap items-center gap-4"
              >
                <div
                  aria-hidden="true"
                  className="w-12 h-12 shrink-0 rounded-full bg-[#EBEAE5] text-[#0F3A45] flex items-center justify-center font-semibold text-[16px]"
                >
                  {member.ini}
                </div>

                <div className="flex-[1_1_220px] min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-jakarta text-[18px] font-semibold text-[#0F3A45]">
                      {member.nome}
                    </span>
                    <span className="text-[13px] font-semibold px-2.5 py-[2px] rounded-full bg-[#E3EBE8] text-[#3B5C51]">
                      {member.papel}
                    </span>
                  </div>
                  <div className="text-[14px] text-[#586870]">{member.email}</div>
                  <div className="mt-2.5 flex flex-wrap gap-[7px]">
                    {member.acessos.map((acesso) => (
                      <span
                        key={acesso}
                        className="inline-flex items-center gap-1.5 px-[11px] py-[3px] rounded-full bg-[#EBEAE5] text-[#3B5C51] text-[13px] font-semibold"
                      >
                        <Check className="w-3 h-3" strokeWidth={3} />
                        <span>{acesso}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {member.dono && (
                  <span className="inline-flex items-center gap-[7px] text-[14px] font-semibold text-[#586870]">
                    <Star className="w-[15px] h-[15px]" />
                    <span>Dono do consultório</span>
                  </span>
                )}

                {member.gerenciavel && (
                  <button
                    type="button"
                    disabled={isSecretary}
                    onClick={() => openManageMember(member)}
                    className={GHOST_BTN_CLASS}
                  >
                    <SlidersHorizontal className="w-[17px] h-[17px]" />
                    <span>Gerenciar acesso</span>
                  </button>
                )}
              </article>
            ))}
          </div>

          <div className="flex items-start gap-3 px-[18px] py-4 rounded-[12px] bg-[#FBEEE8] border border-[#E7C7B8] max-w-[860px]">
            <AlertTriangle className="w-5 h-5 text-[#B4541E] shrink-0 mt-0.5" />
            <p className="m-0 text-[15px] leading-[1.55] text-[#5A3A26]">
              Quem tem o acesso <strong>Publicar</strong> pode colocar uma pergunta no ar sozinho.
              Uma pergunta publicada pela secretária chega ao paciente sem o médico revisar — risco
              já registrado na proposta.
            </p>
          </div>
        </section>
      )}

      {/* TAB 5: CONTA E SENHA (trocar senha logado) */}
      {activeTab === 'conta' && (
        <section
          role="tabpanel"
          aria-label="Conta e senha"
          className="max-w-[680px] flex flex-col gap-[18px]"
        >
          <form
            onSubmit={handleChangeLoggedPassword}
            className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] px-7 py-[26px] flex flex-col gap-[20px]"
            noValidate
          >
            <div>
              <h2 className="m-0 font-jakarta text-[22px] font-semibold text-[#0F3A45]">
                Conta e senha
              </h2>
              <p className="mt-1 mb-0 text-[15px] text-[#586870]">
                {userEmail
                  ? `Conta conectada: ${userEmail}`
                  : 'Sessão de demonstração sem conta Supabase autenticada.'}
              </p>
            </div>

            {accountPassError && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#FDF2F0] border border-[#E5C1B8] text-[#A3302B] text-sm font-medium"
              >
                {accountPassError}
              </div>
            )}

            {accountPassSuccess && (
              <div
                role="status"
                className="p-3.5 rounded-xl bg-[#EAEFEA] border border-[#C6D8CC] text-[#3B5C51] text-sm font-medium flex items-center gap-2"
              >
                <Check className="w-4 h-4 shrink-0" />
                <span>{accountPassSuccess}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="conta-nova-senha"
                className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
              >
                Nova senha
              </label>
              <div className="relative">
                <input
                  id="conta-nova-senha"
                  type={showAccountPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={newAccountPassword}
                  onChange={(e) => {
                    setNewAccountPassword(e.target.value);
                    setAccountPassError(null);
                    setAccountPassSuccess(null);
                  }}
                  placeholder="Mínimo de 6 caracteres"
                  className={`${FIELD_CLASS} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowAccountPassword((prev) => !prev)}
                  aria-label={showAccountPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 flex items-center justify-center rounded-lg text-[#586870] hover:text-[#172A30] hover:bg-[#EBEAE5] cursor-pointer"
                >
                  {showAccountPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="conta-confirmar-senha"
                className="block text-[14px] font-semibold text-[#172A30] mb-1.5"
              >
                Confirmar nova senha
              </label>
              <input
                id="conta-confirmar-senha"
                type={showAccountPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={confirmAccountPassword}
                onChange={(e) => {
                  setConfirmAccountPassword(e.target.value);
                  setAccountPassError(null);
                  setAccountPassSuccess(null);
                }}
                placeholder="Repita a nova senha"
                className={FIELD_CLASS}
              />
            </div>

            <div className="flex justify-end pt-[14px] border-t border-[#EBEAE5]">
              <button
                type="submit"
                disabled={isUpdatingPassword}
                className={PRIMARY_BTN_CLASS}
              >
                {isUpdatingPassword ? 'Atualizando…' : 'Atualizar senha'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Modal: Gerenciar acesso de membro */}
      {managingMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#172A30]/50"
          onClick={() => setManagingMemberId(null)}
        >
          <div
            className="w-full max-w-md bg-[#FBFBF9] border border-[#E0DFDA] rounded-[12px] p-6 space-y-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="m-0 font-jakarta text-[20px] font-semibold text-[#0F3A45]">
                  Gerenciar acesso
                </h3>
                <p className="mt-1 mb-0 text-[14px] text-[#586870]">
                  {managingMember.nome} · {managingMember.papel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setManagingMemberId(null)}
                aria-label="Fechar"
                className="p-1.5 rounded-lg text-[#586870] hover:bg-[#EBEAE5] hover:text-[#172A30] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {ALL_PERMISSIONS.map((perm) => {
                const checked = editingPerms.includes(perm);
                return (
                  <label
                    key={perm}
                    className={`flex items-center justify-between p-3.5 rounded-[10px] border cursor-pointer ${
                      checked
                        ? 'border-[#0F3A45] bg-[#EBEAE5]/60'
                        : 'border-[#E0DFDA] bg-[#FBFBF9]'
                    }`}
                  >
                    <div>
                      <div className="text-[15px] font-semibold text-[#172A30]">{perm}</div>
                      {perm === 'Publicar' && (
                        <div className="text-[12px] text-[#B4541E]">
                          Permite publicar novas versões de formulários sem revisão médica.
                        </div>
                      )}
                    </div>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setEditingPerms((prev) =>
                          prev.includes(perm)
                            ? prev.filter((p) => p !== perm)
                            : [...prev, perm]
                        )
                      }
                      className="w-5 h-5 accent-[#0F3A45]"
                    />
                  </label>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-4 border-t border-[#EBEAE5]">
              <button
                type="button"
                onClick={() => handleRemoveMember(managingMember.id)}
                className="text-[14px] font-semibold text-[#A3302B] hover:underline cursor-pointer"
              >
                Remover da equipe
              </button>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setManagingMemberId(null)}
                  className={GHOST_BTN_CLASS}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleSaveMemberPermissions}
                  className={PRIMARY_BTN_CLASS}
                >
                  Salvar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
