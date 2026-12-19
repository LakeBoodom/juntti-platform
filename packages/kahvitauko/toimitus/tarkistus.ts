// KAHVITAUKO 1.1 — ehdotuksen deterministinen tarkistus (erillään generoinnista, 02-Toimitus.md Uutisajo 3).
// Oikea vastaus vs. lähteiden arvo, väärien vaihtoehtojen yksiselitteisyys, aika, aihetoistot 7 päivältä, lähde ja kansi.
// Koko painoksen vuodot (kaikki aloitusjärjestykset) tarkistetaan yhdistelmävalinnassa (valinta.ts).
import { siirraPvm } from "../aika";
import { aihetoistot, kysymyksenVirheet, lyhennaNimi, RAJAT, type Havainto } from "../tarkistukset";
import type { Kansi, KysymysSisalto } from "../tyypit";
import { sulkuhetki } from "./vahvistus";
import type { Ehdokas, Generointi, TaustaFakta } from "./tyypit";

const norm = (s: string | null | undefined) => (s ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

/** Kuinka vanha tapahtuma saa enintään olla aineiston sulkuhetkellä. */
export const TUOREUS_TUNTEJA = 72;
/** Vaihto parantaa päivää vain, jos ehdotuksen pisteet ovat vähintään tämän (muuten valitaan nolla vaihtoa). */
export const PARANNUSKYNNYS = 70;

/** Generoinnin osittainen sisältö täydeksi kysymysriviksi paikalle 1–2. */
export function taydennaSisalto(nro: 1 | 2, s: Partial<KysymysSisalto>): KysymysSisalto {
  return {
    nro, paikka: "ajankohtaista",
    aihe: s.aihe ?? null, juonto: s.juonto ?? null, kysymys: s.kysymys ?? null,
    vaihtoehdot: Array.isArray(s.vaihtoehdot) ? s.vaihtoehdot.map(String) : null,
    oikea: typeof s.oikea === "number" ? s.oikea : null,
    selitys: s.selitys ?? null, lahde_nimi: s.lahde_nimi ?? null, lahde_url: s.lahde_url ?? null,
    jatko: s.jatko ?? null, kuva: s.kuva ?? null, kuva_alt: s.kuva_alt ?? null, kuva_oikeus: s.kuva_oikeus ?? null,
    peli: null, quiz_id: null, question_id: null,
  };
}

const vastaa = (a: string, b: string) => {
  const x = norm(a), y = norm(b);
  return !!x && !!y && (x === y || ` ${x} `.includes(` ${y} `) || ` ${y} `.includes(` ${x} `));
};

/** Vaihtoehtojen yksiselitteisyys lähteiden arvoa vasten. */
export function vaihtoehtojenVirheet(k: KysymysSisalto, e: Ehdokas, arvoOhitus?: string | null): Havainto[] {
  const h: Havainto[] = [];
  const virhe = (teksti: string) => h.push({ taso: "virhe", koodi: "yksiselitteisyys", teksti: `Kysymys ${k.nro}: ${teksti}` });
  const vv = k.vaihtoehdot ?? [];
  if (vv.length !== 4 || k.oikea == null) return h; // rakenne raportoidaan kysymyksenVirheet-tarkistuksessa
  const arvo = arvoOhitus !== undefined ? arvoOhitus : e.lahteet.map((l) => l.arvo).find((x) => x && x.trim());
  if (!arvo) virhe("lähteissä ei ole tarkistettavaa arvoa, joten oikeaa vastausta ei voi varmistaa");
  else {
    if (!vastaa(vv[k.oikea] ?? "", arvo)) virhe(`merkitty oikea vastaus "${vv[k.oikea]}" ei vastaa lähteiden arvoa "${arvo}"`);
    vv.forEach((v, i) => { if (i !== k.oikea && vastaa(v, arvo)) virhe(`väärä vaihtoehto "${v}" vastaa lähteiden arvoa`); });
  }
  for (let i = 0; i < vv.length; i++) for (let j = 0; j < vv.length; j++) {
    if (i !== j && norm(vv[i]) && norm(vv[j]) && norm(vv[i]) !== norm(vv[j]) && ` ${norm(vv[i])} `.includes(` ${norm(vv[j])} `)) {
      virhe(`vaihtoehto "${vv[j]}" sisältyy vaihtoehtoon "${vv[i]}"`);
    }
  }
  return h;
}

/** Tapahtuman tuoreus ja järjestys aineiston sulkuun nähden. */
export function ajanVirheet(e: Ehdokas, pvm: string, ennakkoTanaan = false): Havainto[] {
  if (ennakkoTanaan) return []; // tämän päivän ennalta ilmoitettu tapahtuma (vahvista())
  const ajat = e.lahteet.map((l) => l.tapahtuma_at).filter((x): x is string => !!x).map((x) => new Date(x).getTime());
  if (!ajat.length) return [{ taso: "virhe", koodi: "aika", teksti: "Tapahtuma-aika puuttuu" }];
  const sulku = sulkuhetki(pvm).getTime();
  const uusin = Math.max(...ajat);
  if (uusin > sulku) return [{ taso: "virhe", koodi: "aika", teksti: "Tapahtuma on aineiston sulun jälkeen" }];
  if (sulku - uusin > TUOREUS_TUNTEJA * 3600_000) return [{ taso: "virhe", koodi: "aika", teksti: `Tapahtuma on yli ${TUOREUS_TUNTEJA} tuntia vanha` }];
  return [];
}

/** Kannen muutoksen merkkirajat (koko kansi ja kohdistus tarkistetaan yhdistelmässä). */
export function kansimuutoksenVirheet(m: Partial<Kansi> | null): Havainto[] {
  if (!m) return [];
  const h: Havainto[] = [];
  const yli = (arvo: string | null | undefined, raja: number, nimi: string) => {
    if ((arvo ?? "").length > raja) h.push({ taso: "virhe", koodi: "kansi", teksti: `Kansi: ${nimi} yli ${raja} merkkiä` });
  };
  if (m.paajuttu) {
    yli(m.paajuttu.karki, RAJAT.karki, "pääjutun kärki");
    (m.paajuttu.rivit ?? []).forEach((r, i) => yli(r, RAJAT.rivi, `pääjutun rivi ${i + 1}`));
    yli(m.paajuttu.tarra, RAJAT.tarra, "tarra");
    if (m.paajuttu.kuva && !m.paajuttu.kuva_oikeus) h.push({ taso: "virhe", koodi: "kansi", teksti: "Kansi: pääjutun kuvalta puuttuu lisenssi" });
  }
  if (m.nauha) { yli(m.nauha.a, RAJAT.nauhaA, "nauhan alku"); yli(m.nauha.b, RAJAT.nauhaB, "nauhan loppu"); }
  for (const [i, l] of (m.laatat ?? []).entries()) {
    yli(l.otsikko, RAJAT.laattaOtsikko, `laatan ${i + 1} otsikko`);
    yli(l.alarivi, RAJAT.laattaAlarivi, `laatan ${i + 1} alarivi`);
  }
  if ("kohdistus" in m) h.push({ taso: "virhe", koodi: "kansi", teksti: "Kansi: ehdotus ei saa muuttaa kohdistusta" });
  return h;
}

/** Ajankohtaisen väitteen (juonnon) ensisijainen uutislähde. */
const uutislahde = (e: Ehdokas) => e.lahteet.find((l) => l.ensisijainen && l.tila !== "ennakko") ?? e.lahteet.find((l) => l.ensisijainen) ?? e.lahteet[0];

export type MallinValinta = NonNullable<Generointi["valinta"]>;

/** Mallin valinnan soveltaminen koodilla: pankkikysymys kopioidaan pankista sellaisenaan, ja pelaajalle näytettävän
 *  lähteen valitsee koodi (fakta → faktan lähde, uutinen ja pankki → ensisijainen uutislähde), ei malli. */
export function sovellaValinta(e: Ehdokas, k: KysymysSisalto, valinta: MallinValinta | null | undefined): { sisalto: KysymysSisalto; virheet: Havainto[]; fakta: TaustaFakta | null } {
  const v = valinta ?? { tyyppi: "uutinen" as const };
  const virheet: Havainto[] = [];
  const virhe = (teksti: string) => virheet.push({ taso: "virhe", koodi: "valinta", teksti: `Kysymys ${k.nro}: ${teksti}` });
  const ulahde = uutislahde(e);
  if (v.tyyppi === "pankki") {
    const p = (e.pankki ?? []).find((x) => x.question_id === v.pankki_id);
    if (!p) { virhe(`pankkikysymystä ${v.pankki_id ?? "(puuttuu)"} ei ole annetussa aineistossa`); return { sisalto: k, virheet, fakta: null }; }
    return {
      sisalto: {
        ...k, kysymys: p.kysymys, vaihtoehdot: [...p.vaihtoehdot], oikea: p.oikea, selitys: p.selitys ?? k.selitys,
        question_id: p.question_id, quiz_id: p.quiz_id,
        lahde_nimi: ulahde ? lyhennaNimi(ulahde.nimi) : null, lahde_url: ulahde?.url ?? null,
      },
      virheet, fakta: null,
    };
  }
  if (v.tyyppi === "koukku") {
    const f = (e.tausta ?? []).find((x) => x.id === v.fakta_id);
    if (!f) { virhe(`faktaa ${v.fakta_id ?? "(puuttuu)"} ei ole annetussa aineistossa`); return { sisalto: k, virheet, fakta: null }; }
    if (!f.lahteet.length) virhe(`faktalta ${f.id} puuttuu lähde`);
    const l = f.lahteet[0];
    return { sisalto: { ...k, lahde_nimi: l ? lyhennaNimi(l.nimi) : null, lahde_url: l?.url ?? null }, virheet, fakta: f };
  }
  return { sisalto: { ...k, lahde_nimi: ulahde ? lyhennaNimi(ulahde.nimi) : null, lahde_url: ulahde?.url ?? null }, virheet, fakta: null };
}

export type EhdotuksenTarkistus = { virheet: Havainto[]; tiedot: Record<string, unknown> };

/** Ehdotuksen tarkistus ennen yhdistelmävalintaa. Tyhjä virhelista = kelpaa yhdistelmiin. */
export function tarkistaEhdotus(a: {
  pvm: string;
  ehdokas: Ehdokas;
  sisalto: KysymysSisalto;
  kansi_muutos: Partial<Kansi> | null;
  edelliset: Array<{ pvm: string; aiheet: Array<string | null> }>;
  /** Mallin valinta (koukku/uutinen/pankki). Puuttuu = uutinen (vanha malli). */
  valinta?: MallinValinta | null;
  /** Tämän päivän ennalta ilmoitettu tapahtuma (vahvista().ennakkoTanaan). */
  ennakkoTanaan?: boolean;
}): EhdotuksenTarkistus {
  const { sisalto: k, ehdokas: e } = a;
  const tyyppi = a.valinta?.tyyppi ?? "uutinen";
  const fakta = tyyppi === "koukku" ? (e.tausta ?? []).find((f) => f.id === a.valinta?.fakta_id) ?? null : null;
  const pankki = tyyppi === "pankki" ? (e.pankki ?? []).find((p) => p.question_id === a.valinta?.pankki_id) ?? null : null;
  const rakenne = kysymyksenVirheet(k);
  // Oikea vastaus tarkistetaan sitä aineistoa vasten, josta kysymys on tehty: fakta, pankkikysymys tai uutislähde.
  // Faktalla ilman valmista arvoa (esim. Wikipedian johdantovirke) oikean vastauksen pitää löytyä faktan kohdasta.
  const oikeaTeksti = k.oikea != null ? (k.vaihtoehdot?.[k.oikea] ?? "") : "";
  const faktanArvo = !fakta ? null
    : fakta.arvo?.trim() ? fakta.arvo
    : oikeaTeksti && norm(fakta.kohta).includes(norm(oikeaTeksti)) ? oikeaTeksti : null;
  const vaihtoehdot = tyyppi === "koukku" ? vaihtoehtojenVirheet(k, e, faktanArvo)
    : tyyppi === "pankki" ? vaihtoehtojenVirheet(k, e, pankki ? pankki.vaihtoehdot[pankki.oikea] ?? null : null)
    : vaihtoehtojenVirheet(k, e);
  if (pankki && (k.kysymys !== pankki.kysymys || JSON.stringify(k.vaihtoehdot) !== JSON.stringify(pankki.vaihtoehdot) || k.oikea !== pankki.oikea)) {
    vaihtoehdot.push({ taso: "virhe", koodi: "pankki", teksti: `Kysymys ${k.nro}: pankkikysymystä on muutettu` });
  }
  // Juonnossa on ajankohtainen väite: se vaatii aina vahvistetun uutislähteen (tarkistettu vahvista()-vaiheessa).
  if (!k.juonto?.trim()) vaihtoehdot.push({ taso: "virhe", koodi: "juonto", teksti: `Kysymys ${k.nro}: uutiskoukku (juonto) puuttuu` });
  const aika = ajanVirheet(e, a.pvm, a.ennakkoTanaan);
  const toistot = aihetoistot(k, a.edelliset.filter((p) => p.pvm >= siirraPvm(a.pvm, -7) && p.pvm < a.pvm));
  const lahde: Havainto[] = [];
  if (!k.lahde_nimi?.trim() || !k.lahde_url?.trim()) lahde.push({ taso: "virhe", koodi: "lahde", teksti: "Lähteen nimi tai osoite puuttuu" });
  else if (fakta) {
    if (!fakta.lahteet.some((l) => l.url === k.lahde_url)) lahde.push({ taso: "virhe", koodi: "lahde", teksti: "Pelaajalle näytettävä lähde ei ole faktan lähde" });
  } else if (!e.lahteet.some((l) => l.url === k.lahde_url)) lahde.push({ taso: "virhe", koodi: "lahde", teksti: "Pelaajalle näytettävä lähde ei ole vahvistettujen lähteiden joukossa" });
  else if (!e.lahteet.find((l) => l.url === k.lahde_url)?.ensisijainen) lahde.push({ taso: "varoitus", koodi: "lahde", teksti: "Pelaajalle näytettävä lähde ei ole ensisijainen" });
  const kansi = kansimuutoksenVirheet(a.kansi_muutos);
  const kaikki = [...rakenne, ...vaihtoehdot, ...aika, ...toistot, ...lahde, ...kansi];
  return {
    virheet: kaikki.filter((x) => x.taso === "virhe"),
    tiedot: {
      tyyppi, fakta: fakta ? { id: fakta.id, aihe: fakta.aihe, vaite: fakta.vaite, lahteet: fakta.lahteet } : null,
      pankki: pankki ? { question_id: pankki.question_id, quiz_id: pankki.quiz_id, visa: pankki.quiz_nimi } : null,
      rakenne: rakenne.map((x) => x.teksti), vaihtoehdot: vaihtoehdot.map((x) => x.teksti), aika: aika.map((x) => x.teksti),
      toistot: toistot.map((x) => x.teksti), lahde: lahde.map((x) => x.teksti), kansi: kansi.map((x) => x.teksti),
    },
  };
}

/** Ehdotuksen pisteet 0–100: riippumattomat vahvistukset, ensisijaiset lähteet ja tuoreus. */
export function pisteet(e: Ehdokas, riippumattomia: number, pvm: string): number {
  let p = 60;
  p += Math.min(20, Math.max(0, riippumattomia - 2) * 10);
  if (e.lahteet.filter((l) => l.ensisijainen).length >= 2) p += 5;
  const ajat = e.lahteet.map((l) => l.tapahtuma_at).filter((x): x is string => !!x).map((x) => new Date(x).getTime());
  if (ajat.length) {
    const ika = sulkuhetki(pvm).getTime() - Math.max(...ajat);
    if (ika <= 24 * 3600_000) p += 15;
    else if (ika <= 48 * 3600_000) p += 5;
  }
  return Math.min(100, p);
}

/** Kansi, joka nostaa paikan (kohdistus), puhuu paikan vanhasta kysymyksestä. Vaihto kelpaa vain, jos kannen nosto
 *  päivitetään samalla: pääjutun malli kirjoittaa (kansi_muutos.paajuttu), nauhaa ja laattoja automaatti ei päivitä.
 *  null = kunnossa. */
export function kannenViittausVirhe(kansi: Kansi | null, nro: number, kansi_muutos: Partial<Kansi> | null): string | null {
  const k = kansi?.kohdistus;
  if (!k) return null;
  if (k.nauha === nro) return `Kannen nauha nostaa kysymyksen ${nro}, eikä automaatti päivitä nauhaa`;
  if ((k.laatat ?? []).includes(nro as never)) return `Kannen laatta nostaa kysymyksen ${nro}, eikä automaatti päivitä laattoja`;
  if (k.paajuttu === nro && !kansi_muutos?.paajuttu) return `Kannen pääjuttu nostaa kysymyksen ${nro}, mutta pääjuttua ei päivitetty`;
  return null;
}

