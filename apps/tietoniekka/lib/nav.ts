// TIETONIEKKA 2.0 — NAVIGAATION KOKOONPANO (CD:n Navigaatiokonsepti, lukittu 17.8.2026).
// Yksi lähde valikoille, mobiilin Selaa-paneelille ja /kokoelmat-indeksille.
// HUOM: Liput EI ole tässä listassa (Heikki 17.8.: lippuvisat ovat osa Kuvavisoja,
// joiden navigaatio kulkee Pelimuodot-valikon kautta). Visamäärät tulevat AINA
// kannasta (layout laskee quiz_cards-näkymästä) — ei kovakoodattuja lukuja.
import { SN_HUBI, SN_NIMI } from "@/lib/saaniekka/nimet";
import { EUROVIISUT_JULKAISTU } from "./euroviisutJulkaisu";
import { nostalgiaValikossa } from "./nostalgiaJulkaisu";
import { alypelitNakyvissa } from "./alypelit/pelit";
// Järjestys (Heikki 31.10.2026): kokoelmat ja pelimuodot aakkosjärjestyksessä (suomen lajittelu, aakkosin()) kaikissa
// valikoissa, mobiilipaneelissa, /kokoelmat-sivulla ja alatunnisteessa — listojen kirjoitusjärjestyksellä ei ole väliä.

export type NavCollection = {
  slug: string;   // quiz_cards.collection-arvo JA hub-URL:n segmentti
  label: string;  // näkyvä nimi (matkakohteet → "Maantieto", lukittu 15.8.2026)
  color: string;  // tunnusväri — valikossa vain 9px pisteenä ja hover-reunuksena
  /** Oma osoite, jos kokoelma ei ole /kokoelma/<slug> (Lasten visat → /lapset) */
  href?: string;
};

/** Suomen aakkosjärjestys nimen mukaan (Ä ja Ö lopussa). */
export const aakkosin = <T extends { label: string }>(lista: T[]): T[] => [...lista].sort((a, b) => a.label.localeCompare(b.label, "fi"));

/** Euroviisut (28.11.2026; julkaistu 8.12.2026, Heikki): valikoissa, mobiilipaneelissa, alatunnisteessa, haussa ja
 *  /kokoelmat-sivulla julkaisukytkimen mukaan (lib/euroviisutJulkaisu.ts). Ei etusivun nostoa ennen UMK:ta (Heikki).
 *  Vain Kokoelmat-puolella, EI NAV_MODESissa (Heikki 9.12.2026): kokoelma ei ole pelimuoto, vaikka sen hubissa on pelejä. */
const NAV_EUROVIISUT: NavCollection = { slug: "euroviisut", label: "Euroviisut", color: "#FB7185" };

/** Nostalgia (Heikki 9.12.2026): Kokoelmat-puolella julkaisukytkimen mukaan, esikatselussa aina (lib/nostalgiaJulkaisu.ts). */
const NAV_NOSTALGIA: NavCollection = { slug: "nostalgia", label: "Nostalgia", color: "#F0A24B" };

