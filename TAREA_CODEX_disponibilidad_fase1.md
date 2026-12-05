# Tarea para Codex — crmanax: pestaña "Disponibilidad" (solo consulta) desde el Excel de Dropbox

Lee primero `crmanax/CLAUDE.md`. Trabaja en un worktree propio (`git worktree add ../crmanax-disponibilidad origin/main -b feature/disponibilidad-solo-lectura`). **No hagas merge, no hagas deploy, no corras SQL en Supabase.** Entrega un PR y un resumen.

## Contexto
- El PR #33 (`feature/disponibilidad-crm`, abierto desde 14-ago) ya trae: tabla `reservas` (`supabase/migration_v10_reservas.sql`), import `scripts/import_reservas_excel.mjs`, pestaña Disponibilidad con grilla mensual y modal de captura, y `GET /api/disponibilidad` + `GET/POST /api/reservas`. Úsalo como base (cherry-pick o reescritura), pero cambia el enfoque:
- **El Excel `2026-RESERVACIONES-AnAx.xlsx` en Dropbox es la fuente de verdad y SOLO Alexis lo edita.** Nosotros solo lo leemos.
- **Regla crítica:** nunca abrir, editar ni volver a subir el archivo. Si dos personas lo abren a la vez, Dropbox crea "copias en conflicto". Solo se permite **descargar una copia por el enlace compartido** (`DROPBOX_RESERVAS_URL` en `.env.local`, termina en `dl=1`) y leerla en memoria. Nada de API de Dropbox con token ni permisos de escritura.
- Meta futura: motor de reservas propio. Diseña `reservas`/`lofts` para que después puedan ser fuente de verdad: agrega `origen` (`excel` | `crm` | `motor`) y no mezcles lógica de Excel dentro de la API de disponibilidad.

## Qué construir
1. **Sincronización** `lib/reservas/sync.ts`: descarga el Excel del enlace, parsea la hoja `RESERVAS` (reusa la lógica del import del PR #33), y reemplaza en Supabase solo las filas con `origen='excel'` (upsert + borrar las que ya no estén) en una transacción o equivalente seguro. Guarda la corrida en una tabla `reservas_sync` (inicio, fin, filas, error).
2. **Endpoint** `POST /api/reservas/sync` protegido con `CRON_SECRET` (header `x-cron-secret` o `Authorization: Bearer`) **o** sesión de usuario del CRM (para el botón).
3. **Pestaña Disponibilidad solo-consulta**: quita el modal de captura y el `POST /api/reservas` de escritura. Arriba muestra "Actualizado: <fecha hora CDMX>" (de `reservas_sync`) y un botón **"Actualizar ahora"** que llama al endpoint y recarga.
4. **Migración nueva** (no edites la v10): `supabase/migration_v11_reservas_sync.sql` con `reservas` (si no existe, basada en v10) + columna `origen` + tabla `reservas_sync`. Idempotente (`if not exists`).
5. **Programación**: documenta en el PR los 5 horarios (3:00, 9:00, 13:00, 17:00, 21:00 CDMX) para cron-job.org (POST al endpoint con el header). No agregues crons a `vercel.json`.
6. `npm run build` limpio. Agrega una prueba del parser con un Excel de ejemplo pequeño (sin datos reales de huéspedes en el repo).

## Entregables
- PR contra `main` con descripción: qué cambió vs PR #33, SQL a correr (en orden), variables de entorno nuevas para Vercel (`DROPBOX_RESERVAS_URL`), y pasos de cron-job.org.
- No pegues el enlace de Dropbox en el código, el PR ni la documentación.
