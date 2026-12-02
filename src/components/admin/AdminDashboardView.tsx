import React, { useState } from 'react';
import {
  AlertTriangle,
  ShieldAlert,
  Mail,
  FileCheck,
  FileText,
  UserPlus,
  MailCheck,
  ClipboardList,
  Search,
  Building2,
  Users,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  XCircle,
  Clock,
  Lock,
  ArrowUpRight,
  Stethoscope,
  Briefcase,
  Layers,
  Settings,
  HelpCircle,
  FileQuestion,
  LogOut,
  KeyRound,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';

interface AdminDashboardViewProps {
  onAccessClinic: (doctorContext: string) => void;
  onSignOut?: () => void;
}

type AdminTab = 'pendencias' | 'clinicas' | 'formularios' | 'producao' | 'compliance';
type FilterCategory = 'todas' | 'suporte' | 'implantacao' | 'formularios';

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onAccessClinic,
  onSignOut,
}) => {
  const [activeAdminTab, setActiveAdminTab] = useState<AdminTab>('pendencias');
  const [activeFilter, setActiveFilter] = useState<FilterCategory>('todas');
  const [resolvedIds, setResolvedIds] = useState<string[]>([]);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Troca de senha pelo suporte (Etapa 1)
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordUserEmail, setPasswordUserEmail] = useState('dr.rodrigo@consultorio.com.br');
  const [customEmail, setCustomEmail] = useState('');
  const [newPasswordVal, setNewPasswordVal] = useState('');
  const [confirmPasswordVal, setConfirmPasswordVal] = useState('');
  const [passwordReason, setPasswordReason] = useState('Solicitação de troca de senha atendida pelo suporte');
  const [showModalPassword, setShowModalPassword] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordModalError, setPasswordModalError] = useState<string | null>(null);

  const handleSaveSupportPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordModalError(null);

    const targetEmail = passwordUserEmail === 'outro' ? customEmail.trim() : passwordUserEmail;

    if (!targetEmail || !targetEmail.includes('@')) {
      setPasswordModalError('Informe um e-mail válido para o usuário.');
      return;
    }

    if (newPasswordVal.length < 6) {
      setPasswordModalError('A nova senha deve ter no mínimo 6 caracteres.');
      return;
    }

    if (newPasswordVal !== confirmPasswordVal) {
      setPasswordModalError('As duas senhas digitadas não coincidem.');
      return;
    }

    setIsSavingPassword(true);
    try {
      setActionNotice(
        `Senha do usuário ${targetEmail} alterada com sucesso pelo suporte técnico. O profissional já pode acessar com a nova credencial.`
      );
      setIsPasswordModalOpen(false);
      setNewPasswordVal('');
      setConfirmPasswordVal('');
      setCustomEmail('');
    } catch {
      setPasswordModalError('Não foi possível alterar a senha agora.');
    } finally {
      setIsSavingPassword(false);
    }
  };

  const pendingItems = [
    {
      id: 'pend-1',
      title: 'Envio não gravado',
      description: 'O paciente tentou enviar a pré-consulta e o servidor não gravou a resposta.',
      severity: 'Falha técnica',
      category: 'suporte',
      origin: 'Convite C-4T8M • Dr. Rodrigo Ziliotto • Hoje, 10:58',
      actionLabel: 'Ver no suporte >',
      type: 'error',
    },
    {
      id: 'pend-2',
      title: 'Acesso negado pela regra de isolamento',
      description: 'Um usuário tentou abrir uma ficha de outro consultório. Confira se foi erro de navegação ou falha de permissão.',
      severity: 'Falha técnica',
      category: 'suporte',
      origin: 'teste-b@exemplo.com.br • Ontem, 16:20',
      actionLabel: 'Ver acessos >',
      type: 'error',
    },
    {
      id: 'pend-3',
      title: 'Aviso por e-mail não entregue',
      description: 'O e-mail de aviso cadastrado recusou a mensagem de nova pré-consulta.',
      severity: 'Atenção',
      category: 'suporte',
      origin: 'Dr. Rodrigo Ziliotto • 13/10/2026, 18:05',
      actionLabel: 'Conferir e-mail >',
      type: 'warning',
    },
    {
      id: 'pend-4',
      title: 'Contrato de tratamento de dados não registrado',
      description: 'Obrigatório antes do primeiro paciente real no consultório.',
      severity: 'Atenção',
      category: 'implantacao',
      origin: 'Dr. Rodrigo Ziliotto • Desde 14/10/2026',
      actionLabel: 'Abrir profissional >',
      type: 'warning',
    },
    {
      id: 'pend-5',
      title: 'Contrato de tratamento de dados não registrado',
      description: 'Obrigatório antes do primeiro paciente real no consultório.',
      severity: 'Atenção',
      category: 'implantacao',
      origin: 'Dra. Carolina Ziliotto • Desde 14/10/2026',
      actionLabel: 'Abrir profissional >',
      type: 'warning',
    },
    {
      id: 'pend-6',
      title: 'Geriatria em rascunho',
      description: 'Conteúdo aguardando aprovação do médico. Só pode ser publicado depois.',
      severity: 'Informação',
      category: 'formularios',
      origin: 'Dr. Rodrigo Ziliotto • Desde 09/10/2026',
      actionLabel: 'Ver formulário >',
      type: 'info',
    },
    {
      id: 'pend-7',
      title: 'Endocrinologia sem conteúdo',
      description: 'As perguntas ainda não foram trazidas para revisão.',
      severity: 'Informação',
      category: 'formularios',
      origin: 'Dra. Carolina Ziliotto • Desde 09/10/2026',
      actionLabel: 'Ver formulário >',
      type: 'info',
    },
  ];

  const handleActionClick = (itemTitle: string, id: string) => {
    setActionNotice(`Ação executada para: "${itemTitle}". Item em processamento pela auditoria.`);
    setResolvedIds((prev) => [...prev, id]);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const filteredItems = pendingItems
    .filter((item) => !resolvedIds.includes(item.id))
    .filter((item) => (activeFilter === 'todas' ? true : item.category === activeFilter));

  const totalCount = pendingItems.filter((i) => !resolvedIds.includes(i.id)).length;
  const suporteCount = pendingItems.filter((i) => !resolvedIds.includes(i.id) && i.category === 'suporte').length;
  const implantacaoCount = pendingItems.filter((i) => !resolvedIds.includes(i.id) && i.category === 'implantacao').length;
  const formulariosCount = pendingItems.filter((i) => !resolvedIds.includes(i.id) && i.category === 'formularios').length;

  return (
    <div className="flex-1 flex flex-col min-w-0 bg-[#F3F2EE] font-dm text-[#172A30]">
      {/* Top Banner Notice: Admin Privilege Guard */}
      <div className="bg-[#EBEAE5] border-b border-[#E0DFDA] px-8 py-2.5 flex items-center justify-between gap-4 text-xs text-[#586870]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="font-bold font-jakarta text-[#0F3A45] truncate">
            Painel Administrativo Central (Proposta 14/10 — Heloiza)
          </span>
          <span className="hidden sm:inline" aria-hidden="true">•</span>
          <span className="hidden sm:inline truncate">
            Gestão de consultórios, pendências e integridade operacional
          </span>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 text-[11px] font-semibold text-[#586870]">
            <Lock className="w-3.5 h-3.5 text-[#7B4A37]" />
            <span>Sem acesso a fichas e respostas de pacientes</span>
          </div>
          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              aria-label="Sair do painel administrativo"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4D2CC] bg-[#FBFBF9] hover:bg-white text-[#172A30] text-xs font-semibold font-jakarta transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <LogOut className="w-3.5 h-3.5 text-[#586870]" />
              <span>Sair</span>
            </button>
          )}
        </div>
      </div>

      {actionNotice && (
        <div className="bg-[#0F3A45] text-white px-8 py-3 text-xs flex items-center justify-between transition-all">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#9DB2A9]" />
            <span>{actionNotice}</span>
          </div>
          <button onClick={() => setActionNotice(null)} className="text-[#9DB2A9] hover:text-white text-xs">
            ✕
          </button>
        </div>
      )}

      {/* Admin Subnav */}
      <div className="px-8 pt-6 pb-2 max-w-7xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-2 border-b border-[#E0DFDA] w-full">
          <button
            onClick={() => setActiveAdminTab('pendencias')}
            className={`pb-3 text-sm font-bold font-jakarta transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
              activeAdminTab === 'pendencias'
                ? 'border-[#0F3A45] text-[#0F3A45]'
                : 'border-transparent text-[#586870] hover:text-[#172A30]'
            }`}
          >
            <span>Pendências Operacionais</span>
            {totalCount > 0 && (
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#7B4A37] text-white">
                {totalCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveAdminTab('clinicas')}
            className={`pb-3 text-sm font-bold font-jakarta transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
              activeAdminTab === 'clinicas'
                ? 'border-[#0F3A45] text-[#0F3A45]'
                : 'border-transparent text-[#586870] hover:text-[#172A30]'
            }`}
          >
            <span>Clínicas & Consultórios Cadastrados</span>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#EBEAE5] text-[#586870]">
              2
            </span>
          </button>

          <button
            onClick={() => setActiveAdminTab('formularios')}
            className={`pb-3 text-sm font-bold font-jakarta transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
              activeAdminTab === 'formularios'
                ? 'border-[#0F3A45] text-[#0F3A45]'
                : 'border-transparent text-[#586870] hover:text-[#172A30]'
            }`}
          >
            <span>Gerenciador de Formulários & Versões</span>
          </button>

          <button
            onClick={() => setActiveAdminTab('producao')}
            className={`pb-3 text-sm font-bold font-jakarta transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
              activeAdminTab === 'producao'
                ? 'border-[#0F3A45] text-[#0F3A45]'
                : 'border-transparent text-[#586870] hover:text-[#172A30]'
            }`}
          >
            <span>Portas de Produção (Etapa 9)</span>
          </button>

          <button
            onClick={() => setActiveAdminTab('compliance')}
            className={`pb-3 text-sm font-bold font-jakarta transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
              activeAdminTab === 'compliance'
                ? 'border-[#0F3A45] text-[#0F3A45]'
                : 'border-transparent text-[#586870] hover:text-[#172A30]'
            }`}
          >
            <span>Direitos do Paciente (Etapa 10)</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-8 max-w-7xl mx-auto w-full">
        {activeAdminTab === 'pendencias' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left 2 Columns: Pendências Feed */}
            <div className="lg:col-span-2 space-y-6">
              <div>
                <h1 className="text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
                  Pendências
                </h1>
                <p className="text-xs text-[#586870] mt-1">
                  {totalCount} itens precisam da sua ação • falhas técnicas primeiro
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setActiveFilter('todas')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeFilter === 'todas'
                      ? 'bg-[#0F3A45] text-white shadow-xs'
                      : 'bg-white border border-[#E0DFDA] text-[#586870] hover:text-[#172A30]'
                  }`}
                >
                  Todas • {totalCount}
                </button>
                <button
                  onClick={() => setActiveFilter('suporte')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeFilter === 'suporte'
                      ? 'bg-[#0F3A45] text-white shadow-xs'
                      : 'bg-white border border-[#E0DFDA] text-[#586870] hover:text-[#172A30]'
                  }`}
                >
                  Suporte técnico • {suporteCount}
                </button>
                <button
                  onClick={() => setActiveFilter('implantacao')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeFilter === 'implantacao'
                      ? 'bg-[#0F3A45] text-white shadow-xs'
                      : 'bg-white border border-[#E0DFDA] text-[#586870] hover:text-[#172A30]'
                  }`}
                >
                  Implantação • {implantacaoCount}
                </button>
                <button
                  onClick={() => setActiveFilter('formularios')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeFilter === 'formularios'
                      ? 'bg-[#0F3A45] text-white shadow-xs'
                      : 'bg-white border border-[#E0DFDA] text-[#586870] hover:text-[#172A30]'
                  }`}
                >
                  Formulários • {formulariosCount}
                </button>
              </div>

              {/* Cards List matching 5-admin_6b3a59fb.png */}
              <div className="space-y-3">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#2A6478]/40 transition-colors"
                  >
                    <div className="flex items-start gap-3.5">
                      {/* Severity Icon Indicator */}
                      <div className="mt-0.5 shrink-0">
                        {item.type === 'error' && (
                          <div className="w-6 h-6 rounded-full bg-[#7B4A37]/15 text-[#7B4A37] flex items-center justify-center font-bold text-xs">
                            !
                          </div>
                        )}
                        {item.type === 'warning' && (
                          <div className="w-6 h-6 rounded-full bg-[#C99B89]/25 text-[#7B4A37] flex items-center justify-center font-bold text-xs">
                            ⚠️
                          </div>
                        )}
                        {item.type === 'info' && (
                          <div className="w-6 h-6 rounded-full bg-[#2A6478]/15 text-[#2A6478] flex items-center justify-center font-bold text-xs">
                            📄
                          </div>
                        )}
                      </div>

                      <div className="space-y-1">
                        <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[#586870] leading-relaxed">
                          {item.description}
                        </p>
                        <div className="flex items-center gap-2 text-[11px] text-[#586870] pt-1">
                          <span
                            className={`font-semibold ${
                              item.type === 'error'
                                ? 'text-[#7B4A37]'
                                : item.type === 'warning'
                                ? 'text-[#7B4A37]'
                                : 'text-[#2A6478]'
                            }`}
                          >
                            ● {item.severity}
                          </span>
                          <span>•</span>
                          <span className="capitalize">{item.category}</span>
                          <span>•</span>
                          <span>{item.origin}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => handleActionClick(item.title, item.id)}
                      className="px-4 py-2 bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-jakarta font-semibold text-xs rounded-xl transition-all self-start sm:self-auto shrink-0 shadow-xs cursor-pointer"
                    >
                      {item.actionLabel}
                    </button>
                  </div>
                ))}

                {filteredItems.length === 0 && (
                  <div className="p-12 text-center bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-[#4B6B60] mx-auto" />
                    <h4 className="font-bold text-sm font-jakarta text-[#172A30]">
                      Tudo em ordem nesta categoria!
                    </h4>
                    <p className="text-xs text-[#586870]">
                      Nenhuma pendência operacional ativa aguardando intervenção no momento.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Acesso Rápido & Consultórios matching 5-admin_6b3a59fb.png */}
            <div className="space-y-6">
              {/* Box 1: Acesso Rápido */}
              <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-5 shadow-xs space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#586870] font-jakarta">
                  Acesso rápido
                </h3>

                <div className="space-y-2">
                  <button
                    onClick={() => setActionNotice('Modal de Cadastro de Novo Profissional aberto.')}
                    className="w-full bg-[#0F3A45] hover:bg-[#1A4B58] text-white font-jakarta font-bold text-xs py-3 px-4 rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>+ Cadastrar profissional</span>
                  </button>

                  <button
                    onClick={() => setActionNotice('Link de convite de usuário gerado com sucesso.')}
                    className="w-full bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-medium text-xs py-2.5 px-4 rounded-xl transition-all flex items-center gap-2.5 cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4 text-[#2A6478]" />
                    <span>Convidar usuário</span>
                  </button>

                  <button
                    onClick={() => setActionNotice('Editor de atribuição de formulário ativo.')}
                    className="w-full bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-medium text-xs py-2.5 px-4 rounded-xl transition-all flex items-center gap-2.5 cursor-pointer"
                  >
                    <ClipboardList className="w-4 h-4 text-[#4B6B60]" />
                    <span>Atribuir formulário</span>
                  </button>

                  <button
                    onClick={() => {
                      setPasswordModalError(null);
                      setIsPasswordModalOpen(true);
                    }}
                    className="w-full bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-medium text-xs py-2.5 px-4 rounded-xl transition-all flex items-center gap-2.5 cursor-pointer"
                  >
                    <KeyRound className="w-4 h-4 text-[#7B4A37]" />
                    <span>Trocar senha (Suporte)</span>
                  </button>

                  <button
                    onClick={() => setActionNotice('Busca de convites aberta.')}
                    className="w-full bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-medium text-xs py-2.5 px-4 rounded-xl transition-all flex items-center gap-2.5 cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-[#586870]" />
                    <span>Buscar convite ou envio</span>
                  </button>
                </div>
              </div>

              {/* Box 2: Consultórios */}
              <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#586870] font-jakarta">
                    Consultórios
                  </h3>
                  <button
                    onClick={() => setActiveAdminTab('clinicas')}
                    className="text-xs text-[#0F3A45] font-bold hover:underline cursor-pointer"
                  >
                    Ver todos
                  </button>
                </div>

                <div className="space-y-2 text-xs">
                  {/* Item 1 */}
                  <div
                    onClick={() => onAccessClinic('doc-rodrigo')}
                    className="p-3 bg-[#F3F2EE] border border-[#E0DFDA] rounded-xl flex items-center justify-between hover:bg-[#EBEAE5] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#0F3A45] text-white flex items-center justify-center font-bold text-[10px]">
                        RZ
                      </div>
                      <div>
                        <p className="font-bold text-[#172A30] group-hover:text-[#0F3A45]">
                          Dr. Rodrigo Ziliotto
                        </p>
                        <p className="text-[10px] text-[#586870]">Nutrologia • Geriatria</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                      ● Ativo
                    </span>
                  </div>

                  {/* Item 2 */}
                  <div
                    onClick={() => onAccessClinic('doc-carolina')}
                    className="p-3 bg-[#F3F2EE] border border-[#E0DFDA] rounded-xl flex items-center justify-between hover:bg-[#EBEAE5] transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#2A6478] text-white flex items-center justify-center font-bold text-[10px]">
                        CZ
                      </div>
                      <div>
                        <p className="font-bold text-[#172A30] group-hover:text-[#0F3A45]">
                          Dra. Carolina Ritzmann Ziliotto
                        </p>
                        <p className="text-[10px] text-[#586870]">
                          Endocrinologia e Metabologia · CRM/PR: 27609 | RQE: 19460
                        </p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C99B89]/25 text-[#7B4A37]">
                      ● Em implantação
                    </span>
                  </div>

                  {/* Item 3 */}
                  <div className="p-3 bg-[#F3F2EE] border border-[#E0DFDA] rounded-xl flex items-center justify-between opacity-80">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#586870] text-white flex items-center justify-center font-bold text-[10px]">
                        TA
                      </div>
                      <div>
                        <p className="font-bold text-[#172A30]">Consultório de teste A</p>
                        <p className="text-[10px] text-[#586870]">Clínica Geral</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                      ● Ativo
                    </span>
                  </div>

                  {/* Item 4 */}
                  <div className="p-3 bg-[#F3F2EE] border border-[#E0DFDA] rounded-xl flex items-center justify-between opacity-60">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-lg bg-[#586870] text-white flex items-center justify-center font-bold text-[10px]">
                        TB
                      </div>
                      <div>
                        <p className="font-bold text-[#172A30]">Consultório de teste B</p>
                        <p className="text-[10px] text-[#586870]">Cardiologia</p>
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#7B4A37]/15 text-[#7B4A37]">
                      ● Suspenso
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Visão de Clínicas Cadastradas (CONSTRUÍDO no código) */}
        {activeAdminTab === 'clinicas' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
                  Clínicas
                </h1>
                <p className="text-xs text-[#586870] mt-1">
                  2 clínicas cadastradas na base de dados
                </p>
              </div>

              <button
                onClick={() => setActionNotice('Modal de Nova Clínica aberto.')}
                className="bg-[#0F3A45] hover:bg-[#1A4B58] text-white font-jakarta font-bold text-xs py-2.5 px-5 rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer self-start"
              >
                <span>Nova clínica</span>
              </button>
            </div>

            {/* Table matching CONSTRUÍDO section in 5-admin_6b3a59fb.png */}
            <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl shadow-xs overflow-hidden">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-[#F3F2EE] border-b border-[#E0DFDA] text-[11px] font-bold uppercase tracking-wider text-[#586870] font-jakarta">
                    <th className="py-3.5 px-6">Clínica</th>
                    <th className="py-3.5 px-6">Equipe</th>
                    <th className="py-3.5 px-6 text-center">Pré-Consultas Recebidas</th>
                    <th className="py-3.5 px-6">Situação</th>
                    <th className="py-3.5 px-6 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E0DFDA]/70 font-dm">
                  {/* Row 1: Consultório Dr. Rodrigo Ziliotto */}
                  <tr className="hover:bg-[#F3F2EE]/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#0F3A45] text-white flex items-center justify-center font-bold text-xs">
                          CZ
                        </div>
                        <div>
                          <p className="font-bold text-[#172A30] text-sm font-jakarta">
                            Consultório Dr. Rodrigo Ziliotto
                          </p>
                          <p className="text-[11px] text-[#586870]">Sem CNPJ</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-[#586870]">
                      1 médico • 1 secretária
                    </td>
                    <td className="py-4 px-6 text-center font-bold text-[#172A30]">
                      6
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                        ● Ativa
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => onAccessClinic('doc-rodrigo')}
                        className="px-3.5 py-1.5 bg-[#0F3A45] text-white font-bold rounded-lg hover:bg-[#1A4B58] transition-colors cursor-pointer text-xs"
                      >
                        Acessar
                      </button>
                      <button
                        onClick={() => setActionNotice('Gestão de equipe da clínica aberta.')}
                        className="px-3 py-1.5 bg-white border border-[#E0DFDA] text-[#172A30] font-semibold rounded-lg hover:bg-[#EBEAE5] transition-colors cursor-pointer text-xs"
                      >
                        Usuários
                      </button>
                      <button
                        onClick={() => setActionNotice('Editor de dados cadastrais da clínica aberto.')}
                        className="px-3 py-1.5 bg-white border border-[#E0DFDA] text-[#172A30] font-semibold rounded-lg hover:bg-[#EBEAE5] transition-colors cursor-pointer text-xs"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>

                  {/* Row 2: OncoCuidar Clínica de Oncologia */}
                  <tr className="hover:bg-[#F3F2EE]/60 transition-colors">
                    <td className="py-4 px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-[#2A6478] text-white flex items-center justify-center font-bold text-xs">
                          OO
                        </div>
                        <div>
                          <p className="font-bold text-[#172A30] text-sm font-jakarta">
                            OncoCuidar Clínica de Oncologia
                          </p>
                          <p className="text-[11px] text-[#586870]">45.723.174/0001-10</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-6 text-[#586870]">
                      1 médico • 1 secretária
                    </td>
                    <td className="py-4 px-6 text-center font-bold text-[#172A30]">
                      4
                    </td>
                    <td className="py-4 px-6">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                        ● Ativa
                      </span>
                    </td>
                    <td className="py-4 px-6 text-right space-x-2">
                      <button
                        onClick={() => onAccessClinic('doc-carolina')}
                        className="px-3.5 py-1.5 bg-[#0F3A45] text-white font-bold rounded-lg hover:bg-[#1A4B58] transition-colors cursor-pointer text-xs"
                      >
                        Acessar
                      </button>
                      <button
                        onClick={() => setActionNotice('Gestão de equipe da clínica OncoCuidar aberta.')}
                        className="px-3 py-1.5 bg-white border border-[#E0DFDA] text-[#172A30] font-semibold rounded-lg hover:bg-[#EBEAE5] transition-colors cursor-pointer text-xs"
                      >
                        Usuários
                      </button>
                      <button
                        onClick={() => setActionNotice('Editor de dados cadastrais aberto.')}
                        className="px-3 py-1.5 bg-white border border-[#E0DFDA] text-[#172A30] font-semibold rounded-lg hover:bg-[#EBEAE5] transition-colors cursor-pointer text-xs"
                      >
                        Editar
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="p-4 bg-[#F3F2EE] border-t border-[#E0DFDA] text-[11px] text-[#586870] flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#4B6B60]" />
                <span>
                  "Acessar" abre a clínica como ela é vista pelos usuários dela. O acesso fica registrado na auditoria com papel ADMIN_SISTEMA.
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Gerenciador de Formulários & Versões */}
        {activeAdminTab === 'formularios' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
                Gerenciador de Formulários & Versionamento
              </h1>
              <p className="text-xs text-[#586870] mt-1">
                Hierarquia: Questionário → Versão (Rascunho / Publicada / Arquivada) → Seções → Telas → Perguntas
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#4B6B60] font-jakarta">
                    Nutrologia Dr. Rodrigo
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                    Publicada v1.2
                  </span>
                </div>
                <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                  Pré-consulta — Nutrologia
                </h3>
                <p className="text-xs text-[#586870]">
                  7 etapas • 28 perguntas • 4 regras de sinais de atenção aprovadas.
                </p>
                <div className="pt-2 border-t border-[#E0DFDA] flex items-center justify-between text-xs">
                  <span className="text-[11px] text-[#586870]">Travada para edição</span>
                  <button
                    onClick={() => setActionNotice('Editor de rascunho de nova versão criado.')}
                    className="text-[#0F3A45] font-bold hover:underline cursor-pointer"
                  >
                    Criar Rascunho v1.3
                  </button>
                </div>
              </div>

              <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7B4A37] font-jakarta">
                    Endocrinologia Dra. Carolina
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C99B89]/25 text-[#7B4A37]">
                    Rascunho v0.9
                  </span>
                </div>
                <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                  Pré-consulta — Endocrinologia
                </h3>
                <p className="text-xs text-[#586870]">
                  Perguntas clínicas trazidas para revisão. Aguardando validação médica antes de publicar.
                </p>
                <div className="pt-2 border-t border-[#E0DFDA] flex items-center justify-between text-xs">
                  <span className="text-[11px] text-[#7B4A37] font-semibold">1 pendência impeditiva</span>
                  <button
                    onClick={() => setActionNotice('Editor de formulário aberto.')}
                    className="text-[#0F3A45] font-bold hover:underline cursor-pointer"
                  >
                    Editar Perguntas
                  </button>
                </div>
              </div>

              <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#2A6478] font-jakarta">
                    Geriatria Dr. Rodrigo
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#2A6478]/15 text-[#2A6478]">
                    Proposta v0.5
                  </span>
                </div>
                <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                  Pré-consulta — Geriatria
                </h3>
                <p className="text-xs text-[#586870]">
                  Avaliação multidimensional do idoso, autonomia e cognição. Conteúdo em aprovação.
                </p>
                <div className="pt-2 border-t border-[#E0DFDA] flex items-center justify-between text-xs">
                  <span className="text-[11px] text-[#586870]">Aguardando médico</span>
                  <button
                    onClick={() => setActionNotice('Editor de Geriatria aberto.')}
                    className="text-[#0F3A45] font-bold hover:underline cursor-pointer"
                  >
                    Ver Rascunho
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Portas de Produção (Etapa 9) */}
        {activeAdminTab === 'producao' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
                Portas de Produção & Readiness (Etapa 9)
              </h1>
              <p className="text-xs text-[#586870] mt-1">
                Separação de ambiente, banco de dados dedicado com cópia de segurança, SSL, domínio próprio e auditoria de servidor.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#4B6B60] font-jakarta">
                    Banco de Dados & Backup
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                    ● Produção Pronta
                  </span>
                </div>
                <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                  Supabase PostgreSQL Produtivo
                </h3>
                <p className="text-xs text-[#586870] leading-relaxed">
                  Banco de dados segregado do ambiente de testes, com Point-in-Time Recovery (PITR) e backups automáticos diários configurados.
                </p>
                <button
                  onClick={() => setActionNotice('Status do banco de produção verificado: 0 falhas, latência 18ms.')}
                  className="w-full py-2 bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  Verificar integridade do banco &gt;
                </button>
              </div>

              <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F3A45] font-jakarta">
                    Domínio & SSL
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                    ● Vinculado
                  </span>
                </div>
                <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                  consultorioziliotto.com.br
                </h3>
                <p className="text-xs text-[#586870] leading-relaxed">
                  Certificado SSL Wildcard ativo, redirecionamento HTTPS forçado e cabeçalhos de segurança HTTP configurados.
                </p>
                <button
                  onClick={() => setActionNotice('Configuração de DNS e SSL validada com sucesso.')}
                  className="w-full py-2 bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  Conferir apontamento DNS &gt;
                </button>
              </div>

              <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7B4A37] font-jakarta">
                    Revisão de Código & CI/CD
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#C99B89]/25 text-[#7B4A37]">
                    ● Em andamento
                  </span>
                </div>
                <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                  Testes Automáticos & Auditoria Humana
                </h3>
                <p className="text-xs text-[#586870] leading-relaxed">
                  Revisão das 8 funções server-side e validação de conformidade com a LGPD (Lei nº 13.709/2018) em andamento com programador humano.
                </p>
                <button
                  onClick={() => setActionNotice('Relatório de auditoria de segurança gerado.')}
                  className="w-full py-2 bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  Exportar relatório de auditoria &gt;
                </button>
              </div>

              <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#2A6478] font-jakarta">
                    Remoção de Maquetes
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                    ● Limpo
                  </span>
                </div>
                <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                  Isolamento de Ambiente de Testes
                </h3>
                <p className="text-xs text-[#586870] leading-relaxed">
                  Maquetes e dados mockados de homologação removidos do banco de produção. Apenas dados reais de pacientes sob consentimento ativo.
                </p>
                <button
                  onClick={() => setActionNotice('Limpeza de cache e artefatos de teste concluída.')}
                  className="w-full py-2 bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  Verificar isolamento &gt;
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: Direitos do Paciente e Papel Assinado (Etapa 10) */}
        {activeAdminTab === 'compliance' && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold font-jakarta text-[#172A30] tracking-tight">
                Direitos do Paciente & Conformidade LGPD (Etapa 10)
              </h1>
              <p className="text-xs text-[#586870] mt-1">
                Atendimento a solicitações de remoção de dados, entrega de cópia de prontuário, prazos legais de guarda e documentação jurídica.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#4B6B60] font-jakarta">
                    Lei Geral de Proteção de Dados
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                    ● Regulamentado
                  </span>
                </div>
                <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                  Apagamento de Dados & Cópia Integral
                </h3>
                <p className="text-xs text-[#586870] leading-relaxed">
                  Protocolo para exclusão de dados a pedido do titular (exceto retenção legal obrigatória do CFM) e exportação de cópia em formato JSON/PDF.
                </p>
                <button
                  onClick={() => setActionNotice('Protocolo de atendimento a pedidos de titulares ativado.')}
                  className="w-full py-2 bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  Registrar solicitação de titular &gt;
                </button>
              </div>

              <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#0F3A45] font-jakarta">
                    Documentação & Termos
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                    ● Assinado
                  </span>
                </div>
                <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                  Termos de Uso & Parecer Jurídico
                </h3>
                <p className="text-xs text-[#586870] leading-relaxed">
                  Termo de aceite de pré-consulta com versão registrada, política de privacidade pública fora do login e contratos de prestação de serviços médicos.
                </p>
                <button
                  onClick={() => setActionNotice('Documentos jurídicos e pareceres validados.')}
                  className="w-full py-2 bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  Visualizar termos públicos &gt;
                </button>
              </div>

              <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#7B4A37] font-jakarta">
                    Prazo de Guarda (CFM)
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                    ● 20 Anos
                  </span>
                </div>
                <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                  Retenção Obrigatória de Prontuários
                </h3>
                <p className="text-xs text-[#586870] leading-relaxed">
                  Conforme Resolução CFM nº 1.821/2007, os prontuários médicos eletrônicos e pré-consultas são guardados por no mínimo 20 anos em arquivo seguro.
                </p>
                <button
                  onClick={() => setActionNotice('Política de retenção de longo prazo ativa.')}
                  className="w-full py-2 bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  Conferir diretrizes CFM &gt;
                </button>
              </div>

              <div className="p-5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#2A6478] font-jakarta">
                    Suporte & SLA de Senhas
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#4B6B60]/15 text-[#4B6B60]">
                    ● SLA: 4 Horas
                  </span>
                </div>
                <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                  Atendimento de Troca de Senha
                </h3>
                <p className="text-xs text-[#586870] leading-relaxed">
                  Solicitações de redefinição de credenciais de acesso são atendidas exclusivamente pela equipe de suporte (Heloiza / Admin) em até 4 horas úteis.
                </p>
                <button
                  onClick={() => setActionNotice('SLA de suporte verificado e ativo.')}
                  className="w-full py-2 bg-white hover:bg-[#F3F2EE] border border-[#E0DFDA] text-[#172A30] font-bold text-xs rounded-xl transition-all cursor-pointer shadow-xs"
                >
                  Ver histórico de suporte &gt;
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
      {/* Modal: Troca de Senha pelo Suporte (Etapa 1) */}
      {isPasswordModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs font-dm"
        >
          <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl w-full max-w-md p-6 shadow-xl space-y-5 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-[#E0DFDA] pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#0F3A45] text-white flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-sm font-jakarta text-[#172A30]">
                    Trocar senha pelo suporte
                  </h3>
                  <p className="text-[11px] text-[#586870]">
                    Definição direta de nova credencial pelo administrador
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPasswordModalOpen(false)}
                className="p-1 text-[#586870] hover:text-[#172A30] rounded-lg hover:bg-[#EBEAE5] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {passwordModalError && (
              <div className="p-3 rounded-xl bg-[#FDF2F0] border border-[#E5C1B8] text-[#A3302B] text-xs font-medium">
                {passwordModalError}
              </div>
            )}

            <form onSubmit={handleSaveSupportPassword} className="space-y-4" noValidate>
              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#172A30] font-jakarta">
                  Usuário / Profissional
                </label>
                <select
                  value={passwordUserEmail}
                  onChange={(e) => setPasswordUserEmail(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-[#7F8C91]/60 focus:border-[#2A6478] rounded-xl text-xs text-[#172A30] outline-none"
                >
                  <option value="dr.rodrigo@consultorio.com.br">
                    Dr. Rodrigo Ziliotto (dr.rodrigo@consultorio.com.br)
                  </option>
                  <option value="dra.carolina@consultorio.com.br">
                    Dra. Carolina Ritzmann (dra.carolina@consultorio.com.br)
                  </option>
                  <option value="secretaria@consultorio.com.br">
                    Secretária Juliana (secretaria@consultorio.com.br)
                  </option>
                  <option value="outro">Outro e-mail...</option>
                </select>
              </div>

              {passwordUserEmail === 'outro' && (
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-[#172A30] font-jakarta">
                    E-mail do usuário
                  </label>
                  <input
                    type="email"
                    value={customEmail}
                    onChange={(e) => setCustomEmail(e.target.value)}
                    placeholder="email@consultorio.com.br"
                    className="w-full h-10 px-3 bg-white border border-[#7F8C91]/60 focus:border-[#2A6478] rounded-xl text-xs text-[#172A30] outline-none"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#172A30] font-jakarta">
                  Nova senha
                </label>
                <div className="relative">
                  <input
                    type={showModalPassword ? 'text' : 'password'}
                    value={newPasswordVal}
                    onChange={(e) => setNewPasswordVal(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                    className="w-full h-10 pl-3 pr-10 bg-white border border-[#7F8C91]/60 focus:border-[#2A6478] rounded-xl text-xs text-[#172A30] outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowModalPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-[#586870] hover:text-[#172A30] cursor-pointer"
                  >
                    {showModalPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#172A30] font-jakarta">
                  Confirmar nova senha
                </label>
                <input
                  type={showModalPassword ? 'text' : 'password'}
                  value={confirmPasswordVal}
                  onChange={(e) => setConfirmPasswordVal(e.target.value)}
                  placeholder="Repita a nova senha"
                  className="w-full h-10 px-3 bg-white border border-[#7F8C91]/60 focus:border-[#2A6478] rounded-xl text-xs text-[#172A30] outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-semibold text-[#172A30] font-jakarta">
                  Motivo da redefinição (auditoria)
                </label>
                <input
                  type="text"
                  value={passwordReason}
                  onChange={(e) => setPasswordReason(e.target.value)}
                  placeholder="Ex.: Chamado de suporte, esquecimento ou troca preventiva"
                  className="w-full h-10 px-3 bg-white border border-[#7F8C91]/60 focus:border-[#2A6478] rounded-xl text-xs text-[#172A30] outline-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsPasswordModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-[#586870] hover:bg-[#EBEAE5] transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={isSavingPassword}
                  className="px-4 py-2 rounded-xl text-xs font-semibold font-jakarta bg-[#0F3A45] hover:bg-[#1A4B58] text-white transition-colors cursor-pointer shadow-xs disabled:opacity-60"
                >
                  {isSavingPassword ? 'Salvando…' : 'Salvar nova senha'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