export const NAV_COLLECTIONS: NavCollection[] = aakkosin([
  ...(EUROVIISUT_JULKAISTU ? [NAV_EUROVIISUT] : []),
  ...(nostalgiaValikossa ? [NAV_NOSTALGIA] : []),
  { slug: "tv", label: "TV ja suoratoisto", color: "#FF3D9E" },
  { slug: "urheilu", label: "Urheilu", color: "#B6FF3C" },
  /* Jääkiekko ja Jalkapallo (Heikki 25.8.2026): omat teemakokoelmat, jotka
     nostetaan navigaatioon omina kohtinaan heti Urheilun perään, vaikka
     niiden visat ovat kannassa urheilu-kokoelmaa — /kokoelmat-sivu
     laskee näiden visamäärät teemasivujen visalistoista (ei collectionista). */
  { slug: "jaakiekko", label: "Jääkiekko", color: "#4FD1F5" },
  { slug: "jalkapallo", label: "Jalkapallo", color: "#35D6A0" },
  { slug: "elokuvat", label: "Elokuvat", color: "#FF5C3D" },
  { slug: "musiikki", label: "Musiikki", color: "#A855F7" },
  { slug: "matkakohteet", label: "Maantieto", color: "#46D6C8" },
  /* Suomen kaupungit (Heikki 28.8.2026): oma teemakokoelma matkapassi-
     konseptilla, vaikka visat ovat kannassa yleistieto-kokoelmaa — sama
     nosto-periaate kuin Jääkiekko/Jalkapallo. Visamäärä lasketaan
     lib/kaupungit.ts:n omasta 20 kaupungin slugilistasta (ks. kokoelmat/page.tsx). */
  { slug: "kaupungit", label: "Suomen kaupungit", color: "#E8A320" },
  { slug: "tunnetut-henkilot", label: "Tähdet ja legendat", color: "#C9A96A" },
  { slug: "kulttuuri", label: "Kulttuuri", color: "#E8A320" },
  { slug: "historia", label: "Historia", color: "#E8A320" },
  /* Vaalit ja politiikka (Heikki 5.10.2026): eduskunta, vaalipiirit, poliitikot. Omat visat category=
     'politiikka', lisäksi ristiinlistatut historiavisat (lib/vaalit/data.ts). */
  { slug: "vaalit", label: "Vaalit ja politiikka", color: "#B4A5FF" },
  { slug: "luonto", label: "Luonto", color: "#3FBF7F" },
  /* Tiede ja teknologia (Heikki 20.9.2026): oma teemakokoelma, jonka visat ovat
     kannassa yleistieto-kokoelmaa category='tiede-teknologia' — sama
     nosto-periaate kuin Suomen kaupungeilla. Visamäärä lasketaan kategoriasta
     (ks. kokoelmat/page.tsx). */
  { slug: "tiede", label: "Tiede ja teknologia", color: "#5BE1FF" },
  /* Juhlat (Heikki 28.9.2026): vuoden juhlat ja perinteet, kannassa collection='juhlat'. */
  { slug: "juhlat", label: "Juhlat", color: "#E8A320" },
  /* Lasten visat (Heikki 11.10.2026): oma kokoelmasivu /lapset (target_age 4-7 / 8-12). */
  { slug: "lapset", label: "Lasten visat", color: "#F5BC45", href: "/lapset" },
]);


export type NavMode = {
  href: string;
  label: string;
  desc: string;   // kuvaus valikkoriville = etusivun pelikortin rivi (ETUSIVUN_PELIMUODOT.etusivu_rivi, Heikki 31.10.2026)
  color: string;
};

/* Klassista ei nosteta navigaatioon (CD:n sääntö: se on visojen oletusmuoto).
   Uusi pelimuoto = yksi rivi. */
