// KELIKAMERA — kuvanhaku (brief kohta "Kuvat: päivittäinen ajo"; tahti ti ja to, Heikki 14.12.2026). Palvelimella (cron / esikatselu).
//   1. Seuraavan julkaisupäivän rivi kelikamera_paivat, tai arvonta: ei samaa maakuntaa kuin edellisessä; TOISTOVALI pv toistoväli.
//   2. Kuva Digitrafficin 24 tunnin kuvahistoriasta mahdollisimman läheltä klo 12.30 (Helsinki). Ajo kuvaa joka päivä seuraavaa
//      julkaisua: ensimmäinen kelvollinen kuva talteen, myöhemmän päivän kuva korvaa sen vain, jos se on selvästi terävämpi
//      (sumu ja lumisade pehmentävät). Varajärjestys (4) käytetään vasta julkaisua edeltävänä päivänä.
//   3. Laatu: aseman tila ei vikatila, kuva ≥ 25 kt, kirkkaus ja terävyys yli kynnysten (sumu, pimeä, rikki).
//   4. Varajärjestys: varakuvakulma → teemapäivänä vaihtoehtoinen kohde (24.12. Napapiiri) / muuten vaihto seuraavan
//      kalenterin B-päivän kanssa → kohteen viimeisin tallennettu kuva + huomio.
//   5. Ylin 6,5 % rajataan pois (kameran nimi), 1280 px JPEG + 288 × 216 rivikuva Storageen (bucket kelikamera).
// Digitraffic-kutsut: otsake Digitraffic-User, enintään KUVIA_MAX kuvaa ajoa kohden (429-raja kuratoinnissa ~400 kuvaa).

import sharp from "sharp";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import aineisto from "./kunnat.json";
import { edellinenJulkaisu, siirraPaivaa } from "./kelikamera";

const OTSAKE = { "Digitraffic-User": "Tietoniekka/1.0", "Accept-Encoding": "gzip" };
const KUVIA_MAX = 6;
const RAJAUS = 0.065;
const TOISTOVALI = 120;
/** Myöhemmän päivän kuva korvaa tallennetun, kun sen terävyys on vähintään näin moninkertainen. */
const PAREMPI = 1.15;
/** Teemapäivien vaihtoehtoiset kohteet kuvakulman jälkeen (24.12. Napapiirin kaksi näkymää, sitten Santa Claus). Varakohteita ei arvota. */
const TEEMAN_VARA: Record<string, string[]> = { C1452602: ["C1456801"] };
/** Aseman tilat, joissa kamera on kunnossa (muut = vikailmoitus tai korjaus kesken). null = ei ilmoituksia. */
const TILA_OK = new Set([null, "OK", "REPAIR_MAINTENANCE_DONE", "OK_FAULT_DOUBT_CANCELLED"]);

/** Laatukynnykset (kalibroitu 11.12.2026 kaamoskuvista, ks. scripts/kelikamera-laatu.ts). */
//   Olavinlinna usvassa terävyys 9, sumuinen Ylläs 10, Kolarin sumu hajonta 13 (hylätään), Lohjan lumen peittämä linssi
//   kirkkaus 176 + terävyys 12 (hylätään yhdistelmäsäännöllä).
export const KYNNYS = { kokoKt: 25, keskiMin: 45, keskiMax: 235, hajontaMin: 18, teravyysMin: 8, linssiKeski: 168, linssiTeravyys: 20 };

/** Peitettävät alueet rajatussa 1280 × 673 -kuvassa (x, y, leveys, korkeus): kuvaan poltetut paikannimet ja viitat, joissa
 *  lukee vastaus. Löydetty käymällä kaikki 74 kuvakulmaa läpi 11.12.2026. Pikselöidään kuten Fintrafficin omat peitot. */
