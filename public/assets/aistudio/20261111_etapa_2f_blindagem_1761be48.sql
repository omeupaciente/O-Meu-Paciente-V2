-- Etapa 2f — blindar a pagina do paciente no servidor.
-- Documento: claude/etapa-2f-blindagem-2026-11-11.md
--
-- 1. patient_sessions: passe emitido depois do CPF certo (P1).
-- 2. patient_cpf_attempt: contagem e bloqueio de CPF numa operacao so (P4).
-- 3. patient_submit: envio, aceite, sinais e status numa operacao so (P3).
--
-- Nenhuma coluna existente muda. Nenhum dado e apagado.

-- ---------------------------------------------------------------------------
-- 1. Passe do paciente
-- ---------------------------------------------------------------------------
-- O navegador recebe o passe cru; o banco guarda so o SHA-256 dele, como no
-- token do link. Sem politica de RLS: so o servidor (service_role) acessa.

create table public.patient_sessions (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references public.invitations(id) on delete cascade,
  session_hash text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null
);

create index patient_sessions_invitation_idx
  on public.patient_sessions (invitation_id);

alter table public.patient_sessions enable row level security;
revoke all on public.patient_sessions from anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Tentativa de CPF
-- ---------------------------------------------------------------------------
-- A comparacao do CPF acontece na Edge Function (o pepper so existe la). Esta
-- funcao recebe so o resultado da comparacao e decide, com o convite travado:
--   'locked'    bloqueio em vigor (nem olha se o CPF conferiu)
--   'ok'        conferiu; zera o contador
--   'wrong'     nao conferiu; conta
--   'locked'    nao conferiu e chegou a 5; bloqueia 15 minutos
--   'not_found' convite inexistente
-- Bloqueio vencido zera o contador antes de contar.

create or replace function public.patient_cpf_attempt(
  p_invitation_id uuid,
  p_match boolean
)
returns table (result text, wait_minutes integer)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_attempts integer;
  v_locked_until timestamptz;
begin
  select cpf_failed_attempts, locked_until
    into v_attempts, v_locked_until
    from invitations
   where id = p_invitation_id
   for update;

  if not found then
    return query select 'not_found'::text, 0;
    return;
  end if;

  if v_locked_until is not null and v_locked_until > now() then
    return query select
      'locked'::text,
      greatest(1, ceil(extract(epoch from (v_locked_until - now())) / 60))::integer;
    return;
  end if;

  if p_match then
    update invitations
       set cpf_failed_attempts = 0, locked_until = null
     where id = p_invitation_id;
    return query select 'ok'::text, 0;
    return;
  end if;

  -- Bloqueio anterior ja venceu: comeca a contar de novo.
  if v_locked_until is not null then
    v_attempts := 0;
  end if;

  v_attempts := v_attempts + 1;

  if v_attempts >= 5 then
    update invitations
       set cpf_failed_attempts = v_attempts,
           locked_until = now() + interval '15 minutes'
     where id = p_invitation_id;
    return query select 'locked'::text, 15;
    return;
  end if;

  update invitations
     set cpf_failed_attempts = v_attempts, locked_until = null
   where id = p_invitation_id;
  return query select 'wrong'::text, 0;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Envio
-- ---------------------------------------------------------------------------
-- Tudo ou nada: se qualquer insert falhar, nada fica gravado. O convite fica
-- travado durante a operacao, entao dois envios ao mesmo tempo nao duplicam.
-- Os sinais de atencao chegam calculados pela Edge Function (regras no
-- servidor, nunca no navegador). Retorno:
--   'ok' | 'not_found' | 'revoked' | 'already_submitted'

create or replace function public.patient_submit(
  p_invitation_id uuid,
  p_answers jsonb,
  p_filled_by text,
  p_filled_by_name text,
  p_filled_by_relation text,
  p_consent_version text,
  p_consent_text text,
  p_consent_name text,
  p_flags jsonb,
  p_evaluation jsonb
)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_doctor_id uuid;
  v_revoked_at timestamptz;
  v_submission_id uuid;
begin
  select doctor_id, revoked_at
    into v_doctor_id, v_revoked_at
    from invitations
   where id = p_invitation_id
   for update;

  if not found then
    return 'not_found';
  end if;

  if v_revoked_at is not null then
    return 'revoked';
  end if;

  if exists (select 1 from submissions where invitation_id = p_invitation_id) then
    return 'already_submitted';
  end if;

  insert into submissions (
    invitation_id, doctor_id, answers, filled_by,
    filled_by_name, filled_by_relation, submitted_at
  )
  values (
    p_invitation_id, v_doctor_id, coalesce(p_answers, '{}'::jsonb), p_filled_by,
    p_filled_by_name, p_filled_by_relation, now()
  )
  returning id into v_submission_id;

  insert into consents (
    submission_id, text_version, text_content,
    accepted_at, accepted_by_name, accepted_by_relation
  )
  values (
    v_submission_id, p_consent_version, p_consent_text,
    now(), p_consent_name, p_filled_by_relation
  );

  insert into attention_flags (submission_id, rule_key, label, answer_text)
  select v_submission_id, f->>'rule_key', f->>'label', f->>'answer_text'
    from jsonb_array_elements(coalesce(p_flags, '[]'::jsonb)) as f;

  if p_evaluation is not null then
    insert into evaluation_results (submission_id, instrument, scores, predominant)
    values (
      v_submission_id,
      p_evaluation->>'instrument',
      p_evaluation->'scores',
      p_evaluation->>'predominant'
    );
  end if;

  update invitations set status = 'Recebida' where id = p_invitation_id;
  delete from drafts where invitation_id = p_invitation_id;
  delete from patient_sessions where invitation_id = p_invitation_id;

  return 'ok';
end;
$$;

-- So o servidor executa as duas funcoes.
revoke execute on function public.patient_cpf_attempt(uuid, boolean)
  from public, anon, authenticated;
revoke execute on function public.patient_submit(uuid, jsonb, text, text, text, text, text, text, jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function public.patient_cpf_attempt(uuid, boolean) to service_role;
grant execute on function public.patient_submit(uuid, jsonb, text, text, text, text, text, text, jsonb, jsonb)
  to service_role;
