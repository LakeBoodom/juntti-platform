// JÄRJESTÄN LYHYT JAKOLINKKI (Heikki 27.12.2026): ?r=<5 merkkiä per kortti>. Jokaisesta kohteen tunnisteesta (uuid) otetaan
// 30 ensimmäistä bittiä viideksi base64url-merkiksi, joten kahdeksan kortin rivi on 40 merkkiä eikä 295. Ei tietokantaa:
// sivu löytää kohteet aiheen omasta joukosta. Vanhat ?kohteet= ja ?henkilot= avautuvat edelleen.
// Törmäykset 27.12.2026: 0 (5 985 kohdetta, 407 henkilöä). Jos kaksi kohdetta saisi saman lyhenteen, sitä ei arvata.
const MERKIT = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
const PITUUS = 5;
const UUID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i;

/** uuid → viisi merkkiä. */
export function lyhenne(id: string): string {
  let n = parseInt(id.slice(0, 8), 16) >>> 2;
  let t = "";
  for (let i = 0; i < PITUUS; i++) {
    t = MERKIT[n & 63] + t;
    n >>>= 6;
  }
  return t;
}

/** Rivin parametri "r=…"; null, jos riviä ei voi lyhentää yksiselitteisesti (kutsuja käyttää silloin pitkää linkkiä). */
export function lyhytRivi(ids: string[]): string | null {
  if (!ids.length || !ids.every((id) => UUID.test(id))) return null;
  const osat = ids.map(lyhenne);
  return new Set(osat).size === osat.length ? osat.join("") : null;
}

/** Jaetun rivin osoiteparametri: lyhyt, tai varalla vanha pitkä muoto. */
export const riviParametri = (ids: string[], pitka: string): string => {
  const r = lyhytRivi(ids);
  return r ? `r=${r}` : pitka;
};

/** ?r= → lyhenteet, tai null (puuttuu tai virheellinen). */
export function puraRivi(raw: string | string[] | undefined): string[] | null {
  if (typeof raw !== "string" || !/^[\w-]+$/.test(raw) || raw.length % PITUUS || raw.length > PITUUS * 12) return null;
  return raw.match(/.{5}/g);
}

/** Lyhenteet → täydet tunnisteet annetusta joukosta, järjestys säilyy. Tuntematon tai monitulkintainen jää pois. */
export function loydaIdt(lyhenteet: string[], joukko: string[]): string[] {
  const kartta = new Map<string, string | null>();
  for (const id of new Set(joukko)) {
    const l = lyhenne(id);
    kartta.set(l, kartta.has(l) ? null : id);
  }
  return lyhenteet.flatMap((l) => kartta.get(l) ?? []);
}

/** Lyhennettä vastaava tunnisteväli kyselyyn: [ensimmäinen, viimeinen] uuid. */
export function idVali(l: string): [string, string] {
  let n = 0;
  for (const c of l) n = n * 64 + MERKIT.indexOf(c);
  const hex = (x: number) => x.toString(16).padStart(8, "0");
  return [`${hex(n * 4)}-0000-0000-0000-000000000000`, `${hex(n * 4 + 3)}-ffff-ffff-ffff-ffffffffffff`];
}
