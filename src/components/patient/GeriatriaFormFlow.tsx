import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  Camera,
  Upload,
  Check,
  Smartphone,
  Monitor,
  RotateCcw,
  Sparkles,
  Loader2,
  FileCheck,
  AlertCircle,
  ShieldCheck,
  FileText,
  User,
  Heart,
  Pill,
  Brain,
  Utensils,
  Footprints,
  Activity,
  Calendar,
  Eye,
  CheckCircle2,
  Lock,
  Plus
} from 'lucide-react';
import { Doctor } from '../../types/patient';
import { DoctorBrandHeader, getDoctorTheme } from './DoctorBrandHeader';

interface GeriatriaFormFlowProps {
  doctor: Doctor;
  onClose: () => void;
  onSubmitSuccess: (data: any) => void;
}

// 11 Seções oficiais do Formulário de Geriatria — Dr. Rodrigo Ziliotto
const ETAPAS_GERIATRIA = [
  { id: 1, title: 'Dados do paciente', short: 'Identificação', icon: User },
  { id: 2, title: 'Motivo da consulta', short: 'Motivo', icon: FileText },
  { id: 3, title: 'Histórico de saúde', short: 'Histórico', icon: Heart },
  { id: 4, title: 'Medicamentos', short: 'Medicamentos', icon: Pill },
  { id: 5, title: 'Memória, humor e sono', short: 'Cognição', icon: Brain },
  { id: 6, title: 'Alimentação, peso e intestino', short: 'Nutrição', icon: Utensils },
  { id: 7, title: 'Mobilidade e força', short: 'Mobilidade', icon: Footprints },
  { id: 8, title: 'Independência', short: 'AVDs', icon: Activity },
  { id: 9, title: 'Hábitos', short: 'Hábitos', icon: Sparkles },
  { id: 10, title: 'Exames', short: 'Exames', icon: FileCheck },
  { id: 11, title: 'Observações e envio', short: 'Envio', icon: ShieldCheck },
];

const DOENCAS_GERIATRICAS = [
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
  'Outras',
];

const INTESTINO_OPCOES = [
  'Funciona bem, quase todos os dias',
  'Preso / constipação',
  'Diarreia com frequência',
  'Alterna entre preso e solto',
  'Inchaço ou gases com frequência',
  'Usa laxante com frequência',
  'Perda de controle / escapes',
];

const AUXILIO_CAMINHAR_OPCOES = [
  'Não',
  'Bengala',
  'Andador',
  'Cadeira de rodas',
  'Outro',
];

const INDEPENDENCIA_OPCOES = [
  'Não precisa de ajuda',
  'Banho ou vestir-se',
  'Alimentação',
  'Higiene ou uso do banheiro',
  'Organizar ou tomar medicamentos',
  'Cuidar das finanças',
  'Fazer compras',
  'Sair de casa',
  'Outras',
];

