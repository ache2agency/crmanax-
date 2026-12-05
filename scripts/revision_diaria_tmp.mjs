import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'fs';

function parseEnv(path) {
  const out = {};
  const content = readFileSync(path, 'utf8');
  for (const line of content.split('\n')) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (!m) continue;
    let val = m[2];
    val = val.replace(/^"|"$/g, '').replace(/\\n$/, '');
    out[m[1]] = val;
  }
  return out;
}

const env = parseEnv('.env.local');
const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);

const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();

const { data: convs, error } = await supabase
  .from('whatsapp_conversaciones')
  .select('id, whatsapp, lead_id, estado, fase, modo_humano, humano_intervino, tomado_por, ultimo_mensaje_at')
  .gte('ultimo_mensaje_at', since)
  .order('ultimo_mensaje_at', { ascending: false });

if (error) {
  console.error('Error consultando conversaciones:', error);
  process.exit(1);
}

console.log(`Conversaciones con actividad desde ${since}: ${convs.length}`);

const results = [];
for (const conv of convs) {
  const { data: msgs } = await supabase
    .from('whatsapp_mensajes')
    .select('rol, contenido, created_at')
    .eq('conversacion_id', conv.id)
    .order('created_at', { ascending: true });

  let nombre = '(sin lead)';
  let stage = null;
  if (conv.lead_id) {
    const { data: lead } = await supabase
      .from('leads')
      .select('nombre, stage')
      .eq('id', conv.lead_id)
      .single();
    if (lead) {
      nombre = lead.nombre || '(nombre inválido)';
      stage = lead.stage;
    }
  }

  results.push({
    whatsapp: conv.whatsapp,
    nombre,
    stage,
    fase: conv.fase,
    modo_humano: conv.modo_humano,
    humano_intervino: conv.humano_intervino,
    tomado_por: conv.tomado_por,
    ultimo_mensaje_at: conv.ultimo_mensaje_at,
    mensajes: msgs || [],
  });
}

console.log(JSON.stringify(results, null, 2));
