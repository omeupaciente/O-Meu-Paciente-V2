import React, { useState, useRef, useEffect } from 'react';
import {
  CAROLINA_LOGO_PATH,
  DoctorLogo,
  formatDoctorRegistration,
} from '../common/DoctorLogo';

// Renderizador do formulário do paciente.
// Segue design-e-layout.md, seção 4 (APROVADO em 09/10/2026).
// Medidas em pixel vêm de lá; não alterar sem atualizar o documento.

// ---- Tipos ----

type QuestionType =
  | 'text' | 'textarea' | 'date_text' | 'phone'
  | 'city_uf' | 'yes_no' | 'single' | 'segmented'
  | 'chips' | 'scale_5' | 'upload' | 'note';

interface ShowIf {
  question: string;
  equals: string;
}

interface OptionDetails {
  key: string;
  type: string;
  label: string;
  placeholder?: string;
}

interface QuestionOption {
  label: string;
  details?: OptionDetails;
  exclusive?: boolean;
  separate?: boolean;
  show_if?: ShowIf;
}

interface Question {
  key: string;
  type: QuestionType;
  label?: string;
  placeholder?: string;
  help?: string;
  options?: (string | QuestionOption)[];
  show_if?: ShowIf;
  autocomplete?: string;
  uf_key?: string;
  cta?: string;
  category?: string;
  text?: string;
  optional?: boolean;
}

interface Screen {
  id: string;
  stage: string;
  title?: string;
  questions: Question[];
  final?: boolean;
}

interface Stage {
  id: string;
  title: string;
}

interface FormConfig {
  specialty: string;
  intro: string;
  theme?: string;
  stages: Stage[];
  screens: Screen[];
  closing: {
    consent_text: string;
    submit_label: string;
  };
}

export interface DoctorInfo {
  display_name: string;
  logo_path?: string | null;
  crm?: string | null;
  rqe?: string | null;
}

interface ArquivoEnviado {
  name: string;
  path: string;
  size: number;
}

export interface FormRendererProps {
  formConfig: FormConfig;
  doctor: DoctorInfo;
  invitationId: string;
  initialAnswers: Record<string, unknown>;
  initialScreen: number;
  externalScreenIndex?: number;
  onScreenChange?: (index: number) => void;
  isEmbeddedPreview?: boolean;
  isTestMode?: boolean;
  onComplete: (
    answers: Record<string, unknown>,
    filledBy: string,
    filledByName: string,
    filledByRelation: string
  ) => Promise<void>;
  onSaveDraft: (answers: Record<string, unknown>, screenIndex: number) => Promise<void>;
}

// ---- Tokens (design-e-layout.md, seção 2) ----

export const COR = {
  fundo: '#F3F2EE',
  superficie: '#FBFBF9',
  borda: '#E0DFDA',
  neutroApoio: '#EBEAE5',
  contornoCampo: '#7F8C91',
  texto: '#172A30',
  textoSecundario: '#586870',
  foco: '#2A6478',
  concluido: '#3B5C51',
  critico: '#A3302B',
};

// Tema do formulário: só cinco cores mudam, e só nos pilotos.
export interface Tema {
  principal: string;
  titulo: string;
  subtitulo: string;
  progresso: string;
  traco: string;
}

export const TEMAS: Record<string, Tema> = {
  'dr-rodrigo': {
    principal: '#0D231A',
    titulo: '#0D231A',
    subtitulo: '#C9A47C',
    progresso: '#1B382C',
    traco: '#C9A47C',
  },
};

export const TEMA_PADRAO: Tema = {
  principal: '#0F3A45',
  titulo: '#0F3A45',
  subtitulo: '#9DB2A9',
  progresso: '#7B4A37',
  traco: '#7B4A37',
};

export const FONTE_TITULO = "'Plus Jakarta Sans', system-ui, sans-serif";
export const FONTE_CORPO = "'DM Sans', system-ui, sans-serif";

const UF_OPTIONS = [
  'AC','AL','AP','AM','BA','CE','DF','ES','GO',
  'MA','MT','MS','MG','PA','PB','PR','PE','PI',
  'RJ','RN','RS','RO','RR','SC','SP','SE','TO',
];

// ---- Auxiliares ----

function normalizeOption(opt: string | QuestionOption): QuestionOption {
  return typeof opt === 'string' ? { label: opt } : opt;
}

function condicaoAtendida(
  condition: ShowIf | undefined,
  answers: Record<string, unknown>
): boolean {
  if (!condition) return true;
  const val = answers[condition.question];
  if (Array.isArray(val)) return val.includes(condition.equals);
  return val === condition.equals;
}

function mascaraTelefone(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 10) {
    return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
  }
  return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
}

// Data inválida só avisa, nunca bloqueia (design-e-layout.md 4.4).
function avisoData(value: string): string | null {
  if (!value || value.length < 10) return null;
  const m = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  const AVISO = 'Confira a data: use dia, mês e ano, como 05/03/1968.';
  if (!m) return AVISO;
  const dia = Number(m[1]);
  const mes = Number(m[2]);
  const ano = Number(m[3]);
  if (mes < 1 || mes > 12 || dia < 1 || ano < 1900) return AVISO;
  const d = new Date(ano, mes - 1, dia);
  if (d.getDate() !== dia || d.getMonth() !== mes - 1 || d.getFullYear() !== ano) {
    return AVISO;
  }
  return null;
}

