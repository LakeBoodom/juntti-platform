// KAHVITAUKO 1.1 — deterministiset sisältötarkistukset (toimituksen ehdotukset, admin ja testit).
// Kanta tarkistaa merkkirajat ja rakenteen (2.0:n pv_*-funktiot); nämä lisäävät vuodot eri aloitusjärjestyksissä,
// vaihtoehtojen yksiselitteisyyden ja aihetoistot. Vuotolaskenta vastaa adminin 2.0-tarkistusta (paivan-visa-2-yhteiset.ts).
import { mahdollisetAloitukset, pelijarjestys } from "./kohdistus";
import type { Kansi, KysymysSisalto } from "./tyypit";

/** Editorin nykyiset rajat (admin/lib/paivan-visa-2-yhteiset.ts RAJAT, kanta tarkistaa samat). */
export const RAJAT = {
  juonto: 80, kysymys: 140, saanto: 80, vaihtoehto: 60, selitys: 400, aihe: 60, lahde: 40, jatko: 40,
  kumpiTeksti: 30, kumpiArvo: 20, kohde: 30, kohdeArvo: 20, kuvaAlt: 120, kuvaOikeus: 160,
  karki: 48, rivi: 12, tarra: 24, nauhaA: 32, nauhaB: 48, laattaOtsikko: 28, laattaAlarivi: 56, koukku: 20, myos: 32, juhla: 40,
} as const;

export type Havainto = { taso: "virhe" | "varoitus"; koodi: string; teksti: string };

const normalisoi = (s: string) => s.normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();

function vartalot(vastaus: string): string[] | null {
  const sanat = normalisoi(vastaus).split(" ").filter(Boolean);
  if (sanat.join("").length < 3) return null;
  const merkitsevat = sanat.filter((w) => w.length >= 3 || /\d/.test(w));
  if (!merkitsevat.length) return null;
  return merkitsevat.map((w) => (w.length <= 4 || /\d/.test(w) ? w : w.slice(0, Math.max(4, w.length - 3))));
}

function loytyy(v: string[], teksti: string | null | undefined): boolean {
  if (!teksti) return false;
  const sanat = normalisoi(teksti).split(" ");
  return v.every((x) => sanat.some((w) => (x.length <= 4 ? w === x || (x.length === 4 && w.startsWith(x)) : w.startsWith(x))));
}

/* Osittainen vuoto (19.12.2026): monisanaisen vastauksen yksikin erisnimi riittää, jos se erottaa oikean vaihtoehdon
   vääristä ("Aamurusko" paljastaa "Testiseura Aamurusko", kun harhauttimissa ei ole Aamuruskoa). Vain isolla alkukirjaimella
   kirjoitetut sanat sekä vastauksessa että osumatekstissä, jotta tavalliset sanat ("suomeksi", "maailmaa", "parhaan") eivät
   hälytä. Ei loppupeliä (Kumpi?/Järjestä: kohteet näkyvät pelaajalle joka tapauksessa). Mitattu tuotannon 24 luonnospäivällä:
   karkea sanavertailu antoi 10 väärää hälytystä, tämä sääntö 0. */
const YLEISET = new Set(["suomi", "suomen", "suomalainen", "suomalaiset", "miss", "the", "and", "san", "saint", "sankt", "von", "van", "der", "del", "los", "las"]);
const isoAlku = (w: string) => /^\p{Lu}/u.test(w);
const sanatAlkuperaisina = (s: string) => s.normalize("NFKC").split(/[^\p{L}\p{N}]+/u).filter(Boolean);
const vartalo = (w: string) => (w.length <= 4 ? w : w.slice(0, Math.max(4, w.length - 3)));

