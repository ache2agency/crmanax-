CREATE OR REPLACE FUNCTION public.reservar_inicio_whatsapp(p_lead_id uuid, p_telefono text, p_usuario uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  c public.whatsapp_conversaciones%rowtype;
  intento public.whatsapp_inicios%rowtype;
  l public.leads%rowtype;
  mensaje uuid;
begin
  -- Serializa también leads duplicados que tienen el mismo teléfono.
  perform pg_advisory_xact_lock(hashtextextended(p_telefono, 27));
  select * into l from public.leads where id = p_lead_id for update;
  if not found or public.telefono_inicio_whatsapp(l.whatsapp) is distinct from p_telefono then
    raise exception 'El teléfono cambió; vuelve a cargar el prospecto';
  end if;
  if l.asignado_a is distinct from p_usuario and not exists (
    select 1 from public.profiles where id = p_usuario and rol = 'admin'
  ) then raise exception 'Sin acceso al prospecto'; end if;
  select * into intento from public.whatsapp_inicios where telefono = p_telefono;
  if found and intento.solicitado_at > now() - interval '24 hours' then
    return jsonb_build_object('status', 'cooldown', 'conversacion_id',
      (select conversacion_id from public.whatsapp_mensajes where id = intento.mensaje_id));
  end if;
  -- Nunca apropiarse del chat de otro lead ni duplicar una conversación del mismo lead.
  if exists (select 1 from public.whatsapp_conversaciones
    where public.telefono_inicio_whatsapp(whatsapp) = p_telefono
      and lead_id is not null and lead_id <> p_lead_id) then
    return jsonb_build_object('status', 'conflict');
  end if;
  select * into c from public.whatsapp_conversaciones
    where lead_id = p_lead_id or public.telefono_inicio_whatsapp(whatsapp) = p_telefono
    order by (estado = 'abierta') desc, created_at desc limit 1 for update;
  if found then
    if public.telefono_inicio_whatsapp(c.whatsapp) is distinct from p_telefono then
      return jsonb_build_object('status', 'conflict');
    end if;
    if c.lead_id is null then
      update public.whatsapp_conversaciones set lead_id = p_lead_id where id = c.id;
    end if;
    -- Un chat con historial se abre desde Conversaciones; no reactivarlo aquí.
    if exists (select 1 from public.whatsapp_mensajes where conversacion_id = c.id) then
      return jsonb_build_object('status', 'existing', 'conversacion_id', c.id);
    end if;
    update public.whatsapp_conversaciones set whatsapp = p_telefono, lead_id = p_lead_id,
      estado = 'abierta', fase = 'esperando_asesor', modo_humano = true, humano_intervino = true, tomado_por = p_usuario,
      provider = 'meta', ultimo_mensaje_at = now() where id = c.id;
  else
    insert into public.whatsapp_conversaciones
      (whatsapp, lead_id, estado, fase, modo_humano, humano_intervino, tomado_por, provider, ultimo_mensaje_at)
      values (p_telefono, p_lead_id, 'abierta', 'esperando_asesor', true, true, p_usuario, 'meta', now())
      returning * into c;
  end if;
  -- Registro previo: si la red falla, NO afirmar que fue enviado ni volver a mandarlo.
  insert into public.whatsapp_mensajes(conversacion_id, rol, contenido, raw_payload)
    values (c.id, 'agente', 'Inicio de WhatsApp solicitado; envío sin confirmar. Requiere revisión si no se actualiza.',
      jsonb_build_object('source', 'iniciar_whatsapp', 'status', 'pendiente', 'template', null))
    returning id into mensaje;
  insert into public.whatsapp_inicios(telefono, mensaje_id, estado, solicitado_at)
    values (p_telefono, mensaje, 'pendiente', now())
    on conflict (telefono) do update set mensaje_id = excluded.mensaje_id, estado = 'pendiente', solicitado_at = now();
  return jsonb_build_object('status', 'claimed', 'conversacion_id', c.id, 'mensaje_id', mensaje);
end;
$function$

