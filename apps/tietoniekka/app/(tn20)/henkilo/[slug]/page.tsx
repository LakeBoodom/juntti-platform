// Erä B3 (3.10.2026): henkilösivu /henkilo/<slug> — Henkilosivu_design_v0.2 (3a desktop = 2a, 3c mobiili = 1a).
// Lohkot ovat yleisiä komponentteja (components/tn20/hub/*), henkilökohtainen logiikka (ikä,
// synttärilaskuri, edesmennyt) on tässä tiedostossa. Ikä ja laskuri lasketaan Europe/Helsinki-ajassa
// (lib/henkilo.ts tanaan()); ISR 3600 → sivu ja <title> uusiutuvat useita kertoja vuorokaudessa, joten
// syntymäpäivänä ikä vaihtuu viimeistään tunnin kuluttua puolestayöstä. Esittely ja Lyhyesti näkyvät
// vain Heikin hyväksymille (facts_reviewed_at), muille bio_short.
import VisaPromot from "@/components/tn20/promot/VisaPromot";
import { visanPromo } from "@/lib/visa2/promo";
import "../../henkilo.css";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import Crumbs from "@/components/tn20/Crumbs";
import { teemaHenkilolle } from "@/lib/tahdet/yhteiset";
import FaktaRivi from "@/components/tn20/hub/FaktaRivi";
import Lyhyesti from "@/components/tn20/hub/Lyhyesti";
import PeliHylly, { type HyllyPeli } from "@/components/tn20/hub/PeliHylly";
import VisaNosto from "@/components/tn20/hub/VisaNosto";
import { henkiloKuva } from "@/lib/henkilokuvat";
import SukulaisLaatat from "@/components/tn20/hub/SukulaisLaatat";
import LahdeRivi from "@/components/tn20/hub/LahdeRivi";
import HaasteSivu from "@/components/tn20/henkilohaaste/HaasteSivu";
import { JsonLd, abs } from "@/lib/jsonLd";
import { jakoMeta } from "@/lib/jakoMeta";
import { kuukausiSlug, ryhma } from "@/lib/henkiloRyhmat";
import { fiPvm, haeHenkiloSivu, paiviaSynttariin, tanaan, vuodet, type HenkiloSivu } from "@/lib/henkilo";

export const revalidate = 3600;

export function generateStaticParams() {
  return [];
}

const henkiloHref = (slug: string) => `/henkilo/${encodeURIComponent(slug)}`;

/* Roolin alun erisnimet (genetiivit ja lyhenteet), joita ei pienennetä: "Ranskan presidentti", "SDP:n …". */
const ERISNIMIALKU = new Set([
  "Britannian", "Euroopan", "Helsingin", "Keskustan", "Kokoomuksen", "Kristillisdemokraattien", "Liike", "Naton",
  "Norjan", "Perussuomalaisten", "Ranskan", "Ruotsin", "Saksan", "Suomen", "Ukrainan", "Vasemmistoliiton",
  "Venäjän", "Vihreiden", "Yhdysvaltain", "Ylen",
]);
function rooliLauseeseen(rooli: string): string {
  const eka = rooli.split(" ")[0];
  return ERISNIMIALKU.has(eka) || /\p{Lu}.*\p{Lu}/u.test(eka) ? rooli : rooli.charAt(0).toLowerCase() + rooli.slice(1);
}

const KUVAUS_MAX = 160;

/** Meta description henkilöille, joilla on oma visa (SEO 25.10.2026, Search Console: henkilösivuilla 65 %
 *  näytöistä mutta CTR 0,24 % — ikä näkyy jo hakutuloksessa, eikä vanha kuvaus antanut syytä klikata).
 *  Koukku = visan lyhin kysymys (tasapelissä pienin sort_order), jos koko kuvaus mahtuu 160 merkkiin;
 *  muuten koukku jää pois. Vastausta ei näytetä. Deterministinen: sama sivu → sama kuvaus. */
function visaKuvaus(h: HenkiloSivu, nyt = tanaan()): string | null {
  if (!h.visa || !h.role) return null;
  const rooli = rooliLauseeseen(h.role);
  // Vuosiväliin päättyvä rooli ("pääministeri 2019–2023") ei taivu ikä-adjektiivin perään luontevasti.
  const vuosirooli = /\d[–-]?\d*$|–$/.test(rooli);
  const alku = h.death
    ? h.birth ? `${h.name} (${h.birth.y}–${h.death.y}) oli ${rooli}.` : `${h.name} oli ${rooli}.`
    : !h.birth ? `${h.name} on ${rooli}.`
    : vuosirooli ? `${h.name} on ${vuodet(h.birth, nyt)}-vuotias (s. ${fiPvm(h.birth)}), ${rooli}.`
    : `${h.name} on ${vuodet(h.birth, nyt)}-vuotias ${rooli} (${fiPvm(h.birth)}).`;
  const n = h.visanKysymykset.length;
  const loppu = n ? `Testaa itsesi ${n} kysymyksen visassa.` : "Testaa itsesi visassa.";
  const koukku = h.visanKysymykset
    .map((k, i) => ({ k, i }))
    .sort((a, b) => a.k.length - b.k.length || a.i - b.i)[0]?.k;
  const koko = koukku ? `${alku} ${koukku} ${loppu}` : "";
  return koko && koko.length <= KUVAUS_MAX ? koko : `${alku} ${loppu}`;
}

