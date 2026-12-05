# Continuidad — revisión manual de WhatsApp

Estado actualizado el 21 de agosto de 2026. Todas las horas son de Ciudad de México.

> Corrección: la revisión manual anterior se realizó el 19 de agosto de 2026.
> El archivo se creó el 20 de agosto; esa fecha no correspondía a una nueva
> sesión de análisis con Harold.

## Forma de trabajo acordada

- La revisión de conversaciones se hace manualmente con Codex.
- No usar OpenAI API ni automatizar el análisis por ahora.
- No enviar WhatsApp, cambiar etapas o descartar leads sin aprobación explícita de Harold.
- Calcular la ventana de 24 horas desde el último mensaje del usuario.

## Leads trabajados

### Jorge Escalante — `+525519624742`

- Busca renta larga para una persona, del 01/09/2026 al 31/12/2026.
- Aceptó el rango estimado de $12,000–$16,000 MXN mensuales.
- Se notificó al asesor `+527471028306` con todos sus datos.
- Después se envió al asesor una actualización con disponibilidad confirmada desde el Excel.
- Disponibles durante todo el periodo: `1ER-12` (chico), `1ER-14` (grande), `2DO-21` (grande), `2DO-23` (mediano) y `2DO-24` (grande).
- Harold confirmó que ya lo atiende un humano.
- Recordatorio interno creado para el 22/08/2026 a las 16:17: preguntar qué pasó con el seguimiento.
- Pendiente técnico: en CRM conserva `humano_intervino: false`; valorar marcarlo para impedir reactivaciones automáticas.

### Mónica Pommes — `+525611355339`

- Se envió reactivación manual y respondió solicitando fotos e información.
- El bot envió el enlace de fotos.
- Se envió después: “También podemos ayudarte con precios y disponibilidad…” para solicitar tipo de renta, fechas y personas.
- Bot activo; esperar respuesta.

### Clau Leyva — `+525528297720`

- Se envió reactivación manual y respondió “Sí”.
- El bot mostró tipos de loft, precios y pidió elegir renta por noche o por mes.
- Recordatorio interno creado para el 20/08/2026 a las 09:00: revisar si contestó y, si no, enviar seguimiento manual antes del cierre de ventana.
- Mensaje propuesto, todavía no enviado: “Hola de nuevo 😊 ¿Pudiste revisar las opciones? Para ayudarte a encontrar la mejor para ti, ¿buscas renta por noche o por mes? También puedes compartirnos tus fechas y número de personas.”

### Lead sin nombre válido — `+525540268811`

- Preguntó precio para dos personas y si se aceptaba una mascota pequeña.
- El bot confundió la pregunta con un nombre; el lead figura como `.`.
- Se envió la política aprobada: Anaxágoras 41 no es pet friendly porque las instalaciones no están acondicionadas para recibir mascotas.
- Mensaje aceptado por Meta y registrado; bot activo.

## Cambio local pendiente de publicar

- `app/api/whatsapp/webhook/route.ts` contiene una FAQ nueva de mascotas.
- Detecta: mascota, pet friendly, petfriendly, perro y gato (incluidas variantes comunes).
- La validación de ESLint terminó sin errores nuevos; existe una advertencia previa no relacionada (`opcionesTipoLoft` sin uso).
- El cambio no tiene commit, push ni deploy. No está activo para futuros prospectos hasta publicarlo.

## Disponibilidad

- Se validó el Excel `2026-RESERVACIONES-AnAx.xlsx` directamente desde el enlace de Dropbox compartido por Harold, en modo de solo lectura.
- El archivo tiene 283 filas con datos y cubre los 12 departamentos.
- Se detectaron tres filas sin fecha válida y valores `MENU` en tres filas de departamento.
- La tabla `public.reservas` no existe todavía en el Supabase consultado, aunque la migración está en `supabase/migration_v10_reservas.sql`.
- Diseño acordado: sincronizar una copia diaria en Supabase; nunca modificar el Excel original. El bot consultará la copia rápida.
- Pendiente: aplicar la migración, hacer una importación segura de fotografía completa, registrar la última sincronización y manejar eliminaciones del Excel.
- El enlace compartido de Dropbox no se copia en este documento para evitar guardar un enlace de acceso dentro del repositorio.

## Otros pendientes

- Quedan 15 conversaciones anteriores a la ventana revisada que no se analizaron individualmente.
- Revisar y corregir el bug que mueve un lead a `cotizado` cuando un mensaje humano solo menciona “disponibilidad”.
- Corregir el nombre inválido `.` y la detección de preguntas fuera del paso `nombre`.

## Actualización posterior — Juan Carlos

### Juan Carlos Varela Cárdenas — `+525573478656`

