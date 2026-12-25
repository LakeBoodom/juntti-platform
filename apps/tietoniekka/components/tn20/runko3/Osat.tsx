// KOKOELMARUNKO 3 — palvelinosat: Ajankohtaista nyt, sisältöosio, Laura ja Mikko suosittelevat, linkit muualle.
import { kuvaTaiEmoji } from "@/components/tn20/lapset/LastenKortit";
import { LASTEN_AIHEET } from "@/lib/lapset/juontajat";
import type { ReactNode } from "react";
import { pieniKuva } from "@/lib/pieniKuva";
import { katko } from "@/lib/kokoelmat/data";
import type { AjankohtaistaRivi, Osio3, Suosituskortti, VuosikymmenLinkki } from "@/lib/kokoelmat/runko3/data";
import Henkilokortit from "./Henkilokortit";
import NaytaKaikki from "./NaytaKaikki";
import { KorttiKehote, OsioLaskuri } from "./Pelattu";

export function Ajankohtaista({ otsikko = "Ajankohtaista nyt", rivit, entry }: { otsikko?: string; rivit: AjankohtaistaRivi[]; entry: string }) {
  return (
    <section className="kr3-osio" aria-labelledby="kr3-ajan-h" data-tn-entry={entry}>
      <div className="kr3-otsake"><h2 id="kr3-ajan-h" className="kr3-h2">{katko(otsikko)}</h2></div>
      <div className="kr3-ajan">
        {rivit.map((r) => (
          <a key={r.avain} className="kr3-ajan-rivi" href={r.href}>
            <span className="kr3-ajan-merkki">{r.luku != null && <><span className="kr3-ajan-luku">{r.luku}</span>{" "}</>}{r.merkki}</span>{" "}
            <span className="kr3-ajan-teksti">{katko(r.teksti)}</span>{" "}
            <span className="kr3-go">Pelaa →</span>
          </a>
        ))}
      </div>
    </section>
  );
}

type OsioProps = { osio: Osio3; /** Tietokoneella puolikas palsta (aikajanan yhden visan osiot). */ puoli?: boolean; entry: string; mainos?: ReactNode };

export function Sisaltoosio({ osio, puoli, entry, mainos }: OsioProps) {
  const id = `osio-${osio.slug}`;
  const lapset = LASTEN_AIHEET[osio.slug];
  return (
    <section id={id} className="kr3-osio" aria-labelledby={`${id}-h`} data-tn-entry={entry} data-mainos={mainos ? "" : undefined} data-puoli={puoli || undefined}>
      <div className="kr3-otsake">
        <h2 id={`${id}-h`} className="kr3-h2">{katko(osio.otsikko)}</h2>
        <OsioLaskuri idt={osio.visat.map((v) => v.id)} />
      </div>
      <div className="kr3-osio-runko">
        <div className="kr3-osio-paa" data-maara={Math.min(osio.visat.length, 7)}>
          <div id={`${id}-kortit`} className="kr3-visat">
            {osio.visat.map((v) => (
              <a key={v.id} className="kr3-visa" href={v.href}>
                <span className="kr3-kuva">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {v.kuva && <img src={pieniKuva(v.kuva)} alt="" loading="lazy" decoding="async" style={v.kuvaPos ? { objectPosition: v.kuvaPos } : undefined} />}
                  {/* Kuvaton lasten visa: sama emojipohja kuin Lasten visat -sivulla. */}
                  {!v.kuva && v.lapsille && kuvaTaiEmoji(null, lapset?.emoji ?? "⭐", lapset?.aksentti ?? "#2F6B45")}
                </span>
                <h3 className="kr3-visa-nimi">{katko(v.nimi)}</h3>
                <KorttiKehote id={v.id} />
              </a>
            ))}
          </div>
          <NaytaKaikki maara={osio.visat.length} kortit={`${id}-kortit`} />
        </div>
        {mainos}
      </div>
    </section>
  );
}