function kuvaus(h: HenkiloSivu): string {
  const uusi = visaKuvaus(h);
  if (uusi) return uusi;
  const osat: string[] = [];
  if (h.role) osat.push(`${h.name} – ${h.role.charAt(0).toLowerCase() + h.role.slice(1)}.`);
  if (h.birth) {
    const synt = `${h.death ? "Syntyi" : "Syntynyt"} ${fiPvm(h.birth)}${h.birth_place ? ` ${h.birth_place}` : ""}`;
    osat.push(h.death ? `${synt}, kuoli ${fiPvm(h.death)}.` : `${synt}, ikä ${vuodet(h.birth, tanaan())} vuotta.`);
  }
  osat.push(h.visa ? "Testaa tietosi tietovisassa." : "");
  return osat.join(" ").trim();
}

/** <title> ikähakuihin (8.10.2026): "Anssi Kela ikä – 54 vuotta", syntymäpäivänä "… täyttää tänään 54
 *  vuotta", edesmenneellä "… – syntymäpäivä ja tietovisa". Sama Open Graph -otsikkona. */
function sivuOtsikko(h: HenkiloSivu): string {
  if (h.death || !h.birth) return `${h.name} – syntymäpäivä ja tietovisa | Tietoniekka`;
  const nyt = tanaan();
  const ika = vuodet(h.birth, nyt);
  return paiviaSynttariin(h.birth, nyt) === 0
    ? `${h.name} täyttää tänään ${ika} vuotta | Tietoniekka`
    : `${h.name} ikä – ${ika} vuotta | Tietoniekka`;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = decodeURIComponent((await params).slug);
  const h = await haeHenkiloSivu(slug);
  if (!h || "ohjaa" in h) return {};
  const url = henkiloHref(h.slug);
  const title = sivuOtsikko(h);
  return {
    title: { absolute: title },
    description: kuvaus(h),
    alternates: { canonical: url },
    ...jakoMeta({ title, description: kuvaus(h), url, kuva: `/og/henkilo/${encodeURIComponent(h.slug)}` }),
  };
}