- Fue la única conversación nueva detectada después de la revisión del 19 de agosto.
- Busca renta mensual, ya está en CDMX y quería entrar el mismo día o al día siguiente.
- El bot no entendió las fechas relativas “hoy” y “mañana” y envió dos veces el mensaje de transferencia a un asesor.
- Se envió manualmente el siguiente mensaje el 20 de agosto; Meta lo aceptó y quedó registrado:

  > Hola, Juan Carlos. Soy tu asesor de Anaxágoras 41. Estamos ubicados en Piedad Narvarte, Benito Juárez, CDMX. Las rentas mensuales van de $12,000 a $18,000 MXN, dependiendo del loft y del número de personas. Entiendo que buscas entrar lo antes posible. ¿Sería para una persona o dos y por cuántos meses necesitas alojamiento? Con esos datos reviso disponibilidad para hoy o mañana.

- La conversación quedó en modo humano. Esperar que confirme número de personas, duración y fecha exacta de entrada.
- No enviar todavía datos bancarios. Para renta mensual, la plantilla del CRM indica depósito en garantía de $5,000 MXN después de aprobar documentos y confirmar disponibilidad.

## Decisiones de seguimiento

- Mónica Pommes (`+525611355339`): ya recibió fotos y una pregunta sobre fechas/personas; no insistir por ahora.
- Clau Leyva (`+525528297720`): respondió que seguía buscando, vio precios y no continuó; Harold decidió no insistir.
- Lead de mascota (`+525540268811`): no dar seguimiento porque Anaxágoras 41 no acepta mascotas.
- Por ahora, el único seguimiento activo es Juan Carlos (`+525573478656`).

## Sesión 2026-08-22 — revisión de últimas 24h (Claude, vía script `revision_diaria_tmp.mjs`)

Ese día solo había 4 conversaciones con actividad en 24h: Diana (`+525514198779`), Mo Karami (`+525532250507`), lead sin nombre "U" (`+12366000981`) y Erika (`+522722821990`). Diana y "U" estaban bien — Diana a media conversación con el bot, "U" ya había recibido el seguimiento automático del cron (ventana 10-20h) sin necesidad de intervención.

### Mo Karami — `+525532250507` — SEGUIMIENTO ENVIADO, esperando respuesta

- Renta mensual, 1 persona, 01/09/2026 → 01/09/2027 (año completo). Ya estaba en `esperando_asesor` desde el 15-ago; el 21-ago se le mandó el nudge manual genérico y respondió "Sí, envíame la info" (04:50 CDMX 22-ago) sin que nadie le diera seguimiento real.
- **Se envió** (22-ago, 18:13 CDMX) vía `api/whatsapp/send` con info real de precios:
  > "¡Hola Mo Karami! Gracias por confirmar tu interés 🙌 Para tu estancia del 01/09/2026 al 01/09/2027 (1 persona) tenemos disponibles:\n- Loft Chico: $12,000 MXN/mes\n- Loft Mediano: $14,000 MXN/mes\n¿Cuál te gustaría reservar? Puedo agendarte una visita o videollamada para que lo conozcas antes de confirmar, y te comparto el proceso de depósito en garantía."
- Quedó registrado como `agente`, stage se mantuvo en `cotizado` (sin cambios raros).
- **Pendiente:** todavía no responde (al cierre de la sesión del 22-ago). Revisar si contestó.
- **Anomalía sin resolver:** poco después del envío, `modo_humano` volvió a `false` y `tomado_por` a `null` en su conversación (se había puesto en `true` correctamente al mandar el mensaje). Parece un toggle manual "Bot/Humano" en el CRM (`setHumanMode` en `app/crm.jsx`), pero no se confirmó quién lo tocó ni por qué. No es grave por ahora — la fase `esperando_asesor` ya hace que el bot se quede callado sin dar respuesta pase lo que pase — pero preguntarle a Harold si él o Alexis lo tocaron.

### Erika — `+522722821990` — sin decisión, opcional

- Ya recibió el mismo nudge manual el 21-ago y no ha respondido (+24h de silencio). Harold no decidió si insistir; mensaje ya redactado por si acaso:
  > "Hola Erika, ¿sigues buscando loft para tu llegada el 28/08/2026? Con gusto te ayudo a confirmar disponibilidad y precio — solo dime si sigue en pie tu interés. 😊"
- Sigue pendiente de decisión — no se ha enviado.

### Lead nuevo "T" — `+525535801119` — mensaje sin responder, no confirmado si se envió

- Llegó el 22-ago (~22:51 CDMX) preguntando "¿Por Lindavista?" (el loft está en Piedad Narvarte, Benito Juárez — no en Lindavista, zonas opuestas de la ciudad).
- El bot nunca contestó esa pregunta real — solo repitió el genérico de "dame tu nombre" dos veces, una por cada conversación duplicada (ver bug abajo).
- Mensaje propuesto, **quedó pendiente de confirmación de Harold, no se llegó a enviar**:
  > "¡Hola! Gracias por escribir 😊 Nuestros lofts están en Piedad Narvarte, Benito Juárez, CDMX — no es por Lindavista (quedan bastante lejos una zona de la otra). Si aun así te interesa, ¿me compartes tu nombre para platicarte más?"
