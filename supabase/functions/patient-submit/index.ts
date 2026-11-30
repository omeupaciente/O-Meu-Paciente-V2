import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { calculateFlags } from '../_shared/rules.ts';
import { calculateEfca } from '../_shared/efca.ts';
import { FORM_RULES } from '../_shared/form-rules.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const LGPD_TEXT = 'Li e autorizo o uso dos meus dados de saúde para o meu atendimento, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018).';

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { db: { schema: 'public' } }
  );

  const {
    invitation_id,
    answers,
    consent_accepted,
    filled_by,
    filled_by_name,
    filled_by_relation,
  } = await req.json();

  if (!consent_accepted) {
    return new Response(JSON.stringify({ ok: false, error: 'Aceite LGPD obrigatório' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const { data: inv } = await supabase
    .from('invitations')
    .select('id, doctor_id, form_key, revoked_at')
    .eq('id', invitation_id)
    .maybeSingle();

  if (!inv || inv.revoked_at) {
    return new Response(JSON.stringify({ ok: false, error: 'Convite inválido' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const { data: existing } = await supabase
    .from('submissions')
    .select('id')
    .eq('invitation_id', invitation_id)
    .maybeSingle();

  if (existing) {
    return new Response(JSON.stringify({ ok: false, error: 'Já enviado' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  // Insert submission
  const { data: submission, error: subError } = await supabase
    .from('submissions')
    .insert({
      invitation_id,
      doctor_id: inv.doctor_id,
      answers: answers ?? {},
      filled_by: filled_by ?? 'patient',
      filled_by_name: filled_by_name ?? null,
      filled_by_relation: filled_by_relation ?? null,
      submitted_at: new Date().toISOString(),
    })
    .select('id')
    .single();

  if (subError || !submission) {
    return new Response(JSON.stringify({ ok: false, error: subError?.message ?? 'Erro ao salvar' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  // Insert consent
  await supabase.from('consents').insert({
    submission_id: submission.id,
    text_version: 'v1',
    text_content: LGPD_TEXT,
    accepted_at: new Date().toISOString(),
    accepted_by_name: filled_by_name ?? (filled_by === 'patient' ? 'Paciente' : ''),
    accepted_by_relation: filled_by_relation ?? null,
  });

  // Attention flags — regras ficam no servidor (_shared/form-rules.ts),
  // nunca vindas do navegador.
  const rules = FORM_RULES[inv.form_key] ?? [];
  const flags = calculateFlags(answers ?? {}, rules);

  if (flags.length > 0) {
    await supabase.from('attention_flags').insert(
      flags.map((f) => ({
        submission_id: submission.id,
        rule_key: f.rule_key,
        label: f.label,
        answer_text: f.answer_text,
      }))
    );
  }

  // EFCA calculation if applicable
  if (inv.form_key.startsWith('efca')) {
    const efcaResult = calculateEfca(answers ?? {});
    await supabase.from('evaluation_results').insert({
      submission_id: submission.id,
      instrument: 'EFCA',
      scores: efcaResult.scores,
      predominant: efcaResult.predominante,
    });
  }

  // Update invitation status
  await supabase
    .from('invitations')
    .update({ status: 'Recebida' })
    .eq('id', invitation_id);

  // Delete draft
  await supabase.from('drafts').delete().eq('invitation_id', invitation_id);

  return new Response(JSON.stringify({ ok: true }), {
    headers: { ...CORS, 'Content-Type': 'application/json' },
  });
});
