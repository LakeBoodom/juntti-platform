// KOKOELMARUNKO 3 — mainospaikan omat promot (300 × 250, Heikki 24.12.2026). Kuvat ovat etusivun bannerien omia kopioita
// (public/20), ei uusia kuvia. Tuplan promo on kuittikortti (components/tn20/runko3/TuplaPromo.tsx) kokoelman omasta aiheesta.
import { AIKAMATKA_POLKU, aikamatkaNakyvissa } from "@/lib/aikamatka";
import { alyHref, kerrostaloNakyvissa } from "@/lib/alypelit/pelit";
import { SN_NIMI, SN_SIVU } from "@/lib/saaniekka/nimet";
import { teema, TUPLA_SIVU } from "@/lib/tuplaTaiKuitti";
import { MM_SIVU } from "@/lib/vihjepeli/mikamaa";
import type { PeliHaaste } from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import type { Runko3Asetus } from "./tyypit";

/** Tunnus on myös mittauksen lähteessä: kokoelma:<slug>:promo:<tunnus>. */
export type PromoAvain = "aikamatka" | "kerrostalokyttaaja" | "kelikamera" | "saaniekka" | "mika-maa" | "tupla" | "kumpi" | "jarjesta";
export type Promo = { avain: PromoAvain; nimi: string; /** Tuplalla aihe. Muilla enintään kaksi riviä; kuva kutistuu toisen rivin verran. */ lause: string; href: string; kuva: string; kuvaPos?: string; /** Kumpi? ja Järjestä: kortin kuvana päivän kysymys. */ haaste?: PeliHaaste };

const PROMOT: Record<Exclude<PromoAvain, "tupla" | "kumpi" | "jarjesta">, Omit<Promo, "avain"> & { nakyvissa?: () => boolean }> = {
  aikamatka: { nimi: "Aikamatka", lause: "Pelaa vuosi, jona täytit 18, 30 tai 50.", href: AIKAMATKA_POLKU, kuva: "/20/aikamatka/hero-900.webp", kuvaPos: "50% 0%", nakyvissa: () => aikamatkaNakyvissa() },
  kerrostalokyttaaja: { nimi: "Kerrostalokyttääjä", lause: "Rakenna niin, ettei Mikko näe.", href: alyHref("kerrostalokyttaaja"), kuva: "/20/kerrostalo/mikko-kurkkii-800.webp", kuvaPos: "50% 15%", nakyvissa: () => kerrostaloNakyvissa() },
  kelikamera: { nimi: "Kelikamera", lause: "Tunnistatko, missä ollaan?", href: "/peli/kelikamera", kuva: "/20/kelikamera/kortti.webp" },
  saaniekka: { nimi: SN_NIMI, lause: "Missä päin Suomea oli kylmintä?", href: SN_SIVU, kuva: "/20/saaniekka/hero-800.webp" },
  "mika-maa": { nimi: "Mikä maa?", lause: "Kuusi vihjettä, yksi maa.", href: MM_SIVU, kuva: "/20/mika-maa/tunnus.webp" },
};

type PromoAsetus = Pick<Runko3Asetus, "promot" | "tuplaPromo" | "pelit" | "paivanPelit" | "jarjestys">;

/**
 * Kokoelman omat pelit ratkaisevat, mitkä promot sopivat sivulle (Heikki 24.12.2026): sama pelimuoto ei ole sivulla sekä
 * pelikorttina että promona, eikä Tuplaa mainosteta kokoelmalle vieraalla aiheella. `tuplaPromo` = kokoelmaan sopiva aihe
 * sivulle, jonka Pelaa-osiossa ei ole Tuplaa; ilman sitä Tupla jää pois.
 */
export function sopivat({ promot, tuplaPromo, pelit }: PromoAsetus): Promo[] {
  return [...new Set(promot)].flatMap((avain): Promo[] => {
    if (avain === "tupla") {
      const t = !pelit.tupla && tuplaPromo ? teema(tuplaPromo) : null;
      return t ? [{ avain, nimi: "Tupla tai kuitti", lause: t.nimi, href: `${TUPLA_SIVU}/${t.slug}`, kuva: "/20/tupla/logo.webp" }] : [];
    }
    if (avain === "kumpi" || avain === "jarjesta") return []; // vain kaistan parina (kaistaPari)
    const { nakyvissa, ...p } = PROMOT[avain];
    return nakyvissa?.() ?? true ? [{ avain, ...p }] : [];
  });
}

