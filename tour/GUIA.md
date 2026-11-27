# Tour virtual 3D: de un vídeo a una maqueta navegable

Hay **tres visores**. Todos funcionan en móvil, tablet y ordenador sin instalar nada:

| Página | Qué es | De dónde sale |
|---|---|---|
| **`tour/maqueta.html?p=<propiedad>`** ⭐ | **Maqueta 3D construida por código**, como en el ejemplo 12 del vídeo: muros, puertas, ventanas y muebles. Tiene vista de maqueta, planta, paseo en primera persona, recorrido guiado y **plano exacto con m² por estancia** | **Un vídeo con el móvil** que Claude analiza y convierte en `maqueta.json` |
| `tour/3d.html?p=<propiedad>` | Escaneo fotorrealista (Gaussian Splatting) con plano automático aproximado | Un vídeo procesado en Polycam, Luma o KIRI |
| `tour/index.html?p=<propiedad>` | Tour 360° por estancias | Fotos 360° |

Demos: `tour/maqueta.html?p=demo`, `tour/3d.html?p=demo` y `tour/index.html?p=demo`.

---

## A. Maqueta 3D desde un vídeo (recomendado, el método del ejemplo 12)

### 1. Graba el vídeo (unos 3 minutos)
- Luces encendidas, persianas subidas y puertas interiores abiertas.
- Graba en **horizontal**. Empieza en la puerta de entrada y camina despacio por **todas** las estancias **sin cortar**.
- En cada estancia haz un **giro lento de 360°** desde la puerta y otro desde el centro, para que se vean las cuatro paredes, las ventanas y los muebles.
- Enfoca un momento el suelo (para ver el tipo de pavimento) y el techo si tiene algo especial.

### 2. Datos que ayudan a que las medidas sean exactas
- **Superficie útil** (de la nota simple, el catastro o el anuncio) y, si puedes, **dos medidas reales** (por ejemplo, el largo del salón y el ancho del pasillo).
- Altura del techo (si no la sabes, se usa 2,60 m).
- Si tienes un **plano** aunque sea a mano, una foto suya vale oro.

### 3. Reduce el vídeo a menos de 30 MB
En el chat solo se pueden subir archivos de hasta 30 MB, y un vídeo de 3 minutos ocupa entre 300 y 600 MB. Abre **`tour/fotogramas.html`** en el móvil y elige el vídeo. Tienes dos opciones:
- **Comprimir vídeo**: crea una copia de baja resolución y a doble velocidad de unos 10–22 MB. Tarda la mitad de lo que dura el vídeo; no bloquees la pantalla mientras tanto.
- **Hojas de fotogramas**: crea imágenes JPG con 9 fotogramas cada una, uno cada 2 segundos. Úsala si tu móvil no permite comprimir.

Todo se hace en el propio móvil: el vídeo no se sube a ningún sitio.

### 4. Pásaselo a Claude
Sube el vídeo comprimido o las hojas de fotogramas, junto con los datos, en el chat de Claude Code de este repositorio con un mensaje como:
> «Crea la maqueta de esta vivienda: Calle X, 85 m², precio 190.000 €, carpeta `calle-x`».

Claude extrae los fotogramas del vídeo, reconstruye la distribución, las puertas, las ventanas y los muebles, escribe `tour/propiedades/calle-x/maqueta.json`, lo revisa con capturas y lo publica. El enlace final es:
`https://<tu-web>/tour/maqueta.html?p=calle-x`

### 5. Revisar y retocar
Todo está en `maqueta.json` (medidas en metros):

```json
{
  "titulo": "…", "direccion": "…", "precio": "…",
  "alturaTecho": 2.6,
  "contacto": { "whatsapp": "346…", "web": "../index.html#contacto" },
  "estancias": [ { "id": "salon", "nombre": "Salón", "poligono": [[0,0],[6.4,0],[6.4,5.2],[0,5.2]], "suelo": "madera" } ],
  "huecos":    [ { "tipo": "ventana", "pos": [3.1, 0], "ancho": 1.4 } ],
  "muebles":   [ { "tipo": "sofa", "pos": [3.4, 1.6], "rot": -90 } ]
}
```

- **estancias**: el contorno de cada estancia, con `x` hacia la derecha y `z` hacia abajo del plano. Los muros se generan solos a partir de los contornos. `"exterior": true` sirve para terrazas: en lugar de muros pone barandilla de vidrio. El suelo puede ser `madera`, `baldosa`, `porcelanico`, `moqueta`, `hormigon` o `exterior`, con `colorSuelo` opcional.
- **huecos**: `puerta`, `entrada`, `paso`, `ventana` o `balconera`, con `pos` sobre el muro. Opcionales: `ancho`, `alto`, `alfeizar`, `abre` (`dentro`/`fuera`) y `bisagra` (`izquierda`/`derecha`).
- **muebles**: `sofa`, `sillon`, `cama`, `mesita`, `mesa`, `mesacentro`, `silla`, `sillaoficina`, `escritorio`, `armario`, `estanteria`, `muebletv`, `tv`, `cocina`, `isla`, `nevera`, `lavadora`, `inodoro`, `lavabo`, `ducha`, `banera`, `planta`, `lampara`, `alfombra`, `cuadro`, `pizarra`, `radiador` y `caja`. Admiten `pos`, `rot` (grados, en el sentido de las agujas del reloj), `tam` `[ancho, fondo, alto]`, `color` e `y` (altura, para cuadros o la tele colgada).

