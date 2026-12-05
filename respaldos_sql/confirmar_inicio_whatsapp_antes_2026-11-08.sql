CREATE OR REPLACE FUNCTION public.confirmar_inicio_whatsapp(p_mensaje_id uuid, p_contenido text, p_meta_id text, p_template text DEFAULT 'primer_contacto_anax'::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  update public.whatsapp_inicios set estado = 'aceptado' where mensaje_id = p_mensaje_id;
  if not found then raise exception 'Intento no encontrado'; end if;
  update public.whatsapp_mensajes set contenido = p_contenido,
    raw_payload = coalesce(raw_payload, '{}'::jsonb) || jsonb_build_object('source', 'iniciar_whatsapp', 'status', 'aceptado',
      'template', p_template, 'meta_message_id', p_meta_id)
    where id = p_mensaje_id;
  if not found then raise exception 'Mensaje no encontrado'; end if;
end;
$function$

