import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  FormRenderer,
  Cabecalho,
  COR,
  TEMAS,
  TEMA_PADRAO,
  FONTE_TITULO,
  FONTE_CORPO,
  type DoctorInfo,
  type Tema,
} from '../../components/patient/FormRenderer';

// Página do paciente. Segue design-e-layout.md, seções 4.1 e 4.6.

const FUNCTIONS_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;
const ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

function postJson(path: string, body: unknown) {
  return fetch(`${FUNCTIONS_URL}/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: ANON_KEY },
    body: JSON.stringify(body),
  });
}

function mascaraCpf(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
}

type Estado =
  | 'carregando'
  | 'nao_encontrado'
  | 'substituido'
  | 'enviado'
  | 'confirmar_cpf'
  | 'formulario';

// Assinatura discreta, só nas telas de situação (design-e-layout.md 3).
function AssinaturaOMP() {
  return (
    <p
      style={{
        marginTop: 40,
        fontFamily: FONTE_CORPO,
        fontSize: 13,
        color: COR.textoSecundario,
      }}
    >
      tecnologia O Meu Paciente
    </p>
  );
}

// Telas de situação: ícone em círculo de 64 px, título, traço, texto, nota (4.6).
function TelaDeSituacao({
  icone,
  titulo,
  texto,
  nota,
  tema,
  assinatura,
}: {
  icone: string;
  titulo: string;
  texto: string;
  nota?: string;
  tema: Tema;
  assinatura?: boolean;
}) {
  return (
    <div style={{ padding: '48px 24px 40px' }}>
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <div
          aria-hidden="true"
          style={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            background: COR.neutroApoio,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 28,
          }}
        >
          {icone}
        </div>
        <h1
          style={{
            margin: '24px 0 0',
            fontFamily: FONTE_TITULO,
            fontSize: 24,
            fontWeight: 600,
            lineHeight: 1.25,
            color: tema.titulo,
          }}
        >
          {titulo}
        </h1>
        <div
          aria-hidden="true"
          style={{ marginTop: 12, width: 32, height: 3, background: tema.traco, borderRadius: 2 }}
        />
        <p
          style={{
            margin: '20px 0 0',
            fontFamily: FONTE_CORPO,
            fontSize: 17,
            lineHeight: 1.55,
            color: COR.texto,
          }}
        >
          {texto}
        </p>
        {nota && (
          <p
            style={{
              margin: '12px 0 0',
              fontFamily: FONTE_CORPO,
              fontSize: 15,
              lineHeight: 1.5,
              color: COR.textoSecundario,
            }}
          >
            {nota}
          </p>
        )}
        {assinatura && <AssinaturaOMP />}
      </div>
    </div>
  );
}

export function PatientPage() {
  const { token } = useParams<{ token: string }>();

  const [estado, setEstado] = useState<Estado>('carregando');
  const [doctor, setDoctor] = useState<DoctorInfo | null>(null);
  const [article, setArticle] = useState<string>('o');
  const [formKey, setFormKey] = useState<string | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [formConfig, setFormConfig] = useState<any>(null);
  const [invitationId, setInvitationId] = useState('');
  const [respostasIniciais, setRespostasIniciais] = useState<Record<string, unknown>>({});
  const [telaInicial, setTelaInicial] = useState(0);

  const [cpf, setCpf] = useState('');
  const [erroCpf, setErroCpf] = useState<string | null>(null);
  const [bloqueado, setBloqueado] = useState(false);
  const [minutos, setMinutos] = useState(0);
  const [verificando, setVerificando] = useState(false);
  const [focoCpf, setFocoCpf] = useState(false);

  const tema: Tema = TEMAS[formConfig?.theme ?? ''] ?? TEMA_PADRAO;

  // 1. Abrir o convite
  useEffect(() => {
    if (!token) {
      setEstado('nao_encontrado');
      return;
    }
    postJson('patient-open', { token })
      .then((r) => r.json())
      .then((data) => {
        if (data.status === 'not_found') {
          setEstado('nao_encontrado');
        } else if (data.status === 'submitted') {
          setEstado('enviado');
        } else if (data.status === 'replaced') {
          setEstado('substituido');
        } else {
          setDoctor({
            display_name: data.doctor?.display_name ?? '',
            logo_path: data.doctor?.logo_path ?? null,
            crm: data.doctor?.crm ?? null,
            rqe: data.doctor?.rqe ?? null,
          });
          setArticle(data.doctor?.article ?? 'o');
          setFormKey(data.form_key || null);
          setInvitationId(data.invitation_id || '');
          setRespostasIniciais(data.draft?.answers ?? {});
          setTelaInicial(data.draft?.current_screen ?? 0);
          setEstado('confirmar_cpf');
        }
      })
      .catch(() => setEstado('nao_encontrado'));
  }, [token]);

  // 2. Carregar a definição do formulário
  useEffect(() => {
    if (!formKey) return;
    import(`../../forms/${formKey}.form.json`)
      .then((m) => setFormConfig(m.default))
      .catch(() => setEstado('nao_encontrado'));
  }, [formKey]);

  const confirmarCpf = async () => {
    const digitos = cpf.replace(/\D/g, '');
    if (digitos.length !== 11) {
      setErroCpf('Digite os 11 números do CPF.');
      return;
    }
    setVerificando(true);
    setErroCpf(null);
    try {
      const res = await postJson('patient-confirm-cpf', {
        invitation_id: invitationId,
        cpf: digitos,
      });
      const data = await res.json();
      if (data.ok) {
        setEstado('formulario');
      } else if (data.locked) {
        setBloqueado(true);
        setMinutos(data.wait_minutes || 15);
      } else {
        setErroCpf('CPF não confere. Tente novamente.');
      }
    } catch {
      setErroCpf('Não conseguimos verificar agora. Confira sua internet e tente de novo.');
    } finally {
      setVerificando(false);
    }
  };

  const salvarRascunho = async (answers: Record<string, unknown>, tela: number) => {
    try {
      await postJson('patient-save-draft', {
        invitation_id: invitationId,
        answers,
        current_screen: tela,
      });
    } catch {
      // Falha de rascunho não pode travar o paciente.
    }
  };

  const concluir = async (
    answers: Record<string, unknown>,
    filledBy: string,
    filledByName: string,
    filledByRelation: string
  ) => {
    const res = await postJson('patient-submit', {
      invitation_id: invitationId,
      answers,
      consent_accepted: true,
      filled_by: filledBy,
      filled_by_name: filledByName,
      filled_by_relation: filledByRelation,
    });
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Erro ao enviar');
    setEstado('enviado');
  };

  // ---- Telas ----

  if (estado === 'carregando') {
    return (
      <div
        style={{
          minHeight: '100dvh',
          background: COR.fundo,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <span
          role="status"
          aria-label="Carregando"
          style={{
            width: 32,
            height: 32,
            border: `3px solid ${COR.borda}`,
            borderTopColor: TEMA_PADRAO.principal,
            borderRadius: '50%',
            animation: 'omp-girar 1s linear infinite',
          }}
        />
        <style>{`@keyframes omp-girar { to { transform: rotate(360deg) } }`}</style>
      </div>
    );
  }

  // Sem cabeçalho quando o médico é desconhecido (4.6).
  if (estado === 'nao_encontrado') {
    return (
      <div style={{ minHeight: '100dvh', background: COR.fundo }}>
        <TelaDeSituacao
          icone="⛓️‍💥"
          titulo="Não encontramos esta pré-consulta"
          texto="Confira se o link foi copiado inteiro. Se o problema continuar, peça um novo link ao consultório."
          tema={TEMA_PADRAO}
          assinatura
        />
      </div>
    );
  }

  if (estado === 'substituido') {
    return (
      <div style={{ minHeight: '100dvh', background: COR.fundo }}>
        <TelaDeSituacao
          icone="⛓️‍💥"
          titulo="Este link foi substituído"
          texto="O consultório gerou um link novo para você. Procure a mensagem mais recente."
          tema={TEMA_PADRAO}
          assinatura
        />
      </div>
    );
  }

  if (estado === 'enviado') {
    const preposicao = article === 'a' ? 'à' : 'ao';
    const texto = doctor?.display_name
      ? `Suas informações foram enviadas ${preposicao} ${doctor.display_name}. Obrigado por responder.`
      : 'Suas informações já foram enviadas. Obrigado por responder.';
    return (
      <div style={{ minHeight: '100dvh', background: COR.fundo }}>
        <TelaDeSituacao
          icone="✓"
          titulo="Tudo certo!"
          texto={texto}
          nota="Você já pode fechar esta página."
          tema={tema}
          assinatura
        />
      </div>
    );
  }

  if (estado === 'confirmar_cpf' && doctor) {
    return (
      <div
        style={{
          minHeight: '100dvh',
          background: COR.fundo,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Cabecalho
          completo={false}
          doctor={doctor}
          especialidade={formConfig?.specialty ?? ''}
          intro=""
          tema={tema}
        />

        <main style={{ flex: 1, padding: '48px 24px 40px' }}>
          <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <h1
              style={{
                margin: 0,
                fontFamily: FONTE_TITULO,
                fontSize: 24,
                fontWeight: 600,
                lineHeight: 1.25,
                color: tema.titulo,
              }}
            >
              Confirme seu CPF para começar
            </h1>
            <div
              aria-hidden="true"
              style={{ marginTop: 12, width: 32, height: 3, background: tema.traco, borderRadius: 2 }}
            />
            <p
              style={{
                margin: '14px 0 0',
                fontFamily: FONTE_CORPO,
                fontSize: 15,
                lineHeight: 1.5,
                color: COR.textoSecundario,
              }}
            >
              É para garantir que estas perguntas chegaram à pessoa certa.
            </p>

            <div style={{ marginTop: 26 }}>
              <label
                htmlFor="cpf"
                style={{
                  display: 'block',
                  marginBottom: 12,
                  fontFamily: FONTE_CORPO,
                  fontSize: 17,
                  fontWeight: 500,
                  color: COR.texto,
                }}
              >
                CPF
              </label>
              <input
                id="cpf"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={cpf}
                onChange={(e) => setCpf(mascaraCpf(e.target.value))}
                onFocus={() => setFocoCpf(true)}
                onBlur={() => setFocoCpf(false)}
                placeholder="000.000.000-00"
                disabled={bloqueado}
                aria-invalid={!!erroCpf}
                style={{
                  width: '100%',
                  height: 58,
                  padding: '0 16px',
                  borderRadius: 12,
                  border: `1.5px solid ${
                    erroCpf ? COR.critico : focoCpf ? COR.foco : COR.contornoCampo
                  }`,
                  boxShadow: focoCpf ? `0 0 0 3px ${COR.foco}40` : 'none',
                  background: COR.superficie,
                  color: COR.texto,
                  fontFamily: FONTE_CORPO,
                  fontSize: 17,
                  letterSpacing: '0.02em',
                  outline: 'none',
                  opacity: bloqueado ? 0.5 : 1,
                }}
              />

              {erroCpf && (
                <p
                  role="alert"
                  style={{
                    marginTop: 10,
                    display: 'flex',
                    gap: 6,
                    alignItems: 'flex-start',
                    fontFamily: FONTE_CORPO,
                    fontSize: 15,
                    color: COR.critico,
                  }}
                >
                  <span aria-hidden="true">⚠</span>
                  <span>{erroCpf}</span>
                </p>
              )}

              {bloqueado && (
                <p
                  role="alert"
                  style={{
                    marginTop: 10,
                    display: 'flex',
                    gap: 6,
                    alignItems: 'flex-start',
                    fontFamily: FONTE_CORPO,
                    fontSize: 15,
                    color: COR.critico,
                  }}
                >
                  <span aria-hidden="true">⚠</span>
                  <span>
                    Muitas tentativas. Aguarde {minutos} minuto{minutos !== 1 ? 's' : ''} e tente de novo.
                  </span>
                </p>
              )}
            </div>
          </div>
        </main>

        <div
          style={{
            position: 'sticky',
            bottom: 0,
            background: COR.fundo,
            borderTop: `1px solid ${COR.borda}`,
            padding: '12px 24px',
            paddingBottom: 'calc(16px + env(safe-area-inset-bottom))',
          }}
        >
          <div style={{ maxWidth: 600, margin: '0 auto' }}>
            <button
              type="button"
              onClick={confirmarCpf}
              disabled={bloqueado || verificando}
              style={{
                width: '100%',
                height: 58,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                borderRadius: 12,
                border: 'none',
                background: tema.principal,
                color: '#FFFFFF',
                fontFamily: FONTE_CORPO,
                fontSize: 17,
                fontWeight: 600,
                cursor: 'pointer',
                opacity: bloqueado || verificando ? 0.6 : 1,
              }}
            >
              {verificando ? 'Verificando…' : 'Continuar'}
              {!verificando && (
                <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1 }}>→</span>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (estado === 'formulario' && formConfig && doctor) {
    return (
      <FormRenderer
        formConfig={formConfig}
        doctor={doctor}
        invitationId={invitationId}
        initialAnswers={respostasIniciais}
        initialScreen={telaInicial}
        onComplete={concluir}
        onSaveDraft={salvarRascunho}
      />
    );
  }

  return (
    <div
      style={{
        minHeight: '100dvh',
        background: COR.fundo,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span
        role="status"
        aria-label="Carregando"
        style={{
          width: 32,
          height: 32,
          border: `3px solid ${COR.borda}`,
          borderTopColor: TEMA_PADRAO.principal,
          borderRadius: '50%',
          animation: 'omp-girar 1s linear infinite',
        }}
      />
      <style>{`@keyframes omp-girar { to { transform: rotate(360deg) } }`}</style>
    </div>
  );
}
