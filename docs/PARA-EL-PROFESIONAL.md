# Web de STOP Subastas: documento para el profesional que la revise

Fecha: 2 de enero de 2027. La web aún no está publicada. Hostinger tiene ahora una página de mantenimiento del cliente,
que no se ha tocado.

Este documento es para quien vaya a auditar o terminar la web. Explica qué hay, cómo funciona, qué ha decidido ya el
cliente (y no hay que cambiar sin hablar con él) y qué falta.

## 1. Qué es y para quién
- **STOP Subastas** es una marca comercial de **AyM Amana Abogados S.L.** (CIF B88655519, El Campello, Alicante).
  Es una **asesoría jurídica y financiera, no un despacho de abogados**. Los socios, Óscar Munar Gisbert y Outman Amal,
  son graduados en Derecho, no abogados colegiados. Los casos judiciales los llevan **abogados colaboradores**.
- Defienden a quien **vive** en una vivienda con hipoteca impagada, en subasta o ya subastada (propietario, ex
  propietario, avalista, familiar, inquilino o quien vive sin contrato) frente a bancos, fondos e inversores. No
  representan a quien ocupa ilegalmente la vivienda de un particular.
- El visitante típico llega **después de una visita en persona**, con miedo y desconfianza. La web tiene que dar
  confianza y llevarle a pedir la **primera cita gratuita** (lo único gratis; el estudio del caso no lo es).

El contexto completo del negocio y cada decisión con su fecha están en `CLAUDE.md`. El estado del trabajo, en `ESTADO.md`.
El mapa de páginas, en `Mapa de paginas.md`.

## 2. Cómo está hecha
- Web **estática** multipágina, sin WordPress ni librerías. Un generador propio en Node (`src/build.mjs`) monta el HTML a
  partir de los textos de `contenido/*.json`, separados del diseño para que el cliente pueda cambiar frases.
- `npm run build` genera `site/`, que es **lo que se sube a Hostinger** (`public_html`). `npm run check` genera y
  comprueba los enlaces internos (último resultado: 18 páginas, 546 enlaces, 0 rotos).
- Formularios: `site/enviar.php`, un script PHP propio que manda los datos a contacto@stopsubastas.com con `mail()`.
  Antispam propio (campo trampa, tiempo mínimo, límite por IP). Sin servicios externos. **No se ha probado en el
  servidor real.**
- Sin cookies. La tipografía va dentro de la web. Google Maps solo se carga si el visitante lo pide (ver pendientes).
- La carpeta `ver-la-web/` del zip es una copia que se abre con doble clic en `index.html`, sin servidor. Los
  formularios no envían nada desde ahí.

## 3. Páginas
Inicio · Quiénes somos · Cómo trabajamos · Tu situación (y una página por cada uno de los 6 casos) · Preguntas
frecuentes · Información y guías · Contacto · Aviso legal · Privacidad · Cookies · 404.

## 4. Cuestionarios
Cada caso tiene su cuestionario de 3 a 5 preguntas, redactado con el cliente a partir de su práctica (notas en
`docs/cuestionario-entrevista.md`). Sale en la portada (al pulsar un caso), arriba en Tu situación y en la página de cada
caso. El resultado no es un diagnóstico: orienta, repite lo que ha contado la persona y termina en el formulario de cita.
Las fechas de subasta, de lanzamiento o un embargo terminan en un aviso «Hay que moverse ya» con el horario. El correo
que llega indica el resultado en el asunto. Se han simulado en navegador todas las combinaciones de respuestas de los 6
casos sin errores.

## 5. Preguntas frecuentes
41 preguntas en 7 temas, con las respuestas dictadas por el cliente. Las normas citadas se comprobaron en el texto
consolidado del BOE: Ley 5/2019 art. 24; Ley 1/2013 art. 1 (suspensión de lanzamientos hasta el 15 de mayo de 2028);
LAU arts. 13 y 25; LEC arts. 607 y 695; Código Penal art. 172. La portada muestra 5, elegidas por el cliente.

## 6. SEO y calidad
- Título y descripción propios en cada página, pensados en lo que busca la gente. Datos estructurados: ProfessionalService
  con horario y teléfonos (portada), FAQPage (preguntas), Service (cada caso). Sitemap y robots.
- Prueba oficial de Google (Lighthouse) en 6 páginas: velocidad 89–98, accesibilidad 95–100, buenas prácticas 100,
  SEO 100.

## 7. Decisiones del cliente que no hay que cambiar sin hablar con él
- Colores: granate, gris oscuro neutro y blanco. Tipografía: serif en títulos, Arial en texto.
- Textos del cliente literales. Al cliente no le gustan los dos puntos en la redacción.
- Nunca «despacho de abogados» ni «despachos colaboradores»; sí «abogados colaboradores».
- Solo la **primera cita** es gratuita. No se habla de precios ni honorarios.
- No se inventan cifras, testimonios ni reseñas. Solo los datos confirmados de `CLAUDE.md`.
- Las páginas legales son texto aprobado: no se tocan sin permiso del cliente.
- «Alicante» antes que «El Campello» (salvo en la dirección).
- Multipágina de verdad, no una landing. La portada reparte hacia cada página.
- Las guías en PDF salen como «Próximamente»; se harán más adelante.
- El apartado de reseñas de Google está oculto por decisión del cliente (se puede recuperar).

## 8. Qué falta
1. **Revisión jurídica** por un abogado colaborador de los cuestionarios y las preguntas frecuentes (archivo
   «Textos para revisar por un abogado» del zip). En especial «¿Por qué vinisteis a mi casa?» (protección de datos).
2. **Subir a Hostinger** el contenido de `site/` y **probar el formulario** de verdad (que llegue el correo, y el
   antispam).
3. **Mapa de Google directo y cookies**: ahora el mapa se carga con un clic, porque la Política de cookies dice que no
   hay cookies de terceros. Para que salga directo hay que cambiar esa política (con permiso del cliente) y poner
   `contacto.json` → `ubicacion.mapaDirecto: true`.
4. **Search Console** y la **ficha de Google** con el enlace a la web y el horario.
5. Vídeos cortos de Óscar por pregunta (hay hueco preparado: `video` en `preguntas-frecuentes.json`).
6. Las guías en PDF de «Información y guías».

## 9. Lo que pedimos al profesional
Que audite lo que no sabemos ver: el PHP y el envío de correo en Hostinger (SPF/DKIM para que no llegue a spam),
seguridad y cabeceras del servidor, accesibilidad con lector de pantalla, SEO técnico y local, y cualquier riesgo legal
de la web (RGPD, LSSI). Si propone cambios de diseño o de textos, que los consulte antes con el cliente.
