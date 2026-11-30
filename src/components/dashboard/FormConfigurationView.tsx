import React, { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  Smartphone,
  Check,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Plus,
  Copy,
  ArrowRightLeft,
  Trash2,
} from 'lucide-react';
import { Doctor } from '../../types/patient';
import {
  ClinicFormDefinition,
  BuilderQuestion,
  BuilderQuestionOption,
  BuilderQuestionType,
  BuilderRule,
  BuilderScreen,
  BuilderStage,
  QUESTION_TYPE_LABELS,
  cloneFormDefinition,
} from '../../forms/clinicForms';
import { FormRenderer } from '../patient/FormRenderer';
import { DoctorLogo, formatDoctorRegistration } from '../common/DoctorLogo';

interface FormConfigurationViewProps {
  form: ClinicFormDefinition;
  doctor: Doctor;
  onBack: () => void;
  onPublish: (updatedForm: ClinicFormDefinition) => void;
  onTestAsPatient: (draftForm: ClinicFormDefinition) => void;
}

function normalizeOpt(opt: string | BuilderQuestionOption): BuilderQuestionOption {
  return typeof opt === 'string' ? { label: opt } : opt;
}

function getOptionSummary(q: BuilderQuestion): string {
  if (q.type === 'yes_no') {
    const simOpt = (q.options || []).map(normalizeOpt).find((o) => o.label === 'Sim');
    if (simOpt?.details) {
      return `Não | Sim · Sim abre "${simOpt.details.label || 'Qual?'}"`;
    }
    return 'Não | Sim';
  }
  if (q.type === 'single' || q.type === 'chips' || q.type === 'segmented') {
    const count = (q.options || []).length;
    return `${QUESTION_TYPE_LABELS[q.type].split(' ')[0]} · ${count} opções`;
  }
  return QUESTION_TYPE_LABELS[q.type] || q.type;
}

