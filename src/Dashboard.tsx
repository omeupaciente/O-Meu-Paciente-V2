import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { exportElementToPng } from './lib/exportPagePng';
import { Doctor, FullPatientRecord, PreConsultaStatus } from './types/patient';
import { DOCTORS, MOCK_PATIENT_RECORDS } from './data/mockData';
import { isSupabaseConfigured, supabase } from './lib/supabaseClient';
import {
  INITIAL_CLINIC_FORMS,
  ClinicFormDefinition,
} from './forms/clinicForms';
import { Sidebar, NavItem } from './components/common/Sidebar';
import { OverviewView } from './components/dashboard/OverviewView';
import { PatientsView } from './components/dashboard/PatientsView';
import { PatientFichaView } from './components/dashboard/PatientFichaView';
import { ConfiguracoesView } from './components/dashboard/ConfiguracoesView';
import { FormConfigurationView } from './components/dashboard/FormConfigurationView';

import {
  SendPreConsultaModal,
  SendPreConsultaInitialPatient,
} from './components/modals/SendPreConsultaModal';
import { DoctorSwitchModal } from './components/modals/DoctorSwitchModal';
import { PatientFormTestModal } from './components/modals/PatientFormTestModal';

interface DashboardProps {
  userEmail?: string | null;
  isPlatformAdmin?: boolean;
  showDevShortcuts?: boolean;
  onSignOut?: () => void | Promise<void>;
}

