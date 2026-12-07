import {
  DIABETES_PATIENT_PROFILE,
  INITIAL_DIABETES_CONFIG,
  INITIAL_TREATMENT_HISTORY,
  INITIAL_TREATMENT_PLAN,
  MOCK_GLUCOSE_READINGS,
  MOCK_INSULIN_RECORDS,
  MOCK_PRESSURE_READINGS,
} from '../data/diabetesMockData';
import { INITIAL_TODAY_RECORDS } from '../data/patientAppMockData';
import {
  DiabetesPatientProfile,
  GlucoseMoment,
  GlucoseReading,
  InsulinRecord,
  PatientDiabetesConfig,
  PressureReading,
  TreatmentHistoryEntry,
  TreatmentPlan,
} from '../types/diabetesApp';
import { PatientAppRecord } from '../types/patientMobileApp';

const STORAGE_KEY = 'omp_diabetes_store_v1';
const EVENT_NAME = 'omp_diabetes_sync_event';

export interface StoredDiabetesPatient {
  id: string;
  cpf: string;
  phone: string;
  profile: DiabetesPatientProfile;
  config: PatientDiabetesConfig;
  treatment: TreatmentPlan;
  treatmentHistory: TreatmentHistoryEntry[];
  glucoseReadings: GlucoseReading[];
  pressureReadings: PressureReading[];
  insulinRecords: InsulinRecord[];
  patientAppRecords: PatientAppRecord[];
  createdAt: string;
}

export interface DiabetesStoreData {
  activePatientId: string;
  patients: StoredDiabetesPatient[];
}

function getInitialStore(): DiabetesStoreData {
  const defaultPatientId = 'pat-carol-carmen';
  const today = new Date().toISOString().split('T')[0];

  const defaultPatient: StoredDiabetesPatient = {
    id: defaultPatientId,
    cpf: '***.618.240-**',
    phone: '(44) 99912-3408',
    profile: {
      name: 'Carmen Lúcia Prado',
      age: 85,
      gender: 'Feminino',
      cityUf: 'Umuarama/PR',
      specialty: 'Endocrinologia',
      caregiverNote: 'WhatsApp: (44) 99912-3408 · Cuidadora: Ana (filha)',
      trackingSummary: 'Acompanhamento: glicemia, insulina e pressão arterial',
      lastVisitDate: '2026-10-25',
      referenceToday: today,
      lastExam: {
        name: 'HbA1c',
        value: '7,6%',
        date: '05/11/2026',
      },
    },
    config: {
      ...INITIAL_DIABETES_CONFIG,
      appUserMode: 'paciente_e_cuidador',
      caregiverRelation: 'Ana (filha)',
      lastUpdatedBy: 'Dra. Carolina Ziliotto',
    },
    treatment: {
      ...INITIAL_TREATMENT_PLAN,
      lastUpdatedAt: today,
    },
    treatmentHistory: INITIAL_TREATMENT_HISTORY,
    glucoseReadings: MOCK_GLUCOSE_READINGS,
    pressureReadings: MOCK_PRESSURE_READINGS,
    insulinRecords: MOCK_INSULIN_RECORDS,
    patientAppRecords: INITIAL_TODAY_RECORDS,
    createdAt: today,
  };

  return {
    activePatientId: defaultPatientId,
    patients: [defaultPatient],
  };
}

export function loadDiabetesStore(): DiabetesStoreData {
  if (typeof window === 'undefined') return getInitialStore();

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = getInitialStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.patients) || parsed.patients.length === 0) {
      const initial = getInitialStore();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    parsed.patients.forEach((p: StoredDiabetesPatient) => {
      const isCarmen =
        p.id === 'pat-carol-carmen' ||
        p.id === 'pac-carmen-belarmino' ||
        p.profile?.name?.toLowerCase().includes('carmen');

      if (isCarmen) {
        p.profile.name = 'Carmen Lúcia Prado';
        p.profile.age = 85;
        p.profile.cityUf = 'Umuarama/PR';
        p.cpf = '***.618.240-**';
        p.phone = '(44) 99912-3408';
        if (p.config) {
          p.config.caregiverRelation = 'Ana (filha)';
          p.config.lastUpdatedBy = 'Dra. Carolina Ziliotto';
        }
      }

      if (!p.treatment) {
        p.treatment = { ...INITIAL_TREATMENT_PLAN };
      } else {
        if (!p.treatment.medications || p.treatment.medications.length === 0) {
          p.treatment.medications = [...INITIAL_TREATMENT_PLAN.medications];
        }
        if (!p.treatment.insulins || p.treatment.insulins.length === 0) {
          p.treatment.insulins = [...INITIAL_TREATMENT_PLAN.insulins];
        }
      }
    });

    if (parsed.activePatientId === 'pac-carmen-belarmino') {
      const hasCarmen = parsed.patients.find(
        (p: StoredDiabetesPatient) => p.id === 'pat-carol-carmen' || p.id === 'pac-carmen-belarmino'
      );
      if (hasCarmen) {
        parsed.activePatientId = hasCarmen.id;
      }
    }

    return parsed;
  } catch {
    return getInitialStore();
  }
}