export const GeriatriaFormFlow: React.FC<GeriatriaFormFlowProps> = ({
  doctor,
  onClose,
  onSubmitSuccess,
}) => {
  const [viewportMode, setViewportMode] = useState<'phone' | 'desktop'>('phone');
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [lgpdAceite, setLgpdAceite] = useState<boolean>(false);
  const [lgpdError, setLgpdError] = useState<boolean>(false);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const examFileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [currentStep]);

  // Form states - Abre VAZIO por padrão
  // 1. Dados do paciente
  const [nome, setNome] = useState('');
  const [nascimento, setNascimento] = useState('');
  const [quemPreenche, setQuemPreenche] = useState<'O próprio paciente' | 'Familiar ou acompanhante' | 'Cuidador' | ''>('');
  const [acompanhanteParentesco, setAcompanhanteParentesco] = useState('');

  // 2. Motivo da consulta
  const [motivoConsulta, setMotivoConsulta] = useState('');
  const [tempoQueixa, setTempoQueixa] = useState('');
  const [preocupacaoPrincipal, setPreocupacaoPrincipal] = useState('');

  // 3. Histórico de saúde
  const [doencas, setDoencas] = useState<string[]>([]);
  const [doencasOutras, setDoencasOutras] = useState('');
  const [alergiaMedicamento, setAlergiaMedicamento] = useState<'Não' | 'Sim' | ''>('');
  const [alergiaMedicamentoQual, setAlergiaMedicamentoQual] = useState('');
  const [cirurgiaInternacao, setCirurgiaInternacao] = useState<'Não' | 'Sim' | ''>('');
  const [cirurgiaInternacaoQual, setCirurgiaInternacaoQual] = useState('');

  // 4. Medicamentos
  const [medicamentosLista, setMedicamentosLista] = useState('');
  const [quemAdministra, setQuemAdministra] = useState<'Paciente' | 'Familiar' | 'Cuidador' | ''>('');
  const [fotosReceitas, setFotosReceitas] = useState<string[]>([]);

  // 5. Memória, humor e sono
  const [memoriaPiora, setMemoriaPiora] = useState<'Não' | 'Sim' | ''>('');
  const [mudancaHumor, setMudancaHumor] = useState<'Não' | 'Sim' | ''>('');
  const [sono, setSono] = useState<'Bom' | 'Regular' | 'Ruim' | ''>('');

  // 6. Alimentação, peso e intestino
  const [apetite, setApetite] = useState<'Normal' | 'Reduzido' | 'Aumentado' | ''>('');
  const [perdaPeso, setPerdaPeso] = useState<'Não' | 'Sim' | ''>('');
  const [reducaoAlimentar, setReducaoAlimentar] = useState<'Não' | 'Sim' | ''>('');
  const [dificuldadeEngolir, setDificuldadeEngolir] = useState<'Não' | 'Sim' | ''>('');
  const [intestino, setIntestino] = useState<string[]>([]);

  // 7. Mobilidade e força
  const [caminhaSemAuxilio, setCaminhaSemAuxilio] = useState<'Sim' | 'Não' | ''>('');
  const [auxilioCaminhar, setAuxilioCaminhar] = useState<'Não' | 'Bengala' | 'Andador' | 'Cadeira de rodas' | 'Outro' | ''>('');
  const [auxilioCaminharOutro, setAuxilioCaminharOutro] = useState('');
  const [queda12Meses, setQueda12Meses] = useState<'Não' | 'Sim' | ''>('');
  const [dificuldadeLevantar, setDificuldadeLevantar] = useState<'Não' | 'Sim' | ''>('');

  // 8. Independência
  const [independencia, setIndependencia] = useState<string[]>([]);
  const [independenciaOutras, setIndependenciaOutras] = useState('');

  // 9. Hábitos
  const [fumo, setFumo] = useState<'Nunca fumou' | 'Fuma atualmente' | 'Já fumou, mas parou' | ''>('');
  const [alcool, setAlcool] = useState<'Não' | 'Sim' | ''>('');
  const [atividadeFisica, setAtividadeFisica] = useState<string>('');

  // 10. Exames
  const [possuiExames, setPossuiExames] = useState<'Sim' | 'Não' | ''>('');
  const [examesArquivos, setExamesArquivos] = useState<string[]>([]);

  // 11. Observações
  const [observacoes, setObservacoes] = useState('');

  // Validação não-bloqueante de data de nascimento
  const isBirthDateInvalid = () => {
    if (!nascimento.trim()) return false;
    const parts = nascimento.split('/');
    if (parts.length !== 3) return true;
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10);
    const year = parseInt(parts[2], 10);
    const currentYear = new Date().getFullYear();
    if (isNaN(day) || isNaN(month) || isNaN(year)) return true;
    if (day < 1 || day > 31 || month < 1 || month > 12) return true;
    if (year < 1900 || year > currentYear) return true;
    return false;
  };

  const handlePreencherDemonstracao = () => {
    setNome('Darcy Ferreira de Oliveira');
    setNascimento('18/05/1948');
    setQuemPreenche('Familiar ou acompanhante');
    setAcompanhanteParentesco('Maria Silva — filha');
    setMotivoConsulta('Esquecimento recente no dia a dia, perda de apetite e peso nos últimos 4 meses.');
    setTempoQueixa('Aproximadamente 6 meses');
    setPreocupacaoPrincipal('Mora sozinho meio período e tem esquecido o fogão aceso.');
    setDoencas(['Hipertensão', 'Osteoporose', 'Demência ou alteração de memória']);
    setAlergiaMedicamento('Sim');
    setAlergiaMedicamentoQual('Dipirona (urticária e inchaço)');
    setCirurgiaInternacao('Sim');
    setCirurgiaInternacaoQual('Cirurgia de catarata no olho direito (março/2026)');
    setMedicamentosLista('Losartana 50mg (1x ao dia pela manhã)\nAmlodipino 5mg (1x ao dia pela manhã)\nCarbonato de Cálcio 500mg + Vitamina D 400UI (1x ao dia com almoço)\nSertralina 25mg (1x ao dia pela manhã)');
    setQuemAdministra('Familiar');
    setFotosReceitas(['receita_medica_atualizada_2026.pdf']);
    setMemoriaPiora('Sim');
    setMudancaHumor('Sim');
    setSono('Ruim');
    setApetite('Reduzido');
    setPerdaPeso('Sim');
    setReducaoAlimentar('Sim');
    setDificuldadeEngolir('Sim');
    setIntestino(['Preso / constipação', 'Inchaço ou gases com frequência']);
    setCaminhaSemAuxilio('Não');
    setAuxilioCaminhar('Bengala');
    setQueda12Meses('Sim');
    setDificuldadeLevantar('Sim');
    setIndependencia(['Organizar ou tomar medicamentos', 'Cuidar das finanças', 'Fazer compras', 'Sair de casa']);
    setIndependenciaOutras('Preparar refeições quentes sozinho');
    setFumo('Já fumou, mas parou');
    setPossuiExames('Sim');
    setExamesArquivos(['hemograma_creatinina_tsh_setembro2026.pdf']);
    setObservacoes('Gostaria de orientações sobre como organizar a casa com segurança.');
    setLgpdAceite(true);
    setLgpdError(false);
  };

  // Helper functions for toggles
  const toggleDoenca = (item: string) => {
    if (doencas.includes(item)) {
      setDoencas(doencas.filter((d) => d !== item));
    } else {
      setDoencas([...doencas, item]);
    }
  };

  const toggleIntestino = (item: string) => {
    if (item === 'Funciona bem, quase todos os dias') {
      setIntestino([item]);
      return;
    }
    const cleaned = intestino.filter((i) => i !== 'Funciona bem, quase todos os dias');
    if (cleaned.includes(item)) {
      setIntestino(cleaned.filter((i) => i !== item));
    } else {
      setIntestino([...cleaned, item]);
    }
  };

  const toggleIndependencia = (item: string) => {
    if (item === 'Não precisa de ajuda') {
      setIndependencia([item]);
      return;
    }
    const cleaned = independencia.filter((i) => i !== 'Não precisa de ajuda');
    if (cleaned.includes(item)) {
      setIndependencia(cleaned.filter((i) => i !== item));
    } else {
      setIndependencia([...cleaned, item]);
    }
  };

  // Upload simulation
  const handleUploadReceita = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const newFile = e.target.files[0].name;
      setFotosReceitas((prev) => [...prev, newFile]);
    }
  };

  const handleUploadExam = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const newFile = e.target.files[0].name;
      setExamesArquivos((prev) => [...prev, newFile]);
    }
  };

  // Step transitions
  const handleNext = () => {
    if (currentStep === 11) {
      if (!lgpdAceite) {
        setLgpdError(true);
        return;
      }
      setLgpdError(false);
      setIsSubmitting(true);
      setTimeout(() => {
        setIsSubmitting(false);
        setIsSubmitted(true);
      }, 1000);
    } else {
      setCurrentStep((prev) => Math.min(prev + 1, 11));
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  // Calculate clinical alerts based on geriatric answers (Nível único Atenção)
  const generateAlerts = () => {
    const alerts: Array<{
      id: string;
      title: string;
      description: string;
      questionOrigin: string;
    }> = [];

    if (queda12Meses === 'Sim') {
      alerts.push({
        id: 'alt-queda',
        title: 'Histórico de Queda nos últimos 12 meses',
        description: `Paciente relatou queda recente e ${caminhaSemAuxilio === 'Não' ? `utiliza ${auxilioCaminhar}` : 'relata dificuldade de marcha'}. Risco aumentado de fratura.`,
        questionOrigin: 'Mobilidade e força',
      });
    }

    if (perdaPeso === 'Sim' || reducaoAlimentar === 'Sim') {
      alerts.push({
        id: 'alt-nutri',
        title: 'Perda de peso não intencional / Redução alimentar',
        description: `Apetite ${apetite.toLowerCase()}, com perda ponderal e redução da ingesta nos últimos meses. Investigar sarcopenia e causas consumptivas.`,
        questionOrigin: 'Alimentação, peso e intestino',
      });
    }

    if (dificuldadeEngolir === 'Sim') {
      alerts.push({
        id: 'alt-disfagia',
        title: 'Dificuldade para mastigar ou engolir (Disfagia)',
        description: 'Queixa de dificuldade deglutitória. Risco de engasgo, broncoaspiração e pneumonia aspirativa.',
        questionOrigin: 'Alimentação, peso e intestino',
      });
    }

    if (memoriaPiora === 'Sim' || mudancaHumor === 'Sim') {
      alerts.push({
        id: 'alt-cognicao',
        title: 'Piora cognitiva ou mudança comportamental recente',
        description: 'Relato de declínio mnemônico e/ou alterações de humor/comportamento percebidos pela família.',
        questionOrigin: 'Memória, humor e sono',
      });
    }

    if (independencia.length > 0 && !independencia.includes('Não precisa de ajuda')) {
      alerts.push({
        id: 'alt-avd',
        title: `Dependência funcional em ${independencia.length} atividades da rotina`,
        description: `Necessita de auxílio para: ${independencia.join(', ')}. Informante: ${quemPreenche} (${acompanhanteParentesco || 'cuidador'}).`,
        questionOrigin: 'Independência e Cuidador',
      });
    }

    if (alergiaMedicamento === 'Sim') {
      alerts.push({
        id: 'alt-alergia',
        title: `Alergia Medicamentosa: ${alergiaMedicamentoQual}`,
        description: 'Paciente tem reação alérgica confirmada.',
        questionOrigin: 'Histórico de saúde',
      });
    }

    return alerts;
  };

  const handleFinishAndReturn = () => {
    const alerts = generateAlerts();

    // Map responses into structured full answers
    const fullResponses = [
      {
        questionId: 'g-1-identificacao',
        sectionTitle: '1. Dados do paciente',
        questionText: 'Quem está preenchendo este formulário e grau de parentesco?',
        answerText: `${quemPreenche}${acompanhanteParentesco ? ` (${acompanhanteParentesco})` : ''}`,
      },
      {
        questionId: 'g-2-motivo',
        sectionTitle: '2. Motivo da consulta',
        questionText: 'Qual é o principal motivo e há quanto tempo apresenta a queixa?',
        answerText: `${motivoConsulta} (Duração: ${tempoQueixa})`,
      },
      {
        questionId: 'g-2-preocupacao',
        sectionTitle: '2. Motivo da consulta',
        questionText: 'O que mais preocupa você ou sua família na saúde hoje?',
        answerText: preocupacaoPrincipal,
      },
      {
        questionId: 'g-3-doencas',
        sectionTitle: '3. Histórico de saúde',
        questionText: 'Doenças diagnosticadas e histórico cirúrgico',
        answerText: `Doenças: ${doencas.join(', ')}${doencasOutras ? ` (${doencasOutras})` : ''}. Alergias: ${alergiaMedicamento === 'Sim' ? alergiaMedicamentoQual : 'Nenhuma'}. Cirurgias: ${cirurgiaInternacao === 'Sim' ? cirurgiaInternacaoQual : 'Nenhuma'}.`,
      },
      {
        questionId: 'g-4-medicamentos',
        sectionTitle: '4. Medicamentos',
        questionText: 'Medicamentos em uso e quem os administra:',
        answerText: `${medicamentosLista}\n\nAdministrado por: ${quemAdministra}. Anexos: ${fotosReceitas.join(', ') || 'Nenhum'}`,
      },
      {
        questionId: 'g-5-cognicao',
        sectionTitle: '5. Memória, humor e sono',
        questionText: 'Piora da memória, humor e qualidade do sono:',
        answerText: `Piora da memória: ${memoriaPiora}. Mudança recente de humor/comportamento: ${mudancaHumor}. Sono: ${sono}.`,
      },
      {
        questionId: 'g-6-nutricao',
        sectionTitle: '6. Alimentação, peso e intestino',
        questionText: 'Apetite, peso, deglutição e hábito intestinal:',
        answerText: `Apetite: ${apetite}. Perda ponderal involuntária: ${perdaPeso}. Redução alimentar recente: ${reducaoAlimentar}. Dificuldade para mastigar/engolir: ${dificuldadeEngolir}. Intestino: ${intestino.join(', ')}.`,
      },
      {
        questionId: 'g-7-mobilidade',
        sectionTitle: '7. Mobilidade e força',
        questionText: 'Caminha sem auxílio, quedas nos últimos 12 meses e força muscular:',
        answerText: `Caminha sem auxílio: ${caminhaSemAuxilio}. Auxílio utilizado: ${auxilioCaminhar}${auxilioCaminharOutro ? ` (${auxilioCaminharOutro})` : ''}. Teve quedas nos últimos 12 meses: ${queda12Meses}. Dificuldade para levantar da cadeira ou subir escadas: ${dificuldadeLevantar}.`,
      },
      {
        questionId: 'g-8-independencia',
        sectionTitle: '8. Independência (AVDs)',
        questionText: 'Precisa de ajuda para atividades do dia a dia:',
        answerText: `${independencia.join(', ')}${independenciaOutras ? ` (${independenciaOutras})` : ''}`,
      },
      {
        questionId: 'g-9-habitos',
        sectionTitle: '9. Hábitos de vida',
        questionText: 'Tabagismo, álcool e atividade física:',
        answerText: `Tabagismo: ${fumo}. Bebida alcoólica: ${alcool === 'Sim' ? 'Sim' : 'Não'}. Atividade física: ${atividadeFisica}.`,
      },
      {
        questionId: 'g-10-exames',
        sectionTitle: '10. Exames anexados',
        questionText: 'Exames laboratoriais e complementares recentes:',
        answerText: possuiExames === 'Sim' ? examesArquivos.join(', ') : 'Nenhum exame anexado.',
      },
      {
        questionId: 'g-11-observacoes',
        sectionTitle: '11. Observações e orientações à consulta',
        questionText: 'Informação importante sobre a saúde, rotina ou cuidados:',
        answerText: observacoes,
      },
    ];

    // Visual indicators for Geriatric overview
    const visualScales = [
      {
        questionId: 'g-scale-sono',
        label: 'Qualidade do Sono',
        value: sono === 'Bom' ? 5 : sono === 'Regular' ? 3 : 1,
        percentage: sono === 'Bom' ? 100 : sono === 'Regular' ? 60 : 20,
        displayText: sono,
      },
      {
        questionId: 'g-scale-apetite',
        label: 'Nível de Apetite',
        value: apetite === 'Normal' ? 4 : apetite === 'Aumentado' ? 5 : 2,
        percentage: apetite === 'Normal' ? 80 : apetite === 'Aumentado' ? 100 : 40,
        displayText: apetite,
      },
      {
        questionId: 'g-scale-mobilidade',
        label: 'Independência Motora',
        value: caminhaSemAuxilio === 'Sim' ? 5 : auxilioCaminhar === 'Bengala' ? 3 : 2,
        percentage: caminhaSemAuxilio === 'Sim' ? 100 : 50,
        displayText: caminhaSemAuxilio === 'Sim' ? 'Independente' : `Usa ${auxilioCaminhar}`,
      },
    ];

    // Medications in use formatted
    const parsedMeds = medicamentosLista
      .split('\n')
      .filter((line) => line.trim().length > 0)
      .map((line) => {
        const parts = line.split('(');
        const namePart = parts[0]?.trim() || line;
        const freqPart = parts[1]?.replace(')', '').trim() || 'Conforme prescrição';
        return {
          name: namePart,
          dosage: 'Uso contínuo',
          frequency: freqPart,
        };
      });

    onSubmitSuccess({
      name: nome,
      cpf: '***.319.420-**',
      primaryGoal: motivoConsulta,
      chiefComplaint: `${motivoConsulta} (há ${tempoQueixa})`,
      specialty: 'Geriatria',
      doctor: 'Dr. Rodrigo Ziliotto',
      selectedSymptoms: [
        ...(memoriaPiora === 'Sim' ? ['Esquecimento / Perda de memória'] : []),
        ...(queda12Meses === 'Sim' ? ['Histórico de queda'] : []),
        ...(perdaPeso === 'Sim' ? ['Perda de peso não intencional'] : []),
        ...(dificuldadeEngolir === 'Sim' ? ['Dificuldade para mastigar/engolir'] : []),
        ...(sono === 'Ruim' ? ['Sono ruim / fragmentado'] : []),
        ...intestino,
      ],
      lifestyleHabits: {
        sleep: `Sono avaliado como ${sono.toLowerCase()}.`,
        exercise: atividadeFisica,
        bowelHabit: intestino.join(', '),
        stressLevel: mudancaHumor === 'Sim' ? 'Alterações de humor presentes' : 'Estável',
        dietPattern: `Apetite ${apetite.toLowerCase()}, ${perdaPeso === 'Sim' ? 'com perda de peso recente' : 'peso estável'}.`,
        waterIntake: 'Estimulado pela família/cuidador',
      },
      visualScales,
      alerts,
      attachedExams: [...fotosReceitas, ...examesArquivos],
      fullResponses,
      geriatriaEvaluation: {
        informante: quemPreenche,
        acompanhanteParentesco,
        motivoConsulta,
        tempoQueixa,
        preocupacaoPrincipal,
        doencas,
        doencasOutras,
        alergiaMedicamento: { tem: alergiaMedicamento === 'Sim', qual: alergiaMedicamentoQual },
        cirurgiaInternacao: { tem: cirurgiaInternacao === 'Sim', qual: cirurgiaInternacaoQual },
        medicamentosLista,
        quemAdministraMedicamentos: quemAdministra,
        fotosReceitaOuEmbalagem: fotosReceitas,
        memoriaPiora: memoriaPiora === 'Sim',
        mudancaComportamentoHumor: mudancaHumor === 'Sim',
        sono,
        apetite,
        perdaPesoRecente: perdaPeso === 'Sim',
        reducaoAlimentar: reducaoAlimentar === 'Sim',
        dificuldadeMastigarEngolir: dificuldadeEngolir === 'Sim',
        funcionamentoIntestino: intestino,
        caminhaSemAuxilio: caminhaSemAuxilio === 'Sim',
        auxilioCaminhar,
        auxilioCaminharOutro,
        quedaUltimos12Meses: queda12Meses === 'Sim',
        dificuldadeLevantarOuSubirEscadas: dificuldadeLevantar === 'Sim',
        ajudaAtividadesDia: independencia,
        ajudaAtividadesOutras: independenciaOutras,
        fumo,
        bebidaAlcoolica: alcool === 'Sim',
        atividadeFisica: atividadeFisica as any,
        possuiExames: possuiExames === 'Sim',
        examesArquivos,
        observacoesLivres: observacoes,
      },
    });
  };

  const progressPercentage = Math.round((currentStep / 11) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-[#0A2E36]/80 backdrop-blur-sm flex flex-col items-center justify-center p-2 sm:p-4 overflow-hidden">
      {/* Top Header Bar inside modal */}
      <div className="w-full max-w-4xl bg-white border border-[#E0DFDA] rounded-t-2xl px-4 py-2.5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#0F3A45] border border-white/20 flex items-center justify-center p-1 shrink-0">
            <img
              src="/assets/aistudio/1_363af023.png"
              alt="Dr. Rodrigo Ziliotto"
              className="w-5 h-5 object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#0A2E36] font-jakarta">
                Formulário de Geriatria — Dr. Rodrigo Ziliotto
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#E8F1F3] text-[#134E5E] border border-[#D0E2E5]">
                11 Seções Oficiais
              </span>
            </div>
            <p className="text-[11px] text-[#586870] font-dm">
              Pré-consulta geriátrica com acolhimento ao paciente, familiares e cuidadores
            </p>
          </div>
        </div>

        {/* Demo button & close */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePreencherDemonstracao}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#E8F1F3] hover:bg-[#D5E6E9] text-[#134E5E] transition-colors cursor-pointer"
            title="Preencher com dados de exemplo"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#134E5E]" />
            <span>Preencher demonstração</span>
          </button>

          <button
            onClick={onClose}
            className="p-1.5 text-[#586870] hover:text-[#172A30] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer"
            title="Fechar simulador"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Container - Frame */}
      <div
        className={`w-full transition-all duration-300 flex flex-col bg-[#F7F6F2] border-x border-b border-[#E0DFDA] rounded-b-2xl shadow-2xl overflow-hidden ${
          viewportMode === 'phone'
            ? 'max-w-[420px] h-[84vh] max-h-[760px] border-4 border-t-0 border-[#2A3A40]'
            : 'max-w-4xl h-[84vh] max-h-[760px]'
        }`}
      >
        {/* DOCTOR BRAND HEADER (Full on Step 1, Compact on Steps 2+) */}
        {!isSubmitted && (
          <DoctorBrandHeader
            doctor={doctor}
            formTitle="Avaliação Geriátrica Ampla (11 Seções)"
            subtitle="Queremos conhecer melhor a saúde, rotina e cuidados do paciente antes da consulta geriátrica."
            isFirstScreen={currentStep === 1}
          />
        )}

        {/* STAGE HEADER AND SEGMENTED PROGRESS BAR */}
        {!isSubmitted && (
          <div className="bg-white border-b border-[#E0DFDA] px-5 py-2.5 shrink-0">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-bold font-jakarta text-[#0F3A45]">
                {ETAPAS_GERIATRIA[currentStep - 1].title}
              </span>
              <span className="text-[#586870] font-dm text-[11px]">
                Etapa {currentStep} de 11
              </span>
            </div>

            {/* 11 Segmented Pills */}
            <div className="flex items-center gap-1 w-full">
              {ETAPAS_GERIATRIA.map((s) => (
                <div
                  key={s.id}
                  className={`h-1.5 flex-1 rounded-full transition-all duration-200 ${
                    s.id <= currentStep ? 'bg-[#7B4A37]' : 'bg-[#E0DFDA]'
                  }`}
                />
              ))}
            </div>

            {/* Quick Step Indicators (desktop only) */}
            {viewportMode === 'desktop' && (
              <div className="flex items-center justify-between gap-1 mt-2.5 overflow-x-auto pt-1">
                {ETAPAS_GERIATRIA.map((s) => {
                  const isDone = s.id < currentStep;
                  const isCurrent = s.id === currentStep;
                  return (
                    <button
                      key={s.id}
                      onClick={() => setCurrentStep(s.id)}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                        isCurrent
                          ? 'bg-[#0A2E36] text-white font-bold'
                          : isDone
                          ? 'bg-[#EDF2EE] text-[#3D5A50]'
                          : 'text-[#7B8B88] hover:text-[#172A30]'
                      }`}
                    >
                      <span>{s.id}.</span>
                      <span>{s.short}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* Scrollable Form Body */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6"
        >
          {isSubmitted ? (
            /* Success confirmation screen */
            <div className="py-8 text-center space-y-5 animate-in fade-in duration-300">
              <div className="w-16 h-16 rounded-full bg-[#EDF2EE] border-2 border-[#3D5A50] text-[#3D5A50] flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-9 h-9" />
              </div>

              <div className="space-y-2">
                <h2 className="text-xl font-bold font-jakarta text-[#0F3A45]">
                  Tudo certo!
                </h2>
                <p className="text-sm text-[#172A30] font-dm max-w-md mx-auto leading-relaxed">
                  Suas informações foram enviadas ao Dr. Rodrigo. Obrigado por responder. Você já pode fechar esta página.
                </p>
              </div>

              <div className="p-4 bg-white border border-[#E0DFDA] rounded-2xl max-w-md mx-auto text-left space-y-3 shadow-2xs">
                <div className="flex items-center justify-between pb-2 border-b border-[#F0EFEA] text-xs">
                  <span className="text-[#586870]">Paciente</span>
                  <span className="font-bold text-[#172A30]">{nome}</span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-[#F0EFEA] text-xs">
                  <span className="text-[#586870]">Preenchido por</span>
                  <span className="font-medium text-[#172A30]">
                    {quemPreenche} ({acompanhanteParentesco || 'Próprio'})
                  </span>
                </div>
                <div className="flex items-center justify-between pb-2 border-b border-[#F0EFEA] text-xs">
                  <span className="text-[#586870]">Especialidade</span>
                  <span className="font-semibold text-[#0F3A45]">Geriatria & Nutrologia</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#586870]">Alertas Clínicos Ativados</span>
                  <span className="px-2 py-0.5 rounded-full font-bold bg-[#FAF6F0] text-[#8C5D23] border border-[#F0E6D8]">
                    {generateAlerts().length} sinais
                  </span>
                </div>
              </div>

              <div className="pt-3">
                <button
                  onClick={handleFinishAndReturn}
                  className="px-6 py-3 bg-[#0A2E36] hover:bg-[#0F3A45] text-white rounded-xl text-xs font-bold font-jakarta transition-colors cursor-pointer shadow-sm inline-flex items-center gap-2"
                >
                  <Eye className="w-4 h-4" />
                  <span>Ver Ficha Clínica no Painel do Médico</span>
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* SECTION 1: Dados do paciente */}
              {currentStep === 1 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="border-b border-[#E0DFDA] pb-3">
                    <h2 className="text-lg font-bold font-jakarta text-[#0A2E36]">
                      1. Dados do paciente
                    </h2>
                    <p className="text-xs text-[#586870] font-dm">
                      Identificação do paciente e de quem está preenchendo as informações
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-[#172A30] mb-1.5 font-jakarta">
                        Nome completo do paciente *
                      </label>
                      <input
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        placeholder="Ex.: Darcy Ferreira de Oliveira"
                        className="w-full h-11 px-3.5 bg-white border border-[#E0DFDA] focus:border-[#0A2E36] rounded-xl text-xs text-[#172A30] focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#172A30] mb-1.5 font-jakarta">
                        Data de nascimento (DD/MM/AAAA) *
                      </label>
                      <input
                        type="text"
                        value={nascimento}
                        onChange={(e) => setNascimento(e.target.value)}
                        placeholder="18/05/1948"
                        className="w-full h-11 px-3.5 bg-white border border-[#E0DFDA] focus:border-[#0A2E36] rounded-xl text-xs text-[#172A30] focus:outline-none transition-colors"
                      />
                      {isBirthDateInvalid() && (
                        <div className="mt-1 text-[11px] text-[#8C5D23] flex items-center gap-1.5">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Data de nascimento com formato ou ano incomum. Você pode continuar ou ajustar.</span>
                        </div>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#172A30] mb-2 font-jakarta">
                        Quem está preenchendo este formulário? *
                      </label>
                      <div className="space-y-2">
                        {(['O próprio paciente', 'Familiar ou acompanhante', 'Cuidador'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                              quemPreenche === opt
                                ? 'bg-white border-[#0A2E36] shadow-2xs'
                                : 'bg-[#FAF9F6] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="quemPreenche"
                              checked={quemPreenche === opt}
                              onChange={() => setQuemPreenche(opt)}
                              className="w-4 h-4 text-[#0A2E36] accent-[#0A2E36]"
                            />
                            <span className="text-xs font-semibold text-[#172A30] font-dm">
                              {opt}
                            </span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {(quemPreenche === 'Familiar ou acompanhante' || quemPreenche === 'Cuidador') && (
                      <div className="p-3.5 bg-white border border-[#0A2E36]/30 rounded-xl space-y-1.5 animate-in fade-in duration-150">
                        <label className="block text-xs font-bold text-[#0A2E36] font-jakarta">
                          Acompanhante e grau de parentesco
                        </label>
                        <p className="text-[11px] text-[#586870] font-dm">
                          Exemplo de preenchimento do acompanhante: <em>Maria Silva — filha</em>
                        </p>
                        <input
                          type="text"
                          value={acompanhanteParentesco}
                          onChange={(e) => setAcompanhanteParentesco(e.target.value)}
                          placeholder="Nome e parentesco (ex.: Maria Silva — filha)"
                          className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E0DFDA] focus:border-[#0A2E36] rounded-lg text-xs text-[#172A30] focus:outline-none transition-colors"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SECTION 2: Motivo da consulta */}
              {currentStep === 2 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="border-b border-[#E0DFDA] pb-3">
                    <h2 className="text-lg font-bold font-jakarta text-[#0A2E36]">
                      2. Motivo da consulta
                    </h2>
                    <p className="text-xs text-[#586870] font-dm">
                      O formulário permite que o paciente ou familiar descreva livremente o motivo e a principal preocupação.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-[#172A30] mb-1.5 font-jakarta">
                        Qual é o principal motivo da consulta? *
                      </label>
                      <textarea
                        rows={3}
                        value={motivoConsulta}
                        onChange={(e) => setMotivoConsulta(e.target.value)}
                        placeholder="Descreva o que motivou a agendar esta consulta com o médico..."
                        className="w-full p-3 bg-white border border-[#E0DFDA] focus:border-[#0A2E36] rounded-xl text-xs text-[#172A30] focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#172A30] mb-1.5 font-jakarta">
                        Há quanto tempo apresenta essa queixa? *
                      </label>
                      <input
                        type="text"
                        value={tempoQueixa}
                        onChange={(e) => setTempoQueixa(e.target.value)}
                        placeholder="Ex.: Há 6 meses, há 2 semanas..."
                        className="w-full h-11 px-3.5 bg-white border border-[#E0DFDA] focus:border-[#0A2E36] rounded-xl text-xs text-[#172A30] focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#172A30] mb-1.5 font-jakarta">
                        O que mais preocupa você ou sua família na saúde hoje? *
                      </label>
                      <textarea
                        rows={3}
                        value={preocupacaoPrincipal}
                        onChange={(e) => setPreocupacaoPrincipal(e.target.value)}
                        placeholder="Conte com suas palavras a principal preocupação familiar ou do paciente..."
                        className="w-full p-3 bg-white border border-[#E0DFDA] focus:border-[#0A2E36] rounded-xl text-xs text-[#172A30] focus:outline-none transition-colors"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 3: Histórico de saúde */}
              {currentStep === 3 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="border-b border-[#E0DFDA] pb-3">
                    <h2 className="text-lg font-bold font-jakarta text-[#0A2E36]">
                      3. Histórico de saúde
                    </h2>
                    <p className="text-xs text-[#586870] font-dm">
                      Doenças conhecidas, alergias medicamentosas e histórico cirúrgico
                    </p>
                  </div>

                  <div className="space-y-5">
                    {/* Pergunta 1: Doenças diagnosticadas */}
                    <div>
                      <label className="block text-xs font-bold text-[#172A30] mb-2 font-jakarta">
                        Pergunta 1: Possui alguma doença diagnosticada? (Múltipla escolha)
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {DOENCAS_GERIATRICAS.map((item) => {
                          const isSelected = doencas.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => toggleDoenca(item)}
                              className={`p-2.5 rounded-xl border text-left text-xs font-medium font-dm transition-all cursor-pointer flex items-center justify-between ${
                                isSelected
                                  ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                  : 'bg-white text-[#172A30] border-[#E0DFDA] hover:bg-[#FAF9F6]'
                              }`}
                            >
                              <span>{item}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                            </button>
                          );
                        })}
                      </div>

                      {doencas.includes('Outras') && (
                        <div className="mt-2.5">
                          <label className="block text-[11px] font-bold text-[#586870] mb-1">
                            Campo complementar: Outras — Especificar:
                          </label>
                          <input
                            type="text"
                            value={doencasOutras}
                            onChange={(e) => setDoencasOutras(e.target.value)}
                            placeholder="Descreva outras doenças diagnosticadas..."
                            className="w-full h-10 px-3 bg-white border border-[#E0DFDA] focus:border-[#0A2E36] rounded-lg text-xs text-[#172A30] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>

                    {/* Pergunta 2: Alergia a medicamento */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-3">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 2: Possui alergia a algum medicamento?
                      </label>
                      <div className="flex items-center gap-4">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <label key={opt} className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                            <input
                              type="radio"
                              name="alergiaMedicamento"
                              checked={alergiaMedicamento === opt}
                              onChange={() => setAlergiaMedicamento(opt)}
                              className="accent-[#0A2E36]"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>

                      {alergiaMedicamento === 'Sim' && (
                        <div className="pt-2">
                          <label className="block text-[11px] font-bold text-[#8C5D23] mb-1">
                            Qual medicamento? *
                          </label>
                          <input
                            type="text"
                            value={alergiaMedicamentoQual}
                            onChange={(e) => setAlergiaMedicamentoQual(e.target.value)}
                            placeholder="Ex.: Dipirona, Penicilina, Anti-inflamatórios..."
                            className="w-full h-10 px-3 bg-[#FAF6F0] border border-[#F0E6D8] rounded-lg text-xs text-[#172A30] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>

                    {/* Pergunta 3: Cirurgia ou internação */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-3">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 3: Já passou por cirurgia ou internação recente?
                      </label>
                      <div className="flex items-center gap-4">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <label key={opt} className="flex items-center gap-2 cursor-pointer text-xs font-semibold">
                            <input
                              type="radio"
                              name="cirurgiaInternacao"
                              checked={cirurgiaInternacao === opt}
                              onChange={() => setCirurgiaInternacao(opt)}
                              className="accent-[#0A2E36]"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>

                      {cirurgiaInternacao === 'Sim' && (
                        <div className="pt-2">
                          <label className="block text-[11px] font-bold text-[#0F3A45] mb-1">
                            Qual e quando? *
                          </label>
                          <input
                            type="text"
                            value={cirurgiaInternacaoQual}
                            onChange={(e) => setCirurgiaInternacaoQual(e.target.value)}
                            placeholder="Ex.: Cirurgia no joelho em 2025; internação por pneumonia há 3 meses..."
                            className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E0DFDA] rounded-lg text-xs text-[#172A30] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 4: Medicamentos */}
              {currentStep === 4 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="border-b border-[#E0DFDA] pb-3">
                    <h2 className="text-lg font-bold font-jakarta text-[#0A2E36]">
                      4. Medicamentos
                    </h2>
                    <p className="text-xs text-[#586870] font-dm">
                      Relação de medicamentos em uso contínuo, doses e administração
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#172A30] font-jakarta">
                          Pergunta 1: Quais medicamentos utiliza atualmente?
                        </label>
                      </div>
                      <p className="text-[11px] text-[#586870] font-dm mb-2">
                        <strong>Orientação:</strong> Liste os medicamentos com a dosagem, se possível.
                      </p>
                      <textarea
                        rows={4}
                        value={medicamentosLista}
                        onChange={(e) => setMedicamentosLista(e.target.value)}
                        placeholder="Ex.: Losartana 50mg pela manhã, Omeprazol 20mg em jejum..."
                        className="w-full p-3 bg-white border border-[#E0DFDA] focus:border-[#0A2E36] rounded-xl text-xs text-[#172A30] focus:outline-none font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#172A30] mb-2 font-jakarta">
                        Pergunta 2: Quem organiza ou administra os medicamentos?
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {(['Paciente', 'Familiar', 'Cuidador'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex items-center gap-2 p-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              quemAdministra === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-white text-[#172A30] border-[#E0DFDA] hover:bg-[#FAF9F6]'
                            }`}
                          >
                            <input
                              type="radio"
                              name="quemAdministra"
                              checked={quemAdministra === opt}
                              onChange={() => setQuemAdministra(opt)}
                              className="accent-white"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Campo complementar: Foto da receita ou embalagens */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-[#E8F1F3] text-[#134E5E]">
                          <Camera className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-[#172A30] font-jakarta">
                            Campo complementar: Foto da receita ou das embalagens
                          </h4>
                          <p className="text-[11px] text-[#586870] font-dm leading-snug">
                            Se preferir, envie uma foto da receita ou das caixas de remédios. Aceita PDF, JPG ou PNG.
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleUploadReceita}
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="px-3.5 py-2 bg-[#FAF9F6] hover:bg-[#F3F2EE] border border-[#E0DFDA] rounded-xl text-xs font-bold text-[#0A2E36] flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Anexar foto ou PDF</span>
                        </button>
                      </div>

                      {fotosReceitas.length > 0 && (
                        <div className="space-y-1.5 pt-2 border-t border-[#F0EFEA]">
                          <span className="text-[10px] font-bold text-[#7B8B88] uppercase tracking-wider block">
                            Arquivos anexados ({fotosReceitas.length})
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {fotosReceitas.map((arq, idx) => (
                              <div
                                key={idx}
                                className="px-2.5 py-1 bg-[#FAF6F0] border border-[#F0E6D8] rounded-lg text-xs font-medium text-[#172A30] flex items-center gap-2"
                              >
                                <FileText className="w-3.5 h-3.5 text-[#8C5D23]" />
                                <span className="truncate max-w-[180px]">{arq}</span>
                                <button
                                  type="button"
                                  onClick={() => setFotosReceitas(fotosReceitas.filter((_, i) => i !== idx))}
                                  className="text-[#7B8B88] hover:text-[#9E2A2B] cursor-pointer"
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 5: Memória, humor e sono */}
              {currentStep === 5 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="border-b border-[#E0DFDA] pb-3">
                    <h2 className="text-lg font-bold font-jakarta text-[#0A2E36]">
                      5. Memória, humor e sono
                    </h2>
                    <p className="text-xs text-[#586870] font-dm">
                      Rastreio de queixas cognitivas, alterações afetivas e padrão de sono
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Pergunta 1 */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Você ou sua família perceberam piora da memória recentemente?
                      </label>
                      <div className="flex items-center gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              memoriaPiora === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="memoriaPiora"
                              checked={memoriaPiora === opt}
                              onChange={() => setMemoriaPiora(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pergunta 2 */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Houve mudança recente de comportamento ou humor?
                      </label>
                      <div className="flex items-center gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              mudancaHumor === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="mudancaHumor"
                              checked={mudancaHumor === opt}
                              onChange={() => setMudancaHumor(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pergunta 3 */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Como está o sono?
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['Bom', 'Regular', 'Ruim'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex items-center justify-center p-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              sono === opt
                                ? opt === 'Ruim'
                                  ? 'bg-[#8C5D23] text-white border-[#8C5D23]'
                                  : 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="sono"
                              checked={sono === opt}
                              onChange={() => setSono(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 6: Alimentação, peso e intestino */}
              {currentStep === 6 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="border-b border-[#E0DFDA] pb-3">
                    <h2 className="text-lg font-bold font-jakarta text-[#0A2E36]">
                      6. Alimentação, peso e intestino
                    </h2>
                    <p className="text-xs text-[#586870] font-dm">
                      Apetite, peso involuntário, deglutição e saúde digestiva
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Pergunta 1: Apetite */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 1: Como está o apetite?
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {(['Normal', 'Reduzido', 'Aumentado'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              apetite === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="apetite"
                              checked={apetite === opt}
                              onChange={() => setApetite(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pergunta 2: Perda de peso */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 2: Houve perda de peso recente sem intenção?
                      </label>
                      <div className="flex items-center gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              perdaPeso === opt
                                ? opt === 'Sim'
                                  ? 'bg-[#8C5D23] text-white border-[#8C5D23]'
                                  : 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="perdaPeso"
                              checked={perdaPeso === opt}
                              onChange={() => setPerdaPeso(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pergunta 3: Redução importante */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 3: Houve redução importante da alimentação nos últimos meses?
                      </label>
                      <div className="flex items-center gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              reducaoAlimentar === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="reducaoAlimentar"
                              checked={reducaoAlimentar === opt}
                              onChange={() => setReducaoAlimentar(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pergunta 4: Deglutição */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 4: Tem dificuldade para mastigar ou engolir?
                      </label>
                      <div className="flex items-center gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              dificuldadeEngolir === opt
                                ? opt === 'Sim'
                                  ? 'bg-[#8C5D23] text-white border-[#8C5D23]'
                                  : 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="dificuldadeEngolir"
                              checked={dificuldadeEngolir === opt}
                              onChange={() => setDificuldadeEngolir(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pergunta 5: Intestino */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 5: Como está o funcionamento do intestino? (Múltipla escolha)
                      </label>
                      <div className="space-y-1.5">
                        {INTESTINO_OPCOES.map((item) => {
                          const isSelected = intestino.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => toggleIntestino(item)}
                              className={`w-full p-2.5 rounded-xl border text-left text-xs font-medium font-dm transition-all cursor-pointer flex items-center justify-between ${
                                isSelected
                                  ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                  : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                              }`}
                            >
                              <span>{item}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 7: Mobilidade e força */}
              {currentStep === 7 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="border-b border-[#E0DFDA] pb-3">
                    <h2 className="text-lg font-bold font-jakarta text-[#0A2E36]">
                      7. Mobilidade e força
                    </h2>
                    <p className="text-xs text-[#586870] font-dm">
                      Capacidade de marcha, histórico de quedas e força para levantar
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Pergunta 1: Caminha sem auxílio */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 1: Caminha sem auxílio?
                      </label>
                      <div className="flex items-center gap-3">
                        {(['Sim', 'Não'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              caminhaSemAuxilio === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="caminhaSemAuxilio"
                              checked={caminhaSemAuxilio === opt}
                              onChange={() => setCaminhaSemAuxilio(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pergunta 2: Auxílio para caminhar */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 2: Utiliza algum auxílio para caminhar? (Escolha única)
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {AUXILIO_CAMINHAR_OPCOES.map((opt) => (
                          <label
                            key={opt}
                            className={`flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              auxilioCaminhar === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="auxilioCaminhar"
                              checked={auxilioCaminhar === opt}
                              onChange={() => setAuxilioCaminhar(opt as any)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>

                      {auxilioCaminhar === 'Outro' && (
                        <div className="pt-2">
                          <label className="block text-[11px] font-bold text-[#586870] mb-1">
                            Campo complementar: Outro — Especificar:
                          </label>
                          <input
                            type="text"
                            value={auxilioCaminharOutro}
                            onChange={(e) => setAuxilioCaminharOutro(e.target.value)}
                            placeholder="Descreva o auxílio utilizado..."
                            className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E0DFDA] rounded-lg text-xs text-[#172A30] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>

                    {/* Pergunta 3: Quedas */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <div className="flex items-center gap-2">
                        <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                          Pergunta 3: Teve alguma queda nos últimos 12 meses?
                        </label>
                      </div>
                      <div className="flex items-center gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              queda12Meses === opt
                                ? opt === 'Sim'
                                  ? 'bg-[#8C5D23] text-white border-[#8C5D23]'
                                  : 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="queda12Meses"
                              checked={queda12Meses === opt}
                              onChange={() => setQueda12Meses(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pergunta 4: Dificuldade para levantar */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 4: Sente dificuldade para levantar da cadeira, subir escadas ou fazer o que antes fazia com facilidade?
                      </label>
                      <div className="flex items-center gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              dificuldadeLevantar === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="dificuldadeLevantar"
                              checked={dificuldadeLevantar === opt}
                              onChange={() => setDificuldadeLevantar(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 8: Independência */}
              {currentStep === 8 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="border-b border-[#E0DFDA] pb-3">
                    <h2 className="text-lg font-bold font-jakarta text-[#0A2E36]">
                      8. Independência (Atividades do dia a dia)
                    </h2>
                    <p className="text-xs text-[#586870] font-dm">
                      Avaliação das Atividades Básicas e Instrumentais da Vida Diária (AVDs)
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-[#172A30] mb-2 font-jakarta">
                        Pergunta: Precisa de ajuda para alguma atividade do dia a dia? (Múltipla escolha)
                      </label>
                      <div className="space-y-2">
                        {INDEPENDENCIA_OPCOES.map((item) => {
                          const isSelected = independencia.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => toggleIndependencia(item)}
                              className={`w-full p-3 rounded-xl border text-left text-xs font-medium font-dm transition-all cursor-pointer flex items-center justify-between ${
                                isSelected
                                  ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                  : 'bg-white text-[#172A30] border-[#E0DFDA] hover:bg-[#FAF9F6]'
                              }`}
                            >
                              <span>{item}</span>
                              {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                            </button>
                          );
                        })}
                      </div>

                      {independencia.includes('Outras') && (
                        <div className="mt-3 p-3 bg-white border border-[#E0DFDA] rounded-xl">
                          <label className="block text-[11px] font-bold text-[#586870] mb-1">
                            Campo complementar: Outras — Texto curto para especificar a atividade:
                          </label>
                          <input
                            type="text"
                            value={independenciaOutras}
                            onChange={(e) => setIndependenciaOutras(e.target.value)}
                            placeholder="Descreva para qual outra atividade necessita de apoio..."
                            className="w-full h-10 px-3 bg-[#FAF9F6] border border-[#E0DFDA] rounded-lg text-xs text-[#172A30] focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 9: Hábitos */}
              {currentStep === 9 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="border-b border-[#E0DFDA] pb-3">
                    <h2 className="text-lg font-bold font-jakarta text-[#0A2E36]">
                      9. Hábitos de vida
                    </h2>
                    <p className="text-xs text-[#586870] font-dm">
                      Tabagismo, consumo alcoólico e atividade física
                    </p>
                  </div>

                  <div className="space-y-4">
                    {/* Pergunta 1: Fuma */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 1: Fuma ou já fumou? (Escolha única)
                      </label>
                      <div className="space-y-2">
                        {(['Nunca fumou', 'Fuma atualmente', 'Já fumou, mas parou'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex items-center gap-3 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              fumo === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="fumo"
                              checked={fumo === opt}
                              onChange={() => setFumo(opt)}
                              className="accent-white"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pergunta 2: Álcool */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 2: Consome bebida alcoólica?
                      </label>
                      <div className="flex items-center gap-3">
                        {(['Não', 'Sim'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              alcool === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="alcool"
                              checked={alcool === opt}
                              onChange={() => setAlcool(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Pergunta 3: Atividade física */}
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta 3: Pratica atividade física? (Escolha única)
                      </label>
                      <div className="space-y-2">
                        {([
                          'Não',
                          'Sim, 1 a 2 vezes por semana',
                          'Sim, 3 a 4 vezes por semana',
                          'Sim, 5 vezes ou mais por semana',
                        ] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex items-center gap-3 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              atividadeFisica === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="atividadeFisica"
                              checked={atividadeFisica === opt}
                              onChange={() => setAtividadeFisica(opt)}
                              className="accent-white"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION 10: Exames */}
              {currentStep === 10 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="border-b border-[#E0DFDA] pb-3">
                    <h2 className="text-lg font-bold font-jakarta text-[#0A2E36]">
                      10. Exames
                    </h2>
                    <p className="text-xs text-[#586870] font-dm">
                      Envio antecipado de resultados de exames laboratoriais ou de imagem
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-2.5">
                      <label className="block text-xs font-bold text-[#172A30] font-jakarta">
                        Pergunta: Possui exames recentes para enviar ao médico?
                      </label>
                      <div className="flex items-center gap-3">
                        {(['Sim', 'Não'] as const).map((opt) => (
                          <label
                            key={opt}
                            className={`flex-1 flex items-center justify-center p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                              possuiExames === opt
                                ? 'bg-[#0A2E36] text-white border-[#0A2E36]'
                                : 'bg-[#FAF9F6] text-[#172A30] border-[#E0DFDA] hover:bg-white'
                            }`}
                          >
                            <input
                              type="radio"
                              name="possuiExames"
                              checked={possuiExames === opt}
                              onChange={() => setPossuiExames(opt)}
                              className="sr-only"
                            />
                            <span>{opt}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {possuiExames === 'Sim' && (
                      <div className="p-4 bg-white border border-[#E0DFDA] rounded-xl space-y-3 animate-in fade-in duration-150">
                        <div className="flex items-start gap-3">
                          <div className="p-2 rounded-lg bg-[#EDF2EE] text-[#3D5A50]">
                            <FileCheck className="w-5 h-5" />
                          </div>
                          <div>
                            <h4 className="text-xs font-bold text-[#172A30] font-jakarta">
                              Anexar exames
                            </h4>
                            <p className="text-[11px] text-[#586870] font-dm">
                              Upload de múltiplos arquivos, aceitando PDF, JPG ou PNG.
                            </p>
                          </div>
                        </div>

                        <input
                          ref={examFileInputRef}
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleUploadExam}
                          className="hidden"
                        />

                        <button
                          type="button"
                          onClick={() => examFileInputRef.current?.click()}
                          className="w-full py-4 border-2 border-dashed border-[#0A2E36]/30 hover:border-[#0A2E36] bg-[#FAF9F6] hover:bg-white rounded-xl text-xs font-bold text-[#0A2E36] flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer"
                        >
                          <Upload className="w-5 h-5 text-[#0A2E36]" />
                          <span>Clique para selecionar exames recentes</span>
                          <span className="text-[10px] text-[#7B8B88] font-normal">
                            Hemogramas, densitometria, bioquímica, etc.
                          </span>
                        </button>

                        {examesArquivos.length > 0 && (
                          <div className="space-y-2 pt-2 border-t border-[#F0EFEA]">
                            <span className="text-[10px] font-bold text-[#7B8B88] uppercase tracking-wider block">
                              Exames carregados ({examesArquivos.length})
                            </span>
                            <div className="space-y-1.5">
                              {examesArquivos.map((arq, idx) => (
                                <div
                                  key={idx}
                                  className="p-2.5 bg-[#FAF9F6] border border-[#E0DFDA] rounded-lg text-xs font-medium text-[#172A30] flex items-center justify-between"
                                >
                                  <div className="flex items-center gap-2 truncate pr-2">
                                    <FileText className="w-3.5 h-3.5 text-[#0A2E36] shrink-0" />
                                    <span className="truncate">{arq}</span>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setExamesArquivos(examesArquivos.filter((_, i) => i !== idx))}
                                    className="text-xs font-bold text-[#7B8B88] hover:text-[#9E2A2B] cursor-pointer"
                                  >
                                    Remover
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SECTION 11: Observações */}
              {currentStep === 11 && (
                <div className="space-y-5 animate-in fade-in duration-200">
                  <div className="border-b border-[#E0DFDA] pb-3">
                    <h2 className="text-lg font-bold font-jakarta text-[#0A2E36]">
                      11. Observações e confirmação de envio
                    </h2>
                    <p className="text-xs text-[#586870] font-dm">
                      Informações livres adicionais e termo de segurança para transmissão médica
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-[#172A30] mb-1 font-jakarta">
                        Pergunta: Há alguma informação importante sobre sua saúde, rotina ou cuidados que gostaria de relatar ao médico antes da consulta?
                      </label>
                      <p className="text-[11px] text-[#586870] font-dm mb-2">
                        <strong>Orientação:</strong> Escreva livremente.
                      </p>
                      <textarea
                        rows={4}
                        value={observacoes}
                        onChange={(e) => setObservacoes(e.target.value)}
                        placeholder="Escreva livremente qualquer detalhe sobre a rotina, segurança, preferências ou dúvidas..."
                        className="w-full p-3 bg-white border border-[#E0DFDA] focus:border-[#0A2E36] rounded-xl text-xs text-[#172A30] focus:outline-none"
                      />
                    </div>

                    {/* Resumo antes de enviar */}
                    <div className="p-4 bg-[#FAF9F6] border border-[#E0DFDA] rounded-xl space-y-2 text-xs font-dm">
                      <div className="font-bold text-[#0A2E36] font-jakarta flex items-center gap-1.5 text-xs">
                        <CheckCircle2 className="w-4 h-4 text-[#3D5A50]" />
                        <span>Resumo do formulário preparado</span>
                      </div>
                      <p className="text-[11px] text-[#586870] leading-snug">
                        Todas as 11 seções foram preenchidas. Ao confirmar, as informações serão enviadas diretamente ao consultório do <strong>Dr. Rodrigo Ziliotto</strong>.
                      </p>
                    </div>

                    {/* LGPD Consent */}
                    <div className="p-3.5 bg-white border border-[#E0DFDA] rounded-xl space-y-2">
                      <label className="flex items-start gap-2.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={lgpdAceite}
                          onChange={(e) => {
                            setLgpdAceite(e.target.checked);
                            if (e.target.checked) setLgpdError(false);
                          }}
                          className="w-4 h-4 mt-0.5 rounded text-[#0A2E36] accent-[#0A2E36]"
                        />
                        <span className="text-xs text-[#172A30] leading-snug font-dm">
                          Autorizo o envio das informações de saúde ao consultório do <strong>Dr. Rodrigo Ziliotto</strong> exclusivamente para apoio ao ato médico, em conformidade com as diretrizes da LGPD e sigilo médico CFM.
                        </span>
                      </label>

                      {lgpdError && (
                        <p className="text-[11px] text-[#9E2A2B] font-semibold flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>Por favor, marque o termo de autorização para concluir o envio.</span>
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Navigation Buttons */}
        {!isSubmitted && (
          <div className="bg-white border-t border-[#E0DFDA] px-4 py-3 shrink-0 flex items-center justify-between gap-3">
            <button
              onClick={handleBack}
              disabled={currentStep === 1}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold font-dm flex items-center gap-1.5 transition-colors cursor-pointer ${
                currentStep === 1
                  ? 'opacity-40 cursor-not-allowed text-[#7B8B88]'
                  : 'text-[#172A30] hover:bg-[#FAF9F6] border border-[#E0DFDA]'
              }`}
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Voltar</span>
            </button>

            <button
              onClick={handleNext}
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-[#0A2E36] hover:bg-[#0F3A45] text-white rounded-xl text-xs font-bold font-jakarta flex items-center gap-2 transition-all cursor-pointer shadow-xs disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Enviando dados...</span>
                </>
              ) : currentStep === 11 ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>Concluir e Enviar</span>
                </>
              ) : (
                <>
                  <span>Próxima etapa</span>
                  <ChevronRight className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
