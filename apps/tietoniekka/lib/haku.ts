// Sivuston haku (Heikki 16.11.2026): hakuindeksi palvelimella. Visat (quiz_cards), henkilösivut, kaupunkisivut,
// kokoelmat ja pelimuodot yhdeksi kevyeksi listaksi. Selain hakee sen /api/haku-reitiltä vasta, kun haku avataan
// (CDN-välimuisti tunnin), ja /haku-sivu käyttää samaa listaa palvelimella. Hakumoottori: lib/hakuMoottori.ts.
import { haeHenkiloVisat, visaTaiHenkiloHref } from "@/lib/henkiloVisat";
import { getSupabase } from "@/lib/supabase";
import { getSiteId } from "@/lib/queries";
import { henkiloHref } from "@/lib/henkiloSlug";
import { kaupunkiHref, haeKaupungit } from "@/lib/kaupunkisivu";
import { NAV_COLLECTIONS, navHref } from "@/lib/nav";
import { PELIPERHEET } from "@/lib/peliperheet";
import { SN_HUBI, SN_NIMI } from "@/lib/saaniekka/nimet";
import { COLLECTION_LABEL } from "@/lib/visanKokoelma";
import { KATEGORIAT } from "@/lib/kuvavisat2026";
import { lapsetNakyvissa } from "@/lib/lapset/data";
import type { HakuKohde } from "@/lib/hakuMoottori";

