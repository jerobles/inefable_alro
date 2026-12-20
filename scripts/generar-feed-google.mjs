// Genera public/feed-google.tsv: la lista de productos para Google Merchant Center
// (pestaña Shopping). Se corre en cada "npm run build" (ver package.json), así que
// cualquier precio o producto editado desde /admin llega a Google solo, en el
// siguiente despliegue. El archivo NO se sube a git (.gitignore): es un derivado.
//
// Por qué un archivo y no dejar que la IA de Google lea el sitio (2026-12-19): la IA
// leyó "$40.000" como 40,000 con decimales y publicó el Ritual Inefable a 40 COP.
// Acá el precio sale directo del frontmatter, sin interpretar texto.
//
// Reglas:
//  - Solo productos disponibles y con precio. Los "por cotización" no entran:
//    Google exige precio y los rechazaría.
//  - Si TODAS las variantes con precio valen lo mismo (17 fragancias, 3 sabores),
//    es UN producto. Si hay tamaños con precio distinto, una fila por tamaño,
//    agrupadas con item_group_id.
//  - Todas las filas de un producto apuntan a su misma página, donde aparecen todas
//    las presentaciones con su precio (Google compara el precio contra esa página).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SITIO = 'https://inefablealro.com';

const dir = path.join(ROOT, 'src', 'content', 'productos');
const productos = fs
  .readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => {
    const raw = fs.readFileSync(path.join(dir, f), 'utf8');
    const m = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
    return { slug: f.replace(/\.md$/, ''), ...((m && yaml.load(m[1])) || {}) };
  })
  .filter((p) => p.disponible !== false);

const limpiar = (s, max) =>
  String(s ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);

const COLUMNAS = [
  'id', 'title', 'description', 'link', 'image_link', 'availability',
  'price', 'brand', 'condition', 'identifier_exists', 'item_group_id',
];

const filas = [];
for (const p of productos) {
  const conPrecio = (p.variantes || []).filter((v) => Number.isFinite(v.precio));
  if (conPrecio.length === 0) continue;

  const todosIguales = conPrecio.every((v) => v.precio === conPrecio[0].precio);
  const items = todosIguales
    ? [{ id: p.slug, nombre: p.nombre, precio: conPrecio[0].precio }]
    : conPrecio.map((v, i) => ({
        id: `${p.slug}-${i + 1}`,
        nombre: `${p.nombre} (${v.presentacion})`,
        precio: v.precio,
      }));

  for (const it of items) {
    filas.push([
      it.id,
      limpiar(it.nombre, 150),
      limpiar(p.descripcion, 4900),
      `${SITIO}/tienda/${p.slug}/`,
      p.imagen ? `${SITIO}${p.imagen}` : '',
      'in_stock',
      `${it.precio}.00 COP`,
      'Inefable ALRO',
      'new',
      'no',
      todosIguales ? '' : p.slug,
    ]);
  }
}

const tsv = [COLUMNAS, ...filas].map((f) => f.join('\t')).join('\n') + '\n';
fs.writeFileSync(path.join(ROOT, 'public', 'feed-google.tsv'), tsv);
console.log(`[feed-google] ${filas.length} filas de ${productos.length} productos (los de cotización no entran)`);