function tamanhoLegivel(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

// ---- Campos ----

const estiloCampo: React.CSSProperties = {
  width: '100%',
  minHeight: 58,
  padding: '0 16px',
  borderRadius: 12,
  border: `1.5px solid ${COR.contornoCampo}`,
  background: COR.superficie,
  color: COR.texto,
  fontFamily: FONTE_CORPO,
  fontSize: 17,
  outline: 'none',
};

function CampoTexto({
  q,
  value,
  onChange,
  inputMode,
  onBlur,
}: {
  q: Question;
  value: string;
  onChange: (v: string) => void;
  inputMode?: 'text' | 'numeric' | 'tel';
  onBlur?: () => void;
}) {
  const [focado, setFocado] = useState(false);
  return (
    <input
      type="text"
      id={q.key}
      inputMode={inputMode}
      autoComplete={q.autocomplete}
      placeholder={q.placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onFocus={() => setFocado(true)}
      onBlur={() => { setFocado(false); onBlur?.(); }}
      style={{
        ...estiloCampo,
        borderColor: focado ? COR.foco : COR.contornoCampo,
        boxShadow: focado ? `0 0 0 3px ${COR.foco}40` : 'none',
      }}
    />
  );
}

function AreaTexto({
  q,
  value,
  onChange,
}: {
  q: Question;
  value: string;
  onChange: (v: string) => void;
}) {
  const [focado, setFocado] = useState(false);
  return (
    <textarea
      id={q.key}
      placeholder={q.placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onFocus={() => setFocado(true)}
      onBlur={() => setFocado(false)}
      style={{
        ...estiloCampo,
        minHeight: 104,
        padding: '16px',
        resize: 'vertical',
        lineHeight: 1.5,
        borderColor: focado ? COR.foco : COR.contornoCampo,
        boxShadow: focado ? `0 0 0 3px ${COR.foco}40` : 'none',
      }}
    />
  );
}

function CampoData({
  q,
  value,
  onChange,
}: {
  q: Question;
  value: string;
  onChange: (v: string) => void;
}) {
  const [aviso, setAviso] = useState<string | null>(null);

  const aoDigitar = (bruto: string) => {
    let v = bruto.replace(/\D/g, '').slice(0, 8);
    if (v.length > 4) v = `${v.slice(0, 2)}/${v.slice(2, 4)}/${v.slice(4)}`;
    else if (v.length > 2) v = `${v.slice(0, 2)}/${v.slice(2)}`;
    onChange(v);
    setAviso(avisoData(v));
  };

  return (
    <>
      <CampoTexto
        q={{ ...q, placeholder: q.placeholder || 'DD/MM/AAAA' }}
        value={value}
        onChange={aoDigitar}
        inputMode="numeric"
      />
      {aviso && (
        <p
          role="alert"
          style={{
            marginTop: 8,
            fontFamily: FONTE_CORPO,
            fontSize: 15,
            color: COR.critico,
            display: 'flex',
            gap: 6,
            alignItems: 'flex-start',
          }}
        >
          <span aria-hidden="true">⚠</span>
          <span>{aviso}</span>
        </p>
      )}
    </>
  );
}

function CampoCidadeUf({
  q,
  cidade,
  uf,
  onCidade,
  onUf,
}: {
  q: Question;
  cidade: string;
  uf: string;
  onCidade: (v: string) => void;
  onUf: (v: string) => void;
}) {
  return (
    <div style={{ display: 'flex', gap: 10 }}>
      <div style={{ flex: 1 }}>
        <CampoTexto
          q={{ ...q, placeholder: q.placeholder || 'Cidade' }}
          value={cidade}
          onChange={onCidade}
        />
      </div>
      <select
        aria-label="Estado"
        value={uf}
        onChange={(e) => onUf(e.target.value)}
        style={{
          ...estiloCampo,
          width: 104,
          flex: 'none',
          color: uf ? COR.texto : COR.textoSecundario,
          appearance: 'auto',
        }}
      >
        <option value="">UF</option>
        {UF_OPTIONS.map((u) => (
          <option key={u} value={u}>{u}</option>
        ))}
      </select>
    </div>
  );
}

function CampoDetalhe({
  details,
  value,
  onChange,
}: {
  details: OptionDetails;
  value: string;
  onChange: (v: string) => void;
}) {
  // Mesmo nível da opção, sem caixa dentro de caixa (4.4).
  return (
    <div style={{ marginTop: 24 }}>
      <label
        htmlFor={details.key}
        style={{
          display: 'block',
          marginBottom: 12,
          fontFamily: FONTE_CORPO,
          fontSize: 17,
          fontWeight: 500,
          lineHeight: 1.4,
          color: COR.texto,
        }}
      >
        {details.label}
      </label>
      {details.type === 'textarea' ? (
        <AreaTexto
          q={{ key: details.key, type: 'textarea', placeholder: details.placeholder }}
          value={value}
          onChange={onChange}
        />
      ) : (
        <CampoTexto
          q={{ key: details.key, type: 'text', placeholder: details.placeholder }}
          value={value}
          onChange={onChange}
        />
      )}
    </div>
  );
}

// ---- Opções ----

function BotoesBinarios({
  q,
  answers,
  atualizar,
  tema,
}: {
  q: Question;
  answers: Record<string, unknown>;
  atualizar: (key: string, value: unknown) => void;
  tema: Tema;
}) {
  const opts = (q.options || []).map(normalizeOption);
  const marcado = answers[q.key] as string | undefined;

  return (
    <>
      <div role="radiogroup" aria-labelledby={`rot-${q.key}`} style={{ display: 'flex', gap: 12 }}>
        {opts.map((opt) => {
          const sel = marcado === opt.label;
          return (
            <button
              key={opt.label}
              type="button"
              role="radio"
              aria-checked={sel}
              onClick={() => atualizar(q.key, opt.label)}
              style={{
                flex: 1,
                height: 58,
                borderRadius: 12,
                border: sel ? `1.5px solid ${tema.principal}` : `1.5px solid ${COR.contornoCampo}`,
                background: sel ? tema.principal : COR.superficie,
                color: sel ? '#FFFFFF' : COR.texto,
                fontFamily: FONTE_CORPO,
                fontSize: 17,
                fontWeight: sel ? 600 : 400,
                cursor: 'pointer',
              }}
            >
              {opt.label}
            </button>
          );
        })}
      </div>
      {opts.map((opt) =>
        marcado === opt.label && opt.details ? (
          <CampoDetalhe
            key={opt.details.key}
            details={opt.details}
            value={(answers[opt.details.key] as string) || ''}
            onChange={(v) => atualizar(opt.details!.key, v)}
          />
        ) : null
      )}
    </>
  );
}

function Cartoes({
  q,
  answers,
  atualizar,
  tema,
}: {
  q: Question;
  answers: Record<string, unknown>;
  atualizar: (key: string, value: unknown) => void;
  tema: Tema;
}) {
  const opts = (q.options || []).map(normalizeOption);
  const marcado = answers[q.key] as string | undefined;

  return (
    <div role="radiogroup" aria-labelledby={`rot-${q.key}`} style={{ display: 'grid', gap: 10 }}>
      {opts.map((opt) => {
        const sel = marcado === opt.label;
        return (
          <div key={opt.label}>
            <button
              type="button"
              role="radio"
              aria-checked={sel}
              onClick={() => atualizar(q.key, opt.label)}
              style={{
                width: '100%',
                minHeight: 58,
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                textAlign: 'left',
                borderRadius: 12,
                border: sel
                  ? `2px solid ${tema.principal}`
                  : `1.5px solid ${COR.contornoCampo}`,
                background: COR.superficie,
                color: COR.texto,
                fontFamily: FONTE_CORPO,
                fontSize: 17,
                cursor: 'pointer',
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 22,
                  height: 22,
                  flex: 'none',
                  borderRadius: '50%',
                  border: sel ? `7px solid ${tema.principal}` : `1.5px solid ${COR.contornoCampo}`,
                  background: COR.superficie,
                }}
              />
              <span>{opt.label}</span>
            </button>
            {sel && opt.details && (
              <CampoDetalhe
                details={opt.details}
                value={(answers[opt.details.key] as string) || ''}
                onChange={(v) => atualizar(opt.details!.key, v)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function BotoesLadoALado({
  q,
  value,
  onChange,
  tema,
}: {
  q: Question;
  value: string;
  onChange: (v: string) => void;
  tema: Tema;
}) {
  const opts = (q.options || []).map(normalizeOption);
  return (
    <div
      role="radiogroup"
      aria-labelledby={`rot-${q.key}`}
      style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}
    >
      {opts.map((opt) => {
        const sel = value === opt.label;
        return (
          <button
            key={opt.label}
            type="button"
            role="radio"
            aria-checked={sel}
            onClick={() => onChange(opt.label)}
            style={{
              flex: '1 1 80px',
              minWidth: 80,
              height: 64,
              borderRadius: 12,
              border: sel ? `1.5px solid ${tema.principal}` : `1.5px solid ${COR.contornoCampo}`,
              background: sel ? tema.principal : COR.superficie,
              color: sel ? '#FFFFFF' : COR.texto,
              fontFamily: FONTE_CORPO,
              fontSize: 17,
              fontWeight: sel ? 600 : 400,
              cursor: 'pointer',
            }}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function Pilulas({
  q,
  answers,
  atualizar,
  tema,
}: {
  q: Question;
  answers: Record<string, unknown>;
  atualizar: (key: string, value: unknown) => void;
  tema: Tema;
}) {
  const marcadas = (answers[q.key] as string[]) || [];
  const opts = (q.options || [])
    .map(normalizeOption)
    .filter((opt) => condicaoAtendida(opt.show_if, answers));

  const alternar = (opt: QuestionOption) => {
    if (opt.exclusive) {
      atualizar(q.key, marcadas.includes(opt.label) ? [] : [opt.label]);
      return;
    }
    let proximo: string[];
    if (marcadas.includes(opt.label)) {
      proximo = marcadas.filter((v) => v !== opt.label);
    } else {
      proximo = [
        ...marcadas.filter((v) => {
          const existente = opts.find((o) => o.label === v);
          return existente && !existente.exclusive;
        }),
        opt.label,
      ];
    }
    atualizar(q.key, proximo);
  };

  const comuns = opts.filter((o) => !o.separate);
  const separadas = opts.filter((o) => o.separate);

  const pilula = (opt: QuestionOption) => {
    const sel = marcadas.includes(opt.label);
    return (
      <button
        key={opt.label}
        type="button"
        aria-pressed={sel}
        onClick={() => alternar(opt)}
        style={{
          minHeight: 50,
          padding: '10px 18px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 8,
          borderRadius: 999,
          border: sel ? `1.5px solid ${tema.principal}` : `1.5px solid ${COR.contornoCampo}`,
          background: sel ? tema.principal : COR.superficie,
          color: sel ? '#FFFFFF' : COR.texto,
          fontFamily: FONTE_CORPO,
          fontSize: 17,
          fontWeight: sel ? 600 : 400,
          cursor: 'pointer',
        }}
      >
        {sel && (
          <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1 }}>✓</span>
        )}
        {opt.label}
      </button>
    );
  };

  return (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>{comuns.map(pilula)}</div>
      {separadas.length > 0 && (
        <div
          style={{
            marginTop: 18,
            paddingTop: 18,
            borderTop: `1px solid ${COR.borda}`,
            display: 'flex',
            flexWrap: 'wrap',
            gap: 10,
          }}
        >
          {separadas.map(pilula)}
        </div>
      )}
      {opts.map((opt) =>
        marcadas.includes(opt.label) && opt.details ? (
          <CampoDetalhe
            key={opt.details.key}
            details={opt.details}
            value={(answers[opt.details.key] as string) || ''}
            onChange={(v) => atualizar(opt.details!.key, v)}
          />
        ) : null
      )}
    </div>
  );
}

function Escala5({
  q,
  value,
  onChange,
  tema,
}: {
  q: Question;
  value: string;
  onChange: (v: string) => void;
  tema: Tema;
}) {
  const opts = (q.options || []) as string[];
  return (
    <div
      role="radiogroup"
      aria-labelledby={`rot-${q.key}`}
      style={{ position: 'relative', display: 'flex', justifyContent: 'space-between', gap: 4 }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 24,
          left: 24,
          right: 24,
          height: 1.5,
          background: COR.borda,
        }}
      />
      {opts.map((opt, i) => {
        const sel = value === opt;
        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={sel}
            aria-label={`${i + 1} — ${opt}`}
            onClick={() => onChange(opt)}
            style={{
              position: 'relative',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 8,
              background: 'none',
              border: 'none',
              padding: 0,
              cursor: 'pointer',
            }}
          >
            <span
              style={{
                width: 48,
                height: 48,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                border: sel ? `1.5px solid ${tema.principal}` : `1.5px solid ${COR.contornoCampo}`,
                background: sel ? tema.principal : COR.superficie,
                color: sel ? '#FFFFFF' : COR.texto,
                fontFamily: FONTE_CORPO,
                fontSize: 17,
                fontWeight: 600,
              }}
            >
              {i + 1}
            </span>
            <span
              style={{
                fontFamily: FONTE_CORPO,
                fontSize: 14,
                lineHeight: 1.25,
                textAlign: 'center',
                color: sel ? tema.titulo : COR.textoSecundario,
                fontWeight: sel ? 600 : 400,
              }}
            >
              {opt}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function EnvioDeArquivo({
  q,
  invitationId,
  arquivos,
  onChange,
  tema,
}: {
  q: Question;
  invitationId: string;
  arquivos: ArquivoEnviado[];
  onChange: (v: ArquivoEnviado[]) => void;
  tema: Tema;
}) {
  const [enviando, setEnviando] = useState(false);
  const [progresso, setProgresso] = useState(0);
  const [erro, setErro] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const FUNCTIONS_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;

  const enviar = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErro(null);

    if (file.size > 15 * 1024 * 1024) {
      setErro('Arquivo maior que 15 MB. Tente uma foto ou um PDF menor.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }
    if (!/^image\//.test(file.type) && file.type !== 'application/pdf') {
      setErro('Este formato não é aceito. Envie uma foto ou um PDF.');
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    if (invitationId === 'test-preview' || invitationId === 'editor-preview') {
      setEnviando(true);
      setProgresso(25);
      await new Promise((r) => setTimeout(r, 150));
      setProgresso(80);
      await new Promise((r) => setTimeout(r, 150));
      setProgresso(100);
      onChange([...arquivos, { name: file.name, path: URL.createObjectURL(file), size: file.size }]);
      setEnviando(false);
      setProgresso(0);
      if (inputRef.current) inputRef.current.value = '';
      return;
    }

    setEnviando(true);
    setProgresso(10);
    try {
      const dados = new FormData();
      dados.append('file', file);
      dados.append('invitation_id', invitationId);
      dados.append('question_key', q.key);
      dados.append('category', q.category || 'misc');
      setProgresso(60);
      const res = await fetch(`${FUNCTIONS_URL}/patient-upload-file`, {
        method: 'POST',
        headers: { apikey: import.meta.env.VITE_SUPABASE_ANON_KEY },
        body: dados,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'falha');
      setProgresso(100);
      onChange([...arquivos, { name: file.name, path: data.storage_path, size: file.size }]);
    } catch {
      setErro('Não conseguimos enviar o arquivo. Confira sua internet e tente de novo.');
    } finally {
      setEnviando(false);
      setProgresso(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const remover = (path: string) => {
    onChange(arquivos.filter((a) => a.path !== path));
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        style={{ display: 'none' }}
        onChange={enviar}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={enviando}
        style={{
          width: '100%',
          height: 168,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          borderRadius: 12,
          border: `2px dashed ${tema.principal}`,
          background: 'transparent',
          cursor: enviando ? 'default' : 'pointer',
          opacity: enviando ? 0.6 : 1,
        }}
      >
        <svg
          aria-hidden="true"
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="none"
          stroke={tema.principal}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
          <circle cx="12" cy="13" r="3" />
        </svg>
        <span
          style={{
            fontFamily: FONTE_CORPO,
            fontSize: 17,
            fontWeight: 600,
            color: tema.titulo,
            textAlign: 'center',
            padding: '0 16px',
          }}
        >
          {enviando ? 'Enviando…' : q.cta || 'Toque para enviar'}
        </span>
        <span style={{ fontFamily: FONTE_CORPO, fontSize: 15, color: COR.textoSecundario }}>
          Foto ou PDF, até 15 MB
        </span>
      </button>

      {enviando && (
        <div style={{ marginTop: 10, height: 4, background: COR.neutroApoio, borderRadius: 2 }}>
          <div
            style={{
              height: '100%',
              width: `${progresso}%`,
              background: COR.foco,
              borderRadius: 2,
              transition: 'width .3s',
            }}
          />
        </div>
      )}

      {erro && (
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
          <span>{erro}</span>
        </p>
      )}

      {arquivos.map((a) => (
        <div
          key={a.path}
          style={{
            marginTop: 10,
            height: 64,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '0 12px',
            borderRadius: 12,
            border: `1px solid ${COR.borda}`,
            background: COR.superficie,
          }}
        >
          <span
            aria-hidden="true"
            style={{
              width: 40,
              height: 40,
              flex: 'none',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 8,
              background: COR.neutroApoio,
            }}
          >
            📄
          </span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span
              style={{
                display: 'block',
                fontFamily: FONTE_CORPO,
                fontSize: 16,
                color: COR.texto,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {a.name}
            </span>
            <span style={{ fontFamily: FONTE_CORPO, fontSize: 14, color: COR.concluido }}>
              ✓ Enviado · {tamanhoLegivel(a.size)}
            </span>
          </span>
          <button
            type="button"
            aria-label={`Remover ${a.name}`}
            onClick={() => remover(a.path)}
            style={{
              width: 44,
              height: 44,
              flex: 'none',
              borderRadius: 8,
              border: 'none',
              background: 'transparent',
              color: COR.textoSecundario,
              fontSize: 20,
              cursor: 'pointer',
            }}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}

// ---- Cabeçalho ----

export function Cabecalho({
  completo,
  doctor,
  especialidade,
  intro,
  tema,
}: {
  completo: boolean;
  doctor: DoctorInfo;
  especialidade: string;
  intro: string;
  tema: Tema;
}) {
  const registro = formatDoctorRegistration(doctor.crm, doctor.rqe);
  const isCarolinaLogo = doctor.logo_path === CAROLINA_LOGO_PATH;

  // Logo do médico sempre toda branca; sem logo, o nome em texto (seção 3).
  const marca = (altura: number) =>
    doctor.logo_path ? (
      <DoctorLogo
        logoPath={doctor.logo_path}
        alt={doctor.display_name}
        height={isCarolinaLogo ? (altura === 30 ? 48 : 30) : altura}
        variant="white"
      />
    ) : (
      <span
        style={{
          fontFamily: FONTE_TITULO,
          fontWeight: 600,
          fontSize: altura === 30 ? 20 : 15,
          color: '#FFFFFF',
          lineHeight: 1.2,
        }}
      >
        {doctor.display_name}
      </span>
    );

  if (!completo) {
    return (
      <header style={{ background: tema.principal, padding: '16px 24px' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <div className="omp-cab-compacto">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {marca(20)}
              {registro && (
                <span
                  style={{
                    fontFamily: FONTE_CORPO,
                    fontSize: 11,
                    fontWeight: 500,
                    color: 'rgba(255,255,255,0.78)',
                    lineHeight: 1.2,
                  }}
                >
                  {registro}
                </span>
              )}
            </div>
            <p
              style={{
                margin: 0,
                fontFamily: FONTE_CORPO,
                fontSize: 14,
                fontWeight: 500,
                color: tema.subtitulo,
              }}
            >
              Pré-consulta — {especialidade}
            </p>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header style={{ background: tema.principal, padding: '28px 24px 30px' }}>
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        {marca(30)}
        {registro && (
          <p
            style={{
              margin: '8px 0 0',
              fontFamily: FONTE_CORPO,
              fontSize: 13,
              fontWeight: 500,
              letterSpacing: '0.02em',
              color: tema.subtitulo,
            }}
          >
            {registro}
          </p>
        )}
        <h1
          style={{
            margin: registro ? '18px 0 0' : '24px 0 0',
            fontFamily: FONTE_TITULO,
            fontSize: 24,
            fontWeight: 600,
            color: '#FFFFFF',
            lineHeight: 1.25,
          }}
        >
          Pré-consulta — {especialidade}
        </h1>
        <p
          style={{
            margin: '10px 0 0',
            fontFamily: FONTE_CORPO,
            fontSize: 17,
            lineHeight: 1.55,
            color: 'rgba(255,255,255,0.88)',
          }}
        >
          {intro}
        </p>
      </div>
    </header>
  );
}

// ---- Progresso por etapa ----

function ProgressoEtapas({
  stages,
  screens,
  indiceAtual,
  tema,
}: {
  stages: Stage[];
  screens: Screen[];
  indiceAtual: number;
  tema: Tema;
}) {
  const atual = screens[indiceAtual];
  const idEtapa = atual.stage;
  const etapaAtual = stages.findIndex((s) => s.id === idEtapa);
  const nomeEtapa = stages[etapaAtual]?.title ?? '';

  const telasDaEtapa = (id: string) => screens.filter((s) => s.stage === id);
  const daEtapa = telasDaEtapa(idEtapa);
  const posicaoNaEtapa = daEtapa.findIndex((s) => s.id === atual.id);
  const preenchimento = ((posicaoNaEtapa + 1) / daEtapa.length) * 100;

  return (
    <div style={{ padding: '20px 24px 0' }}>
      <div style={{ maxWidth: 600, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 12 }}>
          <span
            style={{
              fontFamily: FONTE_CORPO,
              fontSize: 15,
              fontWeight: 600,
              color: COR.texto,
            }}
          >
            {nomeEtapa}
          </span>
          <span
            style={{
              fontFamily: FONTE_CORPO,
              fontSize: 14,
              color: COR.textoSecundario,
              flex: 'none',
            }}
          >
            Etapa {etapaAtual + 1} de {stages.length}
          </span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={etapaAtual + 1}
          aria-valuemin={1}
          aria-valuemax={stages.length}
          aria-label={`Etapa ${etapaAtual + 1} de {stages.length}`}
          style={{ marginTop: 10, display: 'flex', gap: 4, height: 6 }}
        >
          {stages.map((st, i) => {
            const qtd = telasDaEtapa(st.id).length || 1;
            const concluida = i < etapaAtual;
            const eAtual = i === etapaAtual;
            return (
              <div
                key={st.id}
                style={{
                  flex: qtd,
                  height: 6,
                  borderRadius: 3,
                  background: COR.neutroApoio,
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: concluida ? '100%' : eAtual ? `${preenchimento}%` : '0%',
                    background: tema.progresso,
                    borderRadius: 3,
                    transition: 'width .3s',
                  }}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ---- Tela final: quem preencheu e aceite ----

function TelaFinal({
  textoAceite,
  rotuloEnviar,
  onEnviar,
  enviando,
  tema,
}: {
  textoAceite: string;
  rotuloEnviar: string;
  onEnviar: (filledBy: string, nome: string, relacao: string) => void;
  enviando: boolean;
  tema: Tema;
}) {
  const [quem, setQuem] = useState<'patient' | 'other'>('patient');
  const [nome, setNome] = useState('');
  const [relacao, setRelacao] = useState('');
  const [aceite, setAceite] = useState(false);
  const [tentou, setTentou] = useState(false);

  const faltaNome = quem === 'other' && (nome.trim() === '' || relacao.trim() === '');
  const podeEnviar = aceite && !faltaNome;

  const clicar = () => {
    setTentou(true);
    if (!podeEnviar) return;
    onEnviar(quem, nome.trim(), relacao.trim());
  };

  return (
    <div style={{ marginTop: 40 }}>
      <p
        id="rot-quem-preenche"
        style={{
          margin: '0 0 12px',
          fontFamily: FONTE_CORPO,
          fontSize: 17,
          fontWeight: 500,
          lineHeight: 1.4,
          color: COR.texto,
        }}
      >
        Quem está preenchendo?
      </p>
      <div role="radiogroup" aria-labelledby="rot-quem-preenche" style={{ display: 'flex', gap: 12 }}>
        {([['patient', 'Eu mesmo(a)'], ['other', 'Familiar ou cuidador']] as const).map(
          ([valor, rotulo]) => {
            const sel = quem === valor;
            return (
              <button
                key={valor}
                type="button"
                role="radio"
                aria-checked={sel}
                onClick={() => setQuem(valor)}
                style={{
                  flex: 1,
                  minHeight: 58,
                  padding: '8px 12px',
                  borderRadius: 12,
                  border: sel ? `1.5px solid ${tema.principal}` : `1.5px solid ${COR.contornoCampo}`,
                  background: sel ? tema.principal : COR.superficie,
                  color: sel ? '#FFFFFF' : COR.texto,
                  fontFamily: FONTE_CORPO,
                  fontSize: 17,
                  fontWeight: sel ? 600 : 400,
                  cursor: 'pointer',
                }}
              >
                {rotulo}
              </button>
            );
          }
        )}
      </div>

      {quem === 'other' && (
        <>
          <div style={{ marginTop: 24 }}>
            <label
              htmlFor="nome_de_quem_preenche"
              style={{
                display: 'block',
                marginBottom: 12,
                fontFamily: FONTE_CORPO,
                fontSize: 17,
                fontWeight: 500,
                color: COR.texto,
              }}
            >
              Seu nome
            </label>
            <CampoTexto
              q={{ key: 'nome_de_quem_preenche', type: 'text', placeholder: 'Nome de quem está preenchendo' }}
              value={nome}
              onChange={setNome}
            />
          </div>
          <div style={{ marginTop: 24 }}>
            <label
              htmlFor="parentesco"
              style={{
                display: 'block',
                marginBottom: 12,
                fontFamily: FONTE_CORPO,
                fontSize: 17,
                fontWeight: 500,
                color: COR.texto,
              }}
            >
              Parentesco ou relação
            </label>
            <CampoTexto
              q={{ key: 'parentesco', type: 'text', placeholder: 'Ex.: filha, cuidador' }}
              value={relacao}
              onChange={setRelacao}
            />
          </div>
          {tentou && faltaNome && (
            <p
              role="alert"
              style={{
                marginTop: 10,
                display: 'flex',
                gap: 6,
                fontFamily: FONTE_CORPO,
                fontSize: 15,
                color: COR.critico,
              }}
            >
              <span aria-hidden="true">⚠</span>
              <span>Preencha seu nome e sua relação com o paciente.</span>
            </p>
          )}
        </>
      )}

      {/* Aceite discreto: linha fina acima, sem cartão, sem título (4.5) */}
      <div style={{ marginTop: 24, paddingTop: 24, borderTop: `1px solid ${COR.borda}` }}>
        <label style={{ display: 'flex', gap: 12, alignItems: 'flex-start', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={aceite}
            onChange={(e) => { setAceite(e.target.checked); }}
            aria-invalid={tentou && !aceite}
            style={{
              width: 24,
              height: 24,
              flex: 'none',
              marginTop: 1,
              accentColor: tema.principal,
              outline: tentou && !aceite ? `2px solid ${COR.critico}` : 'none',
              outlineOffset: 2,
            }}
          />
          <span
            style={{
              fontFamily: FONTE_CORPO,
              fontSize: 15,
              lineHeight: 1.5,
              color: COR.textoSecundario,
            }}
          >
            {textoAceite}
          </span>
        </label>
        {tentou && !aceite && (
          <p
            role="alert"
            style={{
              marginTop: 10,
              display: 'flex',
              gap: 6,
              fontFamily: FONTE_CORPO,
              fontSize: 15,
              color: COR.critico,
            }}
          >
            <span aria-hidden="true">⚠</span>
            <span>Para enviar, marque a autorização.</span>
          </p>
        )}
      </div>

      <button
        type="button"
        data-botao-enviar="1"
        onClick={clicar}
        disabled={enviando}
        style={{ display: 'none' }}
      >
        {enviando ? 'Enviando…' : rotuloEnviar}
      </button>
    </div>
  );
}

// ---- Componente principal ----

export const FormRenderer: React.FC<FormRendererProps> = ({
  formConfig,
  doctor,
  invitationId,
  initialAnswers,
  initialScreen,
  externalScreenIndex,
  onScreenChange,
  isEmbeddedPreview = false,
  isTestMode = false,
  onComplete,
  onSaveDraft,
}) => {
  const [answers, setAnswers] = useState<Record<string, unknown>>(initialAnswers);
  const [indice, setIndice] = useState(initialScreen);
  const [salvando, setSalvando] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const tituloRef = useRef<HTMLHeadingElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);

  const tema = TEMAS[formConfig.theme ?? ''] ?? TEMA_PADRAO;
  const screens = formConfig.screens;
  const safeIndice = Math.min(Math.max(0, indice), Math.max(0, screens.length - 1));
  const tela = screens[safeIndice];
  const ehFinal = !!tela.final;
  const ehPrimeira = safeIndice === 0;
  const isMobileFrame = isEmbeddedPreview || isTestMode;

  useEffect(() => {
    if (
      typeof externalScreenIndex === 'number' &&
      externalScreenIndex >= 0 &&
      externalScreenIndex < screens.length
    ) {
      setIndice(externalScreenIndex);
    }
  }, [externalScreenIndex, screens.length]);

  // Troca de tela: rola ao topo e leva o foco ao título (4.4).
  useEffect(() => {
    if (isMobileFrame) {
      const scrollParent = rootRef.current?.parentElement;
      if (scrollParent) scrollParent.scrollTop = 0;
      if (!isEmbeddedPreview) {
        tituloRef.current?.focus();
      }
      return;
    }
    window.scrollTo(0, 0);
    tituloRef.current?.focus();
  }, [safeIndice, isMobileFrame, isEmbeddedPreview]);

  const atualizar = (key: string, value: unknown) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const visiveis = tela.questions.filter((q) => condicaoAtendida(q.show_if, answers));

  // Tela sem título próprio usa a PRIMEIRA pergunta como título (4.1, item 3).
  // Tem de ser sempre a primeira, não "a única visível": nas telas com perguntas
  // de detalhe, responder faz aparecerem outras, e o título não pode mudar nem
  // sumir no meio do preenchimento.
  const perguntaTitulo = !tela.title ? tela.questions[0] : null;
  const perguntaTituloVisivel =
    perguntaTitulo && visiveis.some((q) => q.key === perguntaTitulo.key)
      ? perguntaTitulo
      : null;
  const demaisPerguntas = visiveis.filter((q) => q.key !== perguntaTitulo?.key);

  const avancar = async () => {
    setSalvando(true);
    await onSaveDraft(answers, safeIndice);
    setSalvando(false);
    if (safeIndice + 1 < screens.length) {
      const next = safeIndice + 1;
      setIndice(next);
      onScreenChange?.(next);
    } else if (isEmbeddedPreview) {
      await onComplete(answers, 'patient', '', '');
    }
  };

  const voltar = () => {
    const prev = Math.max(0, safeIndice - 1);
    setIndice(prev);
    onScreenChange?.(prev);
  };

  const enviar = async (filledBy: string, nome: string, relacao: string) => {
    setEnviando(true);
    setErroEnvio(null);
    try {
      await onComplete(answers, filledBy, nome, relacao);
    } catch {
      setErroEnvio(
        'Não conseguimos enviar agora. Suas respostas estão guardadas. Confira sua internet e toque em Tentar de novo.'
      );
    } finally {
      setEnviando(false);
    }
  };

  const dispararEnvio = () => {
    const btn = rootRef.current?.querySelector<HTMLButtonElement>('[data-botao-enviar="1"]');
    btn?.click();
  };

  const renderPergunta = (q: Question, comRotulo: boolean) => {
    const corpo = (() => {
      switch (q.type) {
        case 'text':
          return (
            <CampoTexto q={q} value={(answers[q.key] as string) || ''} onChange={(v) => atualizar(q.key, v)} />
          );
        case 'textarea':
          return (
            <AreaTexto q={q} value={(answers[q.key] as string) || ''} onChange={(v) => atualizar(q.key, v)} />
          );
        case 'date_text':
          return (
            <CampoData q={q} value={(answers[q.key] as string) || ''} onChange={(v) => atualizar(q.key, v)} />
          );
        case 'phone':
          return (
            <CampoTexto
              q={{ ...q, placeholder: q.placeholder || '(DDD) 00000-0000' }}
              value={(answers[q.key] as string) || ''}
              onChange={(v) => atualizar(q.key, mascaraTelefone(v))}
              inputMode="tel"
            />
          );
        case 'city_uf':
          return (
            <CampoCidadeUf
              q={q}
              cidade={(answers[q.key] as string) || ''}
              uf={(answers[q.uf_key || 'uf'] as string) || ''}
              onCidade={(v) => atualizar(q.key, v)}
              onUf={(v) => atualizar(q.uf_key || 'uf', v)}
            />
          );
        case 'yes_no':
          return <BotoesBinarios q={q} answers={answers} atualizar={atualizar} tema={tema} />;
        case 'single':
          return <Cartoes q={q} answers={answers} atualizar={atualizar} tema={tema} />;
        case 'segmented':
          return (
            <BotoesLadoALado
              q={q}
              value={(answers[q.key] as string) || ''}
              onChange={(v) => atualizar(q.key, v)}
              tema={tema}
            />
          );
        case 'chips':
          return <Pilulas q={q} answers={answers} atualizar={atualizar} tema={tema} />;
        case 'scale_5':
          return (
            <Escala5
              q={q}
              value={(answers[q.key] as string) || ''}
              onChange={(v) => atualizar(q.key, v)}
              tema={tema}
            />
          );
        case 'upload':
          return (
            <EnvioDeArquivo
              q={q}
              invitationId={invitationId}
              arquivos={(answers[q.key] as ArquivoEnviado[]) || []}
              onChange={(v) => atualizar(q.key, v)}
              tema={tema}
            />
          );
        case 'note':
          return (
            <p
              style={{
                margin: 0,
                fontFamily: FONTE_CORPO,
                fontSize: 17,
                fontWeight: 500,
                lineHeight: 1.5,
                color: COR.texto,
              }}
            >
              {q.text}
            </p>
          );
        default:
          return null;
      }
    })();

    if (!comRotulo) return <div key={q.key}>{corpo}</div>;

    return (
      <div key={q.key}>
        {q.label && (
          <label
            id={`rot-${q.key}`}
            htmlFor={q.key}
            style={{
              display: 'block',
              fontFamily: FONTE_CORPO,
              fontSize: 17,
              fontWeight: 500,
              lineHeight: 1.4,
              color: COR.texto,
            }}
          >
            {q.label}
            {q.optional && (
              <span style={{ fontWeight: 400, color: COR.textoSecundario }}> (opcional)</span>
            )}
          </label>
        )}
        {q.help && (
          <p
            style={{
              margin: '4px 0 0',
              fontFamily: FONTE_CORPO,
              fontSize: 15,
              lineHeight: 1.45,
              color: COR.textoSecundario,
            }}
          >
            {q.help}
          </p>
        )}
        <div style={{ marginTop: 12 }}>{corpo}</div>
      </div>
    );
  };

  const tituloDaTela = tela.title ?? perguntaTitulo?.label ?? '';

  return (
    <div
      ref={rootRef}
      className={isMobileFrame ? 'omp-form-root omp-mobile-frame' : 'omp-form-root'}
      style={{
        minHeight: isMobileFrame ? '100%' : '100dvh',
        background: COR.fundo,
        color: COR.texto,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <style>{`
        .omp-cab-compacto { display: flex; flex-direction: column; gap: 6px; align-items: flex-start; }
        @media (min-width: 720px) {
          .omp-form-root:not(.omp-mobile-frame) .omp-cab-compacto { flex-direction: row; align-items: center; justify-content: space-between; gap: 16px; }
        }
        @media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
      `}</style>

      <Cabecalho
        completo={ehPrimeira}
        doctor={doctor}
        especialidade={formConfig.specialty}
        intro={formConfig.intro}
        tema={tema}
      />

      <ProgressoEtapas
        stages={formConfig.stages}
        screens={screens}
        indiceAtual={safeIndice}
        tema={tema}
      />

      <main style={{ flex: 1, padding: '28px 24px 40px' }}>
        <div style={{ maxWidth: 600, margin: '0 auto' }}>
          <h2
            ref={tituloRef}
            tabIndex={-1}
            style={{
              margin: 0,
              fontFamily: FONTE_TITULO,
              fontSize: 24,
              fontWeight: 600,
              lineHeight: 1.25,
              color: tema.titulo,
              outline: 'none',
            }}
          >
            {tituloDaTela}
            {perguntaTitulo?.optional && (
              <span
                style={{
                  fontFamily: FONTE_CORPO,
                  fontSize: 17,
                  fontWeight: 400,
                  color: COR.textoSecundario,
                }}
              >
                {' '}(opcional)
              </span>
            )}
          </h2>

          <div
            aria-hidden="true"
            style={{ marginTop: 12, width: 32, height: 3, background: tema.traco, borderRadius: 2 }}
          />

          {perguntaTitulo?.help && (
            <p
              style={{
                margin: '14px 0 0',
                fontFamily: FONTE_CORPO,
                fontSize: 15,
                lineHeight: 1.45,
                color: COR.textoSecundario,
              }}
            >
              {perguntaTitulo.help}
            </p>
          )}

          {/* Espaçamento da referência aprovada: 24 px depois do título quando a
              pergunta é o título, 26 px na primeira pergunta rotulada, 40 px nas
              seguintes (design-e-layout.md 4.2). */}
          <div>
            {perguntaTituloVisivel && (
              <div style={{ marginTop: 24 }}>
                {renderPergunta(perguntaTituloVisivel, false)}
              </div>
            )}
            {demaisPerguntas.map((q, i) => (
              <div
                key={q.key}
                style={{ marginTop: i === 0 && !perguntaTituloVisivel ? 26 : 40 }}
              >
                {renderPergunta(q, true)}
              </div>
            ))}

            {ehFinal && (
              <TelaFinal
                textoAceite={formConfig.closing.consent_text}
                rotuloEnviar={formConfig.closing.submit_label}
                onEnviar={enviar}
                enviando={enviando}
                tema={tema}
              />
            )}
          </div>

          {erroEnvio && (
            <div
              role="alert"
              style={{
                marginTop: 24,
                padding: 16,
                borderRadius: 12,
                border: `1px solid ${COR.critico}`,
                background: COR.superficie,
                fontFamily: FONTE_CORPO,
                fontSize: 15,
                lineHeight: 1.5,
                color: COR.texto,
              }}
            >
              {erroEnvio}
            </div>
          )}

          {enviando && (
            <p
              style={{
                marginTop: 16,
                fontFamily: FONTE_CORPO,
                fontSize: 15,
                color: COR.textoSecundario,
              }}
            >
              Não feche esta página.
            </p>
          )}
        </div>
      </main>

      {/* Barra fixa no rodapé (4.1, item 5) */}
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
        <div style={{ maxWidth: 600, margin: '0 auto', display: 'flex', gap: 12 }}>
          {!ehPrimeira && (
            <button
              type="button"
              onClick={voltar}
              disabled={enviando}
              style={{
                width: '38%',
                height: 58,
                borderRadius: 12,
                border: `1.5px solid ${tema.principal}`,
                background: 'transparent',
                color: tema.principal,
                fontFamily: FONTE_CORPO,
                fontSize: 17,
                fontWeight: 600,
                cursor: 'pointer',
                opacity: enviando ? 0.5 : 1,
              }}
            >
              Voltar
            </button>
          )}
          <button
            type="button"
            onClick={ehFinal ? dispararEnvio : avancar}
            disabled={salvando || enviando}
            style={{
              flex: 1,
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
              opacity: salvando || enviando ? 0.6 : 1,
            }}
          >
            {enviando
              ? 'Enviando…'
              : ehFinal
                ? erroEnvio ? 'Tentar de novo' : formConfig.closing.submit_label
                : salvando ? 'Salvando…' : 'Continuar'}
            {!ehFinal && !salvando && (
              <span aria-hidden="true" style={{ fontSize: 18, lineHeight: 1 }}>→</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
