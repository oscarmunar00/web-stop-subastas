# Tour virtual 3D: de un vídeo a un modelo 3D con plano

Hay dos visores, y los dos funcionan en móvil, tablet y ordenador sin instalar nada:

| Página | Qué muestra | Cómo se crea |
|---|---|---|
| `tour/3d.html?p=<propiedad>` | **Modelo 3D real** (Gaussian Splatting): vista de maqueta, vista de planta y vista interior, más un **plano generado automáticamente** con los m² aproximados | Un **vídeo** recorriendo la vivienda |
| `tour/index.html?p=<propiedad>` | Tour **360°** por estancias, con puntos de información, plano y botón de contacto | Fotos 360° (opcional) |

Demo: `tour/3d.html?p=demo` y `tour/index.html?p=demo` (vivienda generada por ordenador).

---

## 1. Grabar el vídeo (5 minutos por vivienda)

- Enciende **todas las luces**, abre persianas y cortinas, y abre todas las puertas interiores.
- Graba en **horizontal, 4K o 1080p a 30 fps**. Fija el enfoque y la exposición (en el iPhone, mantén pulsado sobre la pantalla).
- Camina **despacio** (medio paso por segundo) con el móvil a la altura del pecho.
- En cada estancia haz **una vuelta completa** pegado a las paredes mirando hacia el centro y otra por el centro mirando hacia las paredes.
- Pasa por las puertas de forma continua, sin cortar el vídeo. Si no, el programa no sabrá unir las habitaciones.
- Evita los espejos y las ventanas a contraluz, y que salgan personas moviéndose.
- Con un móvil Gimbal o una cámara 360° (Insta360 X4/X5) el resultado mejora mucho.

## 2. Convertir el vídeo en un modelo 3D

Sube el vídeo a cualquiera de estas apps y exporta el resultado como **Gaussian Splat** en formato **`.ply`**:

- **Polycam**: modo *Gaussian Splat* (desde el móvil o desde la web).
- **Luma AI**: sube el vídeo y exporta el *Splat* en `.ply`.
- **KIRI Engine** o **Scaniverse**: también exportan `.ply` o `.spz`.

El procesado tarda entre 15 y 60 minutos en la nube.

> Revisa en cada app su versión gratuita, sus límites y si permite uso comercial antes de publicar.

## 3. Comprobar el modelo y sacar el plano

1. Abre `tour/3d.html` (sin `?p=`) y **arrastra el `.ply`**. El archivo no sale del ordenador.
2. Escribe la **altura real del techo** (mídela con un metro: suele ser de 2,5 a 2,7 m). Con ese dato el plano se pone a escala y calcula los m².
3. Si el plano sale vacío o parece el techo, pulsa **Invertir**.
4. **Descargar plano (PNG)**: es el plano de la vivienda, listo para el anuncio.
5. **Optimizar modelo para la web (.splat)**: el archivo pesa unas 8 veces menos (por ejemplo, 250 MB pasan a 30 MB). Publica este y no el `.ply`.

## 4. Publicar la propiedad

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

## 5. (Opcional) Tour 360° con fotos

Si además tienes fotos 360° (cámara Insta360 o Ricoh Theta, o Google Street View en el móvil), añádelas a la misma carpeta y descríbelas en `"escenas"`. Usa como plantilla `propiedades/demo/tour.json`:

- `imagen`: foto 360° equirectangular (proporción 2:1, 6000 a 8000 px de ancho como máximo).
- `puntos`: los saltos a otras estancias (`"tipo": "escena"`) y los puntos de información (`"tipo": "info"`), con `yaw` (giro horizontal, de -180 a 180) y `pitch` (giro vertical, de -90 a 90).
- `posicionPlano`: la posición en el plano, en % `[x, y]`. `nortePlano` corrige la orientación del cono de visión.
- `contacto`: el teléfono, el WhatsApp y el enlace del formulario del botón **Solicitar visita**.

Cuando una propiedad tiene a la vez `"modelo3d"` y `"escenas"`, cada visor muestra un botón para pasar al otro.

---

### Cómo funciona el plano automático

`floorplan.js` lee los puntos del modelo y sigue estos pasos:

1. Detecta el eje vertical: es el que concentra dos grandes planos, el suelo y el techo.
2. Distingue el suelo del techo: los muebles se acumulan en la mitad de abajo.
3. Alinea las paredes con los ejes.
4. Proyecta en planta las paredes (puntos entre el 30 % y el 85 % de la altura) y el color real del suelo.

Con la altura del techo obtiene la escala en metros, la barra de escala y la superficie útil aproximada. Los m² son una **estimación**: no los publiques como superficie oficial.
