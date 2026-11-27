// Servidor estático para revisar el sitio en local.
// Uso, desde la raíz del proyecto VETUS:
//   deno run --allow-net --allow-read sitio/scripts/servir.js [puerto]

const raiz = new URL("../", import.meta.url);
const puerto = Number(Deno.args[0] ?? 8123);
const tipos = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  svg: "image/svg+xml",
  json: "application/json",
  png: "image/png",
};

Deno.serve({ port: puerto }, async (req) => {
  let ruta = decodeURIComponent(new URL(req.url).pathname);
  if (ruta.endsWith("/")) ruta += "index.html";
  if (ruta.includes("..")) return new Response("No", { status: 400 });
  try {
    const cuerpo = await Deno.readFile(new URL("." + ruta, raiz));
    const ext = ruta.split(".").pop();
    return new Response(cuerpo, {
      headers: { "content-type": tipos[ext] ?? "application/octet-stream", "cache-control": "no-store" },
    });
  } catch {
    return new Response("No encontrado", { status: 404 });
  }
});
