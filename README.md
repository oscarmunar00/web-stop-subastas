# Web de STOP Subastas (stopsubastas.com)

Web estática multipágina, sin WordPress, lista para subir a Hostinger. Sin cookies; la tipografía va alojada en la
propia web y los formularios se envían con un script PHP propio (`enviar.php`), sin servicios externos. Lee antes `CLAUDE.md` y `Mapa de paginas.md`.

## Dónde está cada cosa

- `contenido/` — **todos los textos**, en archivos sencillos (uno por página). Aquí se cambian las frases.
  - `sitio.json` — datos de empresa, teléfono, WhatsApp, menú, pie, datos de confianza, aviso de ocupación.
  - `inicio.json` — portada, con las tres variantes del subtítulo.
  - `perfiles.json` — los 6 perfiles de «Tu situación» y el contenido de su página completa.
  - `tu-situacion.json` — textos de la herramienta de diagnóstico.
  - `diagnostico.json` — **preguntas, respuestas y resultados del diagnóstico** (6 a 9 preguntas por perfil; el build avisa si no cuadra).
  - `como-trabajamos.json`, `preguntas-frecuentes.json`, `quienes-somos.json`, `contacto.json`.
- `src/` — el diseño y el generador: `build.mjs` (monta las páginas), `lib/layout.mjs` (cabecera, menú, pie),
  `assets/styles.css` (colores y estilos), `assets/main.js` (menú, diagnóstico, buscador, formulario).
- `src/lib/legal.mjs` — aviso legal, privacidad y cookies, **copiados sin cambios** de la rama anterior.
- `site/` — **la web generada**: es lo que se sube a Hostinger (`public_html`).
- `capturas/` — capturas de revisión (móvil 375 px y ordenador 1440 px).
- `PENDIENTES.md` — lista de todos los huecos pendientes, por página (se regenera con cada build).

## Cómo cambiar un texto

Abre el archivo de `contenido/` y cambia solo lo que va entre comillas a la derecha de los dos puntos.
- Un texto que empieza por `PENDIENTE:` se ve en la web como un recuadro rayado «Pendiente».
- `~~palabra~~` la tacha, `*texto*` lo destaca en granate y cursiva, `**texto**` lo pone en negrita.
- Para varios párrafos, deja una línea en blanco escribiendo `\n\n` entre ellos.

Después, regenera la web.

## Construir y previsualizar

```bash
npm run build      # genera site/ y PENDIENTES.md
npm run check      # genera y comprueba que no hay enlaces internos rotos
npm start          # genera y la abre en http://localhost:3000
```

Bocetos de la portada (tres diseños distintos): `/`, `/?v=2`, `/?v=3`, o el selector «Vista previa · portada»
que aparece bajo la cabecera. Al elegir uno: en `contenido/inicio.json` pon `"bocetoElegido"` al número elegido y
`"mostrarSelectorBocetos": false`; la portada se queda solo con ese diseño.

Para abrir la web sin servidor (doble clic en los archivos): `PREVIEW=1 node src/build.mjs` genera `site-preview/`.

## Formulario (script PHP propio en Hostinger)

Los dos formularios (Contacto y cierre del diagnóstico) envían a `enviar.php`, que manda un correo a
contacto@stopsubastas.com con `mail()` de PHP. Funciona con y sin JavaScript. No usa cookies ni servicios externos.
- Plantilla: `src/php/enviar.php`. El build genera `site/enviar.php` con los datos de `contenido/sitio.json` →
  `"formulario"` (destino, remitente, asunto, límites) y los mensajes de `contenido/contacto.json`.
- Antispam: campo trampa oculto (`web`), tiempo mínimo de 3 s desde que se abre la página y límite de envíos por IP
  (3 por hora y 6 por día) más un tope de 150 al día para toda la web. A los robots se les responde «ok» sin enviar nada.
- Las IP no se guardan: solo una huella cifrada con sal, que se borra a las 24 h. El registro va en
  `../stopsubastas-formulario/` (fuera de `public_html`); si no se puede escribir ahí, en `public_html/.formulario-limites/`
  protegida con `.htaccess`.
- Al pie de cada formulario: información básica de protección de datos y casilla de aceptación sin marcar (obligatoria).

Requisitos en Hostinger: PHP 8 activo, la función `mail()` habilitada y el buzón `contacto@stopsubastas.com` creado
(el remitente tiene que ser un buzón real del dominio).

## Subir a Hostinger

Sube el contenido de `site/` (incluido `.htaccess`, que configura la página 404 y la caché) a `public_html`.

## Marca

Colores en `src/assets/styles.css` (variables `--granate`, `--tinta`…). Títulos en Source Serif 4 (licencia OFL,
`src/assets/fonts/`), texto en Arial. Logo en `src/assets/marca/`: vectorizado (SVG) del logo original del cliente
(`logo-original.jpg`); granate #831619 y gris #333333 sacados de ese logo.
