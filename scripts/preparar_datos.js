// Convierte las estimaciones CASEN 2024 y EBS 2025 en sitio/data.js.
// Uso, desde la raíz del proyecto VETUS:
//   deno run --allow-read --allow-write sitio/scripts/preparar_datos.js

const FUENTES = [
  { id: "C", archivo: "resultados_casen/estimaciones.json" },
  { id: "E", archivo: "resultados_ebs/estimaciones.json" },
];

const TEMAS = {
  Educacion: "Educación",
  Actividad: "Trabajo",
  "Papel familiar": "Papel en la familia",
  Hogares: "Hogares con mayores",
};

// Grupo publicado -> [corte, etiqueta corta]
function clasificarGrupo(g) {
  const fijo = {
    "Total 60+": ["total", "Total 60+"],
    "Hombres 60+": ["sexo", "Hombres"],
    "Mujeres 60+": ["sexo", "Mujeres"],
    "60-69": ["edad", "60 a 69"],
    "70-79": ["edad", "70 a 79"],
    "80+": ["edad", "80 y más"],
    "Urbano 60+": ["area", "Urbano"],
    "Rural 60+": ["area", "Rural"],
    "Vive solo": ["convivencia", "Vive solo"],
    "Vive acompañado": ["convivencia", "Vive acompañado"],
    "En pobreza por ingresos": ["pobreza", "En pobreza"],
    "Fuera de pobreza por ingresos": ["pobreza", "Fuera de pobreza"],
  };
  if (fijo[g]) return fijo[g];
  if (g.startsWith("Hogares")) return ["total", g];
  if (g.startsWith("Educación: ")) return ["educacion", g.slice(11)];
  if (g.startsWith("Convivencia: ")) {
    const c = g.slice(13)
      .replace("Solo mayores en hogar compartido", "Solo con otras personas mayores")
      .replace("Edades mixtas sin menores18", "Con adultos menores de 60")
      .replace("Con menores18", "Con menores de 18");
    return ["convivencia", c];
  }
  throw new Error("Grupo sin clasificar: " + g);
}

const r4 = (x) => (x == null || Number.isNaN(x) ? null : Math.round(x * 1e5) / 1e5);

const indicadores = [];
const porClave = new Map();
const avisos = [];

for (const f of FUENTES) {
  const filas = JSON.parse(await Deno.readTextFile(f.archivo));
  for (const r of filas) {
    const tema = TEMAS[r.tema] ?? r.tema;
    const clave = `${f.id}|${tema}|${r.indicador}`;
    let ind = porClave.get(clave);
    if (!ind) {
      ind = {
        id: indicadores.length,
        f: f.id,
        tema,
        nombre: r.indicador,
        unidad: r.unidad,
        universo: r.universo,
        var: r.fuente,
        g: {},
      };
      porClave.set(clave, ind);
      indicadores.push(ind);
    }
    const [corte, etiqueta] = clasificarGrupo(r.grupo);
    if (corte === "total") ind.universo = r.universo;
    ind.g[corte] ??= {};
    if (ind.g[corte][etiqueta]) avisos.push(`Duplicado: ${clave} / ${r.grupo}`);
    // [estimación, ic inf, ic sup, n, cv, calidad]
    ind.g[corte][etiqueta] = [
      r4(r.estimacion), r4(r.ic95_inf), r4(r.ic95_sup), r.n, r4(r.cv), r.calidad ?? "",
    ];
  }
}

// Cruces sexo x edad x área. Clave "sexo|edad|area" con códigos H/M, 1/2/3, U/R;
// un campo vacío significa "todos". Se incluyen también los cortes simples y el total
// para que el sitio busque cualquier combinación con la misma clave.
const COD = {
  sexo: { Hombres: "H", Mujeres: "M" },
  edad: { "60-69": "1", "70-79": "2", "80+": "3" },
  area: { Urbano: "U", Rural: "R" },
};
const SIMPLE = {
  sexo: { Hombres: "H||", Mujeres: "M||" },
  edad: { "60 a 69": "|1|", "70 a 79": "|2|", "80 y más": "|3|" },
  area: { Urbano: "||U", Rural: "||R" },
};
const fila = (r) => [r4(r.estimacion), r4(r.ic95_inf), r4(r.ic95_sup), r.n, r4(r.cv), r.calidad ?? ""];
let nCruces = 0;
for (const f of FUENTES) {
  const archivo = f.archivo.replace("estimaciones.json", "estimaciones_cruces.json");
  let filas;
  try {
    filas = JSON.parse(await Deno.readTextFile(archivo));
  } catch {
    avisos.push(`Sin cruces para ${f.id}: falta ${archivo}`);
    continue;
  }
  for (const r of filas) {
    const tema = TEMAS[r.tema] ?? r.tema;
    const ind = porClave.get(`${f.id}|${tema}|${r.indicador}`);
    if (!ind) { avisos.push(`Cruce sin indicador base: ${f.id}|${tema}|${r.indicador}`); continue; }
    const k = [COD.sexo[r.cruce_sexo] ?? "", COD.edad[r.cruce_edad] ?? "", COD.area[r.cruce_area] ?? ""].join("|");
    ind.x ??= {};
    ind.x[k] = fila(r);
    nCruces++;
  }
}
// Completar con total y cortes simples solo en indicadores que tienen cruces.
for (const ind of indicadores) {
  if (!ind.x) continue;
  const tot = Object.values(ind.g.total ?? {})[0];
  if (tot) ind.x["||"] = tot;
  for (const [corte, mapa] of Object.entries(SIMPLE)) {
    for (const [et, k] of Object.entries(mapa)) if (ind.g[corte]?.[et]) ind.x[k] = ind.g[corte][et];
  }
}

const salida = {
  generado: new Date().toISOString().slice(0, 10),
  fuentes: {
    C: { nombre: "CASEN 2024", n: 51861, poblacion: 3911343 },
    E: { nombre: "EBS 2025", n: 4094, poblacion: 4009387 },
  },
  indicadores,
};

await Deno.writeTextFile(
  "sitio/data.js",
  "// Generado por sitio/scripts/preparar_datos.js. No editar a mano.\n" +
    "window.DATOS = " + JSON.stringify(salida) + ";\n",
);
console.log(`${indicadores.length} indicadores escritos en sitio/data.js (${nCruces} estimaciones cruzadas)`);
if (avisos.length) console.log(avisos.join("\n"));