/** Tunnusosan päivän pelit samoina promoina kuin mainospaikoissa, asetuksen järjestyksessä. */
export const tunnusosanPelit = (a: PromoAsetus): Promo[] => sopivat({ ...a, promot: a.paivanPelit?.pelit ?? [] });

/** Kokoelman pysyvä siirtymä kierrossa. */
const siirtyma = (slug: string) => [...slug].reduce((s, m) => s + m.charCodeAt(0), 0);

/**
 * Päivän promot järjestyksessä: ensimmäiset `paikkoja` tulevat mainospaikkoihin. Joukko siirtyy yhden paikan päivässä (Helsingin päivä), joten jokainen
 * promo on vuorollaan mukana, sama promo on sivulla enintään kerran ja saman päivän lataukset näyttävät samat promot. Päivän promot
 * ovat asetuksen `promot`-järjestyksessä (Heikki 30.12.2026), esim. Kulttuurissa Kelikamera on aina juuri ennen Mikä maa? -promoa.
 * Kierron alku riippuu myös kokoelmasta, joten eri kokoelmat näyttävät samana päivänä eri promot (Heikki 24.12.2026).
 * `pakotetut` (esikatselun ?promot=aikamatka,kelikamera) tulevat ensin annetussa järjestyksessä, loput päivän kierrosta.
 */
export function paivanKierto(slug: string, a: PromoAsetus, paiva: number, pakotetut: string[] = [], paikkoja = 3): Promo[] {
  const auki = sopivat({ ...a, promot: a.promot.filter((p) => !a.paivanPelit?.pelit.includes(p)) });
  const alku = auki.length ? (paiva + siirtyma(slug)) % auki.length : 0;
  const kierto = [...auki.slice(alku), ...auki.slice(0, alku)];
  const eka = a.jarjestys?.ekaPromo;
  const ensin = [...new Set([...pakotetut, ...(eka ? [eka] : [])])].flatMap((x) => auki.filter((p) => p.avain === x));
  const loput = kierto.filter((p) => !ensin.includes(p));
  const paivan = loput.slice(0, Math.max(0, paikkoja - ensin.length));
  return [...ensin, ...auki.filter((p) => paivan.includes(p)), ...loput.slice(paivan.length)];
}

/** Leveä promo on olemassa vain näille; muut ovat vaakakortteja, joita kaistalla on aina kaksi (Heikki 25.12.2026). */
const LEVEAT = new Set<PromoAvain>(["saaniekka", "kerrostalokyttaaja", "tupla"]);
/** Pari on ensin tunnuksina (kierto) ja sivun datassa valmiina pelipromoina (lib/promo/data.ts). */
export type Kaista<P = Promo> = { muoto: "levea"; promo: Promo } | { muoto: "pari"; promot: P[] };

/**
 * Tietokoneen promokaistat samasta kierrosta. Päivän promot pysyvät järjestyksessään; vaakakortti saa parikseen toisen
 * päivän vaakakortin, muuten kierron seuraavan, muuten `lisa`-promon. Vapautunut paikka täyttyy leveällä promolla. Sama
 * promo ei ole sivulla kahdesti, ja jos paria ei löydy, kaistaa ei ole: yksi kapea kortti ei jää yksin.
 */
export function paivanKaistat(kierto: Promo[], paikkoja: number, lisa: Promo | null = null): Kaista[] {
  const kaytetyt = new Set<PromoAvain>();
  const ota = (ehto: (p: Promo) => boolean, lista: (Promo | null)[] = kierto) => {
    const p = lista.find((x): x is Promo => !!x && !kaytetyt.has(x.avain) && ehto(x));
    if (p) kaytetyt.add(p.avain);
    return p;
  };
  const vaaka = (p: Promo) => !LEVEAT.has(p.avain);
  const kaistat: Kaista[] = [];
  while (kaistat.length < paikkoja) {
    const promo = ota(() => true);
    if (!promo) break;
    if (!vaaka(promo)) { kaistat.push({ muoto: "levea", promo }); continue; }
    const pari = ota(vaaka) ?? ota(vaaka, [lisa]);
    if (pari) kaistat.push({ muoto: "pari", promot: [promo, pari] });
  }
  return kaistat;
}
