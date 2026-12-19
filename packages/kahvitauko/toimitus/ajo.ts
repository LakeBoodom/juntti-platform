// KAHVITAUKO 1.1 — uutisajo ja iltavarmistus (02-Toimitus.md). Ajo tuottaa vain varjoehdotuksia:
//  * kirjoittaa VAIN tauluihin kahvitauko_ajot, kahvitauko_ehdotukset ja kahvitauko_tapahtumat (Varasto-rajapinta)
//  * ei koskaan vie ehdotusta päivään, merkitse mitään tarkistetuksi eikä hyväksy päivää: vienti on ihmisen tehtävä
//    adminissa (kt_vie_ehdotus), ja hyväksyntävaatimus säilyy
//  * verkkohaku, mallivirhe, kulukatto tai kuvan puute ei koskaan koske päivän riveihin, joten varapainos (ennakkoon
//    hyväksytty päivä) ilmestyy aina; ajo päättyy siististi ja virhe kirjataan ajoriville.
import { helsinginKello, helsinginPvm, siirraPvm } from "../aika";
import { HINNASTO, KATTO, hinta, kokonaishinta } from "../kulut";
import type { AjonTila, KysymysSisalto, Yhdistelma } from "../tyypit";
import { rajauksenSyy } from "./rajaus";
import { kannenViittausVirhe, pisteet, sovellaValinta, taydennaSisalto, tarkistaEhdotus } from "./tarkistus";
import { ARVIO_GENEROINTI, ARVIO_TARKISTUS } from "./malli";
import { muodostaKysymys, tarkistaOhjelmallinen, type OhjelmaData } from "./ohjelmalliset";
import {
  JARJESTELMAKELLO, MalliVirhe, SamanaikainenAjo,
  type AineistonLahde, type Ehdokas, type Kaytto, type Kello, type LahdeAdapteri, type Malli, type Varasto,
} from "./tyypit";
import { riippumattomat, vahvista } from "./vahvistus";
import { painoksenKaikkiVirheet, valitseYhdistelma, type Vaihto } from "./valinta";

/** Pilotin ensimmäinen päivä (kulukaton pilottisumma lasketaan tästä). */
export const PILOTIN_ALKU = "2026-12-24";

export type Katto = { -readonly [K in keyof typeof KATTO]: (typeof KATTO)[K] extends number ? number : string };

/** Yläraja-arvio yhdestä mallikutsusta ennen sen tekemistä (kulukatto tarkistetaan ennen kutsua, ei vasta jälkeen).
 *  Tuotos = mallikutsun max_tokens (malli.ts), syöte = ohje + yksi ehdokas reilulla varalla. Yläraja pitää katon
 *  todellisena: toteutunut kulu ei voi ylittää kattoa yhden yllättävän kalliin kutsun verran. */
export const ARVIO_KUTSU: Kaytto = ARVIO_TARKISTUS;
void ARVIO_GENEROINTI;

/** Ohjelmallisen kysymyksen pisteet (deterministinen, ilman tekoälyä). Sama kuin parannuskynnys: kilpailee
 *  tasavahvana alkuperäisen kanssa, mutta tuore ja kahdesti vahvistettu uutiskoukku menee edelle. */
export const OHJELMALLISEN_PISTEET = 70;

export type UutisajonAsetukset = {
  pvm: string;
  varasto: Varasto;
  lahde: LahdeAdapteri;
  malli: Malli;
  kello?: Kello;
  katto?: Partial<Katto>;
  pilotinAlku?: string;
  /** Tallennetun aineiston osalta: kuinka monta hakua elävä ajo olisi tehnyt (kustannusarvio ajoriville). */
  hakujaElavana?: number;
  /** Ohjelmalliset kysymykset (sää, tulos) paikoille 1–2: ei mallikutsuja, oma deterministinen tarkistus. */
  ohjelmalliset?: Array<{ nro: 1 | 2; data: OhjelmaData; haettu: string }>;
};

export type AjonTulos = {
  ajoId: string;
  tila: Exclude<AjonTila, "kaynnissa">;
  virhe: string | null;
  valittu: Yhdistelma | null;
  ehdotuksia: number;
  kelvollisia: number;
  hinta_usd: number | null;
};

type MallinMittari = { kutsuja: number; syote_tokenit: number; tuotos_tokenit: number };
type Mittari = { kutsuja: number; syote_tokenit: number; tuotos_tokenit: number; hakuja: number; mallit: Record<string, MallinMittari> };