const PEITOT: Record<string, [number, number, number, number][]> = {
  C0257002: [[990, 565, 260, 85]], // "Tie 180 Parainen Nauvo"
  C1261101: [[1025, 590, 255, 75]], // "st816 Hailuoto"
  C0355201: [[0, 0, 560, 40]], // kameranimen toinen rivi (Tammimäki) jää rajauksen alle
  C0254100: [[1090, 105, 160, 235]], // viitta Helsinki / Tammisaari / Salo
  C0450203: [[450, 190, 110, 70]], // viitta Tampere / Hämeenlinna
  // Heikin kamerat 12.12.: vihjaavat viitat jäävät näkyviin (Kouvola 78, Joensuu / Imatra / Joutseno).
  C0350504: [[1042, 130, 42, 50]], // viitta Ristiina
  C0456800: [[590, 122, 56, 20], [662, 114, 56, 38]], // Tampere-talo; Keskusta / Särkänniemi
  C0161500: [[1134, 4, 70, 60]], // Mäkkylä / Lintuvaara
  // Kamerat 14.12.: Helsinki, Hovila, Enonkoski, Forssa, Hanko jäävät näkyviin.
  C0252001: [[1000, 2, 48, 30]], // seinäteksti "Turun Konekeskus"
  C0358405: [[164, 277, 94, 36]], // viitan Kotka-rivi
};

type Kohde = { kohde: string; asema: string; ryhma: "A" | "B"; vastaus_kunta: string; varakuvakulma: string | null; aktiivinen: boolean };
type Paiva = { pvm: string; kohde: string; kiinnitetty: boolean; teema: string | null; kuva_polku: string | null; kuvattu: string | null; paivitetty?: string };
export type Laatu = { ok: boolean; syy: string | null; kt: number; keski: number; hajonta: number; teravyys: number };
type Ehdokas = { kuvakulma: string; aika: string; url: string };
export type Tulos = { pvm: string; kohde: string | null; kuvakulma?: string; kuvattu?: string; polku?: string; huomio?: string; ohitettu?: string; virhe?: string; laatu?: Laatu[] };

const MAAKUNTA = new Map((aineisto as { kunnat: { n: string; m: string }[] }).kunnat.map((k) => [k.n, k.m]));
const lisaa = siirraPaivaa;
/** Kameran omat kynnykset: Puijon torni kuvataan 4,3 km:n päästä taivasta vasten, joten kuva on aina vaalea ja pehmeä
 *  (kirkas sää 13.12.: kirkkaus 212, terävyys 5,9). Sumussa torni katoaa ja hajonta putoaa. */
const OMAT_KYNNYKSET: Record<string, Partial<typeof KYNNYS>> = { C0855706: { hajontaMin: 30, teravyysMin: 4.5, linssiTeravyys: 0 } };

/** Klo 12.30 Helsingin aikaa päivää ennen pelipäivää, UTC-hetkenä (talvi UTC+2, kesä UTC+3). */
export function kuvaushetki(pvm: string): number {
  const eilen = lisaa(pvm, -1);
  for (const siirto of [2, 3]) {
    const t = Date.parse(`${eilen}T${String(12 - siirto).padStart(2, "0")}:30:00Z`);
    const tunti = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Helsinki", hour: "2-digit", hourCycle: "h23" }).format(t);
    if (tunti === "12") return t;
  }
  return Date.parse(`${eilen}T10:30:00Z`);
}

export function palveluAsiakas(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const avain = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return url && avain ? createClient(url, avain, { auth: { persistSession: false } }) : null;
}

/** Tallennetun kuvan osoite (julkinen bucket). */
const kuvaOsoite = (polku: string) => `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/kelikamera/${polku}`;

// ── Digitraffic ───────────────────────────────────────
async function asemanTila(asema: string): Promise<{ ok: boolean; syy: string | null }> {
  const r = await fetch(`https://tie.digitraffic.fi/api/weathercam/v1/stations/${asema}`, { headers: OTSAKE, cache: "no-store" });
  if (!r.ok) return { ok: false, syy: `asema ${r.status}` };
  const p = ((await r.json()) as { properties: { state: string | null; collectionStatus: string } }).properties;
  if (p.collectionStatus !== "GATHERING") return { ok: false, syy: `kerays ${p.collectionStatus}` };
  return TILA_OK.has(p.state) ? { ok: true, syy: null } : { ok: false, syy: `vikatila ${p.state}` };
}

/** Kuvakulman historiasta kuvaushetkeä lähimmät versiot (±75 min) läheisyysjärjestyksessä. Jos hetki on tulevaisuudessa
 *  (käsiajo esikatselussa), tuorein kuva. */
