// KELIKAMERA 1.5 — tulosnäkymän Suomen kartta. Pohja on staattinen SVG (public/20/kelikamera/suomi-kartta.svg,
// Natural Earth, public domain; Kelikamera 1.5 -paketin prototyypistä), pisteet lasketaan samalla projektiolla:
// UTM (keskimeridiaani 27°, ETRS-TM35FIN:n tapaan) → pohjan viewBox 48 6 292 425 (1 yksikkö = 2,9 km).

export const KARTTA_POHJA = "/20/kelikamera/suomi-kartta.svg";
export const KARTTA_VIEWBOX = { x: 48, y: 6, w: 292, h: 425 };

const RAD = Math.PI / 180;

/** Koordinaatit kartan viewBoxiin. */
export function karttaXY(p: { lat: number; lon: number }): [number, number] {
  const a = p.lat * RAD, d = (p.lon - 27) * RAD, e = 0.00669438, t = Math.tan(a) ** 2, k = 0.0067395 * Math.cos(a) ** 2, A = Math.cos(a) * d;
  const N = 6378137 / Math.sqrt(1 - e * Math.sin(a) ** 2);
  const M = 6378137 * (0.998324298 * a - 0.002514607 * Math.sin(2 * a) + 0.000002639 * Math.sin(4 * a) - 0.0000000034 * Math.sin(6 * a));
  const x = 500000 + 0.9996 * N * (A + (1 - t + k) * A ** 3 / 6 + (5 - 18 * t + t * t + 72 * k - 0.3909) * A ** 5 / 120);
  const y = 0.9996 * (M + N * Math.tan(a) * (A * A / 2 + (5 - t + 9 * k + 4 * k * k) * A ** 4 / 24 + (61 - 58 * t + t * t + 600 * k - 2.224) * A ** 6 / 720));
  return [190 + (x - 440000) / 2900, 21 + (7780000 - y) / 2900];
}
