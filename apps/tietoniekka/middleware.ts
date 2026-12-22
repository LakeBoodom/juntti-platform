// SEO-erä A4 (2.10.2026): /visa/<slug> välimuistiin (ISR 3600) ilman että parametreja vaativat
// toiminnot rikkoutuvat. Next ei voi välimuistittaa sivua, joka lukee searchParamsia, joten:
//   • /visa/<slug> ilman merkityksellisiä parametreja → ISR-sivu (ei lue parametreja)
//   • /visa/<slug>?tulos=… / ?paivan_visa=1 / ?hero=… → kirjoitetaan sisäisesti /peli?visa=<slug>&…
//     (dynaaminen; esim. tulosvariantin jakokuva og:image tarvitsee ?tulos=)
//   • /peli?visa=<slug> (ei muita parametreja) → 308 /visa/<slug> (SEO 25.10.2026; aiemmin sisäinen
//     uudelleenkirjoitus, jolloin /peli?visa= keräsi Googlessa omia näyttöjään kanonisen ohi)
//   • parametrilliset pelisivut (/peli?… ja /visa/<slug>?…) → noindex, follow (SEO 25.10.2026), paitsi pelkkä
//     /peli?mega=<slug> (13.11.2026: megan ainoa osoite, indeksoitava):
//     X-Robots-Tag-otsake + sisäinen merkki ?_noindex=1, jolla /peli lisää robots-metan HTML:ään.
//     Kanoninen osoite pysyy ennallaan. Ei robots.txt-estoa — Google ei silloin näkisi noindexiä.
//   • rungolle siirtyneiden kokoelmien vanhat parametrit → 308 osion ankkuriin (runko 19.10.2026):
//     kulttuuri?suodata=<alakokoelma> → #osio-<alakokoelma>, jalkapallo?seura=… → #osio-valioliigan-seurat,
//     luonto?suodata=<aihe> → Luonto 2.0:n osio (elaimet, metsa, vedet, tunturit, kuvat, paivan-aani),
//     tunnetut-henkilot?suodata=<ryhmä> → #osio-henkilot-<ryhmä>; kuvavisat-parametrit pois
// Osoite selaimessa ei muutu (paitsi runko-ohjauksissa). Seurantaparametrit (fbclid, utm_*) eivät
// tee sivusta dynaamista — Facebook lisää fbclid:n jokaiseen jaettuun linkkiin.
import { NextResponse, type NextRequest } from "next/server";

/** Rungolle siirtyneiden kokoelmien vanhat parametrit → ankkuri (#osio-<osio> tai #pelit);
 *  osiot lib/kokoelmat/<slug>.ts. null = parametri ei kuulu tälle sivulle. */
const HENKILORYHMAT = new Set(["urheilijat", "muusikot", "nayttelijat", "poliitikot", "media", "kirjailijat", "vaikuttajat"]);
const KULTTUURIN_OSIOT = new Set(["taide-design", "kirjallisuus-tarinat", "musiikki-nayttamo", "elamantapa-ilmiot"]);
const RUNKO_PARAMIT: Record<string, (p: URLSearchParams) => string | null> = {
  kulttuuri: (p) => { const v = p.get("suodata"); return v && KULTTUURIN_OSIOT.has(v) ? `osio-${v}` : null; },
  jalkapallo: (p) => (p.get("seura") ? "osio-valioliigan-seurat" : p.get("suodata") ? "osio-suurseurat" : null),
  kuvavisat: () => null,
  "tunnetut-henkilot": (p) => { const v = p.get("suodata"); return v && HENKILORYHMAT.has(v) ? `osio-henkilot-${v}` : null; },
  /* Luonto 2.0 (21.12.2026): vanhat aihesuodattimet uusiin osioihin. */
  luonto: (p) => {
    const v = p.get("suodata");
    const osio: Record<string, string> = { kuvavisat: "kuvat", aanivisat: "paivan-aani", elaimet: "elaimet", "maastot-vedet": "vedet", "kasvit-sienet": "metsa", ilmiot: "tunturit" };
    return v ? osio[v] ?? null : null;
  },
};

const SEURANTA = /^(fbclid|gclid|msclkid|igshid|ref|utm_.+)$/i;

/** Parametrillinen pelisivu: sisäinen rewrite /peli?…&_noindex=1 + X-Robots-Tag. */
function pelivariantti(r: NextRequest["nextUrl"]) {
  r.searchParams.set("_noindex", "1");
  return NextResponse.rewrite(r, { headers: { "X-Robots-Tag": "noindex, follow" } });
}

export function middleware(req: NextRequest) {
  const url = req.nextUrl;
  const avaimet = [...url.searchParams.keys()].filter((k) => !SEURANTA.test(k));

  if (url.pathname.startsWith("/visa/")) {
    if (avaimet.length === 0) return NextResponse.next();
    const slug = decodeURIComponent(url.pathname.slice("/visa/".length).replace(/\/$/, ""));
    if (!slug || slug.includes("/")) return NextResponse.next();
    const r = url.clone();
    r.pathname = "/peli";
    r.searchParams.set("visa", slug);
    return pelivariantti(r);
  }

  /* Henkilöhakemiston ryhmä- ja lajisivut (Heikki 25.10.2026): ei omia listasivuja, vaan kokoelman pääsivun osio
     kuvakortteineen. /henkilot (A–Ö) ja /henkilot/kuukausi/<kk> jäävät. */
  const hr = url.pathname.match(/^\/henkilot\/(urheilijat|muusikot|nayttelijat|poliitikot|media|kirjailijat|vaikuttajat)(?:\/[^/]+)?\/?$/);
  if (hr) {
    const r = url.clone();
    r.pathname = "/kokoelma/tunnetut-henkilot";
    r.search = "";
    r.hash = `osio-henkilot-${hr[1]}`;
    return NextResponse.redirect(r, 308);
  }

  /* Rungolle siirtyneet kokoelmat: vanha suodatinlinkki → osion ankkuri (ei dynaamista reittiä). */
  const runko = url.pathname.match(/^\/kokoelma\/(kulttuuri|jalkapallo|luonto|kuvavisat|tunnetut-henkilot)\/?$/);
  if (runko) {
    if (!url.searchParams.has("suodata") && !url.searchParams.has("seura")) return NextResponse.next();
    const osio = RUNKO_PARAMIT[runko[1]](url.searchParams);
    const r = url.clone();
    r.searchParams.delete("suodata");
    r.searchParams.delete("seura");
    r.hash = osio ?? "";
    return NextResponse.redirect(r, 308);
  }

  if (url.pathname === "/peli" && avaimet.length === 1 && avaimet[0] === "visa") {
    const slug = url.searchParams.get("visa");
    if (!slug) return NextResponse.next();
    const r = url.clone();
    r.pathname = `/visa/${encodeURIComponent(slug)}`;
    r.search = "";
    return NextResponse.redirect(r, 308);
  }
  /* Megavisa (SEO-brief 13.11.2026): megalla ei ole omaa esittelysivua, joten pelkkä /peli?mega=<slug> on sen ainoa
     indeksoitava osoite (canonical itseensä, ks. peli/page.tsx). Muut parametrit (&tulos= ym.) → noindex normaalisti. */
  if (url.pathname === "/peli" && avaimet.length === 1 && avaimet[0] === "mega" && url.searchParams.get("mega")) return NextResponse.next();
  if (url.pathname === "/peli" && avaimet.length > 0) return pelivariantti(url.clone());
  return NextResponse.next();
}

export const config = { matcher: ["/visa/:path*", "/peli", "/kokoelma/:path*", "/henkilot/:path*"] };