async function ehdokkaat(asema: string, kuvakulma: string, hetki: number, laaja = false): Promise<Ehdokas[]> {
  const r = await fetch(`https://tie.digitraffic.fi/api/weathercam/v1/stations/${asema}/history`, { headers: OTSAKE, cache: "no-store" });
  if (!r.ok) return [];
  const d = (await r.json()) as { presets?: { id: string; history: { lastModified: string; imageUrl: string }[] }[] };
  const h = d.presets?.find((p) => p.id === kuvakulma)?.history ?? [];
  const tulevaisuus = hetki > Date.now();
  return h
    .map((x) => ({ kuvakulma, aika: x.lastModified, url: x.imageUrl, ero: Math.abs(Date.parse(x.lastModified) - hetki) }))
    .filter((x) => tulevaisuus || laaja || x.ero <= 75 * 60_000)
    .sort((a, b) => (tulevaisuus ? Date.parse(b.aika) - Date.parse(a.aika) : a.ero - b.ero))
    .map(({ kuvakulma: k, aika, url }) => ({ kuvakulma: k, aika, url }));
}

/** Laatu: koko, keskikirkkaus (pimeä / ylivalottunut), hajonta ja terävyys (Laplace-suodatuksen hajonta: sumu ja
 *  huurteinen linssi ovat pehmeitä). Yökuvan valopisteet nostavat hajontaa, joten pelkkä hajonta ei riitä (11.12.2026). */
export async function laatu(kuva: Buffer, kuvakulma?: string): Promise<Laatu> {
  const K = { ...KYNNYS, ...(kuvakulma ? OMAT_KYNNYKSET[kuvakulma] : undefined) };
  const kt = Math.round(kuva.length / 1024);
  const m = await sharp(kuva).metadata();
  const w = m.width ?? 1280, h = m.height ?? 720;
  // Kameranimi ja alareunan 10 % (usein konepelti tai tienpinta) eivät kerro näkyvyydestä.
  // Raakapikselit 640 px leveänä harmaasävynä; tilastot lasketaan itse (sharpin stats() ohittaa putken suodattimet).
  const { data: px, info } = await sharp(kuva)
    .extract({ left: 0, top: Math.ceil(h * RAJAUS), width: w, height: Math.floor(h * 0.835) })
    .resize(640).greyscale().raw().toBuffer({ resolveWithObject: true });
  const W = info.width, H = info.height, n = W * H;
  let summa = 0, nelio = 0;
  for (let i = 0; i < n; i++) { summa += px[i]; nelio += px[i] * px[i]; }
  const ka = summa / n;
  // Laplace-suodatuksen hajonta: reunojen määrä. Sumu, huurre ja lumisade pehmentävät kuvan.
  let ls = 0, ln = 0, lc = 0;
  for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
    const i = y * W + x;
    const v = px[i - 1] + px[i + 1] + px[i - W] + px[i + W] - 4 * px[i];
    ls += v; ln += v * v; lc++;
  }
  const keski = +ka.toFixed(1);
  const hajonta = +Math.sqrt(Math.max(0, nelio / n - ka * ka)).toFixed(1);
  const teravyys = +Math.sqrt(Math.max(0, ln / lc - (ls / lc) ** 2)).toFixed(2);
  const syy =
    kt < K.kokoKt ? "liian pieni tiedosto" :
    keski < K.keskiMin ? "liian pimeä" :
    keski > K.keskiMax ? "ylivalottunut" :
    hajonta < K.hajontaMin ? "tasainen (sumu)" :
    teravyys < K.teravyysMin ? "epäterävä (sumu tai huurre)" :
    keski > K.linssiKeski && teravyys < K.linssiTeravyys ? "lunta tai vettä linssissä" : null;
  return { ok: !syy, syy, kt, keski, hajonta, teravyys };
}

async function haeKuva(url: string): Promise<Buffer | null> {
  const r = await fetch(url, { headers: { "Digitraffic-User": OTSAKE["Digitraffic-User"] }, cache: "no-store" });
  return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
}

/** Kohteen peitot rajattuun kuvaan (pikselöinti). */
export async function peita(rajattu: Buffer, kohde?: string): Promise<Buffer> {
  const peitot = (kohde && PEITOT[kohde]) || [];
  if (!peitot.length) return rajattu;
  const kork = (await sharp(rajattu).metadata()).height ?? 673;
  const palat = await Promise.all(peitot.map(async ([x, y, pl, pk]) => {
    const left = Math.max(0, x), top = Math.max(0, y);
    const width = Math.min(pl, 1280 - left), height = Math.min(pk, kork - top);
    // Kaksi vaihetta: sharp käyttää ketjussa vain viimeistä resizeä.
    const pieni = await sharp(rajattu).extract({ left, top, width, height })
      .resize(Math.max(1, Math.round(width / 18)), Math.max(1, Math.round(height / 18)), { kernel: "cubic" }).toBuffer();
    const pala = await sharp(pieni).resize(width, height, { kernel: "nearest" }).toBuffer();
    return { input: pala, left, top };
  }));
  return sharp(rajattu).composite(palat).toBuffer();
}

