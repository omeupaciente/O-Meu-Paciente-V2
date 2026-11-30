-- Etapa 2c, parte 3 — fila e ficha.
--
-- 1. Toda abertura de ficha fica registrada (regra permanente). Para isso a
--    ficha so e lida pela funcao abrir_ficha, que registra em access_log e,
--    se quem abre e o medico dono, marca como Visualizada. A leitura direta
--    de submissions, consents, attention_flags e evaluation_results sai do
--    papel authenticated: sem isso, qualquer login da equipe leria respostas
--    pela API sem deixar rastro.
-- 2. Arquivar e descartar passam por funcao (regra do bloco 3: a tela so le).
--    Quem arquivou/descartou e auth.uid(), nao um valor mandado pela tela.
--    Admin nao arquiva nem descarta (arquitetura-de-informacao.md, 1).
--
-- A fila continua lendo direto invitations, patients, reads, archive e
-- discards (sem respostas de saude), filtrada pela RLS.

create or replace function public.abrir_ficha(p_invitation_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_inv invitations%rowtype;
  v_pat patients%rowtype;
  v_sub submissions%rowtype;
  v_has_sub boolean;
begin
  select * into v_inv from invitations where id = p_invitation_id;
  if not found
     or not (is_doctor_owner(v_inv.doctor_id) or is_linked_secretary(v_inv.doctor_id) or is_admin()) then
    return jsonb_build_object('status', 'not_found');
  end if;

  insert into access_log (user_id, action, entity, entity_id, doctor_id)
  values (auth.uid(), 'open_record', 'invitations', p_invitation_id, v_inv.doctor_id);

  if v_inv.status = 'Recebida' and is_doctor_owner(v_inv.doctor_id) then
    perform marcar_visualizada(p_invitation_id);
    select * into v_inv from invitations where id = p_invitation_id;
  end if;

  select * into v_pat from patients where id = v_inv.patient_id;
  select * into v_sub from submissions where invitation_id = p_invitation_id;
  v_has_sub := found;

  return jsonb_build_object(
    'status', 'ok',
    'invitation', jsonb_build_object(
      'id', v_inv.id, 'form_key', v_inv.form_key, 'form_version', v_inv.form_version,
      'status', v_inv.status, 'created_at', v_inv.created_at, 'doctor_id', v_inv.doctor_id,
      'revoked', v_inv.revoked_at is not null,
      'archived', exists (select 1 from archive where invitation_id = p_invitation_id),
      'discarded', exists (select 1 from discards where invitation_id = p_invitation_id)
    ),
    'patient', jsonb_build_object(
      'id', v_pat.id, 'full_name', v_pat.full_name, 'cpf_masked', v_pat.cpf_masked,
      'birth_date', v_pat.birth_date, 'sex', v_pat.sex, 'phone', v_pat.phone
    ),
    'submission', case when v_has_sub then jsonb_build_object(
      'answers', v_sub.answers, 'filled_by', v_sub.filled_by,
      'filled_by_name', v_sub.filled_by_name, 'filled_by_relation', v_sub.filled_by_relation,
      'submitted_at', v_sub.submitted_at
    ) else null end,
    'flags', coalesce((
      select jsonb_agg(jsonb_build_object('rule_key', f.rule_key, 'label', f.label, 'answer_text', f.answer_text) order by f.sort_order)
      from attention_flags f where v_has_sub and f.submission_id = v_sub.id
    ), '[]'::jsonb),
    'consent', (
      select jsonb_build_object('text_version', c.text_version, 'text_content', c.text_content,
        'accepted_at', c.accepted_at, 'accepted_by_name', c.accepted_by_name, 'accepted_by_relation', c.accepted_by_relation)
      from consents c where v_has_sub and c.submission_id = v_sub.id limit 1
    ),
    'evaluation', (
      select jsonb_build_object('instrument', e.instrument, 'scores', e.scores, 'predominant', e.predominant, 'tie', e.tie)
      from evaluation_results e where v_has_sub and e.submission_id = v_sub.id limit 1
    )
  );
end;
$$;

create or replace function public.arquivar_envio(p_invitation_id uuid)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_doctor uuid;
begin
  select doctor_id into v_doctor from invitations where id = p_invitation_id for update;
  if not found or not (is_doctor_owner(v_doctor) or is_linked_secretary(v_doctor)) then
    return 'not_allowed';
  end if;
  if exists (select 1 from archive where invitation_id = p_invitation_id) then
    return 'already';
  end if;
  insert into archive (invitation_id, archived_by) values (p_invitation_id, auth.uid());
  insert into access_log (user_id, action, entity, entity_id, doctor_id)
  values (auth.uid(), 'archive', 'invitations', p_invitation_id, v_doctor);
  return 'ok';
end;
$$;

create or replace function public.descartar_envio(p_invitation_id uuid, p_reason text default null)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_doctor uuid;
begin
  select doctor_id into v_doctor from invitations where id = p_invitation_id for update;
  if not found or not (is_doctor_owner(v_doctor) or is_linked_secretary(v_doctor)) then
    return 'not_allowed';
  end if;
  if exists (select 1 from discards where invitation_id = p_invitation_id) then
    return 'already';
  end if;
  insert into discards (invitation_id, discarded_by, reason)
  values (p_invitation_id, auth.uid(), nullif(btrim(coalesce(p_reason, '')), ''));
  insert into access_log (user_id, action, entity, entity_id, doctor_id)
  values (auth.uid(), 'discard', 'invitations', p_invitation_id, v_doctor);
  return 'ok';
end;
$$;

revoke all on function public.abrir_ficha(uuid) from public, anon;
revoke all on function public.arquivar_envio(uuid) from public, anon;
revoke all on function public.descartar_envio(uuid, text) from public, anon;
grant execute on function public.abrir_ficha(uuid) to authenticated;
grant execute on function public.arquivar_envio(uuid) to authenticated;
grant execute on function public.descartar_envio(uuid, text) to authenticated;

revoke select on public.submissions, public.consents, public.attention_flags, public.evaluation_results from authenticated;
revoke insert, update, delete on public.archive, public.discards from authenticated;
