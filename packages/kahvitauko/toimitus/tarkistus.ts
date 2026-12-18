// KAHVITAUKO 1.1 — ehdotuksen deterministinen tarkistus (erillään generoinnista, 02-Toimitus.md Uutisajo 3).
// Oikea vastaus vs. lähteiden arvo, väärien vaihtoehtojen yksiselitteisyys, aika, aihetoistot 7 päivältä, lähde ja kansi.
// Koko painoksen vuodot (kaikki aloitusjärjestykset) tarkistetaan yhdistelmävalinnassa (valinta.ts).
import { siirraPvm } from "../aika";
import { aihetoistot, kysymyksenVirheet, RAJAT, type Havainto } from "../tarkistukset";
import type { Kansi, KysymysSisalto } from "../tyypit";
import { sulkuhetki } from "./vahvistus";
import type { Ehdokas } from "./tyypit";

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
export function vaihtoehtojenVirheet(k: KysymysSisalto, e: Ehdokas): Havainto[] {
  const h: Havainto[] = [];
  const virhe = (teksti: string) => h.push({ taso: "virhe", koodi: "yksiselitteisyys", teksti: `Kysymys ${k.nro}: ${teksti}` });
  const vv = k.vaihtoehdot ?? [];
  if (vv.length !== 4 || k.oikea == null) return h; // rakenne raportoidaan kysymyksenVirheet-tarkistuksessa
  const arvo = e.lahteet.map((l) => l.arvo).find((x) => x && x.trim());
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
export function ajanVirheet(e: Ehdokas, pvm: string): Havainto[] {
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

export type EhdotuksenTarkistus = { virheet: Havainto[]; tiedot: Record<string, unknown> };

/** Ehdotuksen tarkistus ennen yhdistelmävalintaa. Tyhjä virhelista = kelpaa yhdistelmiin. */
export function tarkistaEhdotus(a: {
  pvm: string;
  ehdokas: Ehdokas;
  sisalto: KysymysSisalto;
  kansi_muutos: Partial<Kansi> | null;
  edelliset: Array<{ pvm: string; aiheet: Array<string | null> }>;
}): EhdotuksenTarkistus {
  const { sisalto: k, ehdokas: e } = a;
  const rakenne = kysymyksenVirheet(k);
  const vaihtoehdot = vaihtoehtojenVirheet(k, e);
  const aika = ajanVirheet(e, a.pvm);
  const toistot = aihetoistot(k, a.edelliset.filter((p) => p.pvm >= siirraPvm(a.pvm, -7) && p.pvm < a.pvm));
  const lahde: Havainto[] = [];
  if (!k.lahde_nimi?.trim() || !k.lahde_url?.trim()) lahde.push({ taso: "virhe", koodi: "lahde", teksti: "Lähteen nimi tai osoite puuttuu" });
  else if (!e.lahteet.some((l) => l.url === k.lahde_url)) lahde.push({ taso: "virhe", koodi: "lahde", teksti: "Pelaajalle näytettävä lähde ei ole vahvistettujen lähteiden joukossa" });
  else if (!e.lahteet.find((l) => l.url === k.lahde_url)?.ensisijainen) lahde.push({ taso: "varoitus", koodi: "lahde", teksti: "Pelaajalle näytettävä lähde ei ole ensisijainen" });
  const kansi = kansimuutoksenVirheet(a.kansi_muutos);
  const kaikki = [...rakenne, ...vaihtoehdot, ...aika, ...toistot, ...lahde, ...kansi];
  return {
    virheet: kaikki.filter((x) => x.taso === "virhe"),
    tiedot: {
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