export function saveDiabetesStore(data: DiabetesStoreData): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent(EVENT_NAME, { detail: data }));
  } catch (err) {
    console.error('Falha ao salvar dados de diabetes:', err);
  }
}

export function getActivePatient(patientId?: string): StoredDiabetesPatient {
  const store = loadDiabetesStore();
  if (patientId) {
    const found = store.patients.find(
      (p) =>
        p.id === patientId ||
        (patientId.toLowerCase().includes('carmen') &&
          (p.id.toLowerCase().includes('carmen') || p.profile.name.toLowerCase().includes('carmen')))
    );
    if (found) return found;
  }
  const active = store.patients.find((p) => p.id === store.activePatientId);
  return active || store.patients[0];
}

export function setActivePatientId(id: string): void {
  const store = loadDiabetesStore();
  if (store.patients.some((p) => p.id === id)) {
    store.activePatientId = id;
    saveDiabetesStore(store);
  }
}

/**
 * Cadastra um novo paciente real de diabetes no consultório
 */
export function registerRealDiabetesPatient(params: {
  name: string;
  cpfMasked: string;
  phone: string;
  age: number;
  gender: 'Feminino' | 'Masculino';
  cityUf?: string;
  caregiverName?: string;
  caregiverRelation?: string;
  diabetesType: 'tipo1' | 'tipo2_sem_insulina' | 'tipo2_com_insulina' | 'pre_diabetes' | 'gestacional';
  hba1cTarget?: string;
  glucoseBeforeMin?: number;
  glucoseBeforeMax?: number;
  glucoseAfterMax?: number;
  pressureSystolicMax?: number;
  pressureDiastolicMax?: number;
}): StoredDiabetesPatient {
  const store = loadDiabetesStore();
  const id = `pac-diab-${Date.now()}`;
  const today = new Date().toISOString().split('T')[0];
  const dateFormatted = new Date().toLocaleDateString('pt-BR');

  const templateId =
    params.diabetesType === 'pre_diabetes'
      ? 'pre_diabetes'
      : params.diabetesType === 'tipo2_sem_insulina'
        ? 'tipo2_sem_insulina'
        : 'tipo2_com_insulina';

  const newPatient: StoredDiabetesPatient = {
    id,
    cpf: params.cpfMasked,
    phone: params.phone,
    profile: {
      name: params.name,
      age: params.age,
      gender: params.gender,
      cityUf: params.cityUf || 'São Paulo/SP',
      specialty: 'Endocrinologia',
      caregiverNote: params.caregiverName
        ? `Acompanhado por ${params.caregiverName} (${params.caregiverRelation || 'familiar'})`
        : 'Uso autônomo pelo paciente',
      trackingSummary:
        params.diabetesType === 'tipo2_com_insulina' || params.diabetesType === 'tipo1'
          ? 'Acompanhamento: glicemia, insulina e pressão'
          : 'Acompanhamento: glicemia e pressão arterial',
      lastVisitDate: today,
      referenceToday: today,
      lastExam: {
        name: 'HbA1c',
        value: params.hba1cTarget || '7,0%',
        date: dateFormatted,
      },
    },
    config: {
      ...INITIAL_DIABETES_CONFIG,
      templateId,
      appUserMode: params.caregiverName ? 'paciente_e_cuidador' : 'paciente',
      caregiverRelation: params.caregiverRelation || 'Familiar',
      hba1cTarget: params.hba1cTarget || '7,0%',
      glucoseTargets: {
        beforeMealMin: params.glucoseBeforeMin ?? 80,
        beforeMealMax: params.glucoseBeforeMax ?? 130,
        afterMealMax: params.glucoseAfterMax ?? 180,
        lowThreshold: 70,
      },
      pressureTargets: {
        systolicMax: params.pressureSystolicMax ?? 130,
        diastolicMax: params.pressureDiastolicMax ?? 80,
      },
      lastUpdatedAt: dateFormatted,
      lastUpdatedBy: 'Dra. Carolina',
    },
    treatment: {
      ...INITIAL_TREATMENT_PLAN,
      lastUpdatedAt: today,
    },
    treatmentHistory: [
      {
        id: `th-${Date.now()}`,
        date: today,
        author: 'Dra. Carolina',
        summary: 'Início do acompanhamento contínuo no app O Meu Paciente.',
      },
    ],
    glucoseReadings: [],
    pressureReadings: [],
    insulinRecords: [],
    patientAppRecords: [],
    createdAt: today,
  };

  store.patients.unshift(newPatient);
  store.activePatientId = id;
  saveDiabetesStore(store);

  return newPatient;
}