export default async function HenkiloPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = decodeURIComponent((await params).slug);
  const h = await haeHenkiloSivu(slug);
  if (!h) notFound();
  if ("ohjaa" in h) permanentRedirect(henkiloHref(h.ohjaa));

  const nyt = tanaan();
  const R = ryhma(h.ryhma);
  const rooli = [h.role, h.nickname ? `”${h.nickname}”` : null].filter(Boolean).join(" · ");

  // Faktalohko: elossa iso ikä + syntymärivi; edesmennyt vuosiväli + "N vuotta" + syntymä- ja kuolinrivi.
  // Päivämäärät <time datetime>-elementteinä (ikähaut 8.10.2026). Heikki 25.10.2026: ikä vain kerran (iso luku,
  // ruudunlukijalle lauseena), pois "Täyttää N · X päivän päästä" ja "Olisi nyt N v · syntymäpäivä" — toistoa.
  let fakta: React.ReactNode = null;
  let synttarit = false;
  let syntynyt: React.ReactNode = null;
  if (h.birth) {
    const syntRivi = (
      <>
        {h.death ? "Syntyi" : "Syntynyt"}{" "}
        {/* Päivämäärä linkkinä saman kuun synttärisivulle (6.12.2026: kuukausisivujen sisäiset linkit). */}
        <strong>
          <a className="hub-fakta-linkki" href={`/henkilot/kuukausi/${kuukausiSlug(h.birth.m - 1)}`}>
            <time dateTime={h.birthIso ?? undefined}>{fiPvm(h.birth)}</time>
          </a>
        </strong>
        {h.birth_place ? ` ${h.birth_place}` : ""}
      </>
    );
    syntynyt = syntRivi;
    if (h.death) {
      fakta = (
        <FaktaRivi
          suuri={`${h.birth.y}–${h.death.y}`}
          suuriAla={`${vuodet(h.birth, h.death)} vuotta`}
          rivit={[
            syntRivi,
            <>
              Kuoli{" "}
              <strong>
                <time dateTime={h.deathIso ?? undefined}>{fiPvm(h.death)}</time>
              </strong>
              {h.death_place ? ` ${h.death_place}` : ""}
            </>,
          ]}
        />
      );
    } else {
      const ika = vuodet(h.birth, nyt);
      const p = paiviaSynttariin(h.birth, nyt);
      synttarit = p === 0;
      fakta = (
        <FaktaRivi
          suuri={String(ika)}
          yksikko="v"
          suuriTeksti={synttarit ? `${h.name} täyttää tänään ${ika} vuotta` : `${h.name} on ${ika}-vuotias`}
          korostus={synttarit}
          merkki={synttarit ? <span className="hub-synttarit-merkki">Synttärit tänään</span> : undefined}
          rivit={[syntRivi]}
        />
      );
    }
  }

  /* Yläkuva omasta kopiosta (UI-laatusäännöt 6 ja 8, Heikki 11.11.2026): ei koskaan suoraan upload.wikimedia.orgista.
     Ilman sallitun lisenssin kopiota näytetään nimikirjaimet. */
  const kuva = henkiloKuva(h.image_url);
  const lw = Math.max(...h.name.split(/\s+/).map((w) => w.length), 6);

  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: h.name,
    ...(h.birthIso ? { birthDate: h.birthIso } : {}),
    ...(h.deathIso ? { deathDate: h.deathIso } : {}),
    ...(h.birth_place ? { birthPlace: { "@type": "Place", name: h.birth_place } } : {}),
    ...(h.role ? { jobTitle: h.role } : {}),
    ...(kuva ? { image: abs(kuva) } : {}),
    ...(h.wikipedia_url ? { sameAs: [h.wikipedia_url] } : {}),
    url: abs(henkiloHref(h.slug)),
    /* Visan pääsivu on henkilösivu (parametriton /visa/<slug> ohjaa tänne, brief 11.12.2026). */
    ...(h.visa ? { subjectOf: { "@type": "Quiz", name: h.visa.otsikko, url: abs(henkiloHref(h.slug)) } } : {}),
  };

  // CD "TN Henkilösivu pelinostot" 5a (25.10.2026): henkilövisa ensin (nosto, lime-CTA), Ikäjärjestys toiseksi.
  // Otsikon genetiivi johdetaan käsin syötetystä elatiivista (Jipusta → Jipun; sama vartalo), ei nimestä.
  const hyllyPelit: HyllyPeli[] = [];
  // "Aloita visa" vie suoraan 1. kysymykseen (Heikki 4.10.): henkilösivu on jo visan esittely.
  const aloitaHref = h.visa ? `${h.visa.href}${h.visa.href.includes("?") ? "&" : "?"}aloita=1` : "";
  const genetiivi = h.elatiivi && /st[aä]$/.test(h.elatiivi) ? h.elatiivi.replace(/st[aä]$/, "n") : null;
  /* Kokeilu (Heikki 11.11.2026, tuotantoon 12.11.): otsikon tilalla visan oikea kysymys; Aloita visa alkaa sillä (&k=,
     ilman haastebanneria). Ei sopivaa kysymystä → nykyinen otsikko. Mittaus: kortti_kokeilut + quiz_plays.entry. */
  const kk = h.korttikysymys;
  /* Visanosto (brief 11.12.2026): ensimmäinen kysymys vastausnappeineen korvaa hyllyn visakortin (ja 11.11. korttikokeilun),
     ettei sama visa näy kahdesti. Ilman sopivaa kysymystä sivu toimii kuten ennen. */
  const nosto = h.visa ? h.visaNosto : null;
  if (h.visa && !nosto)
    hyllyPelit.push({
      tyyppi: "visa", id: h.visa.id, href: kk ? `${aloitaHref}&k=${kk.id}` : aloitaHref, fanitasot: h.visa.fanitasot,
      otsikko: kk ? kk.kysymys : genetiivi ? `Kuinka hyvin tunnet ${genetiivi}?` : h.visa.otsikko,
      kokeilu: { versio: kk ? "kysymys" : "otsikko", sivu: h.slug },
      /* Ei kuvaa (Heikki 11.11.2026): sama muotokuva on jo sivun yläosassa, mobiilissa ne näkyivät päällekkäin. */
    });
  if (h.nosto) hyllyPelit.push({ tyyppi: "jarjestys", ...h.nosto });
  const ini = h.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2);

  /* Tähdet ja legendat (esiversio 19.12.2026): kevyt paluulinkki aiheeseen, esim. Barkovilta Leijonalegendoihin. */
  const teema = teemaHenkilolle(h.slug, h.laji);
  const teemaPaluu = teema ? (
    <div className="hs-teemapaluu">
      <a href={`/kokoelma/tunnetut-henkilot#${teema.slug}`}>← {teema.nimi}</a>
    </div>
  ) : null;

  /* Henkilöhaasteen pilotti (Heikki 12.12.2026): 17 jääkiekkoilijaa, lib/henkilohaaste/vaitteet.ts. Muut sivut ennallaan. */
  if (h.haaste && h.visa && h.visaNosto) {
    return (
      <main className="hs">
        <JsonLd data={personLd} />
        <Crumbs
          items={[
            { label: "Tähdet ja legendat", href: "/kokoelma/tunnetut-henkilot" },
            { label: R.lyhyt, href: `/kokoelma/tunnetut-henkilot#osio-henkilot-${h.ryhma}` },
            { label: h.name },
          ]}
        />
        {teemaPaluu}
        <div className="tn-shell hs-shell" data-tn-entry="henkilohaaste">
          <HaasteSivu
            h={h}
            kategoria={R.lyhyt}
            rooli={rooli}
            kuva={kuva}
            ika={h.birth && !h.death ? vuodet(h.birth, nyt) : null}
            synttarit={synttarit}
            syntynyt={syntynyt}
            aloitaHref={aloitaHref}
            samanaPaivana={h.samanaPaivana.length > 0 && h.birth
              ? { otsikko: `Samana päivänä syntyneet (${h.birth.d}.${h.birth.m}.)`, laatat: h.samanaPaivana.map((l) => ({ ...l, href: henkiloHref(l.slug) })) }
              : null}
          />
        </div>
      </main>
    );
  }

  return (
    <main className="hs" style={{ ["--hs-lw" as string]: lw }}>
      <JsonLd data={personLd} />
      <Crumbs
        items={[
          { label: "Tähdet ja legendat", href: "/kokoelma/tunnetut-henkilot" },
          { label: R.lyhyt, href: `/kokoelma/tunnetut-henkilot#osio-henkilot-${h.ryhma}` },
          { label: h.name },
        ]}
      />
      {teemaPaluu}
      <div className="tn-shell hs-shell">
        <article className="hs-kortti">
          <div className="hs-grid">
            <div className="hs-vasen">
              <div className="hs-paa">
                <figure className="hs-muotokuva">
                  <div className="hs-passe">
                    <div className="hs-kuva">
                      {kuva ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={kuva} alt={h.name} style={{ objectPosition: `${h.focal.x * 100}% ${h.focal.y * 100}%` }} />
                      ) : (
                        <span className="hub-laatta-ini" aria-hidden="true">
                          {ini}
                        </span>
                      )}
                      <span className="hub-duotone" aria-hidden="true" />
                    </div>
                  </div>
                </figure>
                <header className="hs-otsikko">
                  <span className="hub-eyebrow">{R.lyhyt}</span>
                  <h1 className="hs-h1">{h.name}</h1>
                  {rooli && <p className="hs-rooli">{rooli}</p>}
                </header>
              </div>
              {fakta}
              {h.esittely && <p className="hs-esittely">{h.esittely}</p>}
              <Lyhyesti rivit={h.faktat} />
            </div>
            <div className="hs-oikea" data-tn-entry="henkilosivu">
              {nosto && <VisaNosto nosto={nosto} aloitaHref={aloitaHref} />}
              <PeliHylly
                otsikko={h.elatiivi ? `Pelaa ${h.elatiivi}` : `Pelaa: ${h.name}`}
                pelit={hyllyPelit}
                muista={h.aiheet.map((a) => ({ otsikko: a.otsikko, href: a.href, meta: a.meta }))}
                muistaOtsikko="Liittyvät visat"
              />
            </div>
          </div>
          <div className="hs-ala">
            <SukulaisLaatat
              otsikko={h.muut.otsikko}
              laatat={h.muut.laatat.map((l) => ({ ...l, href: henkiloHref(l.slug) }))}
              kaikki={{ n: h.muut.kaikki, href: h.muut.kaikkiHref }}
            />
            {h.samanaPaivana.length > 0 && h.birth && (
              <SukulaisLaatat
                otsikko={`Samana päivänä syntyneet (${h.birth.d}.${h.birth.m}.)`}
                laatat={h.samanaPaivana.map((l) => ({ ...l, href: henkiloHref(l.slug) }))}
              />
            )}
            <LahdeRivi wikipedia={h.wikipedia_url} />
          </div>
        </article>
      </div>
      {/* Pelibanneri samalla säännöllä kuin visasivuilla (Heikki 24.12.2026). */}
      {h.visa && <VisaPromot peli={visanPromo({ slug: null, collection: "tunnetut-henkilot" }, h.laji)} lahde="henkilosivu" />}
    </main>
  );
}