/** Oikean vastauksen erottavat erisnimet (vartaloina): iso alkukirjain, ≥ 4 merkkiä, ei yleinen, ei missään väärässä vaihtoehdossa. */
export function erottavatNimet(k: KysymysSisalto): string[] {
  if (k.nro === 7 || !k.vaihtoehdot || k.oikea == null) return [];
  const vastaus = k.vaihtoehdot[k.oikea];
  if (!vastaus) return [];
  const sanat = sanatAlkuperaisina(vastaus);
  if (sanat.length < 2) return [];
  const vaarat = k.vaihtoehdot.filter((_, i) => i !== k.oikea).map(normalisoi).join(" ").split(" ");
  return sanat
    .filter((w) => isoAlku(w) && w.length >= 4 && !/\d/.test(w) && !YLEISET.has(w.toLowerCase()))
    .map((w) => vartalo(w.toLowerCase()))
    .filter((v) => !vaarat.some((x) => x.startsWith(v)));
}

function nimiLoytyy(v: string, teksti: string | null | undefined): boolean {
  if (!teksti) return false;
  return sanatAlkuperaisina(teksti).some((w) => (isoAlku(w) || w === w.toUpperCase()) && w.toLowerCase().startsWith(v));
}

export function oikeaVastaus(k: KysymysSisalto): string | null {
  if (k.nro === 7) return k.peli?.muoto === "kumpi" ? (k.peli.oikea === 0 ? k.peli.a.teksti : k.peli.b.teksti) : null;
  return k.vaihtoehdot && k.oikea != null ? k.vaihtoehdot[k.oikea] ?? null : null;
}

function kannenKohteet(kansi: Kansi | null | undefined): Array<{ missa: string; teksti: string }> {
  if (!kansi) return [];
  const t = [{ missa: "kannen pääjutussa", teksti: [kansi.paajuttu.karki, ...(kansi.paajuttu.rivit ?? []), kansi.paajuttu.tarra ?? "", kansi.paajuttu.kuva_alt ?? ""].join(" ") }];
  if (kansi.nauha) t.push({ missa: "kannen nauhassa", teksti: `${kansi.nauha.a} ${kansi.nauha.b}` });
  (kansi.laatat ?? []).forEach((l, i) => t.push({ missa: `kannen laatassa ${i + 1}`, teksti: `${l.otsikko} ${l.alarivi} ${l.koukku ?? ""} ${l.kuva_alt ?? ""}` }));
  if (kansi.myos?.length) t.push({ missa: "kannen Myös tänään -rivillä", teksti: kansi.myos.join(" ") });
  return t;
}

/** Vastausvuodot kaikissa kannen sallimissa aloitusjärjestyksissä. Kansi, lööppi ja juonnot näkyvät ennen kaikkia
 *  kysymyksiä; toisen kysymyksen selitys vuotaa vain, jos se voidaan pelata ennen (riippuu aloituksesta). */