- **Siguiente paso:** confirmar con Harold si se manda, y revisar si ella escribió algo más mientras tanto.

### Bug nuevo detectado 2026-08-22: conversaciones duplicadas por condición de carrera

- El lead "T" (`+525535801119`) mandó dos mensajes casi simultáneos (~0.8s de diferencia: el texto automático de clic-a-WhatsApp del anuncio, y su pregunta real sobre Lindavista). El webhook creó **dos filas separadas en `whatsapp_conversaciones`** para el mismo número y mismo `lead_id`, ambas en fase `nombre`.
- Efecto: le llegaron dos bienvenidas idénticas (spam) y su pregunta real quedó "enterrada" en el hilo que el bot no siguió.
- Es el mismo patrón de condición de carrera que el PR #35 arregló para `leads.whatsapp` (insert no atómico), pero esta vez afecta directamente la creación de `whatsapp_conversaciones`. El fix de #35 no cubre este caso.
- **Pendiente:** decidir si vale la pena arreglarlo (probablemente sí, mismo patrón de fix — reintentar lookup / usar upsert con constraint único en `whatsapp_conversaciones` para conversaciones abiertas).

## Sesión 2026-08-24 — revisión de últimas 48h (Claude, vía script `revision_diaria_tmp.mjs` ajustado a 48h)

Se amplió la ventana del script de 24h a 48h (y se agregaron `humano_intervino`/`tomado_por` al select) para no perder casos que se enfrían entre revisión y revisión. 8 conversaciones con actividad (6 leads distintos, "T" cuenta doble por el bug de duplicados).

- **Mo Karami** (`+525532250507`) y **"T"** (`+525535801119`) seguían sin resolverse desde la sesión del 22-ago — no son hallazgos nuevos, solo aparecieron por la ventana de 48h. Quedan pendientes las mismas decisiones de esa sesión (ver checklist).
- **Mit Arguijo 🐭** (`+527221382599`): nunca dio nombre, recibió el nudge automático genérico el 23-ago y no respondió (~27h de silencio al momento de revisar). Se dejó en observación, sin mensaje enviado.
- **Yoselin** (`+527151549292`) — dentro de la ventana real de 24h: dio nombre y fecha de llegada (25/08/26), el bot le pidió fecha de salida y no respondió; solo le llegó el nudge genérico en vez de repreguntarle lo específico. Mensaje de seguimiento redactado, **no enviado**, pendiente de decidir.
- **Angel Martín García** (`+525528157045`) — dentro de la ventana real de 24h: quiere rentar todo noviembre 2026, el bot no pudo interpretar sus fechas ("todo el mes", "Oi/11/2026") y lo escaló a asesor el 23-ago 13:45 CDMX. **Se envió** notificación real por WhatsApp al asesor `+527471028306` (23-ago... 24-ago, vía `api/whatsapp/send`, sin `leadId` para no tocar el registro del lead):
  > "Hola! Te canalizo un lead nuevo: Angel Martín García, WhatsApp +525528157045. Busca rentar todo noviembre 2026, no confirmó número de personas ni fecha exacta de entrada. El bot no pudo interpretar sus fechas y lo escaló el 23-ago a las 13:45 (CDMX). ¿Puedes contactarlo para armar la cotización?"

  Aceptado por Meta (`status: accepted`). Pendiente: confirmar que el asesor contactó a Angel.

### Bug confirmado, sigue sin fix

- Conversaciones duplicadas de "T" (`+525535801119`) siguen igual que el 22-ago — confirma que el fix de la condición de carrera en `whatsapp_conversaciones` (documentado abajo) todavía no se implementó.

### Hallazgo nuevo (no bug de datos, posible mejora)

- El nudge automático genérico ("¿Te quedó alguna duda...?") se dispara también cuando el bot está a media pregunta específica (caso Yoselin, a quien le faltaba responder fecha de salida). El cron de reactivación no parece tomar en cuenta la `fase` actual antes de mandar el mensaje genérico.

## Próximos pasos al retomar (checklist)

- [ ] Ver si Mo Karami respondió al mensaje del 22-ago; si no, decidir si insistir de nuevo.
- [ ] Preguntar a Harold/Alexis si tocaron el switch Bot/Humano de la conversación de Mo Karami.
- [ ] Decidir si mandar el mensaje pendiente a Erika o dejarla enfriar.
- [ ] Confirmar con Harold si se manda el mensaje a "T" (Lindavista) — revisar primero si ella escribió algo más.
- [ ] Evaluar el fix del bug de conversaciones duplicadas (condición de carrera en `whatsapp_conversaciones`).
- [ ] Confirmar si el asesor (`+527471028306`) ya contactó a Angel Martín García tras la notificación del 24-ago.
- [ ] Decidir si mandar el mensaje pendiente a Yoselin (fecha de salida) o dejarla enfriar.
- [ ] Decidir si vale la pena que el cron de reactivación tome en cuenta la `fase` antes de mandar el nudge genérico.
