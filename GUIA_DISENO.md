# Guía para diseño · Longevidad en datos

Sitio estático de VETUS con datos de CASEN 2024 y EBS 2025 sobre personas de 60 años o más. No necesita instalar nada: abrir `index.html` en el navegador basta para verlo.

Versión publicada: https://gonzalotr11.github.io/longevidad-en-datos/

## Qué hay en cada archivo

| Archivo | Qué contiene | ¿Se puede modificar? |
|---|---|---|
| `estilos.css` | Todo el aspecto visual: colores, tipografía, espaciados, tamaños, adaptación a celular. | **Sí, libremente.** |
| `index.html` | Estructura y textos de la página (líneas 1 a ~240) y, al final, el código de los gráficos dentro de `<script>`. | **Textos y estructura sí.** El bloque `<script>` final, solo coordinándolo. |
| `assets/` | Logo e imágenes. | Sí. Se pueden agregar imágenes aquí. |
| `data.js` | Las estimaciones de las encuestas. | **No.** Se genera automáticamente y cualquier cambio a mano se pierde. |
| `scripts/` | Programas que generan `data.js` y sirven el sitio en local. | No. |

## Cambiar colores y tipografía

Al inicio de `estilos.css`, en el bloque `:root`, están todas las variables de diseño. Cambiar un valor ahí lo cambia en todo el sitio, incluidos los gráficos:

- `--primario`, `--primario-oscuro`, `--primario-claro`, `--acento`: colores de marca.
- `--amarillo`, `--amarillo-dato`: el amarillo de marca y su versión para barras (más oscura, para que se lea sobre blanco).
- `--fondo`, `--superficie`, `--texto`, `--texto-suave`, `--texto-tenue`, `--linea`, `--linea-fuerte`: fondos, textos y bordes.
- `--alerta`: color del signo «!» que marca estimaciones poco precisas. Debe seguir viéndose distinto del resto.
- `--p1` a `--p6`: colores de los seis pétalos de la flor (Economía, Protección, Autonomía, Bienestar, Vínculos, Hogar).
- `--radio`, `--radio-sm`, `--sombra`, `--sombra-alta`: esquinas redondeadas y sombras.

La tipografía es Plus Jakarta Sans (Google Fonts). Se carga en `index.html`, línea 11, y se aplica en `body` dentro de `estilos.css`. Para cambiarla hay que tocar ambos lugares.

`estilos.css` está dividido por secciones con comentarios (`/* Portada */`, `/* Flor */`, `/* Visor */`, etc.) que siguen el orden de la página.

## Secciones de la página

| Sección (id) | Contenido |
|---|---|
| `#flor-seccion` | Portada y «La flor de la longevidad», con filtros de sexo, edad y área. |
| `#cifras` | Cifras clave. |
| `#cien` | «Si Chile tuviera cien personas mayores». |
| `#caras` | «Lo que va bien y lo que cuesta, al mismo tiempo». |
| `#visor` | Explorador de más de 200 indicadores con filtros combinables. |
| `#metodo` | Explicación de las dos encuestas. |

## Lo que no hay que romper

El código de los gráficos busca elementos por su `id` y por algunas clases. Al rediseñar:

- **No cambiar ni borrar los `id`** (por ejemplo `grafico`, `flor-grupos`, `f-pob`, `cien-svg`) ni los atributos `data-…` de los botones de filtro.
- Se pueden **agregar** clases y envoltorios nuevos sin problema. Lo arriesgado es quitar o renombrar los existentes; si hace falta, avisar para ajustar el código.
- **Mantener visibles** las notas de cautela, el signo «!» y la mención de las fuentes (CASEN 2024, EBS 2025). Son parte de cómo deben leerse los datos.
- Revisar siempre en ancho de celular (unos 375 px). El sitio ya está adaptado y no debería aparecer desplazamiento horizontal.

## Integrarlo en vetus.cl

Hay dos caminos:

1. **Incrustarlo** en una página de vetus.cl. Las actualizaciones de datos siguen llegando desde GitHub Pages sin tocar la web principal:
   ```html
   <iframe src="https://gonzalotr11.github.io/longevidad-en-datos/" title="Longevidad en datos" style="width:100%;height:100vh;border:0"></iframe>
   ```
   Si se incrusta, conviene ocultar la cabecera y el pie propios del sitio para que no se dupliquen con los de vetus.cl.
2. **Subir la carpeta** a una ruta propia, por ejemplo `vetus.cl/datos`. Se necesitan `index.html`, `estilos.css`, `data.js` y `assets/`. Queda más integrado, pero cada actualización de datos hay que volver a subirla.

## Cómo devolver los cambios

Lo ideal es trabajar en el repositorio de GitHub (`gonzalotr11/longevidad-en-datos`), en una rama propia, y abrir un pull request para revisión. Si no, basta con devolver los archivos modificados (normalmente `estilos.css`, `index.html` y `assets/`), indicando qué se cambió.