const KAIKKI_PELIMUODOT: NavMode[] = aakkosin([
  // Tupla tai kuitti (Heikki 26.9.2026): uusi pelimuoto ensimmäisenä
  { href: "/peli/tupla-tai-kuitti", label: "Tupla tai kuitti", desc: "Tuplaa pottisi tai ota kuitti", color: "#E8A320" },
  // Karttapelit (Heikki 1.11.2026): Rajanaapurit, Kuntaliitos ja Yhdysvallat yhdellä sivulla
  { href: "/peli/karttapelit", label: "Karttapelit", desc: "Tunnista paikka ja löydä reitti Suomessa ja maailmalla", color: "#4ADE80" },
  // Mikä maa? (Heikki 7.11.2026): päivän maa vihjeistä; rivi julkaistaan pelin mukana.
  { href: "/peli/mika-maa", label: "Mikä maa?", desc: "Tunnista maa vihjeistä ja siluetista", color: "#B4532A" },
  // Kelikamera ei ole valikossa (16.12.2026): karttapeli löytyy Karttapelit-hubista ja etusivun päivän paikasta
  // (julkaisulista A1). Staattinen valikko näyttäisi sen myös ennen julkaisua 17.12.
  // Sääniekka (Heikki 14.12.2026): päivän sää kartalla aamuin illoin; hubissa myös Eilen Suomessa ja säävisat.
  { href: SN_HUBI, label: SN_NIMI, desc: "Arvaa kartalta, missä Suomessa oli kylmintä tai tuulisinta", color: "#8CCBFF" },
  // Vaalipiiriketju (Heikki 5.10.2026): päivän peli vaalipiireistä
  { href: "/peli/vaalipiiriketju", label: "Vaalipiiriketju", desc: "Ketjuta kansanedustajat vaalipiireittäin", color: "#B4A5FF" },
  // Tietopelit (Heikki 31.12.2026): perhehubi, jossa Kumpi?, Yhdistä, Järjestä, Tupla tai kuitti, Kaksi totta, yksi tarua ja päivän tietopulmat.
  { href: "/peli/tietopelit", label: "Tietopelit", desc: "Pelit, joissa tieto ratkaisee, ja päivän tietopulmat", color: "#E8A320" },
  // Älypelit 1.0 (Heikki 18.12.2026): päivän pulmat; valikossa julkaisuhetkestä 19.12. klo 00.00 (navModes).
  { href: "/peli/alypelit", label: "Älypelit", desc: "Päivän pulmat päättelemällä: sanat, sudoku, kortteli ja istumajärjestys", color: "#C6A9FF" },
  // Järjestä (Heikki 1.11.2026): hub korvaa entisen Ikäjärjestys-rivin; ikäjärjestys on hubin henkilöpakka.
  { href: "/peli/jarjesta", label: "Järjestä", desc: "Rakenna rivi kortti kerrallaan: presidentit, elokuvat, keksinnöt ja euroviisut", color: "#C79BFF" },
  { href: "/megavisat", label: "Megavisat", desc: "Laajat teemavisat yhdellä istumalla", color: "#E8A320" },
  { href: "/kokoelma/kuvavisat", label: "Kuvavisat", desc: "Tunnista kuvista maiden liput, maakuntien vaakunat, eläimiä, lintuja ja monta muuta aihetta", color: "#4C9AFF" },
  /* Äänivisat (Heikki 1.11.2026): suoraan äänivisan sivulle. Ainoa ryhmä on Suomen linnut; kokoava sivu, kun ryhmiä tulee lisää. */
  { href: "/aanivisa/suomen-linnut", label: "Äänivisat", desc: "Tunnista lintu laulusta", color: "#4ADE80" },
  /* Visapaketit (Heikki 31.10.2026): pelaamisen tapa (visailta porukalla), ei aihe → Pelimuodot-valikkoon. */
  { href: "/visapaketit", label: "Visapaketit", desc: "Valmis tietovisa juhliin, kerhon tapahtumaan tai pubiporukalle", color: "#F0C020" },
  /* Kumpi? ja Junankuljettaja (Heikki 22.11.2026): ylävalikkoon ja alatunnisteeseen. Kuvaus = etusivun pelikortin rivi. */
  { href: "/kumpi", label: "Kumpi?", desc: "Kaksi vaihtoehtoa, vain toinen on oikein", color: "#F0A24B" },
  { href: "/yhdista", label: "Yhdistä", desc: "Yhdistä parit ja kerää mitalit", color: "#B8A6FF" },
  { href: "/peli/junankuljettaja", label: "Junankuljettaja", desc: "Järjestä asemat radan varrelle lähdöstä määränpäähän", color: "#4ADE80" },
]);

/** Pelimuodot valikkoon, alatunnisteeseen, hakuun ja /kokoelmat-sivulle. Funktio eikä vakio (Älypelit 18.12.2026):
 *  ajastettu julkaisu luetaan pyynnön hetkellä, joten jo ladattu palvelinmoduuli ei jätä uutta pelimuotoa piiloon. */
