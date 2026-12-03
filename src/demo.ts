import { ninos } from './config';
import { rueda } from './Bloques';
import type { Foto } from './firebase';

// Fotos de ejemplo para ver el diseño mientras Firebase no está conectado.
// Son ilustraciones SVG generadas aquí; no salen de ningún servidor.
function ilustracion(i: number, w: number, h: number) {
  const fondo = rueda[i % rueda.length];
  const a = rueda[(i + 2) % rueda.length];
  const b = rueda[(i + 4) % rueda.length];
  const bx = (w / 2) - 60;
  const by = h * 0.62;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">`
    + `<rect width="${w}" height="${h}" fill="${fondo}"/>`
    + `<circle cx="${w * 0.78}" cy="${h * 0.22}" r="${Math.min(w, h) * 0.12}" fill="#fff" opacity=".35"/>`
    + `<rect x="${bx}" y="${by}" width="120" height="40" rx="5" fill="${a}" stroke="#1B1B1F" stroke-width="4"/>`
    + `<rect x="${bx + 30}" y="${by - 40}" width="80" height="40" rx="5" fill="${b}" stroke="#1B1B1F" stroke-width="4"/>`
    + `<rect x="${bx + 12}" y="${by - 10}" width="20" height="12" rx="3" fill="${a}" stroke="#1B1B1F" stroke-width="4"/>`
    + `<rect x="${bx + 44}" y="${by - 50}" width="20" height="12" rx="3" fill="${b}" stroke="#1B1B1F" stroke-width="4"/>`
    + `<rect x="${bx + 76}" y="${by - 50}" width="20" height="12" rx="3" fill="${b}" stroke="#1B1B1F" stroke-width="4"/>`
    + `<rect y="${h - 26}" width="${w}" height="26" fill="#000" opacity=".15"/>`
    + `</svg>`;
}

const url = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

export function fotosDemo(): Foto[] {
  const autores = ['Mamá de Sofi', 'Tío Beto', '', 'Abuela Rosa', 'Papá de Leo'];
  return Array.from({ length: 16 }, (_, i) => {
    const vertical = i % 3 === 1;
    const [w, h] = vertical ? [360, 480] : [480, 360];
    const src = url(ilustracion(i, w, h));
    return {
      id: `demo-${i}`,
      mini: src,
      completa: src,
      ninos: ninos.filter((_, j) => (i + j) % 3 === 0).map((n) => n.id),
      autor: autores[i % autores.length],
    };
  });
}
