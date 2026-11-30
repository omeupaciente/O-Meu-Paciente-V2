-- As politicas de RLS chamam estas funcoes e sao avaliadas com a permissao
-- de quem consulta. Entao 'authenticated' PRECISA de EXECUTE, senao todo
-- SELECT falha com "permission denied for function".
-- Revogamos de PUBLIC e de anon: o paciente nunca consulta estas tabelas
-- direto, so pelas Edge Functions, que usam service_role.
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_doctor_owner(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.is_linked_secretary(uuid) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_doctor_owner(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_linked_secretary(uuid) TO authenticated;