export function vastausvuodot(kansi: Kansi | null | undefined, kysymykset: KysymysSisalto[], loppi: string[] = []): Havainto[] {
  const tulos: Havainto[] = [];
  const kohteet = [...kannenKohteet(kansi), ...(loppi.length ? [{ missa: "lööpissä", teksti: loppi.join(" ") }] : [])];
  const jarjestykset = mahdollisetAloitukset(kansi).map((a) => pelijarjestys(a));
  for (const k of kysymykset) {
    const vastaus = oikeaVastaus(k);
    const v = vastaus ? vartalot(vastaus) : null;
    if (!v) continue;
    const osumat = new Set<string>();
    for (const c of kohteet) if (loytyy(v, c.teksti)) osumat.add(c.missa);
    for (const m of kysymykset) {
      const oma = m.nro === k.nro;
      if (loytyy(v, m.juonto)) osumat.add(oma ? "omassa juonnossa" : `kysymyksen ${m.nro} juonnossa`);
      if (loytyy(v, m.kysymys)) osumat.add(oma ? "omassa kysymystekstissä" : `kysymyksen ${m.nro} tekstissä`);
      if (loytyy(v, m.kuva_alt)) osumat.add(oma ? "oman kuvan alt-tekstissä" : `kysymyksen ${m.nro} kuvan alt-tekstissä`);
      if (oma) continue;
      const muut = m.nro === 7 && m.peli
        ? (m.peli.muoto === "kumpi" ? `${m.peli.a.teksti} ${m.peli.b.teksti}` : m.peli.kohteet.map((x) => x.teksti).join(" "))
        : (m.vaihtoehdot ?? []).join(" ");
      if (loytyy(v, muut)) osumat.add(`kysymyksen ${m.nro} vaihtoehdoissa`);
      // Selitys näkyy palautteessa: vuoto vain, jos m pelataan ennen k:ta jossakin sallitussa järjestyksessä.
      const ennen = jarjestykset.filter((j) => j.indexOf(m.nro) < j.indexOf(k.nro));
      if (ennen.length && loytyy(v, m.selitys)) {
        osumat.add(`kysymyksen ${m.nro} selityksessä (aloitus ${ennen.map((j) => j[0]).join("/")})`);
      }
    }
    if (osumat.size) { tulos.push({ taso: "virhe", koodi: "vuoto", teksti: `Kysymyksen ${k.nro} vastaus "${vastaus}" näkyy ${[...osumat].join(", ")}` }); continue; }
    // Osittainen vuoto: erottava erisnimi näkyy ennen vastaamista (kansi, lööppi, juonnot, kysymykset, muiden vaihtoehdot,
    // ennen pelattavien selitykset). Oman kysymyksen vaihtoehdot ja selitys eivät ole vuotoja.
    for (const v of erottavatNimet(k)) {
      const missa = new Set<string>();
      for (const c of kohteet) if (nimiLoytyy(v, c.teksti)) missa.add(c.missa);
      for (const m of kysymykset) {
        const oma = m.nro === k.nro;
        if (nimiLoytyy(v, m.juonto)) missa.add(oma ? "omassa juonnossa" : `kysymyksen ${m.nro} juonnossa`);
        if (nimiLoytyy(v, m.kysymys)) missa.add(oma ? "omassa kysymystekstissä" : `kysymyksen ${m.nro} tekstissä`);
        if (nimiLoytyy(v, m.kuva_alt)) missa.add(oma ? "oman kuvan alt-tekstissä" : `kysymyksen ${m.nro} kuvan alt-tekstissä`);
        if (oma) continue;
        const muut = m.nro === 7 && m.peli
          ? (m.peli.muoto === "kumpi" ? `${m.peli.a.teksti} ${m.peli.b.teksti}` : m.peli.kohteet.map((x) => x.teksti).join(" "))
          : (m.vaihtoehdot ?? []).join(" ");
        if (nimiLoytyy(v, muut)) missa.add(`kysymyksen ${m.nro} vaihtoehdoissa`);
        const ennen = jarjestykset.filter((j) => j.indexOf(m.nro) < j.indexOf(k.nro));
        if (ennen.length && nimiLoytyy(v, m.selitys)) missa.add(`kysymyksen ${m.nro} selityksessä (aloitus ${ennen.map((j) => j[0]).join("/")})`);
      }
      if (missa.size) {
        tulos.push({ taso: "virhe", koodi: "vuoto", teksti: `Kysymyksen ${k.nro} vastauksen "${vastaus}" erottava nimi näkyy ${[...missa].join(", ")}` });
        break;
      }
    }
  }
  return tulos;
}

const yli = (arvo: string | null | undefined, raja: number) => (arvo ?? "").length > raja;

