/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["@juntti/db"],
  /* SEO-erä A2 (2.10.2026): jakokuvareitti lukee fontit tiedostojärjestelmästä.
     Kuvat (public/) haetaan 11.10.2026 alkaen HTTP:llä, jotta ~83 Mt kuvia ei kopioidu funktiopakettiin. */
  outputFileTracingIncludes: {
    "/og/[...polku]": ["./assets/og/**/*"],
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
      /* Kumpi? · Kolme elämää (Heikki 29.12.2026): Putki poistui, ja vanhat teemat yhdistyivät 18 aiheeseen. Sama lista
         kuin lib/kumpi/aiheet.ts → VANHAT_OSOITTEET; hakuparametrit säilyvät. */
      { source: "/kumpi/putki", destination: "/kumpi", permanent: true },
      ...Object.entries({
        yleistieto: "yleisvisa", "suomikiekon-legendat": "jaakiekko", liiga: "jaakiekko", "liiga-seurat": "jaakiekko",
        ihmiset: "tunnetut-henkilot", "tunnetut-suomalaiset": "tunnetut-henkilot", "tv-sarjat": "tv", "suomen-historia": "historia",
        politiikka: "vaalit", yritykset: "tiede", "suomalaiset-yritykset": "tiede", kirjat: "kulttuuri",
        "harry-potter": "kulttuuri?pakka=harry-potter", suomi: "kaupungit", maailma: "matkakohteet", joulu: "juhlat",
      }).map(([vanha, uusi]) => ({ source: `/kumpi/${vanha}`, destination: `/kumpi/${uusi}`, permanent: true })),
      /* 1.0 pelimuodot */
      { source: "/mega", destination: "/megavisat", permanent: true },
      { source: "/jarjesta", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