export default function Dashboard({
  userEmail,
  isPlatformAdmin = false,
  showDevShortcuts = false,
  onSignOut,
}: DashboardProps) {
  const navigate = useNavigate();
  const [activeNav, setActiveNav] = useState<NavItem>('overview');
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor>(DOCTORS[0]);
  const [records, setRecords] = useState<FullPatientRecord[]>(MOCK_PATIENT_RECORDS);
  const [selectedPatientRecord, setSelectedPatientRecord] = useState<FullPatientRecord | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isExportingPng, setIsExportingPng] = useState(false);
  const captureRef = useRef<HTMLDivElement>(null);

  // Load real data from Supabase if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let isMounted = true;
    async function loadRealData() {
      try {
        const { data: pats, error: patErr } = await supabase!
          .from('patients')
          .select('*')
          .eq('doctor_id', selectedDoctor.id);

        if (patErr || !pats || pats.length === 0) {
          return;
        }

        const { data: invs } = await supabase!
          .from('invitations')
          .select('*')
          .eq('doctor_id', selectedDoctor.id);

        const { data: subs } = await supabase!
          .from('submissions')
          .select('*')
          .eq('doctor_id', selectedDoctor.id);

        const mapped: FullPatientRecord[] = pats.map((p: any) => {
          const inv = (invs || []).find((i: any) => i.patient_id === p.id);
          const sub = (subs || []).find((s: any) => s.patient_id === p.id);

          return {
            patient: {
              id: p.id,
              name: p.full_name,
              cpfMasked: p.cpf_masked || '***.000.000-**',
              cpfBlindHash: p.cpf_blind_hash || '',
              birthDate: p.birth_date || '1990-01-01',
              age: p.age || 35,
              gender: p.gender || 'Feminino',
              city: p.city || 'São Paulo',
              state: p.state || 'SP',
              profession: p.profession || '',
              phone: p.phone || '',
              email: p.email || '',
            },
            preConsulta: inv || sub ? {
              id: sub?.id || inv?.id || `pc-${p.id}`,
              patientId: p.id,
              doctorId: selectedDoctor.id,
              status: inv?.status === 'RECEBIDA' || sub ? 'RECEBIDA' : inv?.status === 'VISUALIZADA' ? 'VISUALIZADA' : 'AGUARDANDO',
              archived: Boolean(inv?.archived),
              sentAt: inv?.sent_at || sub?.submitted_at?.split('T')[0] || '2026-11-30',
              respondedAt: sub?.submitted_at?.split('T')[0],
              specialty: inv?.specialty || selectedDoctor.specialty,
              evaluationType: inv?.evaluation_type || '1ª vez',
              formName: inv?.form_name || 'Nutrologia',
              primaryGoal: sub?.primary_goal || 'Aguardando preenchimento.',
              chiefComplaint: sub?.chief_complaint || 'Aguardando envio.',
              declaredComorbidities: sub?.declared_comorbidities || [],
              medicationsInUse: sub?.medications_in_use || [],
              symptomsTags: sub?.symptoms_tags || [],
              lifestyleHabits: sub?.lifestyle_habits || {
                sleep: '—',
                exercise: '—',
                bowelHabit: '—',
                stressLevel: '—',
                dietPattern: '—',
                waterIntake: '—',
              },
              visualScales: [],
              alerts: [],
              attachedExams: [],
              fullResponses: sub?.full_responses || [],
              inviteToken: inv?.token_hash,
            } : undefined,
          };
        });

        if (isMounted && mapped.length > 0) {
          setRecords(mapped);
        }
      } catch {
        // Fallback to sample data on network error
      }
    }

    loadRealData();

    return () => {
      isMounted = false;
    };
  }, [selectedDoctor.id]);

  // B13: Expiração de sessão por inatividade (30 minutos) em consultório compartilhado
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const resetTimer = () => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        handleDisconnect();
      }, 30 * 60 * 1000);
    };

    const events = ['mousemove', 'keydown', 'click', 'scroll', 'touchstart'];
    events.forEach((event) => window.addEventListener(event, resetTimer));
    resetTimer();

    return () => {
      clearTimeout(timeoutId);
      events.forEach((event) => window.removeEventListener(event, resetTimer));
    };
  }, []);

  // Form Configuration & Test State
  const [clinicForms, setClinicForms] = useState<ClinicFormDefinition[]>(INITIAL_CLINIC_FORMS);
  const [editingFormId, setEditingFormId] = useState<string | null>(null);
  const [testingForm, setTestingForm] = useState<ClinicFormDefinition | null>(null);

  // Modals state
  const [isSendModalOpen, setIsSendModalOpen] = useState(false);
  const [resendPatient, setResendPatient] = useState<SendPreConsultaInitialPatient | null>(null);
  const [isDoctorSwitchModalOpen, setIsDoctorSwitchModalOpen] = useState(false);

  // Filter records by selected doctor context (Multi-tenant RLS isolation)
  const filteredRecordsForDoctor = records.filter(
    (r) => r.preConsulta?.doctorId === selectedDoctor.id
  );

  const handleSelectPatient = (record: FullPatientRecord) => {
    setSelectedPatientRecord(record);
  };

  const handleBackToList = () => {
    setSelectedPatientRecord(null);
  };

  const handleToggleViewed = () => {
    if (!selectedPatientRecord || !selectedPatientRecord.preConsulta) return;

    const updatedStatus: PreConsultaStatus =
      selectedPatientRecord.preConsulta.status === 'VISUALIZADA' ? 'RECEBIDA' : 'VISUALIZADA';

    const updated = records.map((r) => {
      if (r.preConsulta?.id === selectedPatientRecord.preConsulta?.id && r.preConsulta) {
        return {
          ...r,
          preConsulta: {
            ...r.preConsulta,
            status: updatedStatus,
          },
        };
      }
      return r;
    });

    setRecords(updated);
    setSelectedPatientRecord({
      ...selectedPatientRecord,
      preConsulta: {
        ...selectedPatientRecord.preConsulta,
        status: updatedStatus,
      },
    });
  };

  const handleDiscardRecord = (recordId: string) => {
    setRecords((prev) => {
      const hasSubmissionMatch = prev.some((r) => r.preConsulta?.id === recordId);
      return prev.filter((r) =>
        hasSubmissionMatch ? r.preConsulta?.id !== recordId : r.patient.id !== recordId
      );
    });
    if (
      selectedPatientRecord &&
      (selectedPatientRecord.preConsulta?.id
        ? selectedPatientRecord.preConsulta.id === recordId
        : selectedPatientRecord.patient.id === recordId)
    ) {
      setSelectedPatientRecord(null);
    }
  };

  const handleDisconnect = async () => {
    try {
      if (isSupabaseConfigured && supabase) {
        await supabase.auth.signOut();
      }
    } catch {
      // Ignore signOut errors and clear local session state
    }

    try {
      window.sessionStorage.removeItem('omp_demo_authenticated');
      for (const key of Object.keys(window.sessionStorage)) {
        if (key.startsWith('sb-')) {
          window.sessionStorage.removeItem(key);
        }
      }
    } catch {
      // Ignore storage failures
    }

    await onSignOut?.();
    navigate('/', { replace: true });
  };

  const handleExportPng = async () => {
    if (!captureRef.current || isExportingPng) return;
    setIsExportingPng(true);
    try {
      const pageSlug = selectedPatientRecord ? 'ficha' : activeNav;
      await exportElementToPng(captureRef.current, `o-meu-paciente-${pageSlug}.png`);
    } finally {
      setIsExportingPng(false);
    }
  };

  const handleToggleRecordStatus = (recordId: string) => {
    setRecords((prev) =>
      prev.map((r) => {
        if (
          (r.preConsulta?.id === recordId || r.patient.id === recordId) &&
          r.preConsulta
        ) {
          const nextStatus: PreConsultaStatus =
            r.preConsulta.status === 'VISUALIZADA' ? 'RECEBIDA' : 'VISUALIZADA';
          return {
            ...r,
            preConsulta: {
              ...r.preConsulta,
              status: nextStatus,
            },
          };
        }
        return r;
      })
    );
  };

  const handleToggleArchiveRecord = (recordId: string) => {
    setRecords((prev) => {
      const hasSubmissionMatch = prev.some((r) => r.preConsulta?.id === recordId);
      return prev.map((r) => {
        const matches = hasSubmissionMatch
          ? r.preConsulta?.id === recordId
          : r.patient.id === recordId;
        if (matches && r.preConsulta) {
          return {
            ...r,
            preConsulta: {
              ...r.preConsulta,
              archived: !r.preConsulta.archived,
            },
          };
        }
        return r;
      });
    });
    if (
      selectedPatientRecord?.preConsulta &&
      (selectedPatientRecord.preConsulta.id === recordId ||
        selectedPatientRecord.patient.id === recordId)
    ) {
      setSelectedPatientRecord({
        ...selectedPatientRecord,
        preConsulta: {
          ...selectedPatientRecord.preConsulta,
          archived: !selectedPatientRecord.preConsulta.archived,
        },
      });
    }
  };

  const handleOpenResendModal = (record: FullPatientRecord) => {
    setResendPatient({
      id: record.patient.id,
      name: record.patient.name,
      cpfMasked: record.patient.cpfMasked,
      phone: record.patient.phone,
      specialty: record.preConsulta?.specialty,
    });
    setIsSendModalOpen(true);
  };

  const handleLinkCreated = (newPatient: {
    existingPatientId?: string;
    name: string;
    cpf: string;
    cpfMasked: string;
    phone: string;
    evaluationType: '1ª vez' | 'Retorno' | 'Acompanhamento';
    template: string;
    link: string;
    token: string;
  }) => {
    const today = new Date().toISOString().split('T')[0];
    const isGeriatria = newPatient.template?.includes('Geriatria');
    const isEndocrino = newPatient.template?.includes('Endocrinologia');
    const isFca = newPatient.template?.includes('FCA');
    const derivedFormName = isFca
      ? 'FCA'
      : isGeriatria
        ? 'Geriatria'
        : isEndocrino
          ? 'Endocrinologia'
          : 'Nutrologia';
    const derivedSpecialty = isGeriatria
      ? 'Geriatria'
      : isEndocrino
        ? 'Endocrinologia'
        : selectedDoctor.specialty;

    if (newPatient.existingPatientId) {
      const existingList = records.filter((r) => r.patient.id === newPatient.existingPatientId);
      const baseRecord = existingList[0];
      const hasPendingOnly =
        existingList.length > 0 &&
        existingList.some((r) => r.preConsulta?.status === 'AGUARDANDO' && !r.preConsulta?.archived);

      if (hasPendingOnly) {
        setRecords((prev) =>
          prev.map((r) => {
            if (
              r.patient.id !== newPatient.existingPatientId ||
              !r.preConsulta ||
              r.preConsulta.status !== 'AGUARDANDO'
            ) {
              return r;
            }
            return {
              ...r,
              patient: {
                ...r.patient,
                name: newPatient.name,
                cpfMasked: newPatient.cpfMasked || r.patient.cpfMasked,
                phone: newPatient.phone || r.patient.phone,
              },
              preConsulta: {
                ...r.preConsulta,
                status: 'AGUARDANDO',
                archived: false,
                sentAt: today,
                respondedAt: undefined,
                inviteToken: newPatient.token,
                evaluationType: newPatient.evaluationType,
                formName: derivedFormName,
                specialty: derivedSpecialty,
              },
            };
          })
        );
        return;
      }

      if (baseRecord) {
        const newPendingRecord: FullPatientRecord = {
          patient: {
            ...baseRecord.patient,
            name: newPatient.name,
            cpfMasked: newPatient.cpfMasked || baseRecord.patient.cpfMasked,
            phone: newPatient.phone || baseRecord.patient.phone,
          },
          preConsulta: {
            id: `pc-${Date.now()}`,
            patientId: baseRecord.patient.id,
            doctorId: selectedDoctor.id,
            status: 'AGUARDANDO',
            archived: false,
            sentAt: today,
            inviteToken: newPatient.token,
            specialty: derivedSpecialty,
            evaluationType: newPatient.evaluationType,
            formName: derivedFormName,
            primaryGoal:
              'Aguardando preenchimento do formulário de pré-consulta pelo paciente ou familiar.',
            chiefComplaint: 'Aguardando envio das respostas.',
            declaredComorbidities: [],
            medicationsInUse: [],
            symptomsTags: [],
            lifestyleHabits: {
              sleep: 'Pendente',
              exercise: 'Pendente',
              bowelHabit: 'Pendente',
              stressLevel: 'Pendente',
              dietPattern: 'Pendente',
              waterIntake: 'Pendente',
            },
            visualScales: [],
            alerts: [],
            attachedExams: [],
            fullResponses: [],
          },
        };

        setRecords((prev) => [
          newPendingRecord,
          ...prev.map((r) =>
            r.patient.id === newPatient.existingPatientId && r.preConsulta
              ? {
                  ...r,
                  preConsulta: {
                    ...r.preConsulta,
                    archived: true,
                  },
                }
              : r
          ),
        ]);
      }
      return;
    }

    const newPatientId = `pat-${Date.now()}`;
    const newRecord: FullPatientRecord = {
      patient: {
        id: newPatientId,
        name: newPatient.name,
        cpfMasked: newPatient.cpfMasked || '***.728.190-**',
        cpfBlindHash: 'f991204812bc812904812a',
        birthDate: isGeriatria ? '1948-05-18' : '1992-05-10',
        age: isGeriatria ? 78 : 34,
        gender: isGeriatria ? 'Masculino' : 'Feminino',
        city: 'São Paulo',
        state: 'SP',
        profession: isGeriatria ? 'Aposentado' : 'Administradora',
        phone: newPatient.phone,
        email: 'paciente.novo@email.com',
      },
      preConsulta: {
        id: `pc-${Date.now()}`,
        patientId: newPatientId,
        doctorId: selectedDoctor.id,
        status: 'AGUARDANDO',
        archived: false,
        sentAt: today,
        inviteToken: newPatient.token,
        specialty: derivedSpecialty,
        evaluationType: newPatient.evaluationType,
        formName: derivedFormName,
        primaryGoal:
          'Aguardando preenchimento do formulário de pré-consulta pelo paciente ou familiar.',
        chiefComplaint: 'Aguardando envio das respostas.',
        declaredComorbidities: [],
        medicationsInUse: [],
        symptomsTags: [],
        lifestyleHabits: {
          sleep: 'Pendente',
          exercise: 'Pendente',
          bowelHabit: 'Pendente',
          stressLevel: 'Pendente',
          dietPattern: 'Pendente',
          waterIntake: 'Pendente',
        },
        visualScales: [],
        alerts: [],
        attachedExams: [],
        fullResponses: [],
      },
    };

    setRecords([newRecord, ...records]);
  };

  const handlePublishForm = (updatedForm: ClinicFormDefinition) => {
    setClinicForms((prev) =>
      prev.map((f) => (f.id === updatedForm.id ? updatedForm : f))
    );
  };

  const handleCreateForm = (newForm: ClinicFormDefinition) => {
    setClinicForms((prev) => [...prev, newForm]);
    setEditingFormId(newForm.id);
  };

  const editingForm = editingFormId
    ? clinicForms.find((f) => f.id === editingFormId) || null
    : null;

  const primaryDoctorForm =
    clinicForms.find((f) => f.doctorId === selectedDoctor.id) || clinicForms[0];

  const selectedPatientHistory = selectedPatientRecord
    ? filteredRecordsForDoctor
        .filter((r) => r.patient.id === selectedPatientRecord.patient.id)
        .sort((a, b) => {
          const da = Date.parse(a.preConsulta?.respondedAt || a.preConsulta?.sentAt || '') || 0;
          const db = Date.parse(b.preConsulta?.respondedAt || b.preConsulta?.sentAt || '') || 0;
          return db - da;
        })
    : [];

  return (
    <div
      ref={captureRef}
      className="flex h-screen bg-[#F3F2EE] text-[#172A30] overflow-hidden antialiased selection:bg-[#9DB2A9] selection:text-[#0A2E36]"
    >
      {/* Sidebar */}
      <Sidebar
        activeNav={activeNav}
        setActiveNav={(nav) => {
          setActiveNav(nav);
          setSelectedPatientRecord(null);
          if (nav !== 'settings') {
            setEditingFormId(null);
          }
        }}
        selectedDoctor={selectedDoctor}
        setSelectedDoctor={(doc) => {
          setSelectedDoctor(doc);
          setSelectedPatientRecord(null);
          setEditingFormId(null);
        }}
        onOpenSendModal={() => {
          setResendPatient(null);
          setIsSendModalOpen(true);
        }}
        onOpenDoctorSwitchModal={() => setIsDoctorSwitchModalOpen(true)}
        unreadPreConsultaCount={
          filteredRecordsForDoctor.filter(
            (r) => !r.preConsulta?.archived && r.preConsulta?.status === 'RECEBIDA'
          ).length
        }
        isAdmin={isPlatformAdmin}
        showDevShortcuts={showDevShortcuts}
        userEmail={userEmail}
        onSignOut={handleDisconnect}
        onExportPng={handleExportPng}
        isExportingPng={isExportingPng}
      />

      {/* Main App Content Area */}
      <div
        data-export-scroll="true"
        className="flex-1 flex flex-col min-w-0 overflow-y-auto"
      >
        {/* View Router */}
        <main className="flex-1 pb-12">
          {selectedPatientRecord ? (
            <PatientFichaView
              record={selectedPatientRecord}
              submissionHistory={selectedPatientHistory}
              onSelectHistoryRecord={(histRecord) => setSelectedPatientRecord(histRecord)}
              doctor={selectedDoctor}
              onBack={handleBackToList}
              onToggleViewed={handleToggleViewed}
              onResendRecord={handleOpenResendModal}
              onToggleArchiveRecord={handleToggleArchiveRecord}
              onDiscardRecord={handleDiscardRecord}
            />
          ) : (
            <>
              {activeNav === 'overview' && (
                <OverviewView
                  doctor={selectedDoctor}
                  records={filteredRecordsForDoctor}
                  onSelectPatient={handleSelectPatient}
                  onOpenSendModal={() => {
                    setResendPatient(null);
                    setIsSendModalOpen(true);
                  }}
                  onResendRecord={handleOpenResendModal}
                  onToggleRecordStatus={handleToggleRecordStatus}
                  onToggleArchiveRecord={handleToggleArchiveRecord}
                  onDiscardRecord={handleDiscardRecord}
                  onOpenPatientSimulator={() => setTestingForm(primaryDoctorForm)}
                />
              )}

              {activeNav === 'patients' && (
                <PatientsView
                  records={filteredRecordsForDoctor}
                  onSelectPatient={handleSelectPatient}
                  onOpenSendModal={() => {
                    setResendPatient(null);
                    setIsSendModalOpen(true);
                  }}
                  selectedDoctor={selectedDoctor}
                  searchQuery={searchQuery}
                  setSearchQuery={setSearchQuery}
                />
              )}



              {activeNav === 'settings' &&
                (editingForm ? (
                  <FormConfigurationView
                    form={editingForm}
                    doctor={selectedDoctor}
                    onBack={() => setEditingFormId(null)}
                    onPublish={handlePublishForm}
                    onTestAsPatient={(draftForm) => setTestingForm(draftForm)}
                  />
                ) : (
                  <ConfiguracoesView
                    doctor={selectedDoctor}
                    forms={clinicForms}
                    userEmail={userEmail}
                    onEditForm={(formId) => setEditingFormId(formId)}
                    onTestForm={(form) => setTestingForm(form)}
                    onCreateForm={handleCreateForm}
                  />
                ))}
            </>
          )}
        </main>
      </div>

      {/* MODALS */}
      {isSendModalOpen && (
        <SendPreConsultaModal
          doctor={selectedDoctor}
          initialPatient={resendPatient}
          onClose={() => {
            setIsSendModalOpen(false);
            setResendPatient(null);
          }}
          onLinkCreated={handleLinkCreated}
        />
      )}

      {isDoctorSwitchModalOpen && (
        <DoctorSwitchModal
          isOpen={isDoctorSwitchModalOpen}
          onClose={() => setIsDoctorSwitchModalOpen(false)}
          selectedDoctor={selectedDoctor}
          onSelectDoctor={(doc) => {
            setSelectedDoctor(doc);
            setSelectedPatientRecord(null);
            setEditingFormId(null);
          }}
        />
      )}

      {testingForm && (
        <PatientFormTestModal
          form={testingForm}
          doctor={selectedDoctor}
          onClose={() => setTestingForm(null)}
        />
      )}
    </div>
  );
}
