# Longevidad en datos · VETUS

Herramienta web interactiva sobre personas de 60 años o más en Chile, con resultados de CASEN 2024 y EBS 2025.

## Archivos

- `index.html`: estructura, textos y código de los gráficos.
- `estilos.css`: todos los estilos; los colores y medidas de marca están como variables al inicio.
- `GUIA_DISENO.md`: instrucciones para quien rediseñe o integre el sitio en vetus.cl.
- `data.js`: estimaciones de ambas encuestas. Se genera; no editar a mano.
- `assets/logo-vetus.svg`: logo de VETUS, tomado de vetus.cl.
- `scripts/preparar_datos.js`: lee `resultados_casen/estimaciones.json` y `resultados_ebs/estimaciones.json` y escribe `data.js`. También lee `estimaciones_cruces.json` de cada carpeta (cruces sexo × edad × área que generan `analizar_casen.py` y `analizar_ebs.py`) para los filtros de población del visor.
- `scripts/servir.js`: servidor local para revisar el sitio.

## Regenerar datos y revisar

Desde la carpeta `VETUS`, con el Deno incluido en Quarto:

```
"C:\Program Files\Quarto\bin\tools\x86_64\deno.exe" run --allow-read --allow-write sitio/scripts/preparar_datos.js
"C:\Program Files\Quarto\bin\tools\x86_64\deno.exe" run --allow-net --allow-read sitio/scripts/servir.js
```

Luego abrir http://localhost:8123.

## Publicar

La carpeta `sitio` es estática. Para publicarla basta con subir `index.html`, `estilos.css`, `data.js` y `assets/` a GitHub Pages o a una ruta de vetus.cl (por ejemplo `/datos`).
