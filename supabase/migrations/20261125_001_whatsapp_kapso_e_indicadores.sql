-- Complemento: WhatsApp Recepção (Kapso Coexistência), Painel da Secretária e Indicadores de Conversão.
-- Segue estritamente a blindagem existente (Bloco 3 e Etapa 2c):
--   1. anon sem qualquer acesso direto às tabelas.
--   2. authenticated com SELECT apenas via RLS (is_doctor_owner / is_linked_secretary / is_admin).
--   3. Toda escrita passa por Edge Functions (service_role) ou RPCs SECURITY DEFINER auditadas em access_log.

-- ---------------------------------------------------------------------------
-- 1. Tabelas
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.whatsapp_configs (
  doctor_id uuid PRIMARY KEY REFERENCES public.doctors(id) ON DELETE RESTRICT,
  active boolean NOT NULL DEFAULT false,
  mode text NOT NULL DEFAULT 'coexistencia'
    CHECK (mode = ANY (ARRAY['coexistencia'::text, 'dedicada'::text])),
  kapso_phone_number_id text UNIQUE,
  business_name text NOT NULL DEFAULT '',
  phone_display text,
  pause_hours integer NOT NULL DEFAULT 12
    CHECK (pause_hours = ANY (ARRAY[4, 12, 24])),
  clinical_safety_guard boolean NOT NULL DEFAULT true,
  send_pre_consulta_link boolean NOT NULL DEFAULT true,
  welcome_message text NOT NULL DEFAULT '',
  list_button_text text NOT NULL DEFAULT 'Escolher opção'
    CHECK (char_length(list_button_text) <= 20),
  menu_options jsonb NOT NULL DEFAULT '[]'::jsonb,
  pricing_reply text NOT NULL DEFAULT '',
  address_reply text NOT NULL DEFAULT '',
  prescriptions_reply text NOT NULL DEFAULT '',
  scheduling_prompt text NOT NULL DEFAULT '',
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.whatsapp_conversations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES public.doctors(id) ON DELETE RESTRICT,
  patient_id uuid REFERENCES public.patients(id) ON DELETE SET NULL,
  phone_e164 text NOT NULL,
  contact_name text NOT NULL DEFAULT 'Novo contato',
  status text NOT NULL DEFAULT 'robo_ativo'
    CHECK (status = ANY (ARRAY['urgencia'::text, 'aguardando_humano'::text, 'robo_ativo'::text, 'resolvida'::text])),
  review_status text NOT NULL DEFAULT 'pendente'
    CHECK (review_status = ANY (ARRAY['pendente'::text, 'revisado'::text, 'urgencia'::text])),
  bot_paused_until timestamp with time zone,
  pause_reason text,
  awaiting_step text
    CHECK (awaiting_step IS NULL OR awaiting_step = ANY (ARRAY['agendar'::text, 'remarcar'::text, 'receitas'::text])),
  unread_count integer NOT NULL DEFAULT 0 CHECK (unread_count >= 0),
  triage_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  internal_note text NOT NULL DEFAULT '',
  reviewed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  reviewed_at timestamp with time zone,
  last_message_preview text NOT NULL DEFAULT '',
  last_message_at timestamp with time zone NOT NULL DEFAULT now(),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT whatsapp_conversations_doctor_phone_key UNIQUE (doctor_id, phone_e164)
);