/** Rajaus ja koot: ylin 6,5 % pois (poltettu kameranimi), kohteen peitot, 1280 px leveä pelikuva ja 288 × 216 rivikuva. */
export async function valmista(kuva: Buffer, kohde?: string): Promise<{ iso: Buffer; rivi: Buffer }> {
  const m = await sharp(kuva).metadata();
  const w = m.width ?? 1280, h = m.height ?? 720;
  const yla = Math.ceil(h * RAJAUS);
  let rajattu = await sharp(kuva).extract({ left: 0, top: yla, width: w, height: h - yla }).resize({ width: 1280 }).toBuffer();
  rajattu = await peita(rajattu, kohde);
  const [iso, rivi] = await Promise.all([
    sharp(rajattu).jpeg({ quality: 82, mozjpeg: true }).toBuffer(),
    sharp(rajattu).resize({ width: 288, height: 216, fit: "cover" }).jpeg({ quality: 78, mozjpeg: true }).toBuffer(),
  ]);
  return { iso, rivi };
}

// ── Päivän kohde ──────────────────────────────────────
/** Arvonta kalenterin ulkopuolella. Vain aktiiviset kamerat = hyvät kuvat (Heikki 14.12.). Siemen = päivä, joten sama ajo
 *  antaa saman tuloksen. */