El plano que se descarga desde la maqueta sale de estos mismos datos, así que sus m² son exactos respecto a la maqueta. Aun así, si las medidas se han estimado a partir del vídeo, indícalo como **superficie aproximada** en el anuncio.

---

## B. Escaneo fotorrealista (Gaussian Splatting)
### B1. Grabar el vídeo

- Enciende **todas las luces**, abre persianas y cortinas, y abre todas las puertas interiores.
- Graba en **horizontal, 4K o 1080p a 30 fps**. Fija el enfoque y la exposición (en el iPhone, mantén pulsado sobre la pantalla).
- Camina **despacio** (medio paso por segundo) con el móvil a la altura del pecho.
- En cada estancia haz **una vuelta completa** pegado a las paredes mirando hacia el centro y otra por el centro mirando hacia las paredes.
- Pasa por las puertas de forma continua, sin cortar el vídeo. Si no, el programa no sabrá unir las habitaciones.
- Evita los espejos y las ventanas a contraluz, y que salgan personas moviéndose.
- Con un móvil Gimbal o una cámara 360° (Insta360 X4/X5) el resultado mejora mucho.

### B2. Convertir el vídeo en un modelo 3D

Sube el vídeo a cualquiera de estas apps y exporta el resultado como **Gaussian Splat** en formato **`.ply`**:

- **Polycam**: modo *Gaussian Splat* (desde el móvil o desde la web).
- **Luma AI**: sube el vídeo y exporta el *Splat* en `.ply`.
- **KIRI Engine** o **Scaniverse**: también exportan `.ply` o `.spz`.

El procesado tarda entre 15 y 60 minutos en la nube.

> Revisa en cada app su versión gratuita, sus límites y si permite uso comercial antes de publicar.

### B3. Comprobar el modelo y sacar el plano

1. Abre `tour/3d.html` (sin `?p=`) y **arrastra el `.ply`**. El archivo no sale del ordenador.
2. Escribe la **altura real del techo** (mídela con un metro: suele ser de 2,5 a 2,7 m). Con ese dato el plano se pone a escala y calcula los m².
3. Si el plano sale vacío o parece el techo, pulsa **Invertir**.
4. **Descargar plano (PNG)**: es el plano de la vivienda, listo para el anuncio.
5. **Optimizar modelo para la web (.splat)**: el archivo pesa unas 8 veces menos (por ejemplo, 250 MB pasan a 30 MB). Publica este y no el `.ply`.

### B4. Publicar la propiedad

Crea una carpeta `tour/propiedades/<nombre-sin-espacios>/` con:

```
modelo.splat     ← el archivo optimizado
tour.json        ← los datos del anuncio
```

Un `tour.json` mínimo:

```json
{
  "titulo": "Piso reformado de 3 dormitorios",
  "direccion": "Calle Mayor 5, Valencia",
  "precio": "215.000 €",
  "modelo3d": "modelo.splat",
  "alturaTecho": 2.6
}
```

El enlace para compartir será `https://<tu-web>/tour/3d.html?p=<nombre-sin-espacios>`.

**Límite de GitHub:** no acepta archivos de más de 100 MB. Si el `.splat` sigue siendo más grande, recorta el modelo en la app de escaneo (quita el exterior y el cielo) o súbelo a un almacenamiento externo y pon su URL completa en `"modelo3d"`. Ese almacenamiento tiene que permitir CORS.

## C. (Opcional) Tour 360° con fotos

Si además tienes fotos 360° (cámara Insta360 o Ricoh Theta, o Google Street View en el móvil), añádelas a la misma carpeta y descríbelas en `"escenas"`. Usa como plantilla `propiedades/demo/tour.json`:

- `imagen`: foto 360° equirectangular (proporción 2:1, 6000 a 8000 px de ancho como máximo).
- `puntos`: los saltos a otras estancias (`"tipo": "escena"`) y los puntos de información (`"tipo": "info"`), con `yaw` (giro horizontal, de -180 a 180) y `pitch` (giro vertical, de -90 a 90).
- `posicionPlano`: la posición en el plano, en % `[x, y]`. `nortePlano` corrige la orientación del cono de visión.
- `contacto`: el teléfono, el WhatsApp y el enlace del formulario del botón **Solicitar visita**.

Cuando una propiedad tiene a la vez `"modelo3d"` y `"escenas"`, cada visor muestra un botón para pasar al otro.

---

### Cómo funciona el plano automático del escaneo

`floorplan.js` lee los puntos del modelo y sigue estos pasos:

1. Detecta el eje vertical: es el que concentra dos grandes planos, el suelo y el techo.
2. Distingue el suelo del techo: los muebles se acumulan en la mitad de abajo.
3. Alinea las paredes con los ejes.
4. Proyecta en planta las paredes (puntos entre el 30 % y el 85 % de la altura) y el color real del suelo.

Con la altura del techo obtiene la escala en metros, la barra de escala y la superficie útil aproximada. Los m² son una **estimación**: no los publiques como superficie oficial.