/** Kokoelmien ja pelien lisähakusanat: sanat, joilla ihmiset niitä etsivät, vaikka ne eivät ole nimessä. */
const KOKOELMA_SANAT: Record<string, string> = {
  tv: "tv-sarjat sarjat televisio suoratoisto netflix",
  nostalgia: "muistojen suomi muistot 80-luku 90-luku kasetit markat lapsuus retro",
  urheilu: "urheilulajit ralli golf tennis f1 formula koripallo lentopallo salibandy",
  jaakiekko: "leijonat liiga nhl kiekko",
  jalkapallo: "futis valioliiga mestarien liiga huuhkajat maajoukkueet",
  matkakohteet: "maat pääkaupungit liput matkailu",
  kaupungit: "kunnat paikkakunnat",
  "tunnetut-henkilot": "julkkikset henkilöt",
  kulttuuri: "taide kirjallisuus arkkitehtuuri",
  historia: "sodat talvisota jatkosota presidentit",
  vaalit: "politiikka eduskunta puolueet",
  luonto: "eläimet linnut kasvit",
  tiede: "avaruus keksinnöt tekniikka",
  juhlat: "joulu juhannus pääsiäinen vappu itsenäisyyspäivä",
  lapset: "lasten visat lapsille",
};
const PELI_SANAT: Record<string, string> = {
  "/peli/karttapelit": "kartta karttapeli rajanaapurit kuntaliitos yhdysvallat osavaltiot osavaltionaapurit reittipeli junankuljettaja juna rautatie mikä maa kelikamera karttapassi",
  "/peli/jarjesta": "ikäjärjestys järjestys rakenna rivi aikajana presidentit elokuvat euroviisut tv-sarjat keksinnöt yhtiöt",
  "/peli/tietopelit": "tietopeli tietopulmat löydä yhteys etsi virhe kuka kuuluu joukkoon kaksi totta yksi tarua",
  "/yhdista": "yhdistä parit pari muisti mitali",
  "/peli/alypelit": "älypeli pulma päättely sudoku kahvisudoku sanaetsivä sanasokkelo kerrostalokyttääjä kuka istuu missä",
  "/peli/kuva-ja-aanivisat": "tunnista kuva ääni viikon kuvavisa",
  "/peli/porukalle": "visailta juhlat yhdessä ryhmä joukkueet työporukka",
  "/peli/mika-maa": "maa liput arvaa maa",
  "/saaniekka": "eilen suomessa kylmin lämpimin sää säätila sääpeli lämpötila tuuli lumi sade pakkanen ilmatieteen laitos kartta",
  "/peli/kelikamera": "kelikamera kelikamerapeli tiekamera kuva kunta arvaa tunnista paikka suomi",
  "/peli/kartanlukija": "kartanlukija karttapeli tienviitta mikko suomi kartta kaupungit etäisyys paikka",
  "/peli/tupla-tai-kuitti": "riski tuplaa",
  "/megavisat": "megavisa iso visa",
  "/kokoelma/kuvavisat": "kuvat liput vaakunat",
  "/aanivisa/suomen-linnut": "äänet linnut laulu",
  "/visapaketit": "visailta pubivisa juhlat tulostettava",
  "/peli/vaalipiiriketju": "vaalit kansanedustajat",
  "/kumpi": "kumpi kaksi vaihtoehtoa vertailu tv-sarjat elokuvat jalkapallo politiikka",
  "/peli/junankuljettaja": "juna rautatiet asemat radat kartta",
};
/** Pelimuodot omina hakutuloksinaan. Valikossa on vain viisi perhettä, mutta haku löytää pelin nimellä. */
const HAUN_PELIT: { n: string; h: string; a: string }[] = [
  { n: "Tupla tai kuitti", h: "/peli/tupla-tai-kuitti", a: "Tuplaa pottisi tai ota kuitti" },
  { n: "Mikä maa?", h: "/peli/mika-maa", a: "Tunnista maa vihjeistä ja siluetista" },
  { n: SN_NIMI, h: SN_HUBI, a: "Arvaa kartalta, missä Suomessa oli kylmintä tai tuulisinta" },
  { n: "Vaalipiiriketju", h: "/peli/vaalipiiriketju", a: "Ketjuta kansanedustajat vaalipiireittäin" },
  { n: "Järjestä", h: "/peli/jarjesta", a: "Rakenna rivi kortti kerrallaan: presidentit, elokuvat, keksinnöt ja euroviisut" },
  { n: "Megavisat", h: "/megavisat", a: "Laajat teemavisat yhdellä istumalla" },
  { n: "Kuvavisat", h: "/kokoelma/kuvavisat", a: "Tunnista kuvista maiden liput, maakuntien vaakunat, eläimiä, lintuja ja monta muuta aihetta" },
  { n: "Äänivisat", h: "/aanivisa/suomen-linnut", a: "Tunnista lintu laulusta" },
  { n: "Visapaketit", h: "/visapaketit", a: "Valmis tietovisa juhliin, kerhon tapahtumaan tai pubiporukalle" },
  { n: "Kumpi?", h: "/kumpi", a: "Kaksi vaihtoehtoa, vain toinen on oikein" },
  { n: "Yhdistä", h: "/yhdista", a: "Yhdistä parit ja kerää mitalit" },
  { n: "Junankuljettaja", h: "/peli/junankuljettaja", a: "Järjestä asemat radan varrelle lähdöstä määränpäähän" },
];
/** Pelit, joilla ei ole omaa pelimuodon sivua. */
const LISAPELIT: HakuKohde[] = [
  { t: "p", n: "Kahvisudoku", h: "/peli/alypelit/kahvisudoku", a: "sudoku numerot päivän pulma" },
  { t: "p", n: "Sanaetsivä", h: "/peli/alypelit/sanaetsiva", a: "sanapeli viisi kirjainta päivän sana" },
  { t: "p", n: "Kerrostalokyttääjä", h: "/peli/alypelit/kerrostalokyttaaja", a: "talot naapurit päättely" },
  { t: "p", n: "Sanasokkelo", h: "/peli/alypelit/sanasokkelo", a: "yhdyssanat sanapeli" },
  { t: "p", n: "Kartanlukija", h: "/peli/kartanlukija", a: "kartta kilometrit etäisyys" },
  { t: "p", n: "Rajanaapurit", h: "/peli/rajanaapurit", a: "valtiot kartta naapurit" },
  { t: "p", n: "Kuntaliitos", h: "/peli/kuntaliitos", a: "kunnat kartta" },
  { t: "p", n: "Ikäjärjestys", h: "/peli/jarjesta/tunnetut-suomalaiset", a: "kuka on vanhin järjestä" },
];

