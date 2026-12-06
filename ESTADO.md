# Estado del proyecto — web de STOP Subastas

Última actualización: 6 dic 2026. Se actualiza en cada entrega. Antes, lee `CLAUDE.md` y `Mapa de paginas.md`.

## Dónde está todo guardado
- **Código y textos**: repositorio `oscarmunar00/web-stop-subastas`, rama `claude/magical-cray-jznwva`. Todo está subido
  a GitHub, así que no se pierde nada aunque se cierre la sesión.
  - La rama principal y la rama anterior `claude/professional-web-design-r3q5ef` no se han tocado.
- **Vista previa privada** (solo la ve el cliente con su cuenta): https://claude.ai/artifact/NF24L84vJLuWxM1JudLPqM
  - Se genera con `PREVIEW=1 node src/build.mjs` (carpeta `site-preview/`, que no se sube al repositorio).
  - Se vuelve a publicar en ese mismo enlace después de cada cambio.
- **Web lista para subir a Hostinger**: carpeta `site/` (se regenera con `npm run build`).
- **Capturas de revisión**: carpeta `capturas/`, móvil 375 px y ordenador 1440 px (`npm run capturas`).
- **Huecos pendientes de texto**: `PENDIENTES.md` (se regenera solo con cada build).

## Cómo se hace cada cambio (siempre igual)
1. Textos: se cambian en `contenido/*.json`, literales, tal como los entrega el cliente. El diseño está en `src/`.
2. `npm run check` regenera la web y comprueba que no hay enlaces internos rotos.
3. `npm run capturas` hace las capturas. Se miran antes de dar el cambio por bueno.
4. Se actualizan `Mapa de paginas.md`, este archivo y, si es una decisión del cliente, `CLAUDE.md`.
5. Commit claro en español y push a la rama.
6. Se vuelve a publicar la vista previa.

Nada se inventa:
- Si falta un texto o un dato, se deja `PENDIENTE: …` visible y se pregunta.
- No se abre ningún PR ni se publica en Hostinger sin que el cliente lo pida.

## Hecho
- Estructura multipágina completa, con 16 páginas:
  - Inicio, Tu situación y las 6 páginas de perfil.
  - Cómo trabajamos, Preguntas frecuentes, Quiénes somos y Contacto.
  - Aviso legal, privacidad, cookies y 404.
- Menú, pie, logo vectorizado y colores de marca (granate y gris).
- Portada definitiva:
  - Titular «Que gane ~~el banco~~ tu familia» con la cédula y el sello de STOP.
  - Franja «Nuestro compromiso».
  - Textos del cliente aplicados (6 dic 2026).
- Cómo trabajamos: los 4 pasos del cliente.
- Diagnóstico «Tu situación»:
  - Herramienta funcionando: elegir perfil, preguntas una a una, resultado y formulario.
  - Preparada para 6 a 9 preguntas por perfil; el build avisa si no cuadra.
  - Contenido pendiente.
- Formularios:
  - Script PHP propio `enviar.php`, con antispam (campo trampa, tiempo mínimo y límite por IP).
  - Aviso de privacidad y casilla de aceptación sin marcar.
  - Probado en local; falta la prueba real en Hostinger.
- Teléfono y WhatsApp 603 67 80 93 en la web y en el aviso legal.

## Falta (lo tiene que pasar el cliente)
Por orden de importancia para poder publicar:
1. **Diagnóstico**: 6-9 preguntas por perfil, con sus respuestas y el resultado de cada perfil (`contenido/diagnostico.json`).
2. **Páginas de los 6 perfiles**: qué te pasa, plazos, qué esperar, salidas y cómo te ayudamos (`contenido/perfiles.json`).
3. **Preguntas frecuentes**: preguntas y respuestas. Las 5 principales salen también en la portada.
4. **Quiénes somos**:
   - titular, entradilla y por qué existe STOP Subastas
   - 2 líneas sobre Óscar
   - nombre, cargo y 2 líneas del socio
   - fotos de los dos
5. **Cómo trabajamos**: titular, entradilla, qué hace STOP Subastas / qué decides tú y titular de los compromisos.
   Si se quiere, un texto más largo para cada paso.
6. **Tu situación** (página de la herramienta): titular y entradilla.
7. **Descripciones para Google** de cada página interior.
8. **Legal**:
   - política de privacidad definitiva
   - confirmar «Registro Mercantil de Alicante, hoja A-206121, inscripción 1.ª» (está puesto, pero sin confirmar)

## Antes de publicar en Hostinger (lo comprueba el cliente)
- PHP 8 activo y la función `mail()` habilitada.
- El buzón contacto@stopsubastas.com creado.
- SPF y DKIM del dominio activos, para que los correos no lleguen a spam.
- Subir el contenido de `site/` a `public_html`, incluidos `enviar.php` y `.htaccess`.
- Enviar un formulario de prueba y comprobar que llega, mirando también la carpeta de spam.
  Si `mail()` falla, se cambia a envío por SMTP.
