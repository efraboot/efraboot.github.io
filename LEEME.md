# Web de Efraín Cabrera

Sitio HTML5 de una sola página, con CSS y JavaScript sin dependencias. Incluye fuentes locales Barlow y Barlow Condensed, el logo del kit de marca y el retrato proporcionado. No requiere instalación, compilación ni base de datos.

## Ver tu web

Descomprime el ZIP y abre `index.html` en un navegador. Conserva la estructura de carpetas. Los videos, Spotify y enlaces externos requieren internet. Los reproductores pueden tener restricciones al abrir archivos locales; comprueba su reproducción después de publicar. Siempre hay enlaces para abrirlos en la plataforma original.

## Publicar en GitHub Pages

1. Abre tu repositorio de GitHub. Si usas el plan gratuito, utiliza un repositorio público.
2. Sube el contenido de esta carpeta: `index.html` debe quedar en la raíz, junto a `styles.css`, `app.js`, `contenido.js` y la carpeta `assets`. No subas el ZIP sin descomprimir.
3. En **Settings → Pages**, elige **Deploy from a branch**, tu rama (normalmente `main`) y **/ (root)**. Guarda.
4. Espera la publicación y abre el enlace que GitHub muestre en Pages. No necesitas comprar un dominio para usar su dirección gratuita.

Las rutas de esta web son relativas, por lo que funciona tanto en la dirección principal `usuario.github.io` como en un subdirectorio `usuario.github.io/repositorio/`. Estos son ejemplos de formato, no la dirección de tu web. No se incluyó un dominio inventado ni se modificó ningún repositorio.

