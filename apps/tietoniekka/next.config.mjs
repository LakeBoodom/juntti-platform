/** Vanhan Rakenna rivin aihe → Järjestä-pakka. */
const RAKENNA_RIVI = {
  presidentit: "presidentit", paaministerit: "paaministerit", "muistojen-suomi": "nostalgia-80-ja-90-luvun-suomi", "tv-sarjat": "nostalgia-tv-sarjat",
  "suomen-euroviisut": "euroviisut-suomen-edustajat", viisuvoittajat: "euroviisut-voittajat", kaupungit: "kaupungit-asukasluku", joululaulut: "joululaulut",
  urheilijat: "urheilijat", muusikot: "muusikot", nayttelijat: "nayttelijat", "tunnetut-suomalaiset": "tunnetut-suomalaiset",
};
const POISTETUT_PAKAT = [
  "jarvet-pinta-ala", "maakunnat-pinta-ala", "kansallispuistot-pinta-ala", "tunturit-korkeus", "vuoret-korkeus", "vaalipiirit-paikat", "paaministerit-kesto",
  "eduskunta-pisimpaan", "euroviisut-suomen-sijoitukset", "nostalgia-suomen-euroviisut", "tv-sarjat-kaudet", "elokuvat-oscarit", "elokuvat-lipputulot",
  "koripallomestaruudet", "pesapallomestaruudet", "joulun-perinteet",
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@juntti/db"],
  /* SEO-erä A2 (2.10.2026): jakokuvareitti lukee fontit tiedostojärjestelmästä.
     Kuvat (public/) haetaan 11.10.2026 alkaen HTTP:llä, jotta ~83 Mt kuvia ei kopioidu funktiopakettiin. */
  outputFileTracingIncludes: {
    "/og/[...polku]": ["./assets/og/**/*"],
    "/og/kartanlukija/[pvm]": ["./assets/og/kartanlukija-tausta.jpg", "./assets/og/barlow-700.woff"],
    "/og/kelikamera/[pvm]": ["./assets/og/archivo-condensed-900.ttf", "./assets/og/barlow-800.woff"],
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "upload.wikimedia.org" },
      { protocol: "https", hostname: "commons.wikimedia.org" },
    ],
  },
  /* Julkaisu 31.8.2026: 2.0 siirtyi juureen ja 1.0-reitit poistuivat.
     Kaikki vanhat osoitteet ohjataan 301:llä uusiin (SEO_STRATEGIA §3.1).
     /visa/<slug> säilyy samana polkuna (uusi sivu vastaa siihen suoraan). */
  /* Adminin esikatselu (19.9.2026): ei indeksoida, upotettavissa vain adminiin
     (Vercel-osoitteet) ja paikalliseen kehitykseen. */
  async headers() {
    return [
      /* Seurademot (3.12.2026): piilotetut demosivut, ei indeksoida. */
      { source: "/demo/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      {
        source: "/esikatselu/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Content-Security-Policy", value: "frame-ancestors 'self' https://*.vercel.app http://localhost:*" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      /* Rajanaapurit: Yhdysvallat (CD-handoff 1.11.2026): lyhyt osoite variantille. */
      { source: "/peli/osavaltiot", destination: "/peli/rajanaapurit/osavaltiot", permanent: true },
      /* Järjestä (CD 5a, 31.10.2026; v0.2 3.11.2026): vanhat ikäjärjestyspakat → alan pakka tai henkilöpakka; kysely (?henkilot=, ?tulos=) säilyy. */
      { source: "/peli/jarjesta/ikajarjestys-:ala(urheilijat|muusikot|nayttelijat|kirjailijat)", destination: "/peli/jarjesta/:ala", permanent: true },
      { source: "/peli/jarjesta/ikajarjestys-:aihe", destination: "/peli/jarjesta/tunnetut-suomalaiset", permanent: true },
      /* Rakenna rivi on nyt Järjestä (Heikki 31.12.2026): aihe → sama pakka, muut luetteloon. Kysely säilyy, uusi peli ohittaa vanhat tunnukset. */
      ...Object.entries(RAKENNA_RIVI).map(([aihe, pakka]) => ({ source: "/peli/alypelit/rakenna-rivi", has: [{ type: "query", key: "aihe", value: aihe }], destination: `/peli/jarjesta/${pakka}`, permanent: true })),
      { source: "/peli/alypelit/rakenna-rivi", destination: "/peli/jarjesta", permanent: true },
      /* Järjestän 15 poistettua pakkaa (Heikki 31.12.2026) → luettelosivu. */
      { source: `/peli/jarjesta/:pakka(${POISTETUT_PAKAT.join("|")})`, destination: "/peli/jarjesta", permanent: true },
      /* Kumpi?-pelin Putki poistui (Heikki 2.1.2027): vanhat linkit ja jaot hubiin, kysely säilyy. */
      { source: "/kumpi/putki", destination: "/kumpi", permanent: true },
      { source: "/og/kumpi/putki", destination: "/og/kumpi/hubi", permanent: true },
      /* Haaran esikatseluosoitteet → juuri */
      { source: "/2-0", destination: "/", permanent: true },
      { source: "/2-0/:path*", destination: "/:path*", permanent: true },
      /* 1.0 kategoriat → 2.0 kokoelmat */
      { source: "/kategoria/urheilu", destination: "/kokoelma/urheilu", permanent: true },
      { source: "/kategoria/maantieto", destination: "/kokoelma/matkakohteet", permanent: true },
      { source: "/kategoria/tv-sarjat", destination: "/kokoelma/tv", permanent: true },
      { source: "/kategoria/luonto", destination: "/kokoelma/luonto", permanent: true },
      { source: "/kategoria/historia", destination: "/kokoelma/historia", permanent: true },
      { source: "/kategoria/elokuvat", destination: "/kokoelma/elokuvat", permanent: true },
      { source: "/kategoria/musiikki", destination: "/kokoelma/musiikki", permanent: true },
      /* Ruoka & juoma ja Muoti & design eivät ole 2.0-julkaisussa → kokoelmalista */
      { source: "/kategoria/:slug*", destination: "/kokoelmat", permanent: true },
      /* 1.0 henkilösivut → Tunnetut henkilöt -hub (2.0:n henkilösivut tulevat myöhemmin) */
      { source: "/sankari/:slug*", destination: "/kokoelma/tunnetut-henkilot", permanent: true },
      /* Kouvolan visan osoite vaihtui 12.9.2026 (vanha sisälsi ilmaisun,
         josta luovuttiin). Vanha osoite ohjataan uuteen, ettei linkkejä katkea. */
      {
        source: "/visa/kouvola-visa-tervetuloa-kouvostoliittoon",
        destination: "/visa/kouvola-visa-raiteiden-risteyksessa",
        permanent: true,
      },
      /* 14.11.2026: kaksi lähes samaa visaa yhdistettiin (Heikki) → vanha osoite yhdistettyyn visaan. */
      {
        source: "/visa/suomalaiset-euroopassa-champions-league",
        destination: "/visa/mestarien-liiga-suomalaiset",
        permanent: true,
      },
      /* 1.0 pelimuodot */
      { source: "/mega", destination: "/megavisat", permanent: true },
      { source: "/jarjesta", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
