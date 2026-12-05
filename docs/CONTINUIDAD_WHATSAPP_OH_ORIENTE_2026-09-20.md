# Continuidad — WhatsApp Cloud API para OH Oriente Hotel

Estado guardado el 20 de septiembre de 2026 (Ciudad de México).

## Registro técnico completado

- Número registrado en Meta Cloud API: `+52 1 55 7160 6667`.
- Phone Number ID: `1324287310761446`.
- La consulta `GET /1324287310761446?fields=display_phone_number,status` confirmó inicialmente el estado `PENDING`.
- Se ejecutó correctamente `POST /1324287310761446/register` con `messaging_product=whatsapp` y un PIN de verificación en dos pasos.
- Respuesta de Meta: `{ "success": true }`.
- El número ya aparece como conectado en WhatsApp Manager.

## Seguridad

- El PIN de seis dígitos elegido para la verificación en dos pasos debe guardarse en un gestor de contraseñas. **No se registra aquí.**
- Se generó un token temporal de usuario del sistema `crmbot`, asociado a la app `CRM Anaxagoras`, con los permisos `whatsapp_business_management` y `whatsapp_business_messaging`.
- Ese token vence el 8 de noviembre de 2026. **No se registra su valor aquí.**
- No sustituir los valores actuales de `.env.local`: el token y los IDs de Meta existentes apuntan a otra WABA/número y podrían corresponder al bot actualmente operativo.

## Situación de la WABA y nombre visible

- El número se registró dentro de la WABA/portafolio `Anaxagoras41.` durante el proceso técnico.
- Meta rechazó el nombre visible `Grupo Real` porque no tiene una relación pública clara con esa WABA.
- El número es para el negocio **OH Oriente Hotel**, por lo que la configuración final recomendada es una WABA propia de OH Oriente Hotel, con Anaxagoras como integrador/partner si corresponde.
- No mover ni eliminar el número de la WABA actual hasta que la cuenta del hotel esté verificada y se planee la transferencia.

## Business Portfolio de OH Oriente Hotel

- Existe un Business Portfolio separado: `Oh Hotel Oriente` (ID `179198559430952`).
- Estado de verificación: `Unverified`.
- Razón social configurada: `COMERCIAL HOTELERA LEO`.
- Sitio configurado: `https://www.hotelohoriente.com/`.
- La constancia fiscal local revisada es `CONSTANCIA SITUACION FISCAL 08072026.pdf`.
- La CSF sí muestra la razón social `COMERCIAL HOTELERA LEO` y el domicilio:
  - Calle 17, número exterior 205.
  - Colonia General Ignacio Zaragoza.
  - Venustiano Carranza, Ciudad de México, C.P. 15000.
- En los datos de Meta faltaba la colonia **General Ignacio Zaragoza**. Antes de reenviar verificación, actualizar el domicilio para que coincida exactamente con la CSF.

## Próximos pasos al retomar

1. En el Business Portfolio de OH Oriente Hotel, editar los datos legales y agregar la colonia `General Ignacio Zaragoza`; confirmar que razón social, calle, número, alcaldía, C.P. y país coincidan con la CSF.
2. En `View details`, reenviar la verificación usando la CSF original, sin edición ni captura de pantalla.
3. Confirmar el nombre exacto mostrado públicamente en el sitio y redes del hotel. Usar esa misma variante como display name; idealmente, publicar también la relación entre la marca OH Oriente Hotel y `COMERCIAL HOTELERA LEO` en el sitio.
4. Una vez verificado el Business Portfolio, crear su WABA propia y planear el traslado del número desde Anaxagoras41 sin interrumpir el bot actual.
5. Configurar el bot para el número del hotel solo después de definir la WABA final; no reemplazar de forma indiscriminada las variables Meta del bot existente.