/** Henkilökortit: pyöreä kuva ja nimi. Kehote on sama kuin visakortissa; henkilösivu alkaa henkilön visalla. */
export function Henkiloosio({ osio, entry, mainos }: OsioProps) {
  const id = `osio-${osio.slug}`;
  return (
    <section id={id} className="kr3-osio" aria-labelledby={`${id}-h`} data-tn-entry={entry} data-mainos={mainos ? "" : undefined}>
      <div className="kr3-otsake"><h2 id={`${id}-h`} className="kr3-h2">{katko(osio.otsikko)}</h2></div>
      <div className="kr3-osio-runko">
        <Henkilokortit id={`${id}-kortit`} kortit={osio.visat.map(({ nimi, href, kuva, kuvaPos }) => ({ nimi, href, kuva, kuvaPos }))} />
        {mainos}
      </div>
    </section>
  );
}

/** Tunnusosa: valinta vie Aikamatkan vuosikymmensivulle (vuosikymmenen peli ja vuodet). */
export function Vuosikymmenet({ lista, entry }: { lista: VuosikymmenLinkki[]; entry: string }) {
  return (
    <section className="kr3-osio" aria-labelledby="kr3-vk-h" data-tn-entry={entry}>
      <div className="kr3-otsake"><h2 id="kr3-vk-h" className="kr3-h2">Valitse vuosikymmen</h2></div>
      <div className="kr3-vuosikymmenet">
        {lista.map((d) => (
          <a key={d.alku} className="kr3-vuosikymmen" href={d.href}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/20/aikamatka/vuosikymmenet/${d.alku}-640.webp`} alt="" loading="lazy" decoding="async" />
            <span>{d.nimi}</span>
          </a>
        ))}
      </div>
    </section>
  );
}

/** 640 px:n kopio, tai 360 px:n, jos isompaa ei ole tarvittu. */
const isoKuva = (src: string) => { const iso = pieniKuva(src, "640"); return iso === src ? pieniKuva(src) : iso; };

/** Sama kuva jokaisessa kokoelmassa (Heikki 24.12.2026), siksi vakio eikä asetus. */
const JUONTAJAT = "/juontajat/molemmat-innostuneet-800.webp";

export function Suosittelevat({ kortit, entry }: { kortit: Suosituskortti[]; entry: string }) {
  if (!kortit.length) return null;
  return (
    <section className="kr3-suositus" aria-labelledby="kr3-suositus-h" data-tn-entry={entry}>
      <div className="kr3-suositus-sisus">
        <div className="kr3-suositus-paa">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="kr3-juontajat" src={pieniKuva(JUONTAJAT, "640")} alt="Laura ja Mikko" loading="lazy" decoding="async" />
          <h2 id="kr3-suositus-h" className="kr3-suositus-h">Laura ja Mikko suosittelevat</h2>
        </div>
        <div className="kr3-suositus-kortit">
          {kortit.map((k, i) => (
            <a key={k.avain} className="kr3-suosituskortti" href={k.href}>
              <span className="kr3-kuva">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {/* Ensimmäinen kortti on puhelimessa koko ruudun levyinen. */}
                {k.kuva && <img src={i === 0 ? isoKuva(k.kuva) : pieniKuva(k.kuva)} alt="" loading="lazy" decoding="async" style={k.kuvaPos ? { objectPosition: k.kuvaPos } : undefined} />}
              </span>
              <span className="kr3-suositus-teksti">
                <span className="kr3-suositus-merkki" style={{ color: k.vari }}>{k.merkki}</span>
                <h3 className="kr3-visa-nimi">{katko(k.nimi)}</h3>
                <span className="kr3-go">Pelaa →</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Muualla({ otsikko, linkit }: { otsikko: string; linkit: { nimi: string; href: string }[] }) {
  return (
    <section className="kr3-osio" aria-labelledby="kr3-muualla-h">
      <div className="kr3-otsake"><h2 id="kr3-muualla-h" className="kr3-h2">{katko(otsikko)}</h2></div>
      <nav className="kr3-linkit" aria-labelledby="kr3-muualla-h">
        {linkit.map((l) => <a key={l.href} href={l.href}><span>{katko(l.nimi)}</span><span aria-hidden="true">→</span></a>)}
      </nav>
    </section>
  );
}