async function arvo(sb: SupabaseClient, pvm: string): Promise<string | null> {
  const [{ data: kohteet }, { data: lahella }] = await Promise.all([
    sb.from("kelikamera_kohteet").select("kohde, ryhma, vastaus_kunta, aktiivinen").eq("aktiivinen", true),
    sb.from("kelikamera_paivat").select("pvm, kohde").gte("pvm", lisaa(pvm, -TOISTOVALI)).lte("pvm", lisaa(pvm, TOISTOVALI)),
  ]);
  const ks = ((kohteet ?? []) as Kohde[]).filter((k) => !Object.values(TEEMAN_VARA).flat().includes(k.kohde));
  const kaytetyt = new Set(((lahella ?? []) as Paiva[]).map((p) => p.kohde));
  const edellinen = ((lahella ?? []) as Paiva[]).find((p) => p.pvm === edellinenJulkaisu(pvm));
  const edellisenMk = edellinen && MAAKUNTA.get(ks.find((k) => k.kohde === edellinen.kohde)?.vastaus_kunta ?? "");
  const eriMaakunta = ks.filter((k) => MAAKUNTA.get(k.vastaus_kunta) !== edellisenMk);
  const uudet = eriMaakunta.filter((k) => !kaytetyt.has(k.kohde));
  const joukko = uudet.length ? uudet : eriMaakunta;
  if (!joukko.length) return null;
  let h = 2166136261;
  for (const c of `kelikamera-${pvm}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return joukko.sort((a, b) => a.kohde.localeCompare(b.kohde))[(h >>> 0) % joukko.length].kohde;
}

/** Onko kuva otettu edellisen julkaisun jälkeen? Esikatselun käsiajot ennen sitä korvataan oikealla ajolla. */
const kuvattuAjallaan = (p: Pick<Paiva, "pvm" | "kuva_polku" | "kuvattu">) =>
  !!p.kuva_polku && !!p.kuvattu && Date.parse(p.kuvattu) >= Date.parse(`${edellinenJulkaisu(p.pvm)}T09:00:00Z`);

/** Kuvaa julkaisupäivän pvm kuvan.
 *  hetki = tavoiteltu kuvaushetki; oletus klo 12.30 julkaisua edeltävänä päivänä.
 *  viimeinen = julkaisua edeltävä ajo: varakamerat, vaihto ja vanha kuva käytössä. Muulloin epäonnistunut kuva odottaa seuraavaa päivää.
 *  pakota = kuvaa uudelleen (esikatselu); vika = kuvakulmat, joiden tila pakotetaan vikatilaksi (testi). */
export async function kuvaaPaiva(sb: SupabaseClient, pvm: string, o: { pakota?: boolean; vika?: string[]; arvo?: boolean; myohassa?: boolean; hetki?: number; viimeinen?: boolean } = {}): Promise<Tulos> {
  const hetki = o.hetki ?? kuvaushetki(pvm);
  const viimeinen = o.viimeinen ?? true;
  const { data: rivi } = await sb.from("kelikamera_paivat").select("pvm, kohde, kiinnitetty, teema, kuva_polku, kuvattu, paivitetty").eq("pvm", pvm).maybeSingle();
  let paiva = rivi as Paiva | null;
  const tallessa = !!paiva && kuvattuAjallaan(paiva) && !o.pakota;
  // Tämän päivän ajo on jo tehty, tai kuva on otettu tältä päivältä (avoin osoite ei kuluta Digitrafficin kiintiötä).
  if (paiva && tallessa && (o.myohassa || Date.parse(paiva.kuvattu!) >= hetki - 75 * 60_000 || Date.parse(paiva.paivitetty!) >= Math.min(hetki - 5 * 60_000, Date.now() - 20 * 60_000))) {
    return { pvm, kohde: paiva.kohde, ohitettu: "kuva on jo otettu" };
  }
  if (!paiva && o.arvo === false) return { pvm, kohde: null, ohitettu: "ei päivän riviä" };
  if (!paiva) {
    const kohde = await arvo(sb, pvm);
    if (!kohde) return { pvm, kohde: null, virhe: "ei arvottavia kohteita" };
    const { data, error } = await sb.from("kelikamera_paivat").insert({ pvm, kohde, kiinnitetty: false }).select().single();
    if (error) return { pvm, kohde, virhe: error.message };
    paiva = data as Paiva;
  }

  const { data: kaikki } = await sb.from("kelikamera_kohteet").select("kohde, asema, ryhma, vastaus_kunta, varakuvakulma, aktiivinen");
  const kohteet = new Map(((kaikki ?? []) as Kohde[]).map((k) => [k.kohde, k]));
  const laadut: Laatu[] = [];
  let haettu = 0;
  const huomiot: string[] = [];

  /** Yrittää kohteen kuvakulmia (oma, vara). Palauttaa ensimmäisen laadukkaan kuvan. */
  const yrita = async (kohde: string, vainOma = false): Promise<{ kuva: Buffer; e: Ehdokas } | null> => {
    const k = kohteet.get(kohde);
    if (!k) return null;
    for (const kulma of [k.kohde, vainOma ? null : k.varakuvakulma].filter((x): x is string => !!x)) {
      const asema = kulma.slice(0, 6);
      const tila = o.vika?.includes(kulma) ? { ok: false, syy: "vikatila (testi)" } : await asemanTila(asema);
      if (!tila.ok) {
        huomiot.push(`${kulma}: ${tila.syy}`);
        continue;
      }
      for (const e of (await ehdokkaat(asema, kulma, hetki, o.myohassa)).slice(0, 2)) {
        if (haettu >= KUVIA_MAX) return null;
        haettu++;
        const kuva = await haeKuva(e.url);
        if (!kuva) continue;
        const l = await laatu(kuva, kulma);
        laadut.push(l);
        if (l.ok) return { kuva, e };
        huomiot.push(`${kulma} ${e.aika.slice(11, 16)}: ${l.syy}`);
      }
    }
    return null;
  };

  let kohde = paiva.kohde;
  let saatu = await yrita(kohde, tallessa || !viimeinen);
  if (tallessa) {
    // Kuva on jo: uusi korvaa sen vain, jos se on selvästi terävämpi. Vertailu valmiista kuvista samalla mittarilla.
    const vanha = saatu && (await haeKuva(kuvaOsoite(paiva.kuva_polku!)));
    const [uusiL, vanhaL] = saatu && vanha ? await Promise.all([valmista(saatu.kuva, saatu.e.kuvakulma).then((v) => laatu(v.iso)), laatu(vanha)]) : [null, null];
    if (!uusiL || !vanhaL || uusiL.teravyys < vanhaL.teravyys * PAREMPI) {
      await sb.from("kelikamera_paivat").update({ paivitetty: new Date().toISOString() }).eq("pvm", pvm);
      return { pvm, kohde, ohitettu: `aiempi kuva jää (terävyys ${vanhaL?.teravyys ?? "-"}, uusi ${uusiL?.teravyys ?? "ei kelpaa"})`, laatu: laadut };
    }
    huomiot.push(`parempi kuva (${vanhaL.teravyys} → ${uusiL.teravyys})`);
  } else if (!saatu && !viimeinen) {
    const huomio = `ei vielä kuvaa: ${huomiot.join("; ")}`.slice(0, 900);
    await sb.from("kelikamera_paivat").update({ huomio, paivitetty: new Date().toISOString() }).eq("pvm", pvm);
    return { pvm, kohde, huomio, laatu: laadut };
  } else if (!saatu && paiva.teema) {
    for (const vara of TEEMAN_VARA[kohde] ?? []) {
      saatu = await yrita(vara);
      if (saatu) {
        huomiot.push(`teemapäivän vara ${vara}`);
        kohde = vara;
        break;
      }
    }
  } else if (!saatu) {
    // Vaihto seuraavan kalenterin B-päivän kanssa (brief): seuraava julkaisu saa B-kameran, tämä kamera siirtyy sen päivälle.
    const { data: tulevat } = await sb.from("kelikamera_paivat").select("pvm, kohde, teema, kuva_polku, kuvattu").gt("pvm", pvm).is("teema", null).order("pvm").limit(14);
    const b = ((tulevat ?? []) as Paiva[]).find((p) => kohteet.get(p.kohde)?.ryhma === "B" && !kuvattuAjallaan(p) && p.kohde !== kohde);
    if (b) {
      saatu = await yrita(b.kohde);
      if (saatu) {
        await sb.from("kelikamera_paivat").update({ kohde, kuva_polku: null, kuvattu: null, kuvakulma: null, paivitetty: new Date().toISOString() }).eq("pvm", b.pvm);
        huomiot.push(`vaihdettu päivän ${b.pvm} kanssa`);
        kohde = b.kohde;
      }
    }
  }

  if (!saatu) {
    // Viimeinen keino: kohteen viimeisin tallennettu kuva.
    const { data: vanha } = await sb.from("kelikamera_paivat").select("pvm, kuva_polku, kuvattu").eq("kohde", kohde).lt("pvm", pvm).not("kuva_polku", "is", null).order("pvm", { ascending: false }).limit(1).maybeSingle();
    const v = vanha as Pick<Paiva, "pvm" | "kuva_polku" | "kuvattu"> | null;
    const huomio = `VAROITUS: ei kelvollista kuvaa (${huomiot.join("; ")})${v ? `, käytetty päivän ${v.pvm} kuvaa` : ""}`.slice(0, 900);
    await sb.from("kelikamera_paivat").update({ kohde, huomio, ...(v ? { kuva_polku: v.kuva_polku, kuvattu: v.kuvattu } : {}), paivitetty: new Date().toISOString() }).eq("pvm", pvm);
    return { pvm, kohde, huomio, laatu: laadut, ...(v ? { polku: v.kuva_polku! } : { virhe: "ei kuvaa" }) };
  }

  const { iso, rivi: pieni } = await valmista(saatu.kuva, saatu.e.kuvakulma);
  const tunniste = crypto.randomUUID().replace(/-/g, "").slice(0, 10);
  const polku = `${pvm}-${tunniste}.jpg`;
  const ylos = await Promise.all([
    sb.storage.from("kelikamera").upload(polku, iso, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false }),
    sb.storage.from("kelikamera").upload(polku.replace(".jpg", "-rivi.jpg"), pieni, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false }),
  ]);
  const virhe = ylos.find((u) => u.error)?.error;
  if (virhe) return { pvm, kohde, virhe: `tallennus: ${virhe.message}`, laatu: laadut };
  const huomio = huomiot.length ? huomiot.join("; ").slice(0, 900) : null;
  const { error } = await sb.from("kelikamera_paivat").update({
    kohde, kuva_polku: polku, kuvattu: saatu.e.aika, kuvakulma: saatu.e.kuvakulma, huomio, paivitetty: new Date().toISOString(),
  }).eq("pvm", pvm);
  if (error) return { pvm, kohde, virhe: error.message };
  return { pvm, kohde, kuvakulma: saatu.e.kuvakulma, kuvattu: saatu.e.aika, polku, ...(huomio ? { huomio } : {}), laatu: laadut };
}
