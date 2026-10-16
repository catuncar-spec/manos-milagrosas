# Manos Milagrosas — versión 5 (dinámica)

**Diseño original de la versión 4 conservado:** no se modificaron textos, fotos, estilos, navegación, WhatsApp, calculadoras ni formularios. Solo se cambiaron los dos logos y los íconos; se añadió un rastreador de eventos y un panel independiente en `/estadisticas`.

## Qué registra

- Visitas a la página y sesiones estimadas (una por pestaña/sesión del navegador).
- Origen general: Facebook, Instagram, TikTok, buscadores, acceso directo u otros.
- Clics en el botón de WhatsApp y qué servicio **predefinido** estaba elegido.
- Pestañas y herramientas usadas. El panel muestra gráficos de los últimos 7, 30 o 90 días.

No registra nombres, distritos, teléfonos, mensajes, fechas clínicas, presión arterial, IMC ni direcciones IP. Las estadísticas empiezan en cero al activar la base de datos. Una solicitud a WhatsApp **no equivale a un paciente ni una cita confirmada**.

## IMPORTANTE: no basta con subir el ZIP como archivos estáticos

Tu Worker anterior tenía solamente activos estáticos. Este proyecto incluye **código Worker y base de datos D1**, por lo que debes publicarlo mediante **Wrangler** para activar las APIs y el panel privado. El ZIP es el proyecto completo, no una base de datos ya conectada. Se requieren credenciales de tu propia cuenta de Cloudflare. No copies `src`, `migrations` ni secretos dentro de `public`.

### Pasos para publicarlo desde una computadora

1. Instala Node.js y descomprime el ZIP. Abre una terminal en la carpeta que contiene `wrangler.jsonc`.
2. Ejecuta: `npm install` y luego `npx wrangler login` (inicia sesión en tu cuenta Cloudflare).
3. Crea la base de datos: `npx wrangler d1 create manos_milagrosas_analytics`.
4. Copia el `database_id` (UUID) que Cloudflare te indique a `wrangler.jsonc`, reemplazando `REEMPLAZAR_CON_ID_DE_D1`. Conserva `binding: DB` y el nombre de la base.
5. Inicializa las tablas: `npx wrangler d1 migrations apply manos_milagrosas_analytics --remote`. Acepta la confirmación.
6. Confirma que el nombre de tu Worker existente en Cloudflare sea `manos-milagrosas` (el que corresponde a `manos-milagrosas.caferat.workers.dev`); si no coincide, modifica `name` antes de desplegar para evitar crear otro.
7. Despliega el código Worker por primera vez: `npm run deploy`. Así tu Worker deja de ser exclusivamente estático y ya admite secretos y vinculaciones. Los indicadores aún estarán protegidos hasta que configures el acceso.
8. Configura contraseña del panel: `npx wrangler secret put ADMIN_PASSWORD`. Introduce una contraseña **fuerte de al menos 12 caracteres**; no se mostrará mientras escribes.
9. Configura secreto de sesión: `npx wrangler secret put ADMIN_SESSION_SECRET`. Introduce una cadena aleatoria de **32 caracteres o más**, distinta de la contraseña. Nunca la incluyas en el ZIP ni en el HTML.
10. Abre la página normalmente; entra a `https://manos-milagrosas.caferat.workers.dev/estadisticas` para ingresar con la contraseña del paso 8.

**Importante:** después de `npm run deploy`, verifica que las variables y vinculaciones aparecen habilitadas en el Worker. Si cambias `wrangler.jsonc`, repite el despliegue. El proyecto actualiza el Worker indicado por `name` en tu cuenta; **no elimina la base D1** en despliegues posteriores.

### Pruebas rápidas

- La portada y sus botones deben verse como en la versión 4, salvo el nuevo logo.
- Desde otra pestaña abre la web, pulsa la sección Obstetricia o Medicina, prueba un botón de WhatsApp (puedes cerrar WhatsApp sin enviar el mensaje).
- En `/estadisticas`, selecciona 7 días y pulsa «Actualizar». Aparecerán registros **reales**. No se incluyen métricas inventadas.
- Si el panel dice que no puede conectar: revisa `DB`, las migraciones y los secretos.

### Privacidad y seguridad

- El panel usa cookie de sesión `HttpOnly`, `Secure` y `SameSite=Strict` en producción y firma HMAC, con vencimiento de 12 h.
- Usa una contraseña exclusiva del sitio; opcionalmente configura **Cloudflare Access** para proteger todavía más `/estadisticas` y `/api/admin/*`, así como protección antiabuso de `/api/event`.
- No hay control anti-bots absoluto: los registros son indicadores y pueden incluir visitas automáticas.
- Para la primera prueba, evita registrar datos clínicos, ya que este paquete **no es una historia clínica ni un gestor de pacientes**.

## Estructura

- `public/index.html`: web original con un único archivo de tracking incorporado.
- `public/assets/`: logos nuevos, iconos y fotos sin cambios.
- `public/assets/mm-analytics.js`: eventos anónimos sin datos de pacientes.
- `src/worker.js`: API y autenticación.
- `src/panel.js`: panel privado que solo sirve el Worker.
- `migrations/0001_stats_daily.sql`: estructura D1.
- `wrangler.jsonc`: configuración del deploy.

Cloudflare: https://developers.cloudflare.com/workers/static-assets/binding/ y https://developers.cloudflare.com/d1/reference/migrations/.
