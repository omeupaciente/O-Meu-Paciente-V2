-- Bloco 3 — ajustes no banco (P6, P7, P11, P12 e politicas).
-- Documento: claude/bloco-3-ajustes-banco-2026-11-11.md
--
-- Nenhum dado e apagado. Nenhuma coluna existente muda de tipo.

-- ---------------------------------------------------------------------------
-- 0. Chave publica (anon) sem acesso direto as tabelas
-- ---------------------------------------------------------------------------
-- O paciente fala so com as Edge Functions; o site nunca le tabela com a
-- chave publica. A RLS ja barrava a leitura, mas a chave tinha permissao de
-- TRUNCATE (que a RLS nao cobre). Tiramos tudo de anon e o TRUNCATE de
-- authenticated. Tabelas novas tambem nascem sem esses acessos.

revoke all on all tables in schema public from anon;
revoke truncate on all tables in schema public from authenticated;
alter default privileges in schema public revoke all on tables from anon;
alter default privileges in schema public revoke truncate on tables from authenticated;

-- ---------------------------------------------------------------------------
-- 1. P11 — apagar um login nao apaga medico nem pacientes
-- ---------------------------------------------------------------------------
-- Antes: apagar o usuario do medico apagava o medico e, em cascata, os
-- pacientes. Agora apagar o usuario so desvincula (user_id fica vazio) e
-- apagar um medico com pacientes e recusado.

alter table public.doctors drop constraint doctors_user_id_fkey;
alter table public.doctors add constraint doctors_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete set null;

alter table public.secretaries drop constraint secretaries_user_id_fkey;
alter table public.secretaries add constraint secretaries_user_id_fkey
  foreign key (user_id) references auth.users(id) on delete set null;

alter table public.patients drop constraint patients_doctor_id_fkey;
alter table public.patients add constraint patients_doctor_id_fkey
  foreign key (doctor_id) references public.doctors(id) on delete restrict;

-- ---------------------------------------------------------------------------
-- 2. P12 — colunas que faltam e travas
-- ---------------------------------------------------------------------------

-- Qual convite substituiu este (link novo para o mesmo paciente e formulario).
alter table public.invitations
  add column revoked_by_invitation_id uuid references public.invitations(id);

-- Um so link aberto por paciente e formulario.
create unique index invitations_um_aberto_por_paciente_formulario
  on public.invitations (patient_id, form_key)
  where revoked_at is null and status = 'Aguardando';

-- Ordem dos sinais de atencao na ficha (a do formulario).
alter table public.attention_flags
  add column sort_order integer not null default 0;

-- Empate no fenotipo predominante da EFCA (sem uso ate a EFCA entrar).
alter table public.evaluation_results
  add column tie boolean not null default false;

-- Data de chegada do anexo.
alter table public.files
  add column created_at timestamptz not null default now();

-- Uma leitura por convite (a primeira).
alter table public.reads
  add constraint reads_invitation_id_key unique (invitation_id);

-- ---------------------------------------------------------------------------
-- 3. P6 — registro de acesso feito so pelo servidor
-- ---------------------------------------------------------------------------
-- Antes: qualquer usuario logado gravava qualquer linha, em nome de qualquer
-- pessoa, e ninguem lia. Agora so o servidor (service_role) grava; o admin le.
-- doctor_id permite, depois, o medico ver os acessos aos pacientes dele.

drop policy "Usuários autenticados podem inserir no log de auditoria" on public.access_log;
revoke insert, update, delete on public.access_log from authenticated;

alter table public.access_log
  add column doctor_id uuid references public.doctors(id);

create policy "Admin pode ver o registro de acesso"
  on public.access_log for select to authenticated
  using (is_admin());

-- ---------------------------------------------------------------------------
-- 4. P7 — cadastro de paciente e geracao de link so pelo servidor
-- ---------------------------------------------------------------------------
-- O CPF e embaralhado com o pepper, que so existe nas Edge Functions. Se a
-- tela gravasse patients direto, gravaria o CPF sem o pepper ou nao gravaria.
-- O link tambem: o token cru so pode ser criado no servidor.
-- As funcoes de cadastro, gerar link e admin entram com as telas (Etapa 2c).

drop policy "Médico dono, secretária vinculada ou admin podem cadastrar pa" on public.patients;
drop policy "Médico dono, secretária vinculada ou admin podem atualizar pa" on public.patients;
revoke insert, update, delete on public.patients from authenticated;

drop policy "Médico dono, secretária vinculada ou admin podem emitir convi" on public.invitations;
revoke insert, delete on public.invitations from authenticated;

