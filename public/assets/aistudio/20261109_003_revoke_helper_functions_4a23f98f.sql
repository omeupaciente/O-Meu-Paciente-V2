-- O Postgres concede EXECUTE a PUBLIC por padrao; revogar de PUBLIC tambem.
-- Essas funcoes so devem ser usadas pelas politicas de RLS, nunca chamadas pela API.
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_doctor_owner(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_linked_secretary(uuid) FROM PUBLIC, anon, authenticated;