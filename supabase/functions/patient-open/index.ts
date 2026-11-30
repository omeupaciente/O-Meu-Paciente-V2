import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { db: { schema: 'public' } }
  );

  const { token } = await req.json();
  if (!token) {
    return new Response(JSON.stringify({ status: 'not_found' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const { data: inv, error } = await supabase
    .from('invitations')
    .select(`id, status, revoked_at, form_key, form_version,
      doctors (display_name, article, logo_path, theme),
      drafts (answers, current_screen)`)
    .eq('token_hash', token)
    .maybeSingle();

  if (error || !inv) {
    return new Response(JSON.stringify({ status: 'not_found' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const { data: submission } = await supabase
    .from('submissions')
    .select('id')
    .eq('invitation_id', inv.id)
    .maybeSingle();

  if (submission) {
    return new Response(JSON.stringify({ status: 'submitted' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  if (inv.revoked_at) {
    return new Response(JSON.stringify({ status: 'replaced' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const doctor = Array.isArray(inv.doctors) ? inv.doctors[0] : inv.doctors;
  const draft = Array.isArray(inv.drafts) ? inv.drafts[0] : inv.drafts;

  return new Response(
    JSON.stringify({
      status: 'valid',
      doctor: {
        display_name: doctor?.display_name ?? '',
        article: doctor?.article ?? 'o',
        logo_path: doctor?.logo_path ?? null,
        theme: doctor?.theme ?? null,
      },
      form_key: inv.form_key,
      form_version: inv.form_version,
      invitation_id: inv.id,
      draft: draft
        ? { answers: draft.answers, current_screen: draft.current_screen }
        : { answers: {}, current_screen: 0 },
    }),
    { headers: { ...CORS, 'Content-Type': 'application/json' } }
  );
});