export const navModes = (): NavMode[] => KAIKKI_PELIMUODOT.filter((m) => m.href !== "/peli/alypelit" || alypelitNakyvissa());

export const hubHref = (slug: string) => `/kokoelma/${slug}`;
/** Kokoelman osoite navigaatiossa: oma href (Lasten visat) tai /kokoelma/<slug>. */
export const navHref = (c: Pick<NavCollection, "slug" | "href">) => c.href ?? hubHref(c.slug);

/** Sivun polku komponenteille, jotka lukevat usePathname()-arvon. Vercel päivittää etusivun välimuistiversion (ISR)
 *  sisäisellä osoitteella "/index", jolloin usePathname() antaa palvelimella "/index" ja selaimessa "/". Ilman tätä
 *  palvelimen HTML ei vastaa selainta (hydraatiovirhe #418, 14.12.2026). Build ja next start antavat "/", joten ero
 *  näkyy vasta Vercelissä ensimmäisen taustapäivityksen jälkeen. Älä vertaa usePathname()-arvoa suoraan "/"-polkuun. */
export const sivunPolku = (pathname: string | null) => (pathname === "/index" ? "/" : pathname ?? "");

/* Pelikuoren reitit: niillä on oma header (tng-top), joten sivuston TopBar ja
   alatunniste jäävät pois. /h/<koodi> on haastelinkki, joka renderöi saman
   pelisivun — B1 (18.9.2026): se puuttui listalta, ja haasteen aloitus- ja
   tulosnäkymässä näkyi kaksi yläpalkkia päällekkäin. */
/** Pelimuotojen kokoavat sivut ovat sivuston sivuja: ylänavigaatio, murupolku ja alatunniste (Heikki 1.11.2026).
    Pelinäkymät niiden alla pysyvät omalla pelipalkillaan. */
const PELIMUOTOHUBIT = new Set(["/peli/tietopelit", "/peli/alypelit", "/peli/karttapelit", "/peli/kuva-ja-aanivisat", "/peli/porukalle", "/peli/jarjesta", "/peli/tupla-tai-kuitti", "/kumpi/seura"]);
export const isGameRoute = (pathname: string) =>
  !PELIMUOTOHUBIT.has(pathname.replace(/\/$/, "")) &&
  // Pelikehys (vaihe 4, 20.10.2026): myös Tupla tai kuitin aihesivu on pelin K2-aloitus omalla pelipalkillaan.
  // /kuvavisa/<kortisto> (SEO-erä A6) on sama GameClient omalla palkillaan → ei toista navipalkkia (pikakorjaus 22.10.2026;
  // sivuston palkki myös vieritti sivua sivuttain WebKitissä 768 → 390 px:n koonmuutoksessa).
  // Visapaketit (28.10.2026): "/visa" ilman kauttaviivaa osui myös /visapaketit-sivuihin, joilla navigaatio kuuluu
  // näkyä. Paketin televisionäkymä, tuloste ja juontajan näkymä ovat koko ruudun näkymiä ilman sivuston palkkia ja alatunnistetta.
  // Aikamatka (Heikki 15.12.2026): vuoden ja vuosikymmenen sivu on pelikehys omalla pelipalkillaan; hubi /aikamatka on
  // sivuston sivu. Ilman tätä pelinäkymässä näkyi kaksi yläpalkkia päällekkäin.
  (pathname.startsWith("/peli") || pathname.startsWith("/kumpi/") || pathname.startsWith("/yhdista/") || pathname.startsWith("/aikamatka/") || pathname === "/visa" || pathname.startsWith("/visa/") || pathname.startsWith("/h/") || pathname.startsWith("/kuvavisa/") ||
    /^\/visapaketti\/.+\/(ruutu|tulosta|vetaja)\/?$/.test(pathname));