/**
 * Adiciona um registro feito no App do Paciente (celular) e sincroniza
 * instantaneamente com a visão médica do consultório (caderneta, gráficos, etc.)
 */
export function addPatientRecordFromMobile(
  patientId: string,
  record: PatientAppRecord
): void {
  const store = loadDiabetesStore();
  const patient = store.patients.find((p) => p.id === patientId) || store.patients[0];
  if (!patient) return;

  const todayStr = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  // 1. Guarda na lista do app mobile do paciente
  const existingIdx = patient.patientAppRecords.findIndex((r) => r.id === record.id);
  if (existingIdx >= 0) {
    patient.patientAppRecords[existingIdx] = record;
  } else {
    patient.patientAppRecords.unshift(record);
  }

  // 2. Transforma no formato clínico da Caderneta e Visão Médica
  if (record.kind === 'glucose') {
    const numVal = typeof record.value === 'number' ? record.value : record.value === 'HI' ? 400 : 40;
    const momentMap: Record<string, GlucoseMoment> = {
      antes_cafe: 'antes_cafe',
      depois_cafe: 'depois_cafe',
      antes_almoco: 'antes_almoco',
      depois_almoco: 'depois_almoco',
      antes_jantar: 'antes_jantar',
      depois_jantar: 'depois_jantar',
      outro_horario: 'antes_cafe',
    };

    const newReading: GlucoseReading = {
      id: record.id || `gl-${Date.now()}`,
      date: todayStr,
      time: record.time?.replace('h', ':') || nowTime,
      moment: momentMap[record.moment] || 'antes_cafe',
      value: numVal,
      symptoms: (record.symptoms || []).map(String),
      note: record.note,
      recordedBy: record.recordedBy === 'cuidador' ? 'cuidadora' : 'paciente',
      recordedByLabel: record.recordedByName || 'Paciente',
    };

    const gIdx = patient.glucoseReadings.findIndex((g) => g.id === newReading.id);
    if (gIdx >= 0) {
      patient.glucoseReadings[gIdx] = newReading;
    } else {
      patient.glucoseReadings.unshift(newReading);
    }
  } else if (record.kind === 'pressure') {
    const newPressure: PressureReading = {
      id: record.id || `pr-${Date.now()}`,
      date: todayStr,
      time: record.time?.replace('h', ':') || nowTime,
      period: record.periodLabel === 'Noite' ? 'noite' : 'manha',
      systolic: record.systolic,
      diastolic: record.diastolic,
      symptoms: (record.symptoms || []).map(String),
      note: record.note,
      recordedBy: record.recordedBy === 'cuidador' ? 'cuidadora' : 'paciente',
      recordedByLabel: record.recordedByName || 'Paciente',
    };

    const pIdx = patient.pressureReadings.findIndex((p) => p.id === newPressure.id);
    if (pIdx >= 0) {
      patient.pressureReadings[pIdx] = newPressure;
    } else {
      patient.pressureReadings.unshift(newPressure);
    }
  } else if (record.kind === 'insulin') {
    const newInsulin: InsulinRecord = {
      id: record.id || `ins-${Date.now()}`,
      date: todayStr,
      time: record.time?.replace('h', ':') || nowTime,
      name: record.insulinName || 'NPH',
      prescribedDose: record.orientedDose,
      appliedDose: record.appliedDose ?? undefined,
      status: record.appliedDose === 0 || record.status === 'nao_aplicada' ? 'nao_aplicada' : 'aplicada',
      note: record.note,
      recordedBy: record.recordedBy === 'cuidador' ? 'cuidadora' : 'paciente',
      recordedByLabel: record.recordedByName || 'Paciente',
    };

    const iIdx = patient.insulinRecords.findIndex((i) => i.id === newInsulin.id);
    if (iIdx >= 0) {
      patient.insulinRecords[iIdx] = newInsulin;
    } else {
      patient.insulinRecords.unshift(newInsulin);
    }
  }

  saveDiabetesStore(store);
}

