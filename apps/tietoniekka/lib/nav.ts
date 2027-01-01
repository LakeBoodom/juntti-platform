// TIETONIEKKA 2.0 — NAVIGAATION KOKOONPANO (CD:n Navigaatiokonsepti, lukittu 17.8.2026).
// Yksi lähde valikoille, mobiilin Selaa-paneelille ja /kokoelmat-indeksille.
// HUOM: Liput EI ole tässä listassa (Heikki 17.8.: lippuvisat ovat osa Kuvavisoja,
// joiden navigaatio kulkee Pelimuodot-valikon kautta). Visamäärät tulevat AINA
// kannasta (layout laskee quiz_cards-näkymästä) — ei kovakoodattuja lukuja.
import { EUROVIISUT_JULKAISTU } from "./euroviisutJulkaisu";
import { nostalgiaValikossa } from "./nostalgiaJulkaisu";
// Järjestys (Heikki 31.10.2026): kokoelmat aakkosjärjestyksessä (suomen lajittelu, aakkosin()) kaikissa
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


/* Pelimuodot-valikko = viisi peliperhettä (Heikin brief 30.12.2026, vaihe 6c), samassa järjestyksessä kuin hubien Muut pelit.
   Yksittäiset pelit löytyvät hubeista ja hausta (lib/haku.ts). Uusi peli = rivi lib/peliperheet.ts:ään, ei valikkoon. */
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