-- ---------------------------------------------------------------------------
-- 5. Marcar como Visualizada — so o medico, so o status, uma vez
-- ---------------------------------------------------------------------------
-- Antes: o medico podia alterar QUALQUER coluna do convite (token, paciente,
-- revogacao). Agora a tela nao altera o convite; chama marcar_visualizada,
-- que muda so o status de Recebida para Visualizada e grava a primeira
-- leitura, numa operacao so.

drop policy "Somente médico dono pode atualizar status do convite" on public.invitations;
revoke update on public.invitations from authenticated;

drop policy "Somente médico dono pode inserir registro de leitura" on public.reads;
revoke insert, update, delete on public.reads from authenticated;

create or replace function public.marcar_visualizada(p_invitation_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_doctor_id uuid;
  v_status text;
begin
  select doctor_id, status into v_doctor_id, v_status
    from invitations where id = p_invitation_id for update;

  if not found or not is_doctor_owner(v_doctor_id) then
    return 'not_allowed';
  end if;

  if v_status = 'Visualizada' then
    return 'already';
  end if;

  if v_status <> 'Recebida' then
    return 'not_received';
  end if;

  update invitations set status = 'Visualizada' where id = p_invitation_id;
  insert into reads (invitation_id, first_viewed_at, viewed_by_doctor_id)
  values (p_invitation_id, now(), v_doctor_id)
  on conflict (invitation_id) do nothing;

  return 'ok';
end;
$$;

revoke execute on function public.marcar_visualizada(uuid) from public, anon;
grant execute on function public.marcar_visualizada(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 6. Dados do medico — sem edicao pela tela na versao 1
-- ---------------------------------------------------------------------------
-- Antes: o medico podia alterar qualquer coluna do proprio cadastro, inclusive
-- user_id (trocar o dono). A versao 1 nao tem tela de Configuracoes; o admin
-- edita pelo servidor.

drop policy "Médico dono ou admin podem atualizar dados do médico" on public.doctors;
revoke insert, update, delete on public.doctors from authenticated;

-- Cadastros que so o admin faz (pelo servidor): sem escrita pela tela.
revoke insert, update, delete on public.secretaries from authenticated;
revoke insert, update, delete on public.doctor_secretaries from authenticated;
revoke insert, update, delete on public.doctor_forms from authenticated;
revoke insert, update, delete on public.platform_admins from authenticated;

-- Dados do paciente gravados so pelas funcoes do paciente.
revoke insert, update, delete on public.submissions from authenticated;
revoke insert, update, delete on public.consents from authenticated;
revoke insert, update, delete on public.attention_flags from authenticated;
revoke insert, update, delete on public.evaluation_results from authenticated;
revoke insert, update, delete on public.drafts from authenticated;
revoke insert, update, delete on public.files from authenticated;

-- ---------------------------------------------------------------------------
-- 7. patient_submit passa a gravar a ordem dos sinais
-- ---------------------------------------------------------------------------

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

  -- sort_order vem das regras do servidor; sem ele, a ordem do envio.
  insert into attention_flags (submission_id, rule_key, label, answer_text, sort_order)
  select v_submission_id, f->>'rule_key', f->>'label', f->>'answer_text',
         coalesce((f->>'sort_order')::integer, (ord)::integer)
    from jsonb_array_elements(coalesce(p_flags, '[]'::jsonb)) with ordinality as t(f, ord);

  if p_evaluation is not null then
    insert into evaluation_results (submission_id, instrument, scores, predominant, tie)
    values (
      v_submission_id,
      p_evaluation->>'instrument',
      p_evaluation->'scores',
      p_evaluation->>'predominant',
      coalesce((p_evaluation->>'tie')::boolean, false)
    );
  end if;

  update invitations set status = 'Recebida' where id = p_invitation_id;
  delete from drafts where invitation_id = p_invitation_id;
  delete from patient_sessions where invitation_id = p_invitation_id;

  return 'ok';
end;
$$;

revoke execute on function public.patient_submit(uuid, jsonb, text, text, text, text, text, text, jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function public.patient_submit(uuid, jsonb, text, text, text, text, text, text, jsonb, jsonb)
  to service_role;

-- 8. Funções auxiliares de RLS não devem ser endpoint REST
revoke execute on function public.is_admin() from public, anon, authenticated;
revoke execute on function public.is_doctor_owner(uuid) from public, anon, authenticated;
revoke execute on function public.is_linked_secretary(uuid) from public, anon, authenticated;