/**
 * Adiciona um registro clínico diretamente pela visão médica (consultório)
 */
export function addDoctorMeasurement(
  patientId: string,
  type: 'glucose' | 'pressure' | 'insulin',
  data: {
    value?: number;
    moment?: GlucoseMoment;
    systolic?: number;
    diastolic?: number;
    insulinName?: string;
    insulinDose?: number;
    note?: string;
  }
): void {
  const store = loadDiabetesStore();
  const patient = store.patients.find((p) => p.id === patientId) || store.patients[0];
  if (!patient) return;

  const todayStr = new Date().toISOString().split('T')[0];
  const nowTime = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

  if (type === 'glucose' && data.value) {
    const reading: GlucoseReading = {
      id: `gl-doc-${Date.now()}`,
      date: todayStr,
      time: nowTime,
      moment: data.moment || 'antes_almoco',
      value: data.value,
      note: data.note ? `[Consultório] ${data.note}` : '[Consultório - Dra. Carolina]',
      recordedBy: 'paciente',
      recordedByLabel: 'Consultório (Dra. Carolina)',
    };
    patient.glucoseReadings.unshift(reading);
  } else if (type === 'pressure' && data.systolic && data.diastolic) {
    const reading: PressureReading = {
      id: `pr-doc-${Date.now()}`,
      date: todayStr,
      time: nowTime,
      period: 'manha',
      systolic: data.systolic,
      diastolic: data.diastolic,
      note: data.note ? `[Consultório] ${data.note}` : '[Aferição em consulta]',
      recordedBy: 'paciente',
      recordedByLabel: 'Consultório (Dra. Carolina)',
    };
    patient.pressureReadings.unshift(reading);
  } else if (type === 'insulin' && data.insulinName && data.insulinDose) {
    const reading: InsulinRecord = {
      id: `ins-doc-${Date.now()}`,
      date: todayStr,
      time: nowTime,
      name: data.insulinName,
      prescribedDose: data.insulinDose,
      appliedDose: data.insulinDose,
      status: 'aplicada',
      note: data.note ? `[Orientação médica] ${data.note}` : '[Prescrito]',
      recordedBy: 'paciente',
      recordedByLabel: 'Dra. Carolina',
    };
    patient.insulinRecords.unshift(reading);
  }

  saveDiabetesStore(store);
}

/**
 * Gera o link de envio e mensagem pronta para o WhatsApp
 */
export function buildPatientShareInfo(patient: StoredDiabetesPatient, origin?: string) {
  const host = origin || (typeof window !== 'undefined' ? window.location.origin : '');
  const appUrl = `${host}/app-paciente?p=${encodeURIComponent(patient.id)}`;
  const doctorName = patient.config.lastUpdatedBy || 'Dra. Carolina Ziliotto';

  const whatsappMessage = encodeURIComponent(
    `Olá, ${patient.profile.name}! 🌟\n\n` +
    `Aqui é da equipe da ${doctorName}. Preparamos seu aplicativo individual de acompanhamento do diabetes.\n\n` +
    `Toque no link abaixo pelo seu celular para abrir e começar a registrar suas medições:\n` +
    `${appUrl}\n\n` +
    `Você também pode instalar o ícone direto na tela inicial do seu celular para facilitar o uso diário!\n` +
    `Qualquer dúvida, estamos à disposição no consultório.`
  );

  return {
    appUrl,
    whatsappUrl: `https://wa.me/?text=${whatsappMessage}`,
  };
}