CREATE TABLE IF NOT EXISTS public.whatsapp_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id uuid NOT NULL REFERENCES public.whatsapp_conversations(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES public.doctors(id) ON DELETE RESTRICT,
  sender text NOT NULL
    CHECK (sender = ANY (ARRAY['patient'::text, 'bot'::text, 'secretary'::text, 'system'::text])),
  via_phone boolean NOT NULL DEFAULT false,
  body text NOT NULL,
  selected_option_id text,
  selected_option_label text,
  invitation_id uuid REFERENCES public.invitations(id) ON DELETE SET NULL,
  provider_message_id text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.clinic_funnel_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id uuid NOT NULL REFERENCES public.doctors(id) ON DELETE RESTRICT,
  conversation_id uuid REFERENCES public.whatsapp_conversations(id) ON DELETE SET NULL,
  patient_id uuid REFERENCES public.patients(id) ON DELETE SET NULL,
  invitation_id uuid REFERENCES public.invitations(id) ON DELETE SET NULL,
  stage text NOT NULL
    CHECK (stage = ANY (ARRAY['contato'::text, 'agendado'::text, 'consultado'::text, 'faltou'::text, 'cancelado'::text])),
  channel text NOT NULL DEFAULT 'whatsapp',
  specialty text,
  occurred_at timestamp with time zone NOT NULL DEFAULT now(),
  recorded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

-- ---------------------------------------------------------------------------
-- 2. Índices
-- ---------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS whatsapp_conversations_doctor_last_msg_idx
  ON public.whatsapp_conversations (doctor_id, last_message_at DESC);

CREATE INDEX IF NOT EXISTS whatsapp_conversations_doctor_status_idx
  ON public.whatsapp_conversations (doctor_id, status);

CREATE INDEX IF NOT EXISTS whatsapp_messages_conversation_created_idx
  ON public.whatsapp_messages (conversation_id, created_at ASC);

CREATE UNIQUE INDEX IF NOT EXISTS whatsapp_messages_provider_id_uidx
  ON public.whatsapp_messages (provider_message_id)
  WHERE provider_message_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS clinic_funnel_events_doctor_occurred_idx
  ON public.clinic_funnel_events (doctor_id, occurred_at DESC, stage);

-- ---------------------------------------------------------------------------
-- 3. RLS e privilégios (mesmo padrão do Bloco 3)
-- ---------------------------------------------------------------------------

ALTER TABLE public.whatsapp_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.whatsapp_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinic_funnel_events ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON public.whatsapp_configs FROM anon;
REVOKE ALL ON public.whatsapp_conversations FROM anon;
REVOKE ALL ON public.whatsapp_messages FROM anon;
REVOKE ALL ON public.clinic_funnel_events FROM anon;

REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.whatsapp_configs FROM authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.whatsapp_conversations FROM authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.whatsapp_messages FROM authenticated;
REVOKE INSERT, UPDATE, DELETE, TRUNCATE ON public.clinic_funnel_events FROM authenticated;

GRANT SELECT ON public.whatsapp_configs TO authenticated;
GRANT SELECT ON public.whatsapp_conversations TO authenticated;
GRANT SELECT ON public.whatsapp_messages TO authenticated;
GRANT SELECT ON public.clinic_funnel_events TO authenticated;

DROP POLICY IF EXISTS "Equipe vinculada visualiza config whatsapp" ON public.whatsapp_configs;
CREATE POLICY "Equipe vinculada visualiza config whatsapp"
  ON public.whatsapp_configs FOR SELECT TO authenticated
  USING (is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin());

DROP POLICY IF EXISTS "Equipe vinculada visualiza conversas whatsapp" ON public.whatsapp_conversations;
CREATE POLICY "Equipe vinculada visualiza conversas whatsapp"
  ON public.whatsapp_conversations FOR SELECT TO authenticated
  USING (is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin());

DROP POLICY IF EXISTS "Equipe vinculada visualiza mensagens whatsapp" ON public.whatsapp_messages;
CREATE POLICY "Equipe vinculada visualiza mensagens whatsapp"
  ON public.whatsapp_messages FOR SELECT TO authenticated
  USING (is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin());

DROP POLICY IF EXISTS "Equipe vinculada visualiza funil da clinica" ON public.clinic_funnel_events;
CREATE POLICY "Equipe vinculada visualiza funil da clinica"
  ON public.clinic_funnel_events FOR SELECT TO authenticated
  USING (is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin());

-- ---------------------------------------------------------------------------
-- 4. Realtime para Painel da Secretária e Conversas
-- ---------------------------------------------------------------------------

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'whatsapp_conversations'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.whatsapp_conversations;
    END IF;

    IF NOT EXISTS (
      SELECT 1 FROM pg_publication_tables
      WHERE pubname = 'supabase_realtime'
        AND schemaname = 'public'
        AND tablename = 'whatsapp_messages'
    ) THEN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.whatsapp_messages;
    END IF;
  END IF;
END
$$;

-- ---------------------------------------------------------------------------
-- 5. RPCs SECURITY DEFINER auditadas em access_log
-- ---------------------------------------------------------------------------

-- 5.1 Salvar configuração da recepção WhatsApp
CREATE OR REPLACE FUNCTION public.whatsapp_save_config(
  p_doctor_id uuid,
  p_active boolean,
  p_mode text,
  p_business_name text,
  p_phone_display text,
  p_pause_hours integer,
  p_clinical_safety_guard boolean,
  p_send_pre_consulta_link boolean,
  p_welcome_message text,
  p_list_button_text text,
  p_menu_options jsonb,
  p_pricing_reply text,
  p_address_reply text,
  p_prescriptions_reply text,
  p_scheduling_prompt text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT (is_doctor_owner(p_doctor_id) OR is_linked_secretary(p_doctor_id) OR is_admin()) THEN
    RETURN 'not_allowed';
  END IF;

  IF p_mode NOT IN ('coexistencia', 'dedicada') THEN
    RETURN 'invalid_mode';
  END IF;

  IF p_pause_hours NOT IN (4, 12, 24) THEN
    RETURN 'invalid_pause_hours';
  END IF;

  IF char_length(coalesce(btrim(p_list_button_text), '')) = 0
     OR char_length(btrim(p_list_button_text)) > 20 THEN
    RETURN 'invalid_button_text';
  END IF;

  INSERT INTO public.whatsapp_configs (
    doctor_id, active, mode, business_name, phone_display, pause_hours,
    clinical_safety_guard, send_pre_consulta_link, welcome_message,
    list_button_text, menu_options, pricing_reply, address_reply,
    prescriptions_reply, scheduling_prompt, updated_by, updated_at
  )
  VALUES (
    p_doctor_id, p_active, p_mode, btrim(coalesce(p_business_name, '')),
    nullif(btrim(coalesce(p_phone_display, '')), ''), p_pause_hours,
    p_clinical_safety_guard, p_send_pre_consulta_link, coalesce(p_welcome_message, ''),
    btrim(p_list_button_text), coalesce(p_menu_options, '[]'::jsonb),
    coalesce(p_pricing_reply, ''), coalesce(p_address_reply, ''),
    coalesce(p_prescriptions_reply, ''), coalesce(p_scheduling_prompt, ''),
    auth.uid(), now()
  )
  ON CONFLICT (doctor_id) DO UPDATE SET
    active = EXCLUDED.active,
    mode = EXCLUDED.mode,
    business_name = EXCLUDED.business_name,
    phone_display = EXCLUDED.phone_display,
    pause_hours = EXCLUDED.pause_hours,
    clinical_safety_guard = EXCLUDED.clinical_safety_guard,
    send_pre_consulta_link = EXCLUDED.send_pre_consulta_link,
    welcome_message = EXCLUDED.welcome_message,
    list_button_text = EXCLUDED.list_button_text,
    menu_options = EXCLUDED.menu_options,
    pricing_reply = EXCLUDED.pricing_reply,
    address_reply = EXCLUDED.address_reply,
    prescriptions_reply = EXCLUDED.prescriptions_reply,
    scheduling_prompt = EXCLUDED.scheduling_prompt,
    updated_by = auth.uid(),
    updated_at = now();

  INSERT INTO public.access_log (user_id, action, entity, entity_id, doctor_id)
  VALUES (auth.uid(), 'update_whatsapp_config', 'whatsapp_configs', p_doctor_id, p_doctor_id);

  RETURN 'ok';
END;
$$;

-- 5.2 Painel da Secretária: editar e validar dados enviados pelo chat
CREATE OR REPLACE FUNCTION public.whatsapp_update_interaction_data(
  p_conversation_id uuid,
  p_contact_name text,
  p_triage_data jsonb,
  p_internal_note text DEFAULT NULL,
  p_mark_reviewed boolean DEFAULT true
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_conv public.whatsapp_conversations%ROWTYPE;
BEGIN
  SELECT * INTO v_conv
    FROM public.whatsapp_conversations
   WHERE id = p_conversation_id
   FOR UPDATE;

  IF NOT FOUND
     OR NOT (is_doctor_owner(v_conv.doctor_id) OR is_linked_secretary(v_conv.doctor_id)) THEN
    RETURN 'not_allowed';
  END IF;

  UPDATE public.whatsapp_conversations
     SET contact_name = coalesce(nullif(btrim(p_contact_name), ''), contact_name),
         triage_data = coalesce(p_triage_data, triage_data),
         internal_note = coalesce(p_internal_note, internal_note),
         review_status = CASE WHEN p_mark_reviewed THEN 'revisado' ELSE review_status END,
         reviewed_by = CASE WHEN p_mark_reviewed THEN auth.uid() ELSE reviewed_by END,
         reviewed_at = CASE WHEN p_mark_reviewed THEN now() ELSE reviewed_at END,
         updated_at = now()
   WHERE id = p_conversation_id;

  -- Se o contato estiver vinculado a um paciente do mesmo consultório, sincroniza nome/telefone se informado.
  IF v_conv.patient_id IS NOT NULL AND nullif(btrim(p_contact_name), '') IS NOT NULL THEN
    UPDATE public.patients
       SET full_name = btrim(p_contact_name),
           phone = coalesce(nullif(btrim(p_triage_data->>'telefone'), ''), phone)
     WHERE id = v_conv.patient_id
       AND doctor_id = v_conv.doctor_id;
  END IF;

  INSERT INTO public.access_log (user_id, action, entity, entity_id, doctor_id)
  VALUES (auth.uid(), 'edit_whatsapp_interaction', 'whatsapp_conversations', p_conversation_id, v_conv.doctor_id);

  RETURN 'ok';
END;
$$;

-- 5.3 Assumir conversa (pausar robô) ou retomar automação
CREATE OR REPLACE FUNCTION public.whatsapp_set_bot_pause(
  p_conversation_id uuid,
  p_pause boolean,
  p_reason text DEFAULT NULL
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_conv public.whatsapp_conversations%ROWTYPE;
  v_hours integer;
BEGIN
  SELECT * INTO v_conv
    FROM public.whatsapp_conversations
   WHERE id = p_conversation_id
   FOR UPDATE;

  IF NOT FOUND
     OR NOT (is_doctor_owner(v_conv.doctor_id) OR is_linked_secretary(v_conv.doctor_id)) THEN
    RETURN 'not_allowed';
  END IF;

  SELECT coalesce(pause_hours, 12) INTO v_hours
    FROM public.whatsapp_configs
   WHERE doctor_id = v_conv.doctor_id;

  v_hours := coalesce(v_hours, 12);

  UPDATE public.whatsapp_conversations
     SET bot_paused_until = CASE WHEN p_pause THEN now() + make_interval(hours => v_hours) ELSE NULL END,
         pause_reason = CASE WHEN p_pause THEN nullif(btrim(coalesce(p_reason, 'Assumido pela recepção')), '') ELSE NULL END,
         status = CASE
           WHEN p_pause AND status IN ('robo_ativo', 'resolvida') THEN 'aguardando_humano'
           WHEN NOT p_pause AND status <> 'resolvida' THEN 'robo_ativo'
           ELSE status
         END,
         unread_count = 0,
         updated_at = now()
   WHERE id = p_conversation_id;

  INSERT INTO public.whatsapp_messages (conversation_id, doctor_id, sender, body, created_by)
  VALUES (
    p_conversation_id,
    v_conv.doctor_id,
    'system',
    CASE
      WHEN p_pause THEN format('Secretária assumiu a conversa · Automação pausada por %sh', v_hours)
      ELSE 'Automação retomada para novas mensagens deste contato'
    END,
    auth.uid()
  );

  INSERT INTO public.access_log (user_id, action, entity, entity_id, doctor_id)
  VALUES (
    auth.uid(),
    CASE WHEN p_pause THEN 'pause_whatsapp_bot' ELSE 'resume_whatsapp_bot' END,
    'whatsapp_conversations',
    p_conversation_id,
    v_conv.doctor_id
  );

  RETURN 'ok';
END;
$$;

-- 5.4 Finalizar ou reabrir conversa
CREATE OR REPLACE FUNCTION public.whatsapp_set_conversation_status(
  p_conversation_id uuid,
  p_status text
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_conv public.whatsapp_conversations%ROWTYPE;
BEGIN
  IF p_status NOT IN ('aguardando_humano', 'robo_ativo', 'resolvida') THEN
    RETURN 'invalid_status';
  END IF;

  SELECT * INTO v_conv
    FROM public.whatsapp_conversations
   WHERE id = p_conversation_id
   FOR UPDATE;

  IF NOT FOUND
     OR NOT (is_doctor_owner(v_conv.doctor_id) OR is_linked_secretary(v_conv.doctor_id)) THEN
    RETURN 'not_allowed';
  END IF;

  UPDATE public.whatsapp_conversations
     SET status = p_status,
         bot_paused_until = CASE WHEN p_status = 'resolvida' THEN NULL ELSE bot_paused_until END,
         unread_count = 0,
         updated_at = now()
   WHERE id = p_conversation_id;

  INSERT INTO public.whatsapp_messages (conversation_id, doctor_id, sender, body, created_by)
  VALUES (
    p_conversation_id,
    v_conv.doctor_id,
    'system',
    CASE
      WHEN p_status = 'resolvida' THEN 'Atendimento finalizado pela recepção · Automação liberada para próximo contato'
      ELSE 'Conversa reaberta pela recepção'
    END,
    auth.uid()
  );

  INSERT INTO public.access_log (user_id, action, entity, entity_id, doctor_id)
  VALUES (auth.uid(), 'set_whatsapp_status', 'whatsapp_conversations', p_conversation_id, v_conv.doctor_id);

  RETURN 'ok';
END;
$$;

-- 5.5 Registrar etapa do funil para Indicadores (agendado / consultado / faltou / cancelado)
CREATE OR REPLACE FUNCTION public.whatsapp_record_funnel_stage(
  p_doctor_id uuid,
  p_stage text,
  p_conversation_id uuid DEFAULT NULL,
  p_patient_id uuid DEFAULT NULL,
  p_invitation_id uuid DEFAULT NULL,
  p_specialty text DEFAULT NULL
)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT (is_doctor_owner(p_doctor_id) OR is_linked_secretary(p_doctor_id)) THEN
    RETURN 'not_allowed';
  END IF;

  IF p_stage NOT IN ('contato', 'agendado', 'consultado', 'faltou', 'cancelado') THEN
    RETURN 'invalid_stage';
  END IF;

  IF p_conversation_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.whatsapp_conversations
    WHERE id = p_conversation_id AND doctor_id = p_doctor_id
  ) THEN
    RETURN 'invalid_conversation';
  END IF;

  IF p_patient_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.patients
    WHERE id = p_patient_id AND doctor_id = p_doctor_id
  ) THEN
    RETURN 'invalid_patient';
  END IF;

  INSERT INTO public.clinic_funnel_events (
    doctor_id, conversation_id, patient_id, invitation_id,
    stage, specialty, recorded_by
  )
  VALUES (
    p_doctor_id, p_conversation_id, p_patient_id, p_invitation_id,
    p_stage, nullif(btrim(coalesce(p_specialty, '')), ''), auth.uid()
  );

  INSERT INTO public.access_log (user_id, action, entity, entity_id, doctor_id)
  VALUES (auth.uid(), 'record_funnel_' || p_stage, 'clinic_funnel_events', coalesce(p_conversation_id, p_patient_id), p_doctor_id);

  RETURN 'ok';
END;
$$;

-- 5.6 Consulta agregada para a aba Indicadores (contatos, agendamentos, consultas e taxa de conversão)
CREATE OR REPLACE FUNCTION public.get_clinic_conversion_metrics(
  p_doctor_id uuid,
  p_months integer DEFAULT 6
)
RETURNS TABLE (
  mes_inicio date,
  contatos bigint,
  agendaram bigint,
  consultaram bigint,
  faltas_ou_cancelamentos bigint,
  taxa_agendamento numeric,
  taxa_comparecimento numeric,
  taxa_conversao_geral numeric
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_months integer := greatest(1, least(coalesce(p_months, 6), 24));
BEGIN
  IF NOT (is_doctor_owner(p_doctor_id) OR is_linked_secretary(p_doctor_id) OR is_admin()) THEN
    RETURN;
  END IF;

  RETURN QUERY
  WITH meses AS (
    SELECT date_trunc('month', now())::date - (gs || ' months')::interval AS m
    FROM generate_series(0, v_months - 1) AS gs
  ),
  agg AS (
    SELECT
      date_trunc('month', e.occurred_at)::date AS mes,
      count(*) FILTER (WHERE e.stage = 'contato') AS c_contatos,
      count(*) FILTER (WHERE e.stage = 'agendado') AS c_agendaram,
      count(*) FILTER (WHERE e.stage = 'consultado') AS c_consultaram,
      count(*) FILTER (WHERE e.stage IN ('faltou', 'cancelado')) AS c_faltas
    FROM public.clinic_funnel_events e
    WHERE e.doctor_id = p_doctor_id
      AND e.occurred_at >= date_trunc('month', now()) - ((v_months - 1) || ' months')::interval
    GROUP BY 1
  )
  SELECT
    meses.m::date AS mes_inicio,
    coalesce(agg.c_contatos, 0) AS contatos,
    coalesce(agg.c_agendaram, 0) AS agendaram,
    coalesce(agg.c_consultaram, 0) AS consultaram,
    coalesce(agg.c_faltas, 0) AS faltas_ou_cancelamentos,
    CASE WHEN coalesce(agg.c_contatos, 0) > 0
      THEN round((coalesce(agg.c_agendaram, 0)::numeric / agg.c_contatos) * 100, 1)
      ELSE 0 END AS taxa_agendamento,
    CASE WHEN coalesce(agg.c_agendaram, 0) > 0
      THEN round((coalesce(agg.c_consultaram, 0)::numeric / agg.c_agendaram) * 100, 1)
      ELSE 0 END AS taxa_comparecimento,
    CASE WHEN coalesce(agg.c_contatos, 0) > 0
      THEN round((coalesce(agg.c_consultaram, 0)::numeric / agg.c_contatos) * 100, 1)
      ELSE 0 END AS taxa_conversao_geral
  FROM meses
  LEFT JOIN agg ON agg.mes = meses.m::date
  ORDER BY meses.m ASC;
END;
$$;

-- Permissões das novas RPCs (somente authenticated; anon e public revogados)
REVOKE ALL ON FUNCTION public.whatsapp_save_config(uuid, boolean, text, text, text, integer, boolean, boolean, text, text, jsonb, text, text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.whatsapp_update_interaction_data(uuid, text, jsonb, text, boolean) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.whatsapp_set_bot_pause(uuid, boolean, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.whatsapp_set_conversation_status(uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.whatsapp_record_funnel_stage(uuid, text, uuid, uuid, uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_clinic_conversion_metrics(uuid, integer) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.whatsapp_save_config(uuid, boolean, text, text, text, integer, boolean, boolean, text, text, jsonb, text, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_update_interaction_data(uuid, text, jsonb, text, boolean) TO authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_set_bot_pause(uuid, boolean, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_set_conversation_status(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.whatsapp_record_funnel_stage(uuid, text, uuid, uuid, uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_clinic_conversion_metrics(uuid, integer) TO authenticated;