const virheteksti = (e: unknown) => (e instanceof Error ? e.message : String(e)).slice(0, 500);

export async function ajaUutisajo(a: UutisajonAsetukset): Promise<AjonTulos> {
  const { pvm, varasto, lahde, malli } = a;
  const kello = a.kello ?? JARJESTELMAKELLO;
  const katto: Katto = { ...KATTO, ...a.katto };
  const alku = kello.nyt();
  const m: Mittari = { kutsuja: 0, syote_tokenit: 0, tuotos_tokenit: 0, hakuja: 0, mallit: {} };
  const tiedot: Record<string, unknown> = { lahde: lahde.nimi, ohitetut: [] as unknown[] };
  let ehdotuksia = 0, kelvollisia = 0, valittu: Yhdistelma | null = null;

  // Kulut mallikohtaisesti: kutsun Kaytto.malli (puuttuu = malli.nimi). Malliton (null) tallennettu vastaus = 0 $.
  const mallinNimi = (k?: Kaytto) => (k?.malli !== undefined ? k.malli : malli.nimi) ?? null;
  const hintaNyt = (lisa?: Kaytto): number | null => {
    const kaikki: Record<string, MallinMittari> = JSON.parse(JSON.stringify(m.mallit));
    const n = lisa ? mallinNimi(lisa) : null;
    if (lisa && n && (lisa.syote_tokenit || lisa.tuotos_tokenit)) {
      const x = (kaikki[n] ??= { kutsuja: 0, syote_tokenit: 0, tuotos_tokenit: 0 });
      x.syote_tokenit += lisa.syote_tokenit; x.tuotos_tokenit += lisa.tuotos_tokenit;
    }
    const tokenit = kokonaishinta(kaikki);
    const haut = hinta({ malli: HINNASTO.malli, syote_tokenit: 0, tuotos_tokenit: 0, hakuja: m.hakuja + (lisa?.hakuja ?? 0) });
    return tokenit == null || haut == null ? null : Math.round((tokenit + haut) * 10000) / 10000;
  };
  const mallikulut = () => Object.fromEntries(Object.entries(m.mallit).map(([n, k]) => [n, {
    ...k, hinta_usd: hinta({ malli: n, syote_tokenit: k.syote_tokenit, tuotos_tokenit: k.tuotos_tokenit, hakuja: 0 }),
  }]));

  // ── 1. Ajorivi. Kannan uniikki indeksi estää kaksi samanaikaista ajoa samalle päivälle. ───────────────────────────
  let ajoId: string;
  try {
    ajoId = await varasto.aloitaAjo({ pvm, tyyppi: "uutisajo", tila: "kaynnissa", aineisto: lahde.aineisto, malli: malli.nimi });
  } catch (e) {
    if (!(e instanceof SamanaikainenAjo)) throw e;
    const virhe = "Samanaikainen ajo: toinen uutisajo on jo käynnissä tälle päivälle";
    const id = await varasto.kirjaaAjo({
      pvm, tyyppi: "uutisajo", tila: "ohitettu", aineisto: lahde.aineisto, malli: malli.nimi, virhe,
      paattyi: kello.nyt().toISOString(), kesto_ms: 0, hinta_usd: 0, tiedot: { samanaikainen: true },
    });
    return { ajoId: id, tila: "ohitettu", virhe, valittu: null, ehdotuksia: 0, kelvollisia: 0, hinta_usd: 0 };
  }

  const lopeta = async (tila: Exclude<AjonTila, "kaynnissa">, virhe: string | null): Promise<AjonTulos> => {
    const h = hintaNyt();
    if (lahde.aineisto === "tallennettu") {
      // Tallennettu ajo ei maksa mitään; arvio kertoo, mitä sama ajo olisi maksanut elävänä.
      tiedot.arvio_elavana_usd = hinta({ malli: HINNASTO.malli, syote_tokenit: m.syote_tokenit, tuotos_tokenit: m.tuotos_tokenit, hakuja: a.hakujaElavana ?? 0 });
      if (!m.syote_tokenit && !m.tuotos_tokenit && !(a.hakujaElavana ?? 0)) tiedot.arvio_elavana_usd = 0;
      tiedot.arvio_hintatieto_pvm = HINNASTO.pvm;
    }
    tiedot.mallit = mallikulut();
    const loppu = kello.nyt();
    await varasto.paataAjo(ajoId, {
      tila, paattyi: loppu.toISOString(), kesto_ms: Math.max(0, loppu.getTime() - alku.getTime()),
      malli: malli.nimi, kutsuja: m.kutsuja, syote_tokenit: m.syote_tokenit, tuotos_tokenit: m.tuotos_tokenit, hakuja: m.hakuja,
      hinta_usd: h, hintatieto_pvm: malli.nimi && h != null ? HINNASTO.pvm : null, virhe, tiedot,
    });
    return { ajoId, tila, virhe, valittu, ehdotuksia, kelvollisia, hinta_usd: h };
  };

  try {
    // ── 2. Suojaukset ennen mitään työtä ─────────────────────────────────────────────────────────────────────────────
    if (!(await varasto.kytkin("uutisajo"))) return await lopeta("pysaytetty", "Uutisajo on pysäytetty (kytkin pois)");

    const nyt = kello.nyt();
    const tanaan = helsinginPvm(nyt);
    if (pvm < tanaan || (pvm === tanaan && helsinginKello(nyt) > katto.viimeinenAloitus)) {
      return await lopeta("ohitettu", `Myöhäinen ajo: päivän ${pvm} viimeinen aloitus on ${katto.viimeinenAloitus} (nyt ${tanaan} ${helsinginKello(nyt)})`);
    }
    const paiva = await varasto.haePaiva(pvm);
    if (!paiva) return await lopeta("ohitettu", `Päivää ${pvm} ei ole luotu: ei korvattavaa`);
    tiedot.painos = paiva.painos;
    if (paiva.tila === "julkaistu") return await lopeta("ohitettu", "Päivä on jo hyväksytty: myöhäinen ajo tai uusinta ei muuta painosta");
    if (paiva.korvaukset_estetty) return await lopeta("ohitettu", "Päivän korvaukset on estetty");
    const lukitut = paiva.kysymykset.filter((k) => k.lukittu && (k.nro === 1 || k.nro === 2)).map((k) => k.nro);
    tiedot.lukitut = lukitut;
    if (lukitut.length === 2) return await lopeta("ohitettu", "Molemmat ajankohtaiset kohdat on lukittu");

    const kulut = await varasto.kulut(pvm, a.pilotinAlku ?? PILOTIN_ALKU);
    tiedot.kulut_ennen = kulut;
    const kattoYlittyy = (lisa: Kaytto): string | null => {
      const ajo = hintaNyt(lisa);
      if (ajo == null) return "Kulua ei voi arvioida (tuntematon malli tai hinta): ajoa ei jatketa";
      if (ajo > katto.ajoUsd) return `Ajon kulukatto ${katto.ajoUsd} $ ylittyisi (${ajo.toFixed(4)} $)`;
      if (kulut.paiva + ajo > katto.paivaUsd) return `Päivän kulukatto ${katto.paivaUsd} $ ylittyisi`;
      if (kulut.kuukausi + ajo > katto.kuukausiUsd) return `Kuukauden kulukatto ${katto.kuukausiUsd} $ ylittyisi`;
      if (kulut.pilotti + ajo > katto.pilottiUsd) return `Pilotin kulukatto ${katto.pilottiUsd} $ ylittyisi`;
      return null;
    };
    const ylitysHeti = kattoYlittyy({ syote_tokenit: 0, tuotos_tokenit: 0, hakuja: 0 });
    if (ylitysHeti || kulut.paiva >= katto.paivaUsd || kulut.kuukausi >= katto.kuukausiUsd || kulut.pilotti >= katto.pilottiUsd) {
      const syy = ylitysHeti ?? "Kulukatto on jo täynnä";
      await varasto.lisaaTapahtuma(pvm, "pysaytys", `Uutisajo pysähtyi kulukattoon: ${syy}`);
      return await lopeta("kulukatto", syy);
    }

    // ── 3. Lähteet (verkkohaku) ──────────────────────────────────────────────────────────────────────────────────────
    let ehdokkaat: Ehdokas[];
    try {
      const haku = await lahde.hae(pvm);
      m.hakuja += haku.hakuja;
      ehdokkaat = haku.ehdokkaat;
    } catch (e) {
      return await lopeta("epaonnistui", `Lähdehaku epäonnistui: ${virheteksti(e)}`);
    }
    if (m.hakuja > katto.hakujaAjossa) {
      await varasto.lisaaTapahtuma(pvm, "pysaytys", "Uutisajo pysähtyi hakujen enimmäismäärään");
      return await lopeta("kulukatto", `Hakuja ${m.hakuja}, enintään ${katto.hakujaAjossa}`);
    }
    tiedot.ehdokkaita = ehdokkaat.length;
    const edelliset = await varasto.haeAiheet(siirraPvm(pvm, -7), siirraPvm(pvm, -1));

    // ── 4. Mallikutsu: kytkin ja kulukatto ennen jokaista kutsua, aikakatkaisu ja rajatut uusinnat ───────────────────
    type Kutsu<T> = { ok: true; arvo: T } | { ok: false; virhe: string } | { ok: false; keskeyta: Exclude<AjonTila, "kaynnissa">; virhe: string };
    const mallikutsu = async <T extends { kaytto: Kaytto }>(f: (s: AbortSignal) => Promise<T>, arvio: Kaytto): Promise<Kutsu<T>> => {
      let viimeisin = "";
      for (let yritys = 0; yritys <= katto.uusintoja; yritys++) {
        if (!(await varasto.kytkin("uutisajo"))) {
          await varasto.lisaaTapahtuma(pvm, "pysaytys", "Uutisajo pysäytettiin kesken ajon (kytkin pois)");
          return { ok: false, keskeyta: "pysaytetty", virhe: "Uutisajo pysäytettiin kesken ajon (kytkin pois)" };
        }
        if (m.kutsuja >= katto.kutsujaAjossa) {
          await varasto.lisaaTapahtuma(pvm, "pysaytys", "Uutisajo pysähtyi mallikutsujen enimmäismäärään");
          return { ok: false, keskeyta: "kulukatto", virhe: `Mallikutsuja ${m.kutsuja}, enintään ${katto.kutsujaAjossa}` };
        }
        const ylitys = arvio.malli ? kattoYlittyy(arvio) : null;
        if (ylitys) {
          await varasto.lisaaTapahtuma(pvm, "pysaytys", `Uutisajo pysähtyi kulukattoon: ${ylitys}`);
          return { ok: false, keskeyta: "kulukatto", virhe: ylitys };
        }
        m.kutsuja++;
        const ac = new AbortController();
        let ajastin: ReturnType<typeof setTimeout> | undefined;
        const aikaraja = new Promise<never>((_, hylkaa) => {
          ajastin = setTimeout(() => { ac.abort(); hylkaa(new MalliVirhe(`Mallikutsu aikakatkaistiin (${katto.aikakatkaisuMs} ms)`, true, "aikakatkaisu")); }, katto.aikakatkaisuMs);
        });
        try {
          const arvo = await Promise.race([f(ac.signal), aikaraja]);
          m.syote_tokenit += arvo.kaytto.syote_tokenit;
          m.tuotos_tokenit += arvo.kaytto.tuotos_tokenit;
          m.hakuja += arvo.kaytto.hakuja;
          const n = mallinNimi(arvo.kaytto);
          if (n) {
            const x = (m.mallit[n] ??= { kutsuja: 0, syote_tokenit: 0, tuotos_tokenit: 0 });
            x.kutsuja++; x.syote_tokenit += arvo.kaytto.syote_tokenit; x.tuotos_tokenit += arvo.kaytto.tuotos_tokenit;
          }
          return { ok: true, arvo };
        } catch (e) {
          viimeisin = virheteksti(e);
          if (!(e instanceof MalliVirhe && e.uusittava)) break; // ei uusintaa sisältövirheestä
        } finally {
          clearTimeout(ajastin);
        }
      }
      return { ok: false, virhe: viimeisin };
    };

    // ── 5. Ehdokkaat: rajaus → vahvistus → generointi → tarkistus (erikseen) ─────────────────────────────────────────
    const kandidaatit: Record<1 | 2, Vaihto[]> = { 1: [], 2: [] };
    const tarkistusMap = new Map<string, Record<string, unknown>>();
    const alkuperaiset = new Map(paiva.kysymykset.map((k) => [k.nro, k]));
    let mallivirheita = 0, generointeja = 0;
    const hylkaa = async (e: Ehdokas, syy: string, riippumattomia: number, lisa: Partial<{ sisalto: Partial<KysymysSisalto>; tarkistukset: Record<string, unknown> }> = {}) => {
      ehdotuksia++;
      await varasto.lisaaEhdotus({
        ajo_id: ajoId, pvm, nro: e.nro, tila: "hylatty", sisalto: lisa.sisalto ?? { aihe: e.otsikko.slice(0, 60) },
        kansi_muutos: null, lahteet: e.lahteet as AineistonLahde[], riippumattomia, tarkistukset: { ...lisa.tarkistukset, otsikko: e.otsikko, luokka: e.luokka },
        hylkays: syy, yhdistelma: null, pisteet: null,
      });
    };

    const generoitu: Partial<Record<1 | 2, number>> = {};
    // Vahvimmin vahvistettu ja tuorein ensin, jotta ehdokasraja ei hukkaa parasta ehdokasta.
    const jarjestys = [...ehdokkaat].sort((x, y) => (pisteet(y, riippumattomat(y.lahteet), pvm) ?? 0) - (pisteet(x, riippumattomat(x.lahteet), pvm) ?? 0));
    for (const e of jarjestys) {
      if (e.nro !== 1 && e.nro !== 2) continue;
      if (lukitut.includes(e.nro)) { (tiedot.ohitetut as unknown[]).push({ ehdokas: e.id, nro: e.nro, syy: "Kohta on lukittu" }); continue; }
      const rajaus = rajauksenSyy(e);
      if (rajaus) { await hylkaa(e, rajaus, 0); continue; }
      const v = vahvista(e, pvm);
      if (v.syy) { await hylkaa(e, v.syy, v.riippumattomia); continue; }
      // Kulukatto: enintään katto.ehdokkaitaPaikalle generointia per paikka (parhaiten pisteytetty ensin, ks. järjestys yllä).
      if ((generoitu[e.nro] ?? 0) >= katto.ehdokkaitaPaikalle) {
        (tiedot.ohitetut as unknown[]).push({ ehdokas: e.id, nro: e.nro, syy: `Paikalle generoitu jo ${katto.ehdokkaitaPaikalle} ehdokas` });
        continue;
      }
      generoitu[e.nro] = (generoitu[e.nro] ?? 0) + 1;

      const gen = await mallikutsu(
        (s) => malli.generoi(e, { pvm, kansi: paiva.kansi, alkuperainen: alkuperaiset.get(e.nro) ?? null }, s),
        { ...ARVIO_GENEROINTI, malli: malli.generointiMalli ?? malli.nimi },
      );
      if (!gen.ok) {
        if ("keskeyta" in gen) return await lopeta(gen.keskeyta, gen.virhe);
        mallivirheita++;
        await hylkaa(e, `Mallivirhe: ${gen.virhe}`, v.riippumattomia);
        continue;
      }
      generointeja++;
      const valinta = gen.arvo.valinta ?? null;
      const sov = sovellaValinta(e, taydennaSisalto(e.nro, gen.arvo.sisalto), valinta);
      const sisalto = sov.sisalto;
      const t = tarkistaEhdotus({ pvm, ehdokas: e, sisalto, kansi_muutos: gen.arvo.kansi_muutos, edelliset, valinta, ennakkoTanaan: v.ennakkoTanaan });
      if (v.ennakkoTanaan) t.tiedot.ennakko_tanaan = true;
      const tarkistukset: Record<string, unknown> = { ...t.tiedot, otsikko: e.otsikko, luokka: e.luokka, loydetty: e.loydetty ?? null };
      const kansiVirhe = kannenViittausVirhe(paiva.kansi, e.nro, gen.arvo.kansi_muutos);
      const virheet = [...sov.virheet, ...t.virheet, ...(kansiVirhe ? [{ taso: "virhe" as const, koodi: "kansi", teksti: kansiVirhe }] : [])];
      let hylkays = virheet.length ? virheet.map((x) => x.teksti).join("; ") : null;
      if (!hylkays) {
        // Mallitarkistus on oma kutsunsa, eri ohjeella kuin generointi.
        const mt = await mallikutsu((s) => malli.tarkista(e, sisalto, s, valinta), { ...ARVIO_TARKISTUS, malli: malli.tarkistusMalli ?? malli.nimi });
        if (!mt.ok) {
          if ("keskeyta" in mt) return await lopeta(mt.keskeyta, mt.virhe);
          mallivirheita++;
          hylkays = `Mallitarkistus epäonnistui: ${mt.virhe}`;
        } else {
          tarkistukset.malli = mt.arvo.huomiot;
          if (mt.arvo.ajankohtainen) tarkistukset.malli_ajankohtainen = mt.arvo.ajankohtainen;
          if (mt.arvo.kysymys) tarkistukset.malli_kysymys = mt.arvo.kysymys;
          if (!mt.arvo.ok) hylkays = `Mallitarkistus: ${mt.arvo.huomiot.join("; ") || "hylätty"}`;
        }
      }
      const p = pisteet(e, v.riippumattomia, pvm);
      ehdotuksia++;
      const id = await varasto.lisaaEhdotus({
        ajo_id: ajoId, pvm, nro: e.nro, tila: hylkays ? "hylatty" : "ehdotus", sisalto, kansi_muutos: gen.arvo.kansi_muutos,
        lahteet: e.lahteet, riippumattomia: v.riippumattomia, tarkistukset, hylkays, yhdistelma: null, pisteet: p,
      });
      if (!hylkays) { kelvollisia++; tarkistusMap.set(id, tarkistukset); kandidaatit[e.nro].push({ id, sisalto, kansi_muutos: gen.arvo.kansi_muutos, pisteet: p }); }
    }

    // ── 5b. Ohjelmalliset kysymykset (sää, tulos): ei mallikutsuja, deterministinen tarkistus samasta datasta ─────────
    for (const o of a.ohjelmalliset ?? []) {
      if (lukitut.includes(o.nro)) { (tiedot.ohitetut as unknown[]).push({ ohjelmallinen: o.data.tyyppi, nro: o.nro, syy: "Kohta on lukittu" }); continue; }
      const r = muodostaKysymys(o.data, pvm, o.nro, o.haettu);
      if (!r.ok) { (tiedot.ohitetut as unknown[]).push({ ohjelmallinen: o.data.tyyppi, nro: o.nro, syy: r.virhe }); continue; }
      const h = tarkistaOhjelmallinen(o.data, pvm, r.sisalto, o.haettu).filter((x) => x.taso === "virhe");
      const kansiVirhe = kannenViittausVirhe(paiva.kansi, o.nro, null);
      if (kansiVirhe) h.push({ taso: "virhe", koodi: "kansi", teksti: kansiVirhe });
      const hylkays = h.length ? h.map((x) => x.teksti).join("; ") : null;
      const lahteet = r.lahteet as AineistonLahde[];
      ehdotuksia++;
      const id = await varasto.lisaaEhdotus({
        ajo_id: ajoId, pvm, nro: o.nro, tila: hylkays ? "hylatty" : "ehdotus", sisalto: r.sisalto, kansi_muutos: null,
        lahteet, riippumattomia: riippumattomat(lahteet), tarkistukset: { tyyppi: "ohjelmallinen", data: o.data.tyyppi, virheet: h.map((x) => x.teksti) },
        hylkays, yhdistelma: null, pisteet: OHJELMALLISEN_PISTEET,
      });
      if (!hylkays) { kelvollisia++; tarkistusMap.set(id, { tyyppi: "ohjelmallinen", data: o.data.tyyppi }); kandidaatit[o.nro].push({ id, sisalto: r.sisalto, kansi_muutos: null, pisteet: OHJELMALLISEN_PISTEET }); }
    }

    // ── 6. Yhdistelmävalinta (alkuperäinen, vaihto 1, vaihto 2, molemmat) ────────────────────────────────────────────
    const paras = (n: 1 | 2) => [...kandidaatit[n]].sort((x, y) => y.pisteet - x.pisteet)[0];
    const alkuperainen = { kansi: paiva.kansi, kysymykset: paiva.kysymykset as KysymysSisalto[], loppi: paiva.loppi };
    tiedot.alkuperaisen_virheet = painoksenKaikkiVirheet(alkuperainen);
    const valinta = valitseYhdistelma(alkuperainen, { 1: paras(1), 2: paras(2) });
    valittu = valinta.valittu;
    tiedot.yhdistelmat = valinta.arviot;
    tiedot.valittu = valinta.valittu;
    for (const n of [1, 2] as const) for (const k of kandidaatit[n]) {
      const mukana = valinta.vaihdot.some((v) => v.id === k.id);
      const omat = valinta.arviot.filter((x) => x.yhdistelma === (n === 1 ? "vaihto1" : "vaihto2"))[0];
      await varasto.paivitaEhdotus(k.id, {
        // "valittu" = automaatin suositus varjossa. Vienti päivään vaatii silti ihmisen (kt_vie_ehdotus) ja hyväksynnän.
        tila: mukana ? "valittu" : "ehdotus",
        yhdistelma: mukana ? valinta.valittu : null,
        tarkistukset: { ...tarkistusMap.get(k.id), yhdistelma: k.id === paras(n)?.id ? omat : null },
      });
    }

    if (generointeja === 0 && mallivirheita > 0) return await lopeta("epaonnistui", `Kaikki mallikutsut epäonnistuivat (${mallivirheita})`);
    // Onnistunut ajo korvaa aiempien ajojen avoimet ehdotukset (epäonnistunut ajo ei poista aiempia).
    tiedot.vanhennettu = await varasto.vanhennaEhdotukset(pvm, ajoId);
    return await lopeta("valmis", mallivirheita ? `${mallivirheita} mallikutsua epäonnistui` : null);
  } catch (e) {
    // Mikä tahansa odottamaton virhe: ajo päättyy siististi. Päivän rivejä ei ole kosketettu.
    return await lopeta("epaonnistui", `Odottamaton virhe: ${virheteksti(e)}`);
  }
}

