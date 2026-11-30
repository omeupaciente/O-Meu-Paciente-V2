import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const MAX_SIZE = 15 * 1024 * 1024; // 15 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf'];

serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    { db: { schema: 'public' } }
  );

  const form = await req.formData();
  const invitation_id = form.get('invitation_id') as string;
  const question_key = form.get('question_key') as string;
  const category = (form.get('category') as string) ?? null;
  const file = form.get('file') as File | null;

  if (!invitation_id || !question_key || !file) {
    return new Response(JSON.stringify({ ok: false, error: 'Dados ausentes' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return new Response(JSON.stringify({ ok: false, error: 'Tipo de arquivo não permitido' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  if (file.size > MAX_SIZE) {
    return new Response(JSON.stringify({ ok: false, error: 'Arquivo maior que 15 MB' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const { data: inv } = await supabase
    .from('invitations')
    .select('doctor_id')
    .eq('id', invitation_id)
    .maybeSingle();

  if (!inv) {
    return new Response(JSON.stringify({ ok: false, error: 'Convite não encontrado' }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const ext = file.name.split('.').pop() ?? 'bin';
  const storagePath = `files/${inv.doctor_id}/${invitation_id}/${question_key}/${Date.now()}.${ext}`;

  const arrayBuffer = await file.arrayBuffer();
  const { error: uploadError } = await supabase.storage
    .from('patient-files')
    .upload(storagePath, arrayBuffer, { contentType: file.type, upsert: false });

  if (uploadError) {
    return new Response(JSON.stringify({ ok: false, error: uploadError.message }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  const { data: fileRow, error: dbError } = await supabase
    .from('files')
    .insert({
      doctor_id: inv.doctor_id,
      invitation_id,
      question_key,
      category,
      storage_path: storagePath,
      mime_type: file.type,
      size_bytes: file.size,
    })
    .select('id')
    .single();

  if (dbError) {
    return new Response(JSON.stringify({ ok: false, error: dbError.message }), {
      headers: { ...CORS, 'Content-Type': 'application/json' },
    });
  }

  return new Response(
    JSON.stringify({ ok: true, file_id: fileRow.id, storage_path: storagePath }),
    { headers: { ...CORS, 'Content-Type': 'application/json' } }
  );
});
