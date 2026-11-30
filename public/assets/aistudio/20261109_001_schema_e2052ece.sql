-- Tabelas
CREATE TABLE public.doctors (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  user_id uuid,
  display_name text NOT NULL,
  article text NOT NULL,
  specialty text,
  crm text,
  logo_path text,
  theme jsonb,
  active boolean DEFAULT true NOT NULL
);
CREATE TABLE public.secretaries (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  user_id uuid,
  name text NOT NULL,
  active boolean DEFAULT true NOT NULL
);
CREATE TABLE public.platform_admins (
  user_id uuid NOT NULL
);
CREATE TABLE public.doctor_secretaries (
  doctor_id uuid NOT NULL,
  secretary_id uuid NOT NULL
);
CREATE TABLE public.doctor_forms (
  doctor_id uuid NOT NULL,
  form_key text NOT NULL,
  form_version text NOT NULL,
  active boolean DEFAULT true NOT NULL
);
CREATE TABLE public.patients (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  doctor_id uuid NOT NULL,
  full_name text NOT NULL,
  cpf_hash text NOT NULL,
  cpf_masked text NOT NULL,
  birth_date date,
  sex text,
  phone text
);
CREATE TABLE public.invitations (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  doctor_id uuid NOT NULL,
  patient_id uuid NOT NULL,
  form_key text NOT NULL,
  form_version text NOT NULL,
  token_hash text NOT NULL,
  status text DEFAULT 'Aguardando'::text NOT NULL,
  cpf_failed_attempts integer DEFAULT 0 NOT NULL,
  locked_until timestamp with time zone,
  revoked_at timestamp with time zone,
  created_by uuid,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE public.drafts (
  invitation_id uuid NOT NULL,
  answers jsonb DEFAULT '{}'::jsonb NOT NULL,
  current_screen integer DEFAULT 0 NOT NULL,
  saved_at timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE public.submissions (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  invitation_id uuid NOT NULL,
  doctor_id uuid NOT NULL,
  answers jsonb NOT NULL,
  filled_by text NOT NULL,
  filled_by_name text,
  filled_by_relation text,
  submitted_at timestamp with time zone DEFAULT now() NOT NULL
);
CREATE TABLE public.consents (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  submission_id uuid NOT NULL,
  text_version text NOT NULL,
  text_content text NOT NULL,
  accepted_at timestamp with time zone NOT NULL,
  accepted_by_name text NOT NULL,
  accepted_by_relation text
);
CREATE TABLE public.attention_flags (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  submission_id uuid NOT NULL,
  rule_key text NOT NULL,
  label text NOT NULL,
  answer_text text
);
CREATE TABLE public.evaluation_results (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  submission_id uuid NOT NULL,
  instrument text NOT NULL,
  scores jsonb NOT NULL,
  predominant text
);
CREATE TABLE public.files (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  doctor_id uuid NOT NULL,
  invitation_id uuid NOT NULL,
  question_key text NOT NULL,
  category text,
  storage_path text NOT NULL,
  mime_type text,
  size_bytes bigint
);
CREATE TABLE public.reads (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  invitation_id uuid NOT NULL,
  first_viewed_at timestamp with time zone DEFAULT now() NOT NULL,
  viewed_by_doctor_id uuid
);
CREATE TABLE public.archive (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  invitation_id uuid NOT NULL,
  archived_at timestamp with time zone DEFAULT now() NOT NULL,
  archived_by uuid
);
CREATE TABLE public.discards (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  invitation_id uuid NOT NULL,
  discarded_at timestamp with time zone DEFAULT now() NOT NULL,
  discarded_by uuid,
  reason text
);
CREATE TABLE public.access_log (
  id uuid DEFAULT gen_random_uuid() NOT NULL,
  user_id uuid,
  action text NOT NULL,
  entity text NOT NULL,
  entity_id uuid,
  at timestamp with time zone DEFAULT now() NOT NULL
);

-- Chaves primarias e unicas
ALTER TABLE public.doctors ADD CONSTRAINT doctors_pkey PRIMARY KEY (id);
ALTER TABLE public.doctors ADD CONSTRAINT doctors_user_id_key UNIQUE (user_id);
ALTER TABLE public.secretaries ADD CONSTRAINT secretaries_pkey PRIMARY KEY (id);
ALTER TABLE public.secretaries ADD CONSTRAINT secretaries_user_id_key UNIQUE (user_id);
ALTER TABLE public.platform_admins ADD CONSTRAINT platform_admins_pkey PRIMARY KEY (user_id);
ALTER TABLE public.doctor_secretaries ADD CONSTRAINT doctor_secretaries_pkey PRIMARY KEY (doctor_id, secretary_id);
ALTER TABLE public.doctor_forms ADD CONSTRAINT doctor_forms_pkey PRIMARY KEY (doctor_id, form_key);
ALTER TABLE public.patients ADD CONSTRAINT patients_pkey PRIMARY KEY (id);
ALTER TABLE public.patients ADD CONSTRAINT patients_doctor_id_cpf_hash_key UNIQUE (doctor_id, cpf_hash);
ALTER TABLE public.invitations ADD CONSTRAINT invitations_pkey PRIMARY KEY (id);
ALTER TABLE public.invitations ADD CONSTRAINT invitations_token_hash_key UNIQUE (token_hash);
ALTER TABLE public.drafts ADD CONSTRAINT drafts_pkey PRIMARY KEY (invitation_id);
ALTER TABLE public.submissions ADD CONSTRAINT submissions_pkey PRIMARY KEY (id);
ALTER TABLE public.consents ADD CONSTRAINT consents_pkey PRIMARY KEY (id);
ALTER TABLE public.attention_flags ADD CONSTRAINT attention_flags_pkey PRIMARY KEY (id);
ALTER TABLE public.evaluation_results ADD CONSTRAINT evaluation_results_pkey PRIMARY KEY (id);
ALTER TABLE public.files ADD CONSTRAINT files_pkey PRIMARY KEY (id);
ALTER TABLE public.reads ADD CONSTRAINT reads_pkey PRIMARY KEY (id);
ALTER TABLE public.archive ADD CONSTRAINT archive_pkey PRIMARY KEY (id);
ALTER TABLE public.discards ADD CONSTRAINT discards_pkey PRIMARY KEY (id);
ALTER TABLE public.access_log ADD CONSTRAINT access_log_pkey PRIMARY KEY (id);

-- Chaves estrangeiras e checks
ALTER TABLE public.doctors ADD CONSTRAINT doctors_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.doctors ADD CONSTRAINT doctors_article_check CHECK ((article = ANY (ARRAY['o'::text, 'a'::text])));
ALTER TABLE public.secretaries ADD CONSTRAINT secretaries_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.platform_admins ADD CONSTRAINT platform_admins_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;
ALTER TABLE public.doctor_secretaries ADD CONSTRAINT doctor_secretaries_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE;
ALTER TABLE public.doctor_secretaries ADD CONSTRAINT doctor_secretaries_secretary_id_fkey FOREIGN KEY (secretary_id) REFERENCES secretaries(id) ON DELETE CASCADE;
ALTER TABLE public.doctor_forms ADD CONSTRAINT doctor_forms_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE;
ALTER TABLE public.patients ADD CONSTRAINT patients_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE CASCADE;
ALTER TABLE public.invitations ADD CONSTRAINT invitations_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES doctors(id);
ALTER TABLE public.invitations ADD CONSTRAINT invitations_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES patients(id);
ALTER TABLE public.invitations ADD CONSTRAINT invitations_created_by_fkey FOREIGN KEY (created_by) REFERENCES auth.users(id);
ALTER TABLE public.invitations ADD CONSTRAINT invitations_status_check CHECK ((status = ANY (ARRAY['Aguardando'::text, 'Recebida'::text, 'Visualizada'::text])));
ALTER TABLE public.drafts ADD CONSTRAINT drafts_invitation_id_fkey FOREIGN KEY (invitation_id) REFERENCES invitations(id) ON DELETE CASCADE;
ALTER TABLE public.submissions ADD CONSTRAINT submissions_invitation_id_fkey FOREIGN KEY (invitation_id) REFERENCES invitations(id);
ALTER TABLE public.submissions ADD CONSTRAINT submissions_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES doctors(id);
ALTER TABLE public.submissions ADD CONSTRAINT submissions_filled_by_check CHECK ((filled_by = ANY (ARRAY['patient'::text, 'other'::text])));
ALTER TABLE public.consents ADD CONSTRAINT consents_submission_id_fkey FOREIGN KEY (submission_id) REFERENCES submissions(id);
ALTER TABLE public.attention_flags ADD CONSTRAINT attention_flags_submission_id_fkey FOREIGN KEY (submission_id) REFERENCES submissions(id);
ALTER TABLE public.evaluation_results ADD CONSTRAINT evaluation_results_submission_id_fkey FOREIGN KEY (submission_id) REFERENCES submissions(id);
ALTER TABLE public.files ADD CONSTRAINT files_doctor_id_fkey FOREIGN KEY (doctor_id) REFERENCES doctors(id);
ALTER TABLE public.files ADD CONSTRAINT files_invitation_id_fkey FOREIGN KEY (invitation_id) REFERENCES invitations(id);
ALTER TABLE public.reads ADD CONSTRAINT reads_invitation_id_fkey FOREIGN KEY (invitation_id) REFERENCES invitations(id);
ALTER TABLE public.reads ADD CONSTRAINT reads_viewed_by_doctor_id_fkey FOREIGN KEY (viewed_by_doctor_id) REFERENCES doctors(id);
ALTER TABLE public.archive ADD CONSTRAINT archive_invitation_id_fkey FOREIGN KEY (invitation_id) REFERENCES invitations(id);
ALTER TABLE public.archive ADD CONSTRAINT archive_archived_by_fkey FOREIGN KEY (archived_by) REFERENCES auth.users(id);
ALTER TABLE public.discards ADD CONSTRAINT discards_invitation_id_fkey FOREIGN KEY (invitation_id) REFERENCES invitations(id);
ALTER TABLE public.discards ADD CONSTRAINT discards_discarded_by_fkey FOREIGN KEY (discarded_by) REFERENCES auth.users(id);
ALTER TABLE public.access_log ADD CONSTRAINT access_log_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id);

-- Um envio por convite (protecao contra envio duplicado por corrida)
ALTER TABLE public.submissions ADD CONSTRAINT submissions_invitation_id_key UNIQUE (invitation_id);