// ── Iltavarmistus ───────────────────────────────────────────────────────────────────────────────────────────────────

export type VarmistuksenTulos = { ajoId: string; pvm: string; kunnossa: boolean; puutteet: string[] };

/** Iltavarmistus (RYTMI.varmistus): huomisella pitää olla täydellinen hyväksytty painos (7/7 tarkistettu + julkaistu).
 *  Jos ei ole, kirjataan tapahtuma varapainos_puuttuu (hälytys adminissa). Ei korjaa mitään itse. */
export async function iltavarmistus(a: { varasto: Varasto; kello?: Kello }): Promise<VarmistuksenTulos> {
  const kello = a.kello ?? JARJESTELMAKELLO;
  const alku = kello.nyt();
  const pvm = siirraPvm(helsinginPvm(alku), 1);
  let ajoId: string;
  try {
    ajoId = await a.varasto.aloitaAjo({ pvm, tyyppi: "varmistus", tila: "kaynnissa", aineisto: "elava" });
  } catch (e) {
    if (!(e instanceof SamanaikainenAjo)) throw e;
    const id = await a.varasto.kirjaaAjo({ pvm, tyyppi: "varmistus", tila: "ohitettu", aineisto: "elava", virhe: "Samanaikainen varmistus", hinta_usd: 0 });
    return { ajoId: id, pvm, kunnossa: false, puutteet: ["Samanaikainen varmistus"] };
  }
  const puutteet: string[] = [];
  let tila: "valmis" | "epaonnistui" = "valmis";
  try {
    const p = await a.varasto.haePaiva(pvm);
    if (!p) puutteet.push("Päivää ei ole luotu");
    else {
      if (p.tila !== "julkaistu") puutteet.push("Päivää ei ole hyväksytty");
      const tarkistettu = p.kysymykset.filter((k) => k.tila === "tarkistettu").length;
      if (tarkistettu < 7) puutteet.push(`Tarkistettu ${tarkistettu}/7`);
      if (p.tila === "julkaistu" && !p.painos) puutteet.push("Painostunniste puuttuu");
      puutteet.push(...painoksenKaikkiVirheet({ kansi: p.kansi, kysymykset: p.kysymykset, loppi: p.loppi }));
    }
  } catch (e) {
    tila = "epaonnistui";
    puutteet.push(`Varmistus epäonnistui: ${virheteksti(e)}`);
  }
  if (puutteet.length) await a.varasto.lisaaTapahtuma(pvm, "varapainos_puuttuu", `Huomisen (${pvm}) varapainos ei ole valmis: ${puutteet.join("; ")}`);
  const loppu = kello.nyt();
  await a.varasto.paataAjo(ajoId, {
    tila, paattyi: loppu.toISOString(), kesto_ms: loppu.getTime() - alku.getTime(), malli: null, kutsuja: 0, syote_tokenit: 0,
    tuotos_tokenit: 0, hakuja: 0, hinta_usd: 0, hintatieto_pvm: null, virhe: puutteet.length ? puutteet.join("; ").slice(0, 500) : null,
    tiedot: { puutteet, kunnossa: !puutteet.length },
  });
  return { ajoId, pvm, kunnossa: !puutteet.length, puutteet };
}