/** Yhden kysymyksen rakenne: merkkirajat, neljä erilaista vaihtoehtoa, oikea vastaus olemassa, lähde. */
export function kysymyksenVirheet(k: KysymysSisalto): Havainto[] {
  const h: Havainto[] = [];
  const virhe = (koodi: string, teksti: string) => h.push({ taso: "virhe", koodi, teksti: `Kysymys ${k.nro}: ${teksti}` });
  if (!k.juonto?.trim()) virhe("puuttuu", "juonto puuttuu");
  if (yli(k.juonto, RAJAT.juonto)) virhe("pituus", `juonto yli ${RAJAT.juonto} merkkiä`);
  if (k.nro === 7) {
    if (!k.peli) virhe("puuttuu", "loppupeli puuttuu");
    return h;
  }
  if (!k.kysymys?.trim()) virhe("puuttuu", "kysymys puuttuu");
  if (yli(k.kysymys, RAJAT.kysymys)) virhe("pituus", `kysymys yli ${RAJAT.kysymys} merkkiä`);
  if (!k.selitys?.trim()) virhe("puuttuu", "selitys puuttuu");
  if (yli(k.selitys, RAJAT.selitys)) virhe("pituus", `selitys yli ${RAJAT.selitys} merkkiä`);
  if (yli(k.aihe, RAJAT.aihe)) virhe("pituus", `aihe yli ${RAJAT.aihe} merkkiä`);
  if (yli(k.lahde_nimi, RAJAT.lahde)) virhe("pituus", `lähteen nimi yli ${RAJAT.lahde} merkkiä`);
  const vv = k.vaihtoehdot ?? [];
  if (vv.length !== 4) virhe("vaihtoehdot", "tarvitaan neljä vaihtoehtoa");
  if (vv.some((x) => !x?.trim())) virhe("vaihtoehdot", "tyhjä vaihtoehto");
  if (vv.some((x) => yli(x, RAJAT.vaihtoehto))) virhe("pituus", `vaihtoehto yli ${RAJAT.vaihtoehto} merkkiä`);
  if (new Set(vv.map((x) => normalisoi(x ?? ""))).size !== vv.length) virhe("vaihtoehdot", "kaksi samaa vaihtoehtoa");
  if (k.oikea == null || k.oikea < 0 || k.oikea > 3) virhe("vaihtoehdot", "oikea vastaus puuttuu");
  if (k.kuva && !k.kuva_oikeus?.trim()) virhe("kuva", "kuvalta puuttuu lähde ja lisenssi");
  if (k.kuva && !k.kuva_alt?.trim()) virhe("kuva", "kuvalta puuttuu alt-teksti");
  return h;
}

/** Aihetoisto: sama aihe (normalisoituna) seitsemän edellisen päivän painoksissa. */
export function aihetoistot(k: Pick<KysymysSisalto, "nro" | "aihe">, edelliset: Array<{ pvm: string; aiheet: Array<string | null> }>): Havainto[] {
  if (!k.aihe) return [];
  const a = normalisoi(k.aihe);
  const osumat = edelliset.filter((p) => p.aiheet.some((x) => x && normalisoi(x) === a)).map((p) => p.pvm);
  return osumat.length ? [{ taso: "virhe", koodi: "toisto", teksti: `Kysymys ${k.nro}: aihe "${k.aihe}" oli jo ${osumat.join(", ")}` }] : [];
}

/** Koko painoksen tarkistus (7 kysymystä + kansi + lööppi). */
export function painoksenVirheet(kansi: Kansi | null | undefined, kysymykset: KysymysSisalto[], loppi: string[] = []): Havainto[] {
  const h: Havainto[] = [];
  const nrot = kysymykset.map((k) => k.nro).sort();
  if (nrot.join() !== "1,2,3,4,5,6,7") h.push({ taso: "virhe", koodi: "rakenne", teksti: "Painoksessa pitää olla kysymykset 1–7" });
  for (const k of kysymykset) h.push(...kysymyksenVirheet(k));
  h.push(...vastausvuodot(kansi, kysymykset, loppi));
  const aiheet = kysymykset.map((k) => (k.aihe ? normalisoi(k.aihe) : null)).filter(Boolean);
  if (new Set(aiheet).size !== aiheet.length) h.push({ taso: "virhe", koodi: "toisto", teksti: "Sama aihe kahdesti samassa painoksessa" });
  return h;
}

/** Lyhentää nimen enintään `max` merkkiin sanarajasta, ilman roikkuvaa viivaa tai pilkkua lopussa. */
export function lyhennaNimi(nimi: string, max: number = RAJAT.lahde): string {
  if (nimi.length <= max) return nimi;
  const ennen = nimi.slice(0, max + 1);
  const raja = ennen.lastIndexOf(" ");
  const pala = raja > max / 2 ? ennen.slice(0, raja) : nimi.slice(0, max);
  return pala.replace(/[\s,;:–—-]+$/u, "");
}