function slugifyKey(prefix: string): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 6)}`;
}

export const FormConfigurationView: React.FC<FormConfigurationViewProps> = ({
  form,
  doctor,
  onBack,
  onPublish,
  onTestAsPatient,
}) => {
  const [draft, setDraft] = useState<ClinicFormDefinition>(() => cloneFormDefinition(form));
  const [isDirty, setIsDirty] = useState(false);
  const [publishNotice, setPublishNotice] = useState<string | null>(null);

  // Pick initial screen (screen 6 "alergia-cirurgia" for Nutrologia, or first screen otherwise)
  const initialScreen = useMemo(() => {
    const target = form.screens.find((s) => s.id === 'alergia-cirurgia') || form.screens[0];
    return target;
  }, [form]);

  const [selectedScreenId, setSelectedScreenId] = useState<string>(initialScreen?.id || '');
  const [selectedQuestionKey, setSelectedQuestionKey] = useState<string>(() => {
    if (initialScreen?.id === 'alergia-cirurgia' && initialScreen.questions[1]) {
      return initialScreen.questions[1].key;
    }
    return initialScreen?.questions[0]?.key || '';
  });

  const [expandedStages, setExpandedStages] = useState<Record<string, boolean>>(() => {
    const map: Record<string, boolean> = {};
    if (initialScreen) {
      map[initialScreen.stage] = true;
    } else if (form.stages[0]) {
      map[form.stages[0].id] = true;
    }
    return map;
  });

  const [isMovingQuestion, setIsMovingQuestion] = useState(false);

  // Re-sync if parent switches which form is opened
  useEffect(() => {
    const cloned = cloneFormDefinition(form);
    setDraft(cloned);
    setIsDirty(false);
    setPublishNotice(null);
    const target = cloned.screens.find((s) => s.id === 'alergia-cirurgia') || cloned.screens[0];
    setSelectedScreenId(target?.id || '');
    setSelectedQuestionKey(
      target?.id === 'alergia-cirurgia' && target.questions[1]
        ? target.questions[1].key
        : target?.questions[0]?.key || ''
    );
    setExpandedStages(target ? { [target.stage]: true } : {});
  }, [form.id]);

  const selectedScreenIndex = draft.screens.findIndex((s) => s.id === selectedScreenId);
  const selectedScreen: BuilderScreen | undefined =
    draft.screens[selectedScreenIndex] || draft.screens[0];

  const selectedStageIndex = draft.stages.findIndex((st) => st.id === selectedScreen?.stage);
  const selectedStage = draft.stages[selectedStageIndex];

  const selectedQuestionIndex = selectedScreen
    ? selectedScreen.questions.findIndex((q) => q.key === selectedQuestionKey)
    : -1;
  const selectedQuestion: BuilderQuestion | undefined =
    selectedScreen?.questions[selectedQuestionIndex] || selectedScreen?.questions[0];

  const activeRule: BuilderRule | undefined = selectedQuestion
    ? draft.rules.find((r) => r.when.question === selectedQuestion.key)
    : undefined;

  const updateDraft = (updater: (prev: ClinicFormDefinition) => ClinicFormDefinition) => {
    setDraft((prev) => updater(prev));
    setIsDirty(true);
    setPublishNotice(null);
  };

  const selectScreen = (screen: BuilderScreen, questionKey?: string) => {
    setSelectedScreenId(screen.id);
    setExpandedStages((prev) => ({ ...prev, [screen.stage]: true }));
    setSelectedQuestionKey(questionKey || screen.questions[0]?.key || '');
    setIsMovingQuestion(false);
  };

  const toggleStage = (stageId: string) => {
    setExpandedStages((prev) => ({ ...prev, [stageId]: !prev[stageId] }));
  };

  // --- Stage & Screen Actions ---
  const handleAddStage = () => {
    const newStageId = slugifyKey('etapa');
    const newScreenId = slugifyKey('tela');
    const newQKey = slugifyKey('pergunta');
    const stageNumber = draft.stages.length + 1;

    const newStage: BuilderStage = {
      id: newStageId,
      title: `Nova etapa ${stageNumber}`,
    };
    const newScreen: BuilderScreen = {
      id: newScreenId,
      stage: newStageId,
      title: 'Nova tela',
      questions: [
        {
          key: newQKey,
          type: 'yes_no',
          label: 'Nova pergunta desta etapa?',
          options: ['Não', 'Sim'],
        },
      ],
    };

    updateDraft((prev) => ({
      ...prev,
      stages: [...prev.stages, newStage],
      screens: [...prev.screens, newScreen],
    }));
    setExpandedStages((prev) => ({ ...prev, [newStageId]: true }));
    setSelectedScreenId(newScreenId);
    setSelectedQuestionKey(newQKey);
  };

  const handleAddScreenToStage = (stageId: string) => {
    const newScreenId = slugifyKey('tela');
    const newQKey = slugifyKey('pergunta');

    const newScreen: BuilderScreen = {
      id: newScreenId,
      stage: stageId,
      title: 'Nova tela',
      questions: [
        {
          key: newQKey,
          type: 'yes_no',
          label: 'Nova pergunta?',
          options: ['Não', 'Sim'],
        },
      ],
    };

    // Insert after the last screen of this stage so order stays logical
    updateDraft((prev) => {
      const lastIdxInStage = prev.screens.reduce(
        (acc, scr, idx) => (scr.stage === stageId ? idx : acc),
        -1
      );
      const nextScreens = [...prev.screens];
      if (lastIdxInStage >= 0) {
        nextScreens.splice(lastIdxInStage + 1, 0, newScreen);
      } else {
        nextScreens.push(newScreen);
      }
      return { ...prev, screens: nextScreens };
    });

    setExpandedStages((prev) => ({ ...prev, [stageId]: true }));
    setSelectedScreenId(newScreenId);
    setSelectedQuestionKey(newQKey);
  };

  const handleUpdateScreen = (screenId: string, patch: Partial<BuilderScreen>) => {
    updateDraft((prev) => ({
      ...prev,
      screens: prev.screens.map((s) => (s.id === screenId ? { ...s, ...patch } : s)),
    }));
  };

  // --- Question Actions ---
  const handleAddQuestionToScreen = () => {
    if (!selectedScreen || selectedScreen.questions.length >= 3) return;
    const newQKey = slugifyKey('pergunta');
    const newQ: BuilderQuestion = {
      key: newQKey,
      type: 'yes_no',
      label: 'Nova pergunta?',
      options: ['Não', 'Sim'],
    };

    updateDraft((prev) => ({
      ...prev,
      screens: prev.screens.map((s) =>
        s.id === selectedScreen.id ? { ...s, questions: [...s.questions, newQ] } : s
      ),
    }));
    setSelectedQuestionKey(newQKey);
  };

  const handleReorderQuestion = (qIdx: number, direction: -1 | 1) => {
    if (!selectedScreen) return;
    const targetIdx = qIdx + direction;
    if (targetIdx < 0 || targetIdx >= selectedScreen.questions.length) return;

    updateDraft((prev) => ({
      ...prev,
      screens: prev.screens.map((s) => {
        if (s.id !== selectedScreen.id) return s;
        const copy = [...s.questions];
        const [moved] = copy.splice(qIdx, 1);
        copy.splice(targetIdx, 0, moved);
        return { ...s, questions: copy };
      }),
    }));
  };

  const handleUpdateQuestion = (
    qKey: string,
    updater: (q: BuilderQuestion) => BuilderQuestion
  ) => {
    if (!selectedScreen) return;
    updateDraft((prev) => ({
      ...prev,
      screens: prev.screens.map((s) =>
        s.id === selectedScreen.id
          ? {
              ...s,
              questions: s.questions.map((q) => (q.key === qKey ? updater(q) : q)),
            }
          : s
      ),
    }));
  };

  const handleChangeQuestionType = (q: BuilderQuestion, newType: BuilderQuestionType) => {
    handleUpdateQuestion(q.key, (curr) => {
      const updated: BuilderQuestion = { ...curr, type: newType };
      if (newType === 'yes_no') {
        updated.options = ['Não', 'Sim'];
      } else if (newType === 'single' || newType === 'chips') {
        if (!curr.options || curr.options.length < 2 || curr.type === 'yes_no' || curr.type === 'scale_5') {
          updated.options = ['Opção 1', 'Opção 2', 'Opção 3'];
        }
      } else if (newType === 'segmented') {
        if (!curr.options || curr.options.length < 2 || curr.type === 'yes_no' || curr.type === 'scale_5') {
          updated.options = ['Baixo', 'Médio', 'Alto'];
        }
      } else if (newType === 'scale_5') {
        updated.options = ['Muito baixa', 'Baixa', 'Regular', 'Boa', 'Muito boa'];
      } else if (newType === 'upload') {
        updated.options = undefined;
        updated.cta = curr.cta || 'Toque para enviar o arquivo';
      } else if (newType === 'note') {
        updated.options = undefined;
        updated.text = curr.text || curr.label || 'Informação para o paciente.';
      } else {
        updated.options = undefined;
        updated.placeholder = curr.placeholder || 'Escreva aqui';
      }
      return updated;
    });
  };

  const handleDuplicateQuestion = () => {
    if (!selectedScreen || !selectedQuestion) return;
    const copyKey = `${selectedQuestion.key}_copia_${Math.random().toString(36).slice(2, 4)}`;
    const clonedQ: BuilderQuestion = {
      ...JSON.parse(JSON.stringify(selectedQuestion)),
      key: copyKey,
      label: `${selectedQuestion.label || selectedQuestion.text || 'Pergunta'} (cópia)`,
    };

    if (selectedScreen.questions.length < 3) {
      updateDraft((prev) => ({
        ...prev,
        screens: prev.screens.map((s) =>
          s.id === selectedScreen.id
            ? { ...s, questions: [...s.questions, clonedQ] }
            : s
        ),
      }));
      setSelectedQuestionKey(copyKey);
    } else {
      const newScreenId = slugifyKey('tela');
      const newScreen: BuilderScreen = {
        id: newScreenId,
        stage: selectedScreen.stage,
        title: selectedScreen.title ? `${selectedScreen.title} (cont.)` : undefined,
        questions: [clonedQ],
      };
      updateDraft((prev) => {
        const nextScreens = [...prev.screens];
        nextScreens.splice(selectedScreenIndex + 1, 0, newScreen);
        return { ...prev, screens: nextScreens };
      });
      setSelectedScreenId(newScreenId);
      setSelectedQuestionKey(copyKey);
    }
  };

  const handleMoveQuestionToScreen = (targetScreenId: string) => {
    if (!selectedScreen || !selectedQuestion || targetScreenId === selectedScreen.id) {
      setIsMovingQuestion(false);
      return;
    }
    const targetScreen = draft.screens.find((s) => s.id === targetScreenId);
    if (!targetScreen || targetScreen.questions.length >= 3) return;

    const movingQ = selectedQuestion;
    const remaining = selectedScreen.questions.filter((q) => q.key !== movingQ.key);

    updateDraft((prev) => ({
      ...prev,
      screens: prev.screens
        .map((s) => {
          if (s.id === selectedScreen.id) return { ...s, questions: remaining };
          if (s.id === targetScreenId) return { ...s, questions: [...s.questions, movingQ] };
          return s;
        })
        .filter((s) => s.questions.length > 0 || prev.screens.length === 1),
    }));

    setSelectedScreenId(targetScreenId);
    setSelectedQuestionKey(movingQ.key);
    setExpandedStages((prev) => ({ ...prev, [targetScreen.stage]: true }));
    setIsMovingQuestion(false);
  };

  const handleDeleteQuestion = () => {
    if (!selectedScreen || !selectedQuestion) return;
    if (draft.screens.length === 1 && selectedScreen.questions.length <= 1) return;

    const remainingQuestions = selectedScreen.questions.filter(
      (q) => q.key !== selectedQuestion.key
    );

    if (remainingQuestions.length > 0) {
      updateDraft((prev) => ({
        ...prev,
        screens: prev.screens.map((s) =>
          s.id === selectedScreen.id ? { ...s, questions: remainingQuestions } : s
        ),
        rules: prev.rules.filter((r) => r.when.question !== selectedQuestion.key),
      }));
      setSelectedQuestionKey(remainingQuestions[0].key);
    } else {
      const nextScreens = draft.screens.filter((s) => s.id !== selectedScreen.id);
      const fallbackScreen = nextScreens[Math.max(0, selectedScreenIndex - 1)];
      updateDraft((prev) => ({
        ...prev,
        screens: nextScreens,
        rules: prev.rules.filter((r) => r.when.question !== selectedQuestion.key),
      }));
      if (fallbackScreen) {
        setSelectedScreenId(fallbackScreen.id);
        setSelectedQuestionKey(fallbackScreen.questions[0]?.key || '');
      }
    }
  };

  // --- Signal Rule Actions ---
  const handleToggleAttentionSignal = (enabled: boolean) => {
    if (!selectedQuestion) return;
    if (!enabled) {
      updateDraft((prev) => ({
        ...prev,
        rules: prev.rules.filter((r) => r.when.question !== selectedQuestion.key),
      }));
      return;
    }

    const opts = (selectedQuestion.options || []).map(normalizeOpt);
    const defaultWhen: BuilderRule['when'] =
      selectedQuestion.type === 'chips'
        ? { question: selectedQuestion.key, has_any_except: ['Nenhuma'] }
        : selectedQuestion.type === 'yes_no'
        ? { question: selectedQuestion.key, equals: 'Sim' }
        : opts[0]
        ? { question: selectedQuestion.key, equals: opts[0].label }
        : { question: selectedQuestion.key, equals: 'Sim' };

    const newRule: BuilderRule = {
      key: `regra_${selectedQuestion.key}`,
      when: defaultWhen,
      level: 'atencao',
      label: selectedQuestion.label?.replace(/\?$/, '').slice(0, 38) || 'Sinal de atenção',
    };

    updateDraft((prev) => ({
      ...prev,
      rules: [...prev.rules.filter((r) => r.when.question !== selectedQuestion.key), newRule],
    }));
  };

  const handleUpdateAttentionRule = (patch: Partial<BuilderRule>) => {
    if (!selectedQuestion || !activeRule) return;
    updateDraft((prev) => ({
      ...prev,
      rules: prev.rules.map((r) =>
        r.when.question === selectedQuestion.key ? { ...r, ...patch } : r
      ),
    }));
  };

  // --- Publish & Discard ---
  const handleDiscardDraft = () => {
    const reset = cloneFormDefinition(form);
    setDraft(reset);
    setIsDirty(false);
    setPublishNotice(null);
  };

  const handlePublishNewVersion = () => {
    const today = new Date();
    const isoDate = today.toISOString().split('T')[0];
    const brDate = today.toLocaleDateString('pt-BR');
    const published: ClinicFormDefinition = {
      ...cloneFormDefinition(draft),
      version: isoDate,
      publishedAtLabel: brDate,
      approvedByLabel: doctor.name.split(' ').slice(0, 2).join(' '),
      status: 'published',
    };
    setDraft(published);
    setIsDirty(false);
    setPublishNotice(`Versão ${isoDate} publicada com sucesso.`);
    onPublish(published);
  };

  // --- Previous questions for conditional show_if ---
  const previousQuestions = useMemo(() => {
    const list: BuilderQuestion[] = [];
    for (const scr of draft.screens) {
      if (scr.id === selectedScreen?.id) break;
      for (const q of scr.questions) {
        if (q.type === 'yes_no' || q.type === 'single' || q.type === 'segmented' || q.type === 'chips') {
          list.push(q);
        }
      }
    }
    return list;
  }, [draft.screens, selectedScreen?.id]);

  // --- Helper: Check if a screen or question has an active signal rule ---
  const questionHasSignal = (qKey: string) =>
    draft.rules.some((r) => r.when.question === qKey);
  const screenHasSignal = (scr: BuilderScreen) =>
    scr.questions.some((q) => questionHasSignal(q.key));

  // --- Live Phone Preview Doctor Info ---
  const initials = doctor.name
    .split(' ')
    .filter((p) => !p.toLowerCase().startsWith('dr'))
    .map((n) => n[0])
    .slice(0, 2)
    .join('') || 'RZ';

  const isRodrigo = doctor.id === 'doc-rodrigo' || doctor.name.toLowerCase().includes('rodrigo');
  const previewDoctorInfo = {
    display_name: doctor.name,
    logo_path: doctor.logoPath ?? (isRodrigo ? '/brand/dr-rodrigo-branco.svg' : null),
    crm: doctor.crm,
    rqe: doctor.rqe,
  };

  return (
    <div className="min-h-full bg-[#F3F2EE] text-[#172A30] font-dm">
      {/* Top Breadcrumb Bar */}
      <div className="bg-[#FBFBF9] border-b border-[#E0DFDA] px-6 py-3 flex items-center justify-between gap-6">
        <div className="flex items-center gap-2 text-xs font-dm min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[#0F3A45] font-medium hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Configurações · Formulários</span>
          </button>
          <span className="text-[#7F8C91]">/</span>
          <span className="text-[#586870] truncate">{draft.specialty}</span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {doctor.logoPath ? (
            <div className="flex flex-col items-end leading-tight">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#586870] mb-0.5">
                Médico Responsável
              </div>
              <DoctorLogo
                logoPath={doctor.logoPath}
                alt={doctor.name}
                height={32}
                variant="original"
              />
              {formatDoctorRegistration(doctor.crm, doctor.rqe) && (
                <div className="text-[10px] font-medium text-[#586870] mt-0.5">
                  {formatDoctorRegistration(doctor.crm, doctor.rqe)}
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="text-right hidden sm:block leading-tight">
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#586870]">
                  Médico Responsável
                </div>
                <div className="text-xs font-bold text-[#172A30] font-jakarta">
                  {doctor.name}
                </div>
                <div className="text-[11px] text-[#586870]">
                  {doctor.subSpecialty || doctor.specialty}
                  {formatDoctorRegistration(doctor.crm, doctor.rqe)
                    ? ` · ${formatDoctorRegistration(doctor.crm, doctor.rqe)}`
                    : ''}
                </div>
              </div>
              <div className="w-9 h-9 rounded-full bg-[#EBEAE5] border border-[#E0DFDA] flex items-center justify-center text-xs font-bold text-[#172A30] font-jakarta">
                {initials}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Main Content Container */}
      <div className="max-w-[1440px] mx-auto px-5 py-6 space-y-5">
        {/* Form Title & Action Header */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-[26px] leading-tight font-bold text-[#172A30] font-jakarta">
              {draft.title}
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium ${
                isDirty
                  ? 'bg-[#EFECE4] text-[#7A500C]'
                  : 'bg-[#E3E9E5] text-[#2F4E44]'
              }`}
            >
              {isDirty ? (
                <>
                  <span>Rascunho em edição</span>
                  <span aria-hidden="true">·</span>
                  <span>baseado na versão {draft.version}</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Publicada</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">versão {draft.version}</span>
                  {draft.approvedByLabel && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        aprovada pelo {draft.approvedByLabel} em {draft.publishedAtLabel}
                      </span>
                    </>
                  )}
                </>
              )}
            </span>
          </div>

          <p className="text-sm text-[#586870] max-w-2xl leading-relaxed">
            <span className="tabular-nums">{draft.stages.length}</span> etapas ·{' '}
            <span className="tabular-nums">{draft.screens.length}</span> telas. Quem já respondeu
            continua com as perguntas da versão em que respondeu.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={handleDiscardDraft}
              disabled={!isDirty}
              className={`px-3 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                isDirty
                  ? 'text-[#172A30] underline hover:bg-[#EBEAE5] cursor-pointer'
                  : 'text-[#7F8C91] underline cursor-default opacity-60'
              }`}
            >
              Descartar rascunho
            </button>

            <button
              type="button"
              onClick={() => onTestAsPatient(draft)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FBFBF9] border border-[#D4D2CC] text-xs font-bold text-[#172A30] hover:bg-white hover:border-[#0F3A45] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Smartphone className="w-3.5 h-3.5 text-[#0F3A45]" />
              <span>Testar como paciente</span>
            </button>

            <button
              type="button"
              onClick={handlePublishNewVersion}
              className={`px-4 py-2 rounded-lg text-xs font-bold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isDirty
                  ? 'bg-[#0F3A45] hover:bg-[#184E5C]'
                  : 'bg-[#94AAA3] hover:bg-[#7D968E]'
              }`}
            >
              Publicar nova versão
            </button>

            {publishNotice && (
              <span className="text-xs font-medium text-[#3B5C51]">
                ✓ {publishNotice}
              </span>
            )}
          </div>
        </div>

        {/* 3-Column Studio Grid */}
        <div className="grid grid-cols-1 xl:grid-cols-[236px_minmax(0,1fr)_390px] 2xl:grid-cols-[256px_minmax(0,1fr)_390px] gap-5 items-start">
          {/* COLUMN 1: ESTRUTURA */}
          <aside className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between pb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#586870]">
                Estrutura
              </span>
              <span className="text-xs text-[#586870] tabular-nums">
                {draft.screens.length} telas
              </span>
            </div>

            <div className="space-y-1.5">
              {draft.stages.map((stage, stageIdx) => {
                const stageScreens = draft.screens.filter((s) => s.stage === stage.id);
                const isExpanded = !!expandedStages[stage.id];

                return (
                  <div key={stage.id} className="border-t border-[#ECEBE6] pt-2 first:border-t-0 first:pt-0">
                    <button
                      type="button"
                      onClick={() => toggleStage(stage.id)}
                      className="w-full flex items-start justify-between gap-2 text-left py-1 rounded-lg hover:bg-[#F3F2EE]/70 px-1 transition-colors cursor-pointer"
                    >
                      <div className="flex items-start gap-1.5 min-w-0">
                        {isExpanded ? (
                          <ChevronDown className="w-3.5 h-3.5 text-[#586870] mt-1 shrink-0" />
                        ) : (
                          <ChevronRight className="w-3.5 h-3.5 text-[#586870] mt-1 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-[#7F8C91]">
                            Etapa {stageIdx + 1}
                          </div>
                          <div className="text-[13px] font-bold text-[#172A30] leading-snug">
                            {stage.title}
                          </div>
                        </div>
                      </div>
                      <span className="text-[11px] text-[#7F8C91] tabular-nums shrink-0 mt-1">
                        {stageScreens.length} {stageScreens.length === 1 ? 'tela' : 'telas'}
                      </span>
                    </button>

                    {isExpanded && (
                      <div className="mt-1.5 pl-4 space-y-1.5">
                        {stageScreens.map((scr) => {
                          const globalIdx = draft.screens.findIndex((x) => x.id === scr.id) + 1;
                          const isSelected = scr.id === selectedScreen?.id;
                          const label =
                            scr.title || scr.questions[0]?.label || scr.questions[0]?.text || 'Tela';
                          const hasAlert = screenHasSignal(scr);

                          if (isSelected) {
                            return (
                              <div
                                key={scr.id}
                                className="bg-[#F3F2EE] border border-[#D4D2CC] rounded-xl p-2.5 space-y-1.5"
                              >
                                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#172A30]">
                                  <span className="truncate">
                                    Tela {globalIdx} · {label}
                                  </span>
                                </div>
                                <div className="space-y-1">
                                  {scr.questions.map((q, qIdx) => {
                                    const qActive = q.key === selectedQuestion?.key;
                                    const qSignal = questionHasSignal(q.key);
                                    return (
                                      <button
                                        key={q.key}
                                        type="button"
                                        onClick={() => selectScreen(scr, q.key)}
                                        className={`w-full flex items-start justify-between gap-2 text-left px-2 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                                          qActive
                                            ? 'bg-white text-[#172A30] font-semibold shadow-2xs'
                                            : 'text-[#586870] hover:bg-white/60 hover:text-[#172A30]'
                                        }`}
                                      >
                                        <span className="leading-snug line-clamp-2">
                                          <span className="tabular-nums mr-1.5 text-[#7F8C91]">
                                            {qIdx + 1}
                                          </span>
                                          {q.label || q.text}
                                        </span>
                                        {qSignal && (
                                          <span
                                            title="Pergunta com sinal de atenção"
                                            className="w-2 h-2 rounded-full bg-[#A85D2C] shrink-0 mt-1"
                                          />
                                        )}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          }

                          return (
                            <button
                              key={scr.id}
                              type="button"
                              onClick={() => selectScreen(scr)}
                              className="w-full flex items-start justify-between gap-2 text-left px-2 py-1.5 rounded-lg text-xs text-[#586870] hover:bg-[#F3F2EE] hover:text-[#172A30] transition-colors cursor-pointer"
                            >
                              <span className="leading-snug line-clamp-2">
                                <span className="font-medium text-[#7F8C91] mr-1.5 tabular-nums">
                                  Tela {globalIdx}
                                </span>
                                {label}
                              </span>
                              {hasAlert && (
                                <span
                                  title="Contém pergunta com sinal de atenção"
                                  className="w-2 h-2 rounded-full bg-[#A85D2C] shrink-0 mt-1"
                                />
                              )}
                            </button>
                          );
                        })}

                        <button
                          type="button"
                          onClick={() => handleAddScreenToStage(stage.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F3A45] hover:underline px-2 py-1.5 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Adicionar tela</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-[#E0DFDA] space-y-2.5">
              <button
                type="button"
                onClick={handleAddStage}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F3A45] hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Adicionar etapa</span>
              </button>

              <div className="flex items-center gap-2 text-[11px] text-[#586870]">
                <span className="w-2 h-2 rounded-full bg-[#A85D2C] shrink-0" />
                <span>Pergunta com sinal de atenção</span>
              </div>
            </div>
          </aside>

          {/* COLUMN 2: SCREEN & QUESTION EDITOR */}
          <div className="space-y-4 min-w-0">
            {/* Card 1: Screen Editor */}
            {selectedScreen && (
              <section className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#172A30] font-jakarta tabular-nums">
                    Tela {selectedScreenIndex + 1} de {draft.screens.length}
                  </h2>
                  <span className="text-xs text-[#586870]">
                    Etapa {selectedStageIndex + 1} · {selectedStage?.title}
                  </span>
                </div>

                {/* Screen Title */}
                <div>
                  <label className="block text-xs font-bold text-[#172A30] mb-1.5">
                    Título da tela
                  </label>
                  <input
                    type="text"
                    value={selectedScreen.title || ''}
                    placeholder="Opcional quando houver apenas 1 pergunta"
                    onChange={(e) =>
                      handleUpdateScreen(selectedScreen.id, {
                        title: e.target.value || undefined,
                      })
                    }
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D4D2CC] rounded-xl text-sm text-[#172A30] focus:outline-none focus:border-[#0F3A45] transition-colors"
                  />
                  <p className="text-[11px] text-[#586870] mt-1.5">
                    Com uma pergunta só, a própria pergunta vira o título.
                  </p>
                </div>

                {/* Stage Select */}
                <div>
                  <label className="block text-xs font-bold text-[#172A30] mb-1.5">
                    Etapa
                  </label>
                  <select
                    value={selectedScreen.stage}
                    onChange={(e) => {
                      const nextStage = e.target.value;
                      handleUpdateScreen(selectedScreen.id, { stage: nextStage });
                      setExpandedStages((prev) => ({ ...prev, [nextStage]: true }));
                    }}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D4D2CC] rounded-xl text-sm text-[#172A30] focus:outline-none focus:border-[#0F3A45] transition-colors cursor-pointer"
                  >
                    {draft.stages.map((st, idx) => (
                      <option key={st.id} value={st.id}>
                        Etapa {idx + 1} · {st.title}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Questions in this Screen */}
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#172A30]">
                      Perguntas desta tela
                    </span>
                    <span className="text-[11px] text-[#586870] tabular-nums">
                      {selectedScreen.questions.length} de 3 · máximo de 3 por tela
                    </span>
                  </div>

                  <div className="space-y-2">
                    {selectedScreen.questions.map((q, qIdx) => {
                      const isQSelected = q.key === selectedQuestion?.key;
                      const hasSignal = questionHasSignal(q.key);
                      const summary = getOptionSummary(q);

                      return (
                        <div
                          key={q.key}
                          onClick={() => setSelectedQuestionKey(q.key)}
                          className={`flex items-center justify-between gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                            isQSelected
                              ? 'bg-white border-[#0F3A45] ring-1 ring-[#0F3A45]'
                              : 'bg-[#F7F6F2] border-[#E0DFDA] hover:border-[#BDBBB4]'
                          }`}
                        >
                          <div className="flex items-start gap-3 min-w-0">
                            <span
                              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 tabular-nums ${
                                isQSelected
                                  ? 'bg-[#0F3A45] text-white'
                                  : 'bg-[#E5E4DF] text-[#172A30]'
                              }`}
                            >
                              {qIdx + 1}
                            </span>
                            <div className="min-w-0">
                              <div className="text-sm font-semibold text-[#172A30] leading-snug">
                                {q.label || q.text || 'Pergunta sem texto'}
                              </div>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1 text-[11px] text-[#586870]">
                                <span>{summary}</span>
                                {hasSignal && (
                                  <>
                                    <span aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1 font-semibold text-[#7A500C]">
                                      <span className="w-1.5 h-1.5 rounded-full bg-[#A85D2C]" />
                                      <span>Sinal</span>
                                    </span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div
                            className="flex flex-col gap-0.5 shrink-0"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              disabled={qIdx === 0}
                              aria-label="Mover pergunta para cima"
                              onClick={() => handleReorderQuestion(qIdx, -1)}
                              className="p-1 rounded border border-[#E0DFDA] bg-white text-[#586870] hover:text-[#172A30] disabled:opacity-35 cursor-pointer disabled:cursor-default"
                            >
                              <ChevronUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={qIdx === selectedScreen.questions.length - 1}
                              aria-label="Mover pergunta para baixo"
                              onClick={() => handleReorderQuestion(qIdx, 1)}
                              className="p-1 rounded border border-[#E0DFDA] bg-white text-[#586870] hover:text-[#172A30] disabled:opacity-35 cursor-pointer disabled:cursor-default"
                            >
                              <ChevronDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    disabled={selectedScreen.questions.length >= 3}
                    onClick={handleAddQuestionToScreen}
                    className="w-full py-2.5 px-4 rounded-xl border border-dashed border-[#BDBBB4] text-xs font-semibold text-[#172A30] hover:bg-white hover:border-[#0F3A45] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {selectedScreen.questions.length >= 3
                        ? 'Limite de 3 perguntas nesta tela'
                        : 'Adicionar pergunta'}
                    </span>
                  </button>
                </div>
              </section>
            )}

            {/* Card 2: Selected Question Editor */}
            {selectedQuestion && (
              <section className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-5 space-y-5">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#172A30] font-jakarta">
                    Pergunta {selectedQuestionIndex + 1}
                  </h3>
                  <span className="text-xs text-[#7F8C91] font-mono">
                    Chave interna: {selectedQuestion.key}
                  </span>
                </div>

                {/* Question Text */}
                <div>
                  <label className="block text-xs font-bold text-[#172A30] mb-1.5">
                    Texto da pergunta
                  </label>
                  <textarea
                    rows={2}
                    value={
                      selectedQuestion.type === 'note'
                        ? selectedQuestion.text || ''
                        : selectedQuestion.label || ''
                    }
                    onChange={(e) => {
                      const val = e.target.value;
                      handleUpdateQuestion(selectedQuestion.key, (curr) =>
                        curr.type === 'note' ? { ...curr, text: val } : { ...curr, label: val }
                      );
                    }}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D4D2CC] rounded-xl text-sm text-[#172A30] focus:outline-none focus:border-[#0F3A45] resize-y"
                  />
                </div>

                {/* Help Text */}
                {selectedQuestion.type !== 'note' && (
                  <div>
                    <label className="block text-xs font-bold text-[#172A30] mb-1.5">
                      Texto de ajuda <span className="font-normal text-[#7F8C91]">(opcional)</span>
                    </label>
                    <input
                      type="text"
                      value={selectedQuestion.help || ''}
                      placeholder="Aparece em cinza, logo abaixo da pergunta"
                      onChange={(e) =>
                        handleUpdateQuestion(selectedQuestion.key, (curr) => ({
                          ...curr,
                          help: e.target.value || undefined,
                        }))
                      }
                      className="w-full px-3.5 py-2.5 bg-white border border-[#D4D2CC] rounded-xl text-sm text-[#172A30] placeholder-[#7F8C91] focus:outline-none focus:border-[#0F3A45]"
                    />
                  </div>
                )}

                {/* Answer Type */}
                <div>
                  <label className="block text-xs font-bold text-[#172A30] mb-1.5">
                    Tipo de resposta
                  </label>
                  <select
                    value={selectedQuestion.type}
                    onChange={(e) =>
                      handleChangeQuestionType(
                        selectedQuestion,
                        e.target.value as BuilderQuestionType
                      )
                    }
                    className="w-full px-3.5 py-2.5 bg-white border border-[#D4D2CC] rounded-xl text-sm text-[#172A30] focus:outline-none focus:border-[#0F3A45] cursor-pointer"
                  >
                    {(Object.keys(QUESTION_TYPE_LABELS) as BuilderQuestionType[]).map((typeKey) => (
                      <option key={typeKey} value={typeKey}>
                        {QUESTION_TYPE_LABELS[typeKey]}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Dynamic Opções Editor */}
                {selectedQuestion.type === 'yes_no' && (() => {
                  const opts = (selectedQuestion.options || ['Não', 'Sim']).map(normalizeOpt);
                  const simOpt = opts.find((o) => o.label === 'Sim') || { label: 'Sim' };
                  const hasDetail = !!simOpt.details;

                  const toggleSimDetail = (enable: boolean) => {
                    handleUpdateQuestion(selectedQuestion.key, (curr) => {
                      const currentOpts = (curr.options || ['Não', 'Sim']).map(normalizeOpt);
                      const nextOpts = currentOpts.map((o) => {
                        if (o.label !== 'Sim') return o;
                        if (!enable) return { label: 'Sim' };
                        return {
                          label: 'Sim',
                          details: {
                            key: `${curr.key}_qual`,
                            type: 'text' as const,
                            label: 'Qual?',
                            placeholder: 'Descreva aqui',
                          },
                        };
                      });
                      return { ...curr, options: nextOpts };
                    });
                  };

                  return (
                    <div className="space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30]">Opções</label>
                      <div className="bg-white border border-[#E0DFDA] rounded-xl divide-y divide-[#ECEBE6]">
                        <div className="flex items-center justify-between px-3.5 py-2.5 text-sm">
                          <span className="font-semibold text-[#172A30]">Não</span>
                          <span className="text-xs text-[#7F8C91]">Sem pergunta de detalhe</span>
                        </div>
                        <div className="px-3.5 py-2.5 space-y-2.5">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="font-semibold text-[#172A30]">Sim</span>
                            <div className="flex items-center gap-2.5">
                              <span className="text-xs text-[#586870]">Abre pergunta de detalhe</span>
                              <button
                                type="button"
                                role="switch"
                                aria-checked={hasDetail}
                                onClick={() => toggleSimDetail(!hasDetail)}
                                className={`w-10 h-5.5 rounded-full transition-colors relative cursor-pointer ${
                                  hasDetail ? 'bg-[#0F3A45]' : 'bg-[#BDBBB4]'
                                }`}
                              >
                                <span
                                  className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                                    hasDetail ? 'left-5' : 'left-0.5'
                                  }`}
                                />
                              </button>
                            </div>
                          </div>

                          {hasDetail && simOpt.details && (
                            <div className="bg-[#F3F2EE] rounded-lg p-3 space-y-2">
                              <label className="block text-[11px] font-bold text-[#586870]">
                                Pergunta de detalhe ao marcar “Sim”
                              </label>
                              <input
                                type="text"
                                value={simOpt.details.label}
                                onChange={(e) => {
                                  const labelVal = e.target.value;
                                  handleUpdateQuestion(selectedQuestion.key, (curr) => ({
                                    ...curr,
                                    options: (curr.options || ['Não', 'Sim']).map((o) => {
                                      const n = normalizeOpt(o);
                                      if (n.label !== 'Sim' || !n.details) return o;
                                      return { ...n, details: { ...n.details, label: labelVal } };
                                    }),
                                  }));
                                }}
                                placeholder="Ex.: Qual?"
                                className="w-full px-3 py-1.5 bg-white border border-[#D4D2CC] rounded-lg text-xs text-[#172A30]"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                      <p className="text-[11px] text-[#7F8C91]">
                        Ordem fixa: Não | Sim em todas as perguntas binárias.
                      </p>
                    </div>
                  );
                })()}

                {(selectedQuestion.type === 'single' ||
                  selectedQuestion.type === 'chips' ||
                  selectedQuestion.type === 'segmented') && (() => {
                  const opts = (selectedQuestion.options || []).map(normalizeOpt);

                  const updateOptionAt = (idx: number, patch: Partial<BuilderQuestionOption>) => {
                    handleUpdateQuestion(selectedQuestion.key, (curr) => {
                      const next = (curr.options || []).map(normalizeOpt);
                      next[idx] = { ...next[idx], ...patch };
                      return { ...curr, options: next };
                    });
                  };

                  const removeOptionAt = (idx: number) => {
                    handleUpdateQuestion(selectedQuestion.key, (curr) => {
                      const next = (curr.options || []).map(normalizeOpt);
                      next.splice(idx, 1);
                      return { ...curr, options: next };
                    });
                  };

                  const addOption = () => {
                    handleUpdateQuestion(selectedQuestion.key, (curr) => {
                      const next = (curr.options || []).map(normalizeOpt);
                      next.push({ label: `Nova opção ${next.length + 1}` });
                      return { ...curr, options: next };
                    });
                  };

                  return (
                    <div className="space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30]">Opções</label>
                      <div className="space-y-2">
                        {opts.map((opt, idx) => (
                          <div
                            key={idx}
                            className="bg-white border border-[#E0DFDA] rounded-xl p-2.5 space-y-2"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={opt.label}
                                onChange={(e) => updateOptionAt(idx, { label: e.target.value })}
                                className="flex-1 px-2.5 py-1.5 bg-[#FBFBF9] border border-[#D4D2CC] rounded-lg text-xs text-[#172A30] focus:outline-none focus:border-[#0F3A45]"
                              />
                              {selectedQuestion.type !== 'segmented' && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateOptionAt(idx, {
                                      details: opt.details
                                        ? undefined
                                        : {
                                            key: `${selectedQuestion.key}_det_${idx}`,
                                            type: 'text',
                                            label: 'Qual?',
                                          },
                                    })
                                  }
                                  className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                                    opt.details
                                      ? 'bg-[#0F3A45] text-white border-[#0F3A45]'
                                      : 'bg-[#F3F2EE] text-[#586870] border-[#E0DFDA] hover:text-[#172A30]'
                                  }`}
                                >
                                  + Detalhe
                                </button>
                              )}
                              {selectedQuestion.type === 'chips' && (
                                <button
                                  type="button"
                                  onClick={() => updateOptionAt(idx, { exclusive: !opt.exclusive })}
                                  className={`px-2 py-1 rounded-lg text-[11px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                                    opt.exclusive
                                      ? 'bg-[#7A500C] text-white border-[#7A500C]'
                                      : 'bg-[#F3F2EE] text-[#586870] border-[#E0DFDA] hover:text-[#172A30]'
                                  }`}
                                  title="Desmarca as outras opções quando selecionada"
                                >
                                  Exclusiva
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={opts.length <= 2}
                                onClick={() => removeOptionAt(idx)}
                                aria-label="Remover opção"
                                className="p-1.5 text-[#7F8C91] hover:text-[#A3302B] disabled:opacity-30 cursor-pointer disabled:cursor-default"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {opt.details && (
                              <div className="flex items-center gap-2 pl-2">
                                <span className="text-[11px] text-[#586870] shrink-0">
                                  Pergunta de detalhe:
                                </span>
                                <input
                                  type="text"
                                  value={opt.details.label}
                                  onChange={(e) =>
                                    updateOptionAt(idx, {
                                      details: { ...opt.details!, label: e.target.value },
                                    })
                                  }
                                  className="flex-1 px-2.5 py-1 bg-[#F3F2EE] border border-[#D4D2CC] rounded-lg text-xs text-[#172A30]"
                                />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                      <button
                        type="button"
                        onClick={addOption}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3A45] hover:underline cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Adicionar opção</span>
                      </button>
                    </div>
                  );
                })()}

                {selectedQuestion.type === 'scale_5' && (() => {
                  const labels = (selectedQuestion.options || [
                    'Muito baixa',
                    'Baixa',
                    'Regular',
                    'Boa',
                    'Muito boa',
                  ]) as string[];

                  return (
                    <div className="space-y-2">
                      <label className="block text-xs font-bold text-[#172A30]">
                        Rótulos da escala (1 a 5)
                      </label>
                      <div className="grid grid-cols-5 gap-2">
                        {labels.map((lbl, idx) => (
                          <div key={idx} className="space-y-1">
                            <span className="block text-[10px] font-bold text-[#586870] text-center tabular-nums">
                              {idx + 1}
                            </span>
                            <input
                              type="text"
                              value={lbl}
                              onChange={(e) => {
                                const val = e.target.value;
                                handleUpdateQuestion(selectedQuestion.key, (curr) => {
                                  const next = [...((curr.options as string[]) || labels)];
                                  next[idx] = val;
                                  return { ...curr, options: next };
                                });
                              }}
                              className="w-full px-2 py-1.5 bg-white border border-[#D4D2CC] rounded-lg text-xs text-center text-[#172A30]"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {(selectedQuestion.type === 'text' ||
                  selectedQuestion.type === 'textarea' ||
                  selectedQuestion.type === 'date_text' ||
                  selectedQuestion.type === 'phone' ||
                  selectedQuestion.type === 'city_uf') && (
                  <div>
                    <label className="block text-xs font-bold text-[#172A30] mb-1.5">
                      Exemplo dentro do campo (placeholder)
                    </label>
                    <input
                      type="text"
                      value={selectedQuestion.placeholder || ''}
                      placeholder="Ex.: Escreva do seu jeito"
                      onChange={(e) =>
                        handleUpdateQuestion(selectedQuestion.key, (curr) => ({
                          ...curr,
                          placeholder: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-white border border-[#D4D2CC] rounded-xl text-xs text-[#172A30]"
                    />
                  </div>
                )}

                {selectedQuestion.type === 'upload' && (
                  <div>
                    <label className="block text-xs font-bold text-[#172A30] mb-1.5">
                      Texto do botão de envio
                    </label>
                    <input
                      type="text"
                      value={selectedQuestion.cta || ''}
                      placeholder="Ex.: Toque para enviar os exames"
                      onChange={(e) =>
                        handleUpdateQuestion(selectedQuestion.key, (curr) => ({
                          ...curr,
                          cta: e.target.value,
                        }))
                      }
                      className="w-full px-3.5 py-2 bg-white border border-[#D4D2CC] rounded-xl text-xs text-[#172A30]"
                    />
                  </div>
                )}

                {/* Comportamento */}
                <div className="pt-3 border-t border-[#ECEBE6] space-y-4">
                  <div className="text-xs font-bold text-[#172A30]">Comportamento</div>

                  {/* Obrigatória */}
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-[#172A30]">Obrigatória</div>
                      <p className="text-xs text-[#586870] mt-0.5">
                        Só quando o médico pedir. Sem resposta, o paciente não avança.
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={!selectedQuestion.optional}
                      onClick={() =>
                        handleUpdateQuestion(selectedQuestion.key, (curr) => ({
                          ...curr,
                          optional: !curr.optional,
                        }))
                      }
                      className={`w-10 h-5.5 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                        !selectedQuestion.optional ? 'bg-[#0F3A45]' : 'bg-[#BDBBB4]'
                      }`}
                    >
                      <span
                        className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                          !selectedQuestion.optional ? 'left-5' : 'left-0.5'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Mostrar esta pergunta */}
                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-[#172A30]">
                      Mostrar esta pergunta
                    </label>
                    <select
                      value={selectedQuestion.show_if ? 'conditional' : 'always'}
                      onChange={(e) => {
                        if (e.target.value === 'always') {
                          handleUpdateQuestion(selectedQuestion.key, (curr) => ({
                            ...curr,
                            show_if: undefined,
                          }));
                        } else if (previousQuestions[0]) {
                          const firstPrev = previousQuestions[0];
                          const firstOpt =
                            (firstPrev.options || []).map(normalizeOpt)[0]?.label || 'Sim';
                          handleUpdateQuestion(selectedQuestion.key, (curr) => ({
                            ...curr,
                            show_if: { question: firstPrev.key, equals: firstOpt },
                          }));
                        }
                      }}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#D4D2CC] rounded-xl text-sm text-[#172A30] focus:outline-none focus:border-[#0F3A45] cursor-pointer"
                    >
                      <option value="always">Sempre</option>
                      <option value="conditional" disabled={previousQuestions.length === 0}>
                        Condicional (depende de resposta anterior)
                      </option>
                    </select>

                    {selectedQuestion.show_if && (
                      <div className="bg-[#F3F2EE] rounded-xl p-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-[11px] font-bold text-[#586870] mb-1">
                            Quando a pergunta
                          </label>
                          <select
                            value={selectedQuestion.show_if.question}
                            onChange={(e) =>
                              handleUpdateQuestion(selectedQuestion.key, (curr) => ({
                                ...curr,
                                show_if: {
                                  question: e.target.value,
                                  equals: curr.show_if?.equals || 'Sim',
                                },
                              }))
                            }
                            className="w-full px-2.5 py-1.5 bg-white border border-[#D4D2CC] rounded-lg text-xs text-[#172A30]"
                          >
                            {previousQuestions.map((pq) => (
                              <option key={pq.key} value={pq.key}>
                                {pq.label || pq.key}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-[11px] font-bold text-[#586870] mb-1">
                            For igual a
                          </label>
                          <input
                            type="text"
                            value={selectedQuestion.show_if.equals}
                            onChange={(e) =>
                              handleUpdateQuestion(selectedQuestion.key, (curr) => ({
                                ...curr,
                                show_if: {
                                  question: curr.show_if?.question || '',
                                  equals: e.target.value,
                                },
                              }))
                            }
                            className="w-full px-2.5 py-1.5 bg-white border border-[#D4D2CC] rounded-lg text-xs text-[#172A30]"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Sinal de atenção na ficha */}
                  <div className="space-y-3 pt-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold text-[#172A30]">
                          Sinal de atenção na ficha
                        </div>
                        <p className="text-xs text-[#586870] mt-0.5">
                          Marca a resposta para o médico. Não é diagnóstico.
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={!!activeRule}
                        onClick={() => handleToggleAttentionSignal(!activeRule)}
                        className={`w-10 h-5.5 rounded-full transition-colors relative shrink-0 cursor-pointer ${
                          activeRule ? 'bg-[#0F3A45]' : 'bg-[#BDBBB4]'
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 w-4.5 h-4.5 rounded-full bg-white transition-transform ${
                            activeRule ? 'left-5' : 'left-0.5'
                          }`}
                        />
                      </button>
                    </div>

                    {activeRule && (
                      <div className="bg-[#F4F1EC] border border-[#E6E1D8] rounded-xl p-4 space-y-3">
                        <div>
                          <label className="block text-xs font-medium text-[#586870] mb-1.5">
                            Quando a resposta for
                          </label>
                          {selectedQuestion.type === 'chips' ? (
                            <select
                              value={
                                activeRule.when.has_any_except
                                  ? '__any_except__'
                                  : activeRule.when.equals || ''
                              }
                              onChange={(e) => {
                                const val = e.target.value;
                                if (val === '__any_except__') {
                                  handleUpdateAttentionRule({
                                    when: {
                                      question: selectedQuestion.key,
                                      has_any_except: ['Nenhuma', 'Não sei'],
                                    },
                                  });
                                } else {
                                  handleUpdateAttentionRule({
                                    when: { question: selectedQuestion.key, equals: val },
                                  });
                                }
                              }}
                              className="w-full px-3 py-2 bg-white border border-[#D4D2CC] rounded-xl text-sm text-[#172A30] cursor-pointer"
                            >
                              <option value="__any_except__">
                                Qualquer opção marcada (exceto &ldquo;Nenhuma&rdquo;)
                              </option>
                              {(selectedQuestion.options || []).map(normalizeOpt).map((o) => (
                                <option key={o.label} value={o.label}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                          ) : selectedQuestion.options && selectedQuestion.options.length > 0 ? (
                            <select
                              value={activeRule.when.equals || ''}
                              onChange={(e) =>
                                handleUpdateAttentionRule({
                                  when: {
                                    question: selectedQuestion.key,
                                    equals: e.target.value,
                                  },
                                })
                              }
                              className="w-full px-3 py-2 bg-white border border-[#D4D2CC] rounded-xl text-sm text-[#172A30] cursor-pointer"
                            >
                              {selectedQuestion.options.map(normalizeOpt).map((o) => (
                                <option key={o.label} value={o.label}>
                                  {o.label}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <input
                              type="text"
                              value={activeRule.when.equals || ''}
                              onChange={(e) =>
                                handleUpdateAttentionRule({
                                  when: {
                                    question: selectedQuestion.key,
                                    equals: e.target.value,
                                  },
                                })
                              }
                              placeholder="Valor que dispara o sinal"
                              className="w-full px-3 py-2 bg-white border border-[#D4D2CC] rounded-xl text-sm text-[#172A30]"
                            />
                          )}
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-[#586870] mb-1.5">
                            Nome no painel
                          </label>
                          <input
                            type="text"
                            value={activeRule.label}
                            onChange={(e) =>
                              handleUpdateAttentionRule({ label: e.target.value })
                            }
                            placeholder="Ex.: Cirurgia ou internação"
                            className="w-full px-3 py-2 bg-white border border-[#D4D2CC] rounded-xl text-sm text-[#172A30]"
                          />
                        </div>

                        <div className="pt-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="text-[#586870]">Na ficha:</span>
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#7A500C]">
                              <span className="w-2 h-2 rounded-full bg-[#A85D2C]" />
                              <span>Atenção</span>
                            </span>
                            <span className="font-semibold text-[#172A30]">
                              {activeRule.label || 'Sinal sem nome'}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#7F8C91]">
                            {activeRule.approvedAt
                              ? `Regra aprovada em ${activeRule.approvedAt}.`
                              : 'Regra em rascunho · ativa ao publicar.'}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Question Footer Actions */}
                <div className="pt-3 border-t border-[#ECEBE6] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleDuplicateQuestion}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D4D2CC] text-xs font-semibold text-[#172A30] hover:border-[#0F3A45] transition-colors cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5 text-[#586870]" />
                        <span>Duplicar</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsMovingQuestion((v) => !v)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#D4D2CC] text-xs font-semibold text-[#172A30] hover:border-[#0F3A45] transition-colors cursor-pointer"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5 text-[#586870]" />
                        <span>Mover para outra tela</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={
                        draft.screens.length === 1 &&
                        (selectedScreen?.questions.length || 0) <= 1
                      }
                      onClick={handleDeleteQuestion}
                      className="text-xs font-semibold text-[#A3302B] hover:underline cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Excluir pergunta
                    </button>
                  </div>

                  {isMovingQuestion && (
                    <div className="bg-[#F3F2EE] border border-[#D4D2CC] rounded-xl p-3 flex items-center gap-2">
                      <span className="text-xs font-medium text-[#586870] shrink-0">
                        Mover para:
                      </span>
                      <select
                        defaultValue=""
                        onChange={(e) => {
                          if (e.target.value) handleMoveQuestionToScreen(e.target.value);
                        }}
                        className="flex-1 px-2.5 py-1.5 bg-white border border-[#D4D2CC] rounded-lg text-xs text-[#172A30] cursor-pointer"
                      >
                        <option value="" disabled>
                          Selecione a tela de destino (com vaga)...
                        </option>
                        {draft.screens.map((scr, idx) => {
                          const disabled =
                            scr.id === selectedScreen?.id || scr.questions.length >= 3;
                          const label =
                            scr.title || scr.questions[0]?.label || 'Tela';
                          return (
                            <option key={scr.id} value={scr.id} disabled={disabled}>
                              Tela {idx + 1} · {label} ({scr.questions.length}/3)
                            </option>
                          );
                        })}
                      </select>
                    </div>
                  )}
                </div>
              </section>
            )}
          </div>

          {/* COLUMN 3: LIVE PHONE PREVIEW ("COMO O PACIENTE VÊ") */}
          <aside className="xl:sticky xl:top-5 space-y-2.5 w-full xl:w-[390px]">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#586870]">
                Como o paciente vê
              </div>
              <p className="text-xs text-[#586870] mt-0.5">
                Tamanho real mobile (390 px).{' '}
                {selectedQuestion?.type === 'yes_no'
                  ? 'Toque em Sim para ver a pergunta de detalhe.'
                  : 'Toque nas opções abaixo para testar esta tela.'}
              </p>
            </div>

            {/* Real Mobile Frame (390px) */}
            <div className="w-[390px] max-w-full h-[min(780px,calc(100vh-140px))] rounded-[32px] border-[4px] border-[#172A30] bg-[#F3F2EE] shadow-md overflow-hidden flex flex-col">
              <div className="flex-1 overflow-y-auto">
                <FormRenderer
                  formConfig={draft as any}
                  doctor={previewDoctorInfo}
                  invitationId="editor-preview"
                  initialAnswers={{}}
                  initialScreen={Math.max(0, selectedScreenIndex)}
                  externalScreenIndex={Math.max(0, selectedScreenIndex)}
                  onScreenChange={(idx) => {
                    const scr = draft.screens[idx];
                    if (scr) selectScreen(scr);
                  }}
                  isEmbeddedPreview
                  onSaveDraft={async () => {}}
                  onComplete={async () => {
                    onTestAsPatient(draft);
                  }}
                />
              </div>
            </div>

            <p className="text-[11px] text-[#586870] leading-relaxed">
              Padrão O Meu Paciente · Petróleo #0F3A45 e Barro #7B4A37 em escala mobile real (390 px).
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
};
