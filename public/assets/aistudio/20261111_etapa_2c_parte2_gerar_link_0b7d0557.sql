-- Etapa 2c, parte 2 — gerar link (secretaria ou medico).
-- Documento: claude/etapa-2c-parte-2-gerar-link-2026-11-11.md
--
-- Nenhum dado e apagado.

-- Cria o convite (o link) numa operacao so. Se ja existe link aberto para o
-- mesmo paciente e formulario, ele e substituido: fica revogado, aponta para o
-- novo, e o rascunho e os anexos passam para o novo. O passe de CPF do link
-- antigo deixa de valer.
--
-- Chamada so pelo servidor (funcao staff-invite), que ja conferiu quem pede,
-- o medico e o formulario. O token cru nunca chega ao banco: so o SHA-256.

create or replace function public.staff_create_invitation(
  p_doctor_id uuid,
  p_patient_id uuid,
  p_form_key text,
  p_form_version text,
  p_token_hash text,
  p_created_by uuid
)
returns table (invitation_id uuid, replaced_id uuid)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
-- Os nomes de saida (invitation_id) coincidem com colunas: vale a coluna.
declare
  v_old uuid;
  v_new uuid;
begin
  -- Paciente tem de ser deste medico.
  if not exists (select 1 from patients where id = p_patient_id and doctor_id = p_doctor_id) then
    raise exception 'patient_not_of_doctor';
  end if;

  select id into v_old
    from invitations
   where patient_id = p_patient_id
     and form_key = p_form_key
     and revoked_at is null
     and status = 'Aguardando'
   for update;

  -- Libera o indice de "um link aberto por paciente e formulario".
  if v_old is not null then
    update invitations set revoked_at = now() where id = v_old;
  end if;

  insert into invitations (doctor_id, patient_id, form_key, form_version, token_hash, created_by)
  values (p_doctor_id, p_patient_id, p_form_key, p_form_version, p_token_hash, p_created_by)
  returning id into v_new;

  if v_old is not null then
    update invitations set revoked_by_invitation_id = v_new where id = v_old;
    update drafts set invitation_id = v_new where invitation_id = v_old;
    update files set invitation_id = v_new where invitation_id = v_old;
    delete from patient_sessions where invitation_id = v_old;
  end if;

  return query select v_new, v_old;
end;
$$;

revoke execute on function public.staff_create_invitation(uuid, uuid, text, text, text, uuid)
  from public, anon, authenticated;
grant execute on function public.staff_create_invitation(uuid, uuid, text, text, text, uuid)
  to service_role;