Guías oficiales: [Crear un sitio de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site) y [Inicio rápido](https://docs.github.com/en/pages/quickstart).

## Editar sin tocar el diseño

1. Abre `editor.html` en tu computadora.
2. Expande una sección. Modifica textos, precios o enlaces. Usa **Añadir elemento** para crear nuevas fichas.
3. Pulsa **Descargar contenido.js**.
4. Reemplaza el archivo `contenido.js` de tu web por el descargado. Si el navegador agrega `(1)` al nombre, renómbralo exactamente a `contenido.js`.
5. Abre `index.html` para revisar y sube el archivo actualizado a GitHub.

El editor trabaja dentro de la pestaña; no guarda automáticamente ni escribe directamente en GitHub. Descarga los cambios antes de cerrar. Para seguir editando otra versión, usa **Importar contenido.js**. No hay contraseñas o panel público de administración. Puedes omitir `editor.html` y `editor.js` del repositorio y usarlos únicamente en tu computadora.

También puedes editar `contenido.js` desde GitHub. Mantén las comillas, comas y corchetes. El editor conserva los campos adicionales de las fichas existentes.

## Añadir fotografías

Guarda tu foto con nombre sencillo, por ejemplo `concierto-01.jpg`, dentro de `assets/images`. En el editor, abre **Fotografías dentro de la web**, añade un elemento y escribe `assets/images/concierto-01.jpg` en la ruta. Incluye una descripción y, si quieres, un enlace a la galería completa. Publica tanto la foto como el nuevo `contenido.js`.

Conviene usar JPG o WebP optimizado, de aproximadamente 1600 píxeles de ancho. No se descargaron las galerías de Pixieset porque bloquearon el acceso durante la revisión; la web incluye enlaces a todas ellas, conforme a tu indicación. La galería local empieza vacía y aparece cuando añades fotografías.

## Añadir videos, reels y música

- YouTube: el ID es la parte final de `youtu.be/ID` o el valor de `v=` en el enlace. Añade título, artista y miniatura. Puedes guardar la miniatura en `assets/images` o usar su URL pública.
- Instagram: copia únicamente el ID que está entre `/reel/` y la siguiente `/`. La reproducción incrustada depende de que la publicación permita inserción y de las restricciones de Instagram. El botón externo siempre queda disponible.
- Spotify: conserva `album` o `track` según el enlace. Copia el ID final, añade el título y la portada. La web no sincroniza automáticamente nuevos lanzamientos: los añades desde el editor. Incluye los ocho enlaces entregados, con Wiracocha como pista individual.

Los reproductores cargan cuando el visitante los solicita. Cambiar de lanzamiento detiene el reproductor anterior; cerrar un video detiene su reproducción.

## Productos, pagos y entrega

- Pack de títulos creativos para Premiere Pro: **$5 USD**.
- Pack de sonidos: **$5 USD**.
- Pack de prompts: **gratis**, enlace a la carpeta indicada.
- Creatividad sin límites: en desarrollo, previsto para **mediados de 2027**. Su botón consulta por WhatsApp; no cobra, no matricula ni promete una notificación automática.

Todos los botones de compra y cotización abren WhatsApp con el mensaje correspondiente. Los prompts gratuitos tienen acceso directo a Drive. No hay carrito, procesamiento de pagos ni entrega automática. Coordinas personalmente el pago por Banco Pichincha o PayPal y la entrega.

Para editar la fecha y el texto del curso o el texto general de pagos, modifica la sección correspondiente en `index.html`.

IMPORTANTE: la carpeta «Paquete de Prompts» apareció vacía al consultarla. El enlace ya está incluido, pero debes cargar los recursos antes de promocionar su descarga. El botón dice «Abrir carpeta gratuita».

No subas packs de pago, datos bancarios privados, contraseñas ni claves al repositorio público. Tu correo de PayPal no se publica en el sitio: puedes compartirlo en la conversación de compra. La web utiliza únicamente el número de WhatsApp indicado.

## Archivos principales

| Archivo | Función |
| --- | --- |
| `index.html` | Estructura, textos fijos, curso y metadatos |
| `contenido.js` | Perfil, productos, servicios, portafolio, música y redes |
| `styles.css` | Colores, tipografía y diseño adaptable |
| `app.js` | Interacciones y reproductores |
| `editor.html` y `editor.js` | Editor local opcional |
| `assets/images` | Retrato, portadas y miniaturas |
| `assets/fonts` | Tipografías y licencias SIL OFL |

Para cambiar colores, edita `--ink`, `--orange` y `--white` al inicio de `styles.css`. La identidad conserva carbón #151515, naranja #FF5A1F y blanco #FFFFFF.

## Revisión realizada

Se revisan sintaxis JavaScript, archivos locales, contenido y destinos de compra. El diseño incluye reglas para móvil, teclado y movimiento reducido. La web sigue sin publicarse: falta el enlace concreto del repositorio de destino.


## Cambios de la versión interactiva

- El retrato está en «Quién soy». La portada muestra una red neuronal dibujada en canvas, sin librerías externas.
- Mueve el cursor o toca la red para iluminar las conexiones. El botón «Encender» envía un pulso. Con el foco sobre la red, funcionan las flechas, espacio y Enter.
- La animación se detiene cuando no está visible o cuando la pestaña queda oculta. Respeta la preferencia de movimiento reducido; en ese caso muestra cambios estáticos de iluminación.
- Se retiraron «Jarawi / Hueca Fest» y «Más imágenes y contenido» de la sección fotográfica. «Constanza Studio» enlaza a la carpeta Constanza entregada originalmente: https://drive.google.com/drive/folders/1T2cbHKGplYdNeP-NB40mZpC5hMy3lNc5 . Si el nombre corresponde a otra galería, cambia su URL desde el editor.
- Las fichas de recursos incorporan beneficios y detalles desplegables. El editor permite modificarlos. Los precios se mantienen en $5 USD por pack.
- Los prompts y el curso usan dos paneles de una imagen conceptual creada para la marca. Los paneles se muestran mediante CSS; el archivo completo está en `assets/images/creatividad-ia.png`. La imagen representa la idea del recurso, no una captura de su contenido.
- Para usar una portada propia en una ficha, cambia «Portada propia» en el editor y deja vacío «Recorte del díptico». Para los paneles actuales usa `left` o `right`.
- El curso permanece en desarrollo para mediados de 2027.

## Referencias de presentación de productos

Se consultaron las páginas de [títulos para Premiere Pro](https://clashivfx.com/products/pack-v2-titulos-premiere-pro) y [efectos de sonido](https://clashivfx.com/products/5000-sfx-ultimate-pack) como inspiración para explicar usos y beneficios. La web no reutiliza sus reseñas, promociones, archivos, diseños ni cifras de ventas. Tampoco atribuye a estos packs cantidades, licencias, actualizaciones o garantías no confirmadas por Efraín.

## Arte conceptual

Archivo: `assets/images/creatividad-ia.png`. Generado con la herramienta de imágenes integrada. Prompt: díptico editorial sin textos ni logos en carbón #151515, naranja #FF5A1F y blanco. Panel izquierdo: fotografías flotantes de paisajes andinos y escenas de creación, conectadas por hilos luminosos que emergen de una imagen; representa creación de contenido con IA. Panel derecho: busto escultórico blanco que libera una cinta naranja fuera de una caja transparente; representa superar el bloqueo creativo. Ambos paneles se integran en la tienda y el curso mediante encuadre CSS.


### Verificación de esta actualización

La red neuronal se ejecutó con un motor canvas y eventos simulados: se verificaron cambios de píxeles con el cursor, pulsos, tacto, flechas y espacio, parada en reposo, pestaña oculta y fuera de pantalla, y comportamiento estático con movimiento reducido. También se comprobaron sintaxis JavaScript, enlaces de archivos, anclas y contenido. No se pudo completar una prueba visual en navegador porque su motor no estaba disponible en el entorno; antes de publicar conviene abrir la vista previa en tu navegador y comprobar el diseño en tu teléfono.


## Versión 3: inicio inmersivo

Las neuronas ocupan todo el ancho y alto de la sección de inicio. El texto y los botones se muestran centrados encima, con un oscurecimiento gradual detrás para facilitar la lectura. El movimiento del cursor y el tacto se detectan en toda la sección; los botones y enlaces conservan su comportamiento. La ubicación y el control «Encender» aparecen al pie del inicio.

Descomprime el archivo V3 y abre `ABRIR_VISTA_PREVIA_V3.html`. Para publicar usa el contenido de la carpeta `Efrain_Cabrera_Web`. Esta versión mantiene el retrato en «Quién soy», las galerías de la V2, los recursos y las imágenes del curso.


## Versión 4 — Red continua y tienda Hotmart
La portada es una única malla neuronal interactiva que se adapta al ancho y alto de la sección. Incluye las cinco portadas suministradas, sin recortes. El catálogo tiene títulos, sonidos, LUTs y prompts; los tres recursos de pago abren exactamente los enlaces de Hotmart proporcionados. Los precios se consultan allí para evitar mostrar importes desactualizados. No se ha realizado una compra de prueba. Los prompts abren la nueva carpeta gratuita y Constanza Studio abre Pixieset. Los servicios y las consultas por el curso conservan WhatsApp.

Edita enlaces, textos y portadas de productos con editor.html y reemplaza contenido.js. La imagen del curso se cambia en index.html o sustituyendo assets/images/curso-creatividad.png. Para publicar, sube el contenido de Efrain_Cabrera_Web al repositorio. La vista previa incluida es independiente y no publica cambios en GitHub.
