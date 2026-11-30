-- Funcoes auxiliares de permissao
CREATE OR REPLACE FUNCTION public.is_admin()
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM platform_admins
    WHERE user_id = auth.uid()
  );
$function$;

CREATE OR REPLACE FUNCTION public.is_doctor_owner(did uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM doctors
    WHERE id = did AND user_id = auth.uid()
  );
$function$;

CREATE OR REPLACE FUNCTION public.is_linked_secretary(did uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM doctor_secretaries ds
    JOIN secretaries s ON s.id = ds.secretary_id
    WHERE ds.doctor_id = did AND s.user_id = auth.uid() AND s.active = true
  );
$function$;

-- Nenhuma dessas funcoes deve ser chamavel pela API publica
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_doctor_owner(uuid) FROM anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_linked_secretary(uuid) FROM anon, authenticated;

-- RLS ativa em todas as tabelas
ALTER TABLE public.doctors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.secretaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_secretaries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.doctor_forms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invitations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drafts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attention_flags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.evaluation_results ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.archive ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.access_log ENABLE ROW LEVEL SECURITY;

-- Politicas
CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar m" ON public.doctors AS PERMISSIVE FOR SELECT TO authenticated USING ((is_doctor_owner(id) OR is_linked_secretary(id) OR is_admin()));
CREATE POLICY "Médico dono ou admin podem atualizar dados do médico" ON public.doctors AS PERMISSIVE FOR UPDATE TO authenticated USING ((is_doctor_owner(id) OR is_admin())) WITH CHECK ((is_doctor_owner(id) OR is_admin()));

CREATE POLICY "Secretária autenticada, médico vinculado ou admin podem visua" ON public.secretaries AS PERMISSIVE FOR SELECT TO authenticated USING (((user_id = auth.uid()) OR is_admin() OR (EXISTS ( SELECT 1 FROM doctor_secretaries ds WHERE ((ds.secretary_id = secretaries.id) AND is_doctor_owner(ds.doctor_id))))));

CREATE POLICY "Admins podem visualizar administradores" ON public.platform_admins AS PERMISSIVE FOR SELECT TO authenticated USING (is_admin());

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar v" ON public.doctor_secretaries AS PERMISSIVE FOR SELECT TO authenticated USING ((is_doctor_owner(doctor_id) OR (EXISTS ( SELECT 1 FROM secretaries s WHERE ((s.id = doctor_secretaries.secretary_id) AND (s.user_id = auth.uid())))) OR is_admin()));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar f" ON public.doctor_forms AS PERMISSIVE FOR SELECT TO authenticated USING ((is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin()));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar p" ON public.patients AS PERMISSIVE FOR SELECT TO authenticated USING ((is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin()));
CREATE POLICY "Médico dono, secretária vinculada ou admin podem cadastrar pa" ON public.patients AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin()));
CREATE POLICY "Médico dono, secretária vinculada ou admin podem atualizar pa" ON public.patients AS PERMISSIVE FOR UPDATE TO authenticated USING ((is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin())) WITH CHECK ((is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin()));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar c" ON public.invitations AS PERMISSIVE FOR SELECT TO authenticated USING ((is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin()));
CREATE POLICY "Médico dono, secretária vinculada ou admin podem emitir convi" ON public.invitations AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin()));
CREATE POLICY "Somente médico dono pode atualizar status do convite" ON public.invitations AS PERMISSIVE FOR UPDATE TO authenticated USING (is_doctor_owner(doctor_id)) WITH CHECK (is_doctor_owner(doctor_id));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar r" ON public.drafts AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1 FROM invitations i WHERE ((i.id = drafts.invitation_id) AND (is_doctor_owner(i.doctor_id) OR is_linked_secretary(i.doctor_id) OR is_admin())))));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar s" ON public.submissions AS PERMISSIVE FOR SELECT TO authenticated USING ((is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin()));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar t" ON public.consents AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1 FROM submissions s WHERE ((s.id = consents.submission_id) AND (is_doctor_owner(s.doctor_id) OR is_linked_secretary(s.doctor_id) OR is_admin())))));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar s" ON public.attention_flags AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1 FROM submissions s WHERE ((s.id = attention_flags.submission_id) AND (is_doctor_owner(s.doctor_id) OR is_linked_secretary(s.doctor_id) OR is_admin())))));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar a" ON public.evaluation_results AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1 FROM submissions s WHERE ((s.id = evaluation_results.submission_id) AND (is_doctor_owner(s.doctor_id) OR is_linked_secretary(s.doctor_id) OR is_admin())))));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar m" ON public.files AS PERMISSIVE FOR SELECT TO authenticated USING ((is_doctor_owner(doctor_id) OR is_linked_secretary(doctor_id) OR is_admin()));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar l" ON public.reads AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1 FROM invitations i WHERE ((i.id = reads.invitation_id) AND (is_doctor_owner(i.doctor_id) OR is_linked_secretary(i.doctor_id) OR is_admin())))));
CREATE POLICY "Somente médico dono pode inserir registro de leitura" ON public.reads AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((EXISTS ( SELECT 1 FROM invitations i WHERE ((i.id = reads.invitation_id) AND is_doctor_owner(i.doctor_id)))));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar a" ON public.archive AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1 FROM invitations i WHERE ((i.id = archive.invitation_id) AND (is_doctor_owner(i.doctor_id) OR is_linked_secretary(i.doctor_id) OR is_admin())))));
CREATE POLICY "Médico dono, secretária vinculada ou admin podem inserir em a" ON public.archive AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((EXISTS ( SELECT 1 FROM invitations i WHERE ((i.id = archive.invitation_id) AND (is_doctor_owner(i.doctor_id) OR is_linked_secretary(i.doctor_id) OR is_admin())))));

CREATE POLICY "Médico dono, secretária vinculada ou admin podem visualizar d" ON public.discards AS PERMISSIVE FOR SELECT TO authenticated USING ((EXISTS ( SELECT 1 FROM invitations i WHERE ((i.id = discards.invitation_id) AND (is_doctor_owner(i.doctor_id) OR is_linked_secretary(i.doctor_id) OR is_admin())))));
CREATE POLICY "Médico dono, secretária vinculada ou admin podem inserir em d" ON public.discards AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((EXISTS ( SELECT 1 FROM invitations i WHERE ((i.id = discards.invitation_id) AND (is_doctor_owner(i.doctor_id) OR is_linked_secretary(i.doctor_id) OR is_admin())))));

CREATE POLICY "Usuários autenticados podem inserir no log de auditoria" ON public.access_log AS PERMISSIVE FOR INSERT TO authenticated WITH CHECK ((auth.uid() IS NOT NULL));