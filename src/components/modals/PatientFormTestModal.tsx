import React, { useState } from 'react';
import { X, RotateCcw, Smartphone, CheckCircle2, AlertCircle } from 'lucide-react';
import { Doctor } from '../../types/patient';
import { ClinicFormDefinition, BuilderRule } from '../../forms/clinicForms';
import { FormRenderer, Cabecalho, COR, FONTE_CORPO, FONTE_TITULO, TEMAS, TEMA_PADRAO } from '../patient/FormRenderer';

interface PatientFormTestModalProps {
  form: ClinicFormDefinition;
  doctor: Doctor;
  onClose: () => void;
}

function evaluateTriggeredRules(
  rules: BuilderRule[],
  answers: Record<string, unknown>
): Array<{ rule: BuilderRule; answerDisplay: string }> {
  const triggered: Array<{ rule: BuilderRule; answerDisplay: string }> = [];

  for (const rule of rules) {
    const val = answers[rule.when.question];
    if (val === undefined || val === null || val === '') continue;

    if (rule.when.equals !== undefined) {
      if (Array.isArray(val)) {
        if (val.includes(rule.when.equals)) {
          triggered.push({ rule, answerDisplay: val.join(', ') });
        }
      } else if (String(val) === rule.when.equals) {
        triggered.push({ rule, answerDisplay: String(val) });
      }
    } else if (rule.when.has_any_except !== undefined && Array.isArray(val)) {
      const relevant = val.filter((item) => !rule.when.has_any_except!.includes(String(item)));
      if (relevant.length > 0) {
        triggered.push({ rule, answerDisplay: relevant.join(', ') });
      }
    }
  }

  return triggered;
}

export const PatientFormTestModal: React.FC<PatientFormTestModalProps> = ({
  form,
  doctor,
  onClose,
}) => {
  const [sessionKey, setSessionKey] = useState(0);
  const [completedData, setCompletedData] = useState<{
    answers: Record<string, unknown>;
    filledBy: string;
    triggered: Array<{ rule: BuilderRule; answerDisplay: string }>;
  } | null>(null);

  const tema = TEMAS[form.theme ?? ''] ?? TEMA_PADRAO;
  const doctorInfo = {
    display_name: doctor.name,
    logo_path: doctor.logoPath ?? (doctor.id === 'doc-rodrigo' ? '/brand/dr-rodrigo-branco.svg' : null),
    crm: doctor.crm,
    rqe: doctor.rqe,
  };

  const handleRestart = () => {
    setCompletedData(null);
    setSessionKey((k) => k + 1);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0F2429]/65 backdrop-blur-[2px] flex flex-col items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Testar formulário ${form.title} como paciente`}
    >
      {/* Top Bar */}
      <div className="w-[390px] max-w-[calc(100vw-2rem)] flex items-center justify-between gap-3 mb-3 px-4 py-2.5 bg-[#FBFBF9] border border-[#E0DFDA] rounded-xl text-xs font-dm text-[#172A30] shadow-sm">
        <div className="flex items-center gap-2 min-w-0">
          <Smartphone className="w-4 h-4 text-[#0F3A45] shrink-0" />
          <span className="truncate text-[#586870]">
            Modo de teste · <strong className="text-[#172A30]">não entra em Pacientes</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleRestart}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#0F3A45] hover:bg-[#EBEAE5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reiniciar</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar teste"
            className="p-1.5 rounded-lg text-[#586870] hover:text-[#172A30] hover:bg-[#EBEAE5] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Real Mobile Frame (390px) */}
      <div className="w-[390px] max-w-[calc(100vw-2rem)] h-[min(844px,calc(100vh-5.5rem))] rounded-[32px] border-[4px] border-[#172A30] bg-[#F3F2EE] shadow-2xl overflow-hidden flex flex-col">
        {completedData ? (
          <div className="flex-1 flex flex-col overflow-y-auto bg-[#F3F2EE]">
            <Cabecalho
              completo={false}
              doctor={doctorInfo}
              especialidade={form.specialty}
              intro={form.intro}
              tema={tema}
            />
            <div className="flex-1 p-6 flex flex-col justify-center">
              <div className="text-center space-y-3 mb-6">
                <div className="w-12 h-12 rounded-full bg-[#3B5C51] text-white flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h2
                  style={{ fontFamily: FONTE_TITULO, color: COR.texto }}
                  className="text-xl font-semibold"
                >
                  Pré-consulta enviada (teste)
                </h2>
                <p
                  style={{ fontFamily: FONTE_CORPO, color: COR.textoSecundario }}
                  className="text-sm leading-relaxed"
                >
                  O paciente veria a tela de confirmação. Como este é um teste, nenhuma resposta foi gravada em Pacientes.
                </p>
              </div>

              {/* Triggered Attention Signals Report */}
              <div className="bg-[#FBFBF9] border border-[#E0DFDA] rounded-2xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#586870] font-dm">
                    Sinais de atenção disparados
                  </span>
                  <span className="text-xs font-semibold tabular-nums text-[#0F3A45]">
                    {completedData.triggered.length} de {form.rules.length}
                  </span>
                </div>

                {completedData.triggered.length === 0 ? (
                  <p className="text-xs text-[#586870] leading-relaxed">
                    Nenhum sinal de atenção foi ativado com as respostas deste teste.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {completedData.triggered.map(({ rule, answerDisplay }) => (
                      <div
                        key={rule.key}
                        className="p-3 rounded-xl bg-[#F4F1EC] border border-[#E0DFDA] space-y-1"
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[#7A500C]">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Atenção · {rule.label}</span>
                        </div>
                        <p className="text-xs text-[#172A30]">
                          Resposta: {answerDisplay}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-2.5">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-[#0F3A45] text-[#0F3A45] text-xs font-bold hover:bg-[#EBEAE5] transition-colors cursor-pointer"
                >
                  Testar novamente
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-[#0F3A45] text-white text-xs font-bold hover:bg-[#174A57] transition-colors cursor-pointer"
                >
                  Voltar ao editor
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div key={sessionKey} className="flex-1 overflow-y-auto">
            <FormRenderer
              formConfig={form as any}
              doctor={doctorInfo}
              invitationId="test-preview"
              initialAnswers={{}}
              initialScreen={0}
              isTestMode
              onSaveDraft={async () => {}}
              onComplete={async (answers, filledBy) => {
                const triggered = evaluateTriggeredRules(form.rules, answers);
                setCompletedData({ answers, filledBy, triggered });
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};
