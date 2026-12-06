# Web de STOP Subastas (stopsubastas.com)

Web estática multipágina, sin WordPress, lista para subir a Hostinger. Sin cookies; la tipografía va alojada en la
propia web y el único servicio externo es Web3Forms, para enviar el formulario. Lee antes `CLAUDE.md` y `Mapa de paginas.md`.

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

Variantes de la portada: `/`, `/?v=2`, `/?v=3` (o el selector «Vista previa · subtítulo» de la portada).
Para quitar el selector antes de publicar: `contenido/inicio.json` → `"mostrarSelectorVariantes": false`.

Para abrir la web sin servidor (doble clic en los archivos): `PREVIEW=1 node src/build.mjs` genera `site-preview/`.

## Formulario (Web3Forms)

Los dos formularios (Contacto y cierre del diagnóstico) envían los datos a contacto@stopsubastas.com con
[Web3Forms](https://web3forms.com), que funciona en una web estática sin servidor propio.
1. En web3forms.com, escribe `contacto@stopsubastas.com` en «Create your Access Key» y confirma el correo.
2. Pega la clave recibida en `contenido/sitio.json` → `"formulario"` → `"clave"`.
3. `npm run build` y sube `site/` de nuevo.
Sin clave, el formulario abre el programa de correo del visitante y la web muestra un aviso «Pendiente».

## Subir a Hostinger

Sube el contenido de `site/` (incluido `.htaccess`, que configura la página 404 y la caché) a `public_html`.

## Marca

Colores en `src/assets/styles.css` (variables `--granate`, `--tinta`…). Títulos en Source Serif 4 (licencia OFL,
`src/assets/fonts/`), texto en Arial. Logo en `src/assets/marca/`: vectorizado (SVG) del logo original del cliente
(`logo-original.jpg`); granate #831619 y gris #333333 sacados de ese logo.
