# Web de STOP Subastas

Web estática, sin cookies ni servicios de terceros (la tipografía va alojada en la propia web).

## Cómo funciona

- `contenido/` — los textos originales del dossier (Markdown), como referencia.
- `src/content/` — los textos que usa la web: datos de empresa, situaciones, servicios, plazos, fases, glosario.
- `src/build.mjs` — monta todas las páginas.
- `src/assets/` — estilos (`styles.css`), interacción (`main.js`), fuentes y favicon.
- `site/` — **la web generada**, lista para subir a cualquier hosting estático.

Para regenerar la web después de cambiar algo:

```
npm run build      # genera site/
npm start          # genera y la abre en http://localhost:3000
```

## Cambios rápidos

- **Teléfono, correo, dirección, horario:** `src/content/datos.mjs` → `EMPRESA`.
- **Colores:** `src/assets/styles.css` → variables `--brand`, `--accent` al principio.
- **Logo:** función `logo()` en `src/lib/layout.mjs` y `src/assets/favicon.svg`.

## Pendiente

Los huecos marcados en el dossier se ven en la web con un recuadro amarillo «PENDIENTE»
(búscalos con `grep -rn pendiente src/`):

- Texto propio de las 10 páginas de «Tu situación» (ahora se montan con lo que dicen las guías).
- Casos reales y reseñas de Google.
- Cómo cobráis (Cómo trabajamos), horario de atención, acreditación de la visita.
- Política de privacidad completa.
- Envío del formulario: ahora prepara un correo en el programa del usuario; falta conectarlo a un sistema de envío.
