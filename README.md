# Manos Milagrosas — versión 5 dinámica

Proyecto privado para la web existente `manos-milagrosas.caferat.workers.dev`.

## Estado
- [x] Subidos y verificados los **18 archivos** del ZIP V5.
- [x] Nuevos logos integrados. Diseño y funciones de V4 conservados.
- [x] Añadido el código para registrar estadísticas anónimas y mostrar un panel privado.
- [ ] Crear la base de datos D1 en Cloudflare.
- [ ] Reemplazar el marcador `REEMPLAZAR_CON_ID_DE_D1` de `wrangler.jsonc` por su ID verdadero.
- [ ] Ejecutar el SQL de `migrations/0001_stats_daily.sql` en la consola D1 (o aplicar migración con Wrangler).
- [ ] Configurar secretos `ADMIN_PASSWORD` y `ADMIN_SESSION_SECRET` directamente en Cloudflare.
- [ ] Conectar **este repositorio** al Worker existente desde Cloudflare > Workers & Pages > Worker > Settings > Builds. No crear otro Worker.

## Para continuar desde el navegador (sin instalar nada)

1. En el panel de Cloudflare, abre **D1 SQL database** y selecciona **Create database**.
2. Nombre de la base: `manos_milagrosas_analytics`. Crea la base y localiza su `database_id`.
3. Comparte únicamente el ID de la base con el asistente (el ID no es una contraseña). Actualizaremos `wrangler.jsonc` en GitHub.
4. En la pestaña **Console** de esa D1, ejecuta la instrucción SQL incluida en `migrations/0001_stats_daily.sql`.
5. En el Worker existente, configura los secretos de administración mediante la sección de secretos/variables; no los publiques en GitHub.
6. Conecta GitHub en **Settings > Builds** del Worker existente, repositorio `catuncar-spec/manos-milagrosas`, rama `main`. El deploy command puede ser `npx wrangler deploy`.

No conectar/publicar antes de corregir el ID de D1 ni sustituir la web pública por archivos sueltos. La conexión a GitHub por sí sola **no** configura D1 ni contraseñas.

## Estructura del proyecto
- `public/index.html`: portada y herramientas originales.
- `public/assets/`: imágenes originales, nuevo logo y registrador `mm-analytics.js`.
- `src/worker.js`: API, autenticación y acceso a estáticos.
- `src/panel.js`: panel protegido en `/estadisticas`.
- `migrations/`: estructura de contadores anónimos.
- `wrangler.jsonc`: configuración del Worker.

El panel registra visitas y clics; **no contabiliza pacientes o citas confirmadas**. No guarda nombre, teléfono ni datos clínicos.

Para detalles técnicos, ver [LEEME_INSTALACION.md](LEEME_INSTALACION.md).

Documentación: https://developers.cloudflare.com/workers/ci-cd/builds/ y https://developers.cloudflare.com/d1/get-started/

<!-- Cloudflare Git Build: iniciar primera compilación del Worker dinámico. -->
