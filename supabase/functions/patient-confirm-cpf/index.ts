import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

async function sha256(text: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { db: { schema: 'public' } }
  );

  const { invitation_id, cpf } = await req.json();
  if (!invitation_id || !cpf) {
    return new Response(JSON.stringify({ ok: false, locked: false }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const { data: inv } = await supabase
    .from('invitations')
    .select('id, patient_id, cpf_failed_attempts, locked_until')
    .eq('id', invitation_id)
    .maybeSingle();

  if (!inv) {
    return new Response(JSON.stringify({ ok: false, locked: false }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  if (inv.locked_until && new Date(inv.locked_until) > new Date()) {
    const waitMs = new Date(inv.locked_until).getTime() - Date.now();
    const waitMinutes = Math.ceil(waitMs / 60000);
    return new Response(JSON.stringify({ ok: false, locked: true, wait_minutes: waitMinutes }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const { data: patient } = await supabase
    .from('patients')
    .select('cpf_hash')
    .eq('id', inv.patient_id)
    .maybeSingle();

  if (!patient) {
    return new Response(JSON.stringify({ ok: false, locked: false }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const digits = cpf.replace(/\D/g, '');
  const inputHash = await sha256(digits);

  if (inputHash === patient.cpf_hash) {
    await supabase
      .from('invitations')
      .update({ cpf_failed_attempts: 0, locked_until: null })
      .eq('id', invitation_id);
    return new Response(JSON.stringify({ ok: true }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const newAttempts = (inv.cpf_failed_attempts ?? 0) + 1;
  const updatePayload: Record<string, unknown> = { cpf_failed_attempts: newAttempts };
  if (newAttempts >= 5) {
    const lockedUntil = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    updatePayload.locked_until = lockedUntil;
  }
  await supabase.from('invitations').update(updatePayload).eq('id', invitation_id);

  const locked = newAttempts >= 5;
  return new Response(
    JSON.stringify({ ok: false, locked, ...(locked ? { wait_minutes: 15 } : {}) }),
    { headers: { ...CORS, 'Content-Type': 'application/json' } }
  );
});
