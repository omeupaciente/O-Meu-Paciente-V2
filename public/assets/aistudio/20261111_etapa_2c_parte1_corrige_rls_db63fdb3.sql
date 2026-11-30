-- Etapa 2c, parte 1 — correcao de dois defeitos achados no teste com login real.
-- Documento: claude/etapa-2c-parte-1-admin-login-2026-11-11.md
--
-- Nenhum dado e apagado.

-- ---------------------------------------------------------------------------
-- 1. Funcoes de verificacao voltam a poder ser executadas por quem esta logado
-- ---------------------------------------------------------------------------
-- O bloco 3 (secao 8) tirou o EXECUTE de authenticated para que elas nao
-- fossem endpoint REST. Mas as politicas de RLS chamam essas funcoes com o
-- papel de quem faz a consulta: sem EXECUTE, todo medico e secretaria logado
-- recebia "permission denied" em qualquer leitura. O teste de isolamento do
-- bloco 3 nao pegou porque nao usou login de verdade.
--
-- Expor como REST nao vaza nada: cada funcao responde so sobre o proprio
-- usuario (auth.uid()). anon continua sem acesso.

grant execute on function public.is_admin() to authenticated;
grant execute on function public.is_doctor_owner(uuid) to authenticated;
grant execute on function public.is_linked_secretary(uuid) to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Laco infinito entre as politicas de secretaries e doctor_secretaries
-- ---------------------------------------------------------------------------
-- A politica de secretaries consultava doctor_secretaries, cuja politica
-- consultava secretaries de volta. Uma funcao SECURITY DEFINER le
-- secretaries sem passar pela RLS e quebra o laco.

create or replace function public.is_own_secretary(sid uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from secretaries where id = sid and user_id = auth.uid()
  );
$$;

revoke execute on function public.is_own_secretary(uuid) from public, anon;
grant execute on function public.is_own_secretary(uuid) to authenticated;

drop policy "Médico dono, secretária vinculada ou admin podem visualizar v" on public.doctor_secretaries;
create policy "Médico dono, secretária vinculada ou admin podem visualizar v"
  on public.doctor_secretaries for select to authenticated
  using (is_doctor_owner(doctor_id) or is_own_secretary(secretary_id) or is_admin());
