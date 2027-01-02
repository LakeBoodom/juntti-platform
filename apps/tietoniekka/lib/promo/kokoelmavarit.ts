// Kokeile visaa -kortin väri (Heikki 2.1.2027): visan kokoelman aksentti kokoelmasivun asetuksesta (lib/kokoelmat/runko3) ja siihen
// luettava tekstin väri. Kontrastit: scripts/tulos-tarkistus.cjs. Vain palvelimella.
import { visanKoti } from "@/lib/visanKokoelma";
import { ELOKUVAT3 } from "@/lib/kokoelmat/runko3/elokuvat";
import { EUROVIISUT_AKSENTTI } from "@/lib/kokoelmat/runko3/euroviisut";
import { HISTORIA3 } from "@/lib/kokoelmat/runko3/historia";
import { JAAKIEKKO3 } from "@/lib/kokoelmat/runko3/jaakiekko";
import { JALKAPALLO3 } from "@/lib/kokoelmat/runko3/jalkapallo";
import { juhlienAksentti } from "@/lib/kokoelmat/runko3/juhlat";
import { KAUPUNGIT3 } from "@/lib/kokoelmat/runko3/kaupungit";
import { KULTTUURI3 } from "@/lib/kokoelmat/runko3/kulttuuri";
import { LUONTO_AKSENTTI } from "@/lib/kokoelmat/runko3/luonto";
import { MAANTIETO3 } from "@/lib/kokoelmat/runko3/maantieto";
import { MUSIIKKI3 } from "@/lib/kokoelmat/runko3/musiikki";
import { NOSTALGIA3 } from "@/lib/kokoelmat/runko3/nostalgia";
import { TAHDET_AKSENTTI } from "@/lib/kokoelmat/runko3/tahdet";
import { TIEDE3 } from "@/lib/kokoelmat/runko3/tiede";
import { TV3 } from "@/lib/kokoelmat/runko3/tv";
import { URHEILU3 } from "@/lib/kokoelmat/runko3/urheilu";
import { VAALIT3 } from "@/lib/kokoelmat/runko3/vaalit";

const AKSENTIT: Record<string, string> = {
  elokuvat: ELOKUVAT3.aksentti, euroviisut: EUROVIISUT_AKSENTTI, historia: HISTORIA3.aksentti, jaakiekko: JAAKIEKKO3.aksentti, jalkapallo: JALKAPALLO3.aksentti,
  kaupungit: KAUPUNGIT3.aksentti, kulttuuri: KULTTUURI3.aksentti, luonto: LUONTO_AKSENTTI, matkakohteet: MAANTIETO3.aksentti, musiikki: MUSIIKKI3.aksentti,
  nostalgia: NOSTALGIA3.aksentti, "tunnetut-henkilot": TAHDET_AKSENTTI, tiede: TIEDE3.aksentti, tv: TV3.aksentti, urheilu: URHEILU3.aksentti, vaalit: VAALIT3.aksentti,
};
/** Yleistieto ja muut ilman kokoelmasivua. */
const KULTA = "#E8A320";
const TUMMA = "#131109", VAALEA = "#F4EFE1";

const kirkkaus = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4)).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0);
export function kontrasti(a: string, b: string): number {
  const [x, y] = [kirkkaus(a), kirkkaus(b)].sort((m, n) => n - m);
  return (x + .05) / (y + .05);
}
/** Tumma teksti, tummalla aksentilla vaalea. */
export const luettavaTeksti = (pohja: string) => (kontrasti(pohja, TUMMA) >= 4.5 ? TUMMA : VAALEA);

export function kokoelmanVari(q: Parameters<typeof visanKoti>[0], iso: string): { pohja: string; teksti: string } {
  const { key } = visanKoti(q), pohja = key === "juhlat" ? juhlienAksentti(iso) : AKSENTIT[key] ?? KULTA;
  return { pohja, teksti: luettavaTeksti(pohja) };
}
