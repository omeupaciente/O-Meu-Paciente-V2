-- ============================================================================
-- O MEU PACIENTE — MASTER SQL SCHEMA (SUPABASE / POSTGRESQL)
-- Projeto: aqmywfmoabpudulkkaif.supabase.co
-- Categoria: Sistema de Pré-Consulta Médica Inteligente e Alta Performance
-- ============================================================================

-- 1. EXTENSÕES & CONFIGURAÇÕES BÁSICAS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TABELAS DE IDENTIDADE E VÍNCULOS
CREATE TABLE IF NOT EXISTS public.doctors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  specialty text NOT NULL,
  sub_specialty text,
  crm text NOT NULL,
  rqe text,
  email text UNIQUE NOT NULL,
  logo_path text,
  theme_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.secretaries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.doctor_secretaries (
  doctor_id uuid REFERENCES public.doctors(id) ON DELETE CASCADE,
  secretary_id uuid REFERENCES public.secretaries(id) ON DELETE CASCADE,
  PRIMARY KEY (doctor_id, secretary_id)
);

CREATE TABLE IF NOT EXISTS public.doctor_forms (
  id text PRIMARY KEY,
  doctor_id uuid REFERENCES public.doctors(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.platform_admins (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- 3. TABELAS DE PACIENTES E FLUXO CLÍNICO
CREATE TABLE IF NOT EXISTS public.patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  cpf_masked text NOT NULL,
  cpf_blind_hash text NOT NULL,
  birth_date date,
  age integer,
  gender text,
  city text,
  state text,
  profession text,
  phone text NOT NULL,
  email text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  token_hash text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'AGUARDANDO' CHECK (status = ANY (ARRAY['AGUARDANDO'::text, 'VISUALIZADA'::text, 'RECEBIDA'::text, 'ARQUIVADA'::text, 'DESCARTADA'::text])),
  specialty text NOT NULL,
  evaluation_type text NOT NULL DEFAULT '1ª vez' CHECK (evaluation_type = ANY (ARRAY['1ª vez'::text, 'Retorno'::text, 'Acompanhamento'::text])),
  form_name text NOT NULL,
  archived boolean NOT NULL DEFAULT false,
  revoked_by_invitation uuid REFERENCES public.invitations(id) ON DELETE SET NULL,
  sent_at date NOT NULL DEFAULT CURRENT_DATE,
  expires_at timestamp with time zone,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.patient_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  session_token_hash text UNIQUE NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.drafts (
  invitation_id uuid PRIMARY KEY REFERENCES public.invitations(id) ON DELETE CASCADE,
  answers_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid UNIQUE NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES public.doctors(id) ON DELETE CASCADE,
  primary_goal text NOT NULL,
  chief_complaint text NOT NULL,
  declared_comorbidities text[] NOT NULL DEFAULT '{}'::text[],
  medications_in_use jsonb NOT NULL DEFAULT '[]'::jsonb,
  symptoms_tags text[] NOT NULL DEFAULT '{}'::text[],
  lifestyle_habits jsonb NOT NULL DEFAULT '{}'::jsonb,
  full_responses jsonb NOT NULL DEFAULT '[]'::jsonb,
  submitted_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.consents (
  submission_id uuid PRIMARY KEY REFERENCES public.submissions(id) ON DELETE CASCADE,
  ip_address text,
  user_agent text,
  accepted_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.attention_flags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.evaluation_results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  evaluation_type text NOT NULL,
  scores jsonb NOT NULL DEFAULT '{}'::jsonb,
  predominant text NOT NULL,
  tie boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  submission_id uuid NOT NULL REFERENCES public.submissions(id) ON DELETE CASCADE,
  file_name text NOT NULL,
  file_size integer NOT NULL,
  mime_type text NOT NULL,
  storage_path text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- 4. TABELAS DE RASTREIO, LEITURA E AUDITORIA
CREATE TABLE IF NOT EXISTS public.reads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invitation_id uuid NOT NULL REFERENCES public.invitations(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  read_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT reads_invitation_user_key UNIQUE (invitation_id, user_id)
);

CREATE TABLE IF NOT EXISTS public.archive (
  invitation_id uuid PRIMARY KEY REFERENCES public.invitations(id) ON DELETE CASCADE,
  archived_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  archived_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.discards (
  invitation_id uuid PRIMARY KEY REFERENCES public.invitations(id) ON DELETE CASCADE,
  discarded_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  discarded_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.access_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id uuid,
  doctor_id uuid REFERENCES public.doctors(id) ON DELETE SET NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- 5. FUNÇÕES AUXILIARES DE PERMISSÃO (RLS)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.platform_admins WHERE user_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.is_doctor_owner(p_doctor_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.doctors WHERE id = p_doctor_id AND email = auth.jwt() ->> 'email'
  ) OR public.is_admin();
$$;

CREATE OR REPLACE FUNCTION public.is_linked_secretary(p_doctor_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.doctor_secretaries ds
    JOIN public.secretaries s ON s.id = ds.secretary_id
    WHERE ds.doctor_id = p_doctor_id AND s.user_id = auth.uid()
  ) OR public.is_admin();
$$;

-- 6. HABILITAR RLS E REVOGAR ACESSO ANÔNIMO DIRETO
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.secretaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_secretaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attention_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archive ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_log ENABLE ROW LEVEL SECURITY;

-- Concluído com sucesso o schema estrutural master para o Supabase.
