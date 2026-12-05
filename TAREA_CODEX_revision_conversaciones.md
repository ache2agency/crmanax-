# Tarea para Codex — Revisión de conversaciones de WhatsApp (crmanax)

## Contexto del proyecto

CRM + bot de WhatsApp para **Anaxagoras**, empresa de renta de departamentos
(lofts) en México. Los prospectos llegan por WhatsApp, el bot los guía
(nombre → tipo de renta → checkin/checkout → personas → tipo de loft →
cotización), y un asesor humano (Alexis) da seguimiento hasta cerrar la renta.

- Ubicación: esta misma carpeta (`/Users/harold/software/crmanax`)
- Stack: Next.js 16 + React 19, Supabase (Postgres), OpenAI, Meta WhatsApp
  Cloud API (número real +52 55 3466 9642)
- Deploy: https://crmanax.vercel.app

## Tu tarea

Revisar las conversaciones de WhatsApp reales de las últimas 24h y dar un
reporte. Es una tarea de **LECTURA/ANÁLISIS únicamente** — no mandes
mensajes, no cambies stages ni toques la base de datos. Solo propones
acciones; Harold confirma después manualmente antes de que se ejecute nada.

## Cómo sacar los datos

Ya existe un script hecho para esto en esta misma carpeta:

```bash
node scripts/revision_diaria_tmp.mjs
```

Lee `.env.local` (ya está en el proyecto, tiene las credenciales de
Supabase) y devuelve un JSON con: todas las conversaciones
(`whatsapp_conversaciones`) con actividad en las últimas 24h + su historial
completo de mensajes (`whatsapp_mensajes`) + nombre/stage del lead vinculado
(`leads`).

Si necesitas una ventana distinta a 24h, es una sola línea a ajustar dentro
del script (`since = ... 24 * 60 * 60 * 1000`).

## Campos clave para interpretar cada conversación

- **`stage`** del lead (7 etapas): `nuevo_contacto` → `cotizado` →
  `deposito_pendiente` → `reservado` → `hospedado` → `completado`, o
  `no_interesado` (descartado). El stage SOLO debe avanzar cuando el lead
  realmente recibió una cotización real (no antes) — si ves un stage
  adelantado sin que el bot haya cotizado, es un bug.
- **`fase`** — en qué paso del guion del bot va la conversación.
- **`modo_humano`** — si es `true`, el bot está pausado esperando a un
  asesor humano (no debe estar respondiendo solo).
- **`humano_intervino`** (columna NO reversible) — se marca cuando un
  humano tomó la conversación manualmente. Existe a propósito para que el
  sistema de reactivación automática NO le vuelva a escribir a un lead que
  ya fue atendido por un humano y, por ejemplo, ya dijo que no le interesa.
  Si ves a un lead que claramente ya declinó pero le siguió llegando un
  mensaje automático de seguimiento, es justo el bug que este campo debería
  prevenir — repórtalo como hallazgo si lo detectas otra vez.
- El endpoint `api/whatsapp/lab/` es un bot de pruebas desincronizado del
  webhook real — ignora cualquier dato que venga de ahí, no es producción.

## Roles (por si algún mensaje los menciona)

- **admin:** arrirra@gmail.com (Harold, ve todo)
- **vendedor:** Alexis, anaxagoras41suite@gmail.com — los leads nuevos caen
  en él por default, no en admin.

## Formato del reporte (fijo, así lo quiere Harold siempre)

Una tabla con estas columnas, una fila por conversación que necesite acción:

| Teléfono (WhatsApp) | Resumen breve de la conversación | Acción sugerida (con el mensaje redactado tal cual se mandaría) |
|---|---|---|

Reglas del formato:

- Identifica cada lead por su **número de WhatsApp**, no por nombre — así se
  busca directo en el CRM.
- Si sugieres mandar un mensaje, escríbelo completo y listo para
  copiar/pegar, no solo "hay que darle seguimiento".
- No agrupes ni resumas de más — cada conversación con algo pendiente va en
  su propia fila.
- Al final, separado de la tabla, lista cualquier **bug o inconsistencia
  técnica** que detectes (ej. stage mal calculado, bot repitiendo pasos,
  mensajes sin responder, casos donde `humano_intervino` no se respetó) —
  esto es tan importante como el reporte de leads.

## Qué NO hacer

- No mandes mensajes reales de WhatsApp.
- No cambies `stage`, `modo_humano`, `humano_intervino` ni ningún dato en
  Supabase.
- No toques código a menos que Harold te lo pida explícitamente después de
  ver el reporte.
- No subas nada a git ni hagas deploy.
