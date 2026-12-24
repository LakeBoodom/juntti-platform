// HENKILÖHAASTEEN SIVU (pilotti 12.12.2026): /henkilo/<slug>, kun henkilö on pilotissa (lib/henkilohaaste/vaitteet.ts).
// Järjestys CD:n mukaan: hero + visa → pelit → suoritettu → lisää pelejä aiheesta → seuraavat henkilöt → pähkinänkuoressa.
// Metatiedot, otsikko, JSON-LD ja murupolku tulevat sivulta (page.tsx) kuten muillakin henkilöillä.
import type { CSSProperties, ReactNode } from "react";
import LahdeRivi from "@/components/tn20/hub/LahdeRivi";
import SukulaisLaatat, { type SukulaisLaatta } from "@/components/tn20/hub/SukulaisLaatat";
import type { HenkiloSivu } from "@/lib/henkilo";
import HaasteHenkilot from "./HaasteHenkilot";
import HenkiloHaaste from "./HenkiloHaaste";
import "./henkilohaaste.css";

const pisin = (t: string) => Math.max(...t.split(/\s+/).map((w) => w.length), 5);

export default function HaasteSivu({
  h, kategoria, rooli, kuva, ika, synttarit, syntynyt, aloitaHref, samanaPaivana,
}: {
  h: HenkiloSivu;
  kategoria: string;
  rooli: string;
  kuva: string | null;
  ika: number | null;
  synttarit: boolean;
  syntynyt: ReactNode;
  aloitaHref: string;
  samanaPaivana: { otsikko: string; laatat: SukulaisLaatta[] } | null;
}) {
  /* Aihevisa vain samasta lajista (nimiosuma voi tuoda esim. käsipallovisan), muuten yhteinen NHL-visa. */
  const oma = h.aiheet.find((a) => !a.href.startsWith("/henkilo/") && /leijon|kiekko|nhl|sm-liig|kalpa/i.test(a.otsikko));
  const visa = oma ?? { otsikko: "Suomalaiset NHL-ennätykset", href: "/visa/suomalaiset-nhl-ennatykset" };
  const lisaa = [
    { laji: "Kumpi?", otsikko: "Suomikiekon legendat", href: "/kumpi/suomikiekon-legendat", tyyli: "kumpi", merkki: "VS" },
    { laji: "Tupla tai kuitti", otsikko: "Jääkiekko", href: "/peli/tupla-tai-kuitti/sm-liiga", tyyli: "tupla", merkki: "×2" },
    { laji: "Tietovisa", otsikko: visa.otsikko, href: visa.href, tyyli: "visa", merkki: "?" },
  ];
  const hero = (
    <>
      <div className="hh-kuva">
        <span className="hh-kuva-paneeli" aria-hidden="true" />
        <span className="hh-kuva-kaari">
          {kuva && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={kuva} alt={h.name} width={320} height={400} fetchPriority="high" style={{ objectPosition: `${h.focal.x * 100}% ${h.focal.y * 100}%` }} />
          )}
        </span>
      </div>
      <header className="hh-nimio">
        <span className="hh-kategoria">{kategoria}</span>
        <h1 className="hh-h1" style={{ "--hh-lw": pisin(h.name) } as CSSProperties}>{h.name}</h1>
        {rooli && <p className="hh-rooli">{rooli}</p>}
        {/* Ikä ja syntymäpäivä pysyvät herossa hillittynä rivinä (Heikki 12.12.2026: synttärit ovat yksi ajuri). */}
        {ika !== null && (
          <p className="hh-ika">
            {synttarit && <span className="hh-synttarit">Synttärit tänään</span>}
            <span>{synttarit ? `Täyttää ${ika} vuotta` : `${ika} vuotta`}</span>
            <span>{syntynyt}</span>
          </p>
        )}
      </header>
    </>
  );
  return (
    <div className="hh">
      <HenkiloHaaste
        slug={h.slug}
        nimi={h.name}
        hero={hero}
        visa={{ id: h.visa!.id, aloitaHref, nosto: h.visaNosto! }}
        data={h.haaste!}
        jarjesta={h.nosto?.mittari ? { otsikko: h.nosto.otsikko, href: h.nosto.href } : null}
      />
      <section className="hh-osio" aria-labelledby="hh-lisaa-h">
        <h2 id="hh-lisaa-h" className="hh-osio-h">Testaa jääkiekkotietosi</h2>
        <div className="hh-lisaa">
          {lisaa.map((l) => (
            <a key={l.href} className="hh-lisa" href={l.href} data-tyyli={l.tyyli} data-tn-entry="henkilohaaste:aihe">
              <span className="hh-lisa-merkki" aria-hidden="true">{l.merkki}</span>
              <span className="hh-lisa-teksti">
                <span className="hh-lisa-laji">{l.laji}</span>
                <span className="hh-lisa-nimi">{l.otsikko}</span>
              </span>
            </a>
          ))}
        </div>
      </section>
      <HaasteHenkilot henkilot={h.haaste!.seuraavat} />
      <section className="hh-osio" aria-labelledby="hh-pahkina-h">
        <h2 id="hh-pahkina-h" className="hh-osio-h">{h.name} pähkinänkuoressa</h2>
        {h.faktat.length > 0 && (
          <dl className="hh-faktat">
            {h.faktat.map((f) => (
              <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
            ))}
          </dl>
        )}
        {h.esittely && (
          <details className="hh-lue">
            <summary>Lue lisää elämästä ja urasta</summary>
            <p>{h.esittely}</p>
            <LahdeRivi wikipedia={h.wikipedia_url} />
          </details>
        )}
      </section>
      {samanaPaivana && <SukulaisLaatat otsikko={samanaPaivana.otsikko} laatat={samanaPaivana.laatat} />}
    </div>
  );
}
