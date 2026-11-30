-- Etapa 2c, parte 4 — anexos na ficha.
--
-- abrir_ficha passa a trazer tambem a lista de arquivos do convite (so os
-- metadados: tipo, categoria, tamanho, quando foi enviado). O arquivo em si
-- continua so acessivel pela funcao do servidor staff-file-download, que
-- confere a permissao e grava o acesso antes de gerar o link temporario.
create or replace function public.abrir_ficha(p_invitation_id uuid)
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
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
    ),
    'files', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', fl.id, 'question_key', fl.question_key, 'category', fl.category,
        'mime_type', fl.mime_type, 'size_bytes', fl.size_bytes, 'created_at', fl.created_at
      ) order by fl.created_at)
      from files fl where fl.invitation_id = p_invitation_id
    ), '[]'::jsonb)
  );
end;
$function$;
