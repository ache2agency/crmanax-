CREATE OR REPLACE FUNCTION public.resolver_respuesta_inicio_whatsapp(p_telefono text, p_decision text, p_contexto text, p_entrada_id text, p_texto text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  intento public.whatsapp_inicios%rowtype;
  m public.whatsapp_mensajes%rowtype;
  c public.whatsapp_conversaciones%rowtype;
  l public.leads%rowtype;
begin
  if p_decision not in ('si', 'no') then return jsonb_build_object('status', 'ignored'); end if;
  perform pg_advisory_xact_lock(hashtextextended(p_telefono, 27));
  select * into intento from public.whatsapp_inicios where telefono = p_telefono;
  if not found then return jsonb_build_object('status', 'ignored'); end if;
  select * into m from public.whatsapp_mensajes where id = intento.mensaje_id for update;
  if m.raw_payload->>'source' is distinct from 'iniciar_whatsapp' then
    return jsonb_build_object('status', 'ignored');
  end if;
  if nullif(p_contexto, '') is not null then
    if m.raw_payload->>'meta_message_id' is distinct from p_contexto then
      return jsonb_build_object('status', 'ignored');
    end if;
  elsif intento.solicitado_at < now() - interval '24 hours' then
    return jsonb_build_object('status', 'ignored');
  end if;
  if m.raw_payload ? 'respuesta' then
    return jsonb_build_object('status', 'duplicate');
  end if;
  select * into c from public.whatsapp_conversaciones where id = m.conversacion_id for update;
  select * into l from public.leads where id = c.lead_id for update;
  if not found or l.stage in ('deposito_pendiente', 'reservado', 'hospedado', 'completado')
    or c.fase <> 'esperando_asesor'
    or exists (select 1 from public.whatsapp_mensajes
      where conversacion_id = c.id and rol = 'agente' and id <> m.id and created_at >= m.created_at) then
    return jsonb_build_object('status', 'protected', 'conversacion_id', c.id);
  end if;
  update public.whatsapp_mensajes set raw_payload = raw_payload ||
    jsonb_build_object('respuesta', p_decision, 'respuesta_id', p_entrada_id) where id = m.id;
  insert into public.whatsapp_mensajes(conversacion_id, rol, contenido, raw_payload)
    values (c.id, 'usuario', p_texto, jsonb_build_object('id', p_entrada_id, 'context', p_contexto,
      'source', 'respuesta_inicio_whatsapp'));
  if p_decision = 'no' then
    update public.leads set stage = 'no_interesado' where id = l.id;
    update public.whatsapp_conversaciones set estado = 'cerrada', fase = 'no_interesado',
      ultimo_mensaje_at = now() where id = c.id;
  else
    update public.whatsapp_conversaciones set estado = 'abierta', modo_humano = false,
      tomado_por = null, fase = case when nullif(trim(l.nombre), '') is null then 'nombre' else 'confirmar_precios' end,
      ultimo_mensaje_at = now() where id = c.id;
    -- humano_intervino conserva la historia. Solo se revierte el descarte explícito.
    if l.stage = 'no_interesado' then update public.leads set stage = 'nuevo_contacto' where id = l.id; end if;
  end if;
  return jsonb_build_object('status', 'processed', 'conversacion_id', c.id, 'nombre', l.nombre);
end;
$function$

