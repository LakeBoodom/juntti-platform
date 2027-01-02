// KORTTIEN LEVEYDET luettelosivulla: jokainen rivi täyttyy oikeaan reunaan leventämällä kortteja, ei tyhjiä paikkoja eikä yksinäistä korttia.

/** n kortin leveydet, kun rivillä on `s` saraketta ja ensimmäisellä rivillä `varattu` niistä on jo käytössä. */
export function rivit(n: number, s: number, varattu = 0): number[] {
  const eka = s - varattu;
  if (n <= 0) return [];
  if (varattu && n <= eka) return jaa(n, eka);
  let loput = varattu ? n - eka : n;
  const alku = varattu ? [eka] : [];
  /* Yksi kortti jäisi omalle rivilleen: edellinen rivi luovuttaa sille parin. */
  const koot = Array.from({ length: Math.ceil(loput / s) }, () => { const k = Math.min(s, loput); loput -= k; return k; });
  const maarat = [...alku, ...koot];
  const v = maarat.length - 1;
  if (v > 0 && maarat[v] === 1 && maarat[v - 1] > 1) { maarat[v - 1]--; maarat[v]++; }
  return maarat.flatMap((k, i) => jaa(k, i === 0 && varattu ? eka : s));
}

/** k korttia leveyteen s: ylimääräinen leveys ensimmäisille. */
const jaa = (k: number, s: number) => Array.from({ length: k }, (_, i) => Math.floor(s / k) + (i < s % k ? 1 : 0));