type Kortti = {
  id: string; slug: string | null; custom_slug: string | null; title: string; display_title: string | null;
  collection: string | null; category: string | null; game_mode: string | null; tags: string[] | null;
  target_age: string | null; play_count: number | null; paikkakunnat: string[] | null;
};

export async function haeHakuindeksi(): Promise<HakuKohde[]> {
  const hv = await haeHenkiloVisat();
  const sb = getSupabase();
  const siteId = await getSiteId();
  const kohteet: HakuKohde[] = [];
  if (sb && siteId) {
    /* eslint-disable @typescript-eslint/no-explicit-any */
    const db = sb as any;
    const [kortit, henkilot] = await Promise.all([
      db.from("quiz_cards").select("id, slug, custom_slug, title, display_title, collection, category, game_mode, tags, target_age, play_count, paikkakunnat"),
      db.from("celebrities").select("name, nickname, role").eq("site_id", siteId),
    ]);
    const lapset = lapsetNakyvissa();
    for (const k of (kortit.data ?? []) as Kortti[]) {
      const lasten = k.target_age === "4-7" || k.target_age === "8-12";
      if (lasten && !lapset) continue;
      const nimi = (k.display_title || k.title).trim();
      const lisa = [
        k.display_title && k.title !== k.display_title ? k.title : "",
        k.collection ? COLLECTION_LABEL[k.collection] ?? "" : "",
        k.category ?? "",
        (k.tags ?? []).join(" "),
        (k.paikkakunnat ?? []).join(" "),
        k.game_mode === "mega" ? "megavisa" : "",
        lasten ? "lapset lasten" : "",
      ].filter(Boolean).join(" ");
      const kokoelma = k.game_mode === "mega" ? "Megavisa" : lasten ? "Lasten visat" : k.collection ? COLLECTION_LABEL[k.collection] : undefined;
      kohteet.push({ t: "v", n: nimi, h: visaTaiHenkiloHref(k, hv), a: lisa || undefined, s: k.play_count ?? 0, c: kokoelma });
    }
    for (const h of (henkilot.data ?? []) as { name: string; nickname: string | null; role: string | null }[]) {
      kohteet.push({ t: "h", n: h.name, h: henkiloHref(h.name), a: [h.nickname, h.role].filter(Boolean).join(" ") || undefined });
    }
  }
  for (const k of await haeKaupungit()) {
    if (!k.julkaistu) continue;
    kohteet.push({ t: "k", n: k.nimi, h: kaupunkiHref(k.slug), a: [k.asukasnimitys, "kaupunki"].filter(Boolean).join(" ") });
  }
  for (const c of NAV_COLLECTIONS) {
    if (c.slug === "lapset" && !lapsetNakyvissa()) continue;
    kohteet.push({ t: "c", n: c.label, h: navHref(c), a: KOKOELMA_SANAT[c.slug] });
  }
  for (const p of PELIPERHEET) kohteet.push({ t: "p", n: p.nimi, h: p.href, a: [PELI_SANAT[p.href], p.rivi].filter(Boolean).join(" ") });
  for (const p of HAUN_PELIT) kohteet.push({ t: "p", n: p.n, h: p.h, a: [PELI_SANAT[p.h], p.a].filter(Boolean).join(" ") });
  kohteet.push(...LISAPELIT);
  for (const k of KATEGORIAT) kohteet.push({ t: "p", n: `Kuvavisa: ${k.otsikko}`, h: `/kuvavisa/${k.type}`, a: "kuvavisa kuvat" });
  return kohteet;
}
