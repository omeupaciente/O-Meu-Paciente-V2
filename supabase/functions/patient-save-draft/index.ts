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

  const { invitation_id, answers, current_screen } = await req.json();
  if (!invitation_id) {
    return new Response(JSON.stringify({ ok: false }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const { error } = await supabase.from('drafts').upsert(
    {
      invitation_id,
      answers: answers ?? {},
      current_screen: current_screen ?? 0,
      saved_at: new Date().toISOString(),
    },
    { onConflict: 'invitation_id' }
  );

  return new Response(JSON.stringify({ ok: !error }), {
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
});
