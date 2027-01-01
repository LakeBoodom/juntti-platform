// KOKOELMABANNERI (Heikki 1.1.2027): yhden visakokoelman esittely ja kahdeksan visaa. Väriosa kokoelman värillä, jokainen visa omana
// linkkinään. Koko omasta leveydestä: leveä 800–1184, puhelin 288–799. Data ja päivän kokoelma: lib/promo/kokoelmabannerit.ts.
import type { CSSProperties } from "react";
import { leveinRivi, nimenRivit } from "@/lib/kokoelmat/runko3/nauha";
import { katko } from "@/lib/kokoelmat/data";
import type { Kokoelmabanneri as Data } from "@/lib/promo/kokoelmabannerit";
import "./varafontti.css";
import "./kokoelmabanneri.css";

/** Visan nimi enintään kahdella rivillä: leveimmän rivin merkit parhaassa jaossa (sanaväli tai tavutuskohta). CSS laskee tästä koon. */
function rivinMerkit(nimi: string): number {
  const osat = nimi.split(/(?<=[ \u00AD\u200B])/), pituus = (o: string[]) => o.join("").trim().replace(/\u200B|\u00AD(?!$)/g, "").length;
  return Math.max(6, Math.min(...osat.map((_, i) => Math.max(pituus(osat.slice(0, i + 1)), pituus(osat.slice(i + 1))))));
}

export default function Kokoelmabanneri({ b, entry }: { b: Data; /** Paikan lähde mittaukseen, esim. "karttapelit": data-tn-entry on "karttapelit:kokoelmabanneri:<kokoelma>", napissa ja visoissa oma pääte. */ entry: string }) {
  const rivit = nimenRivit(b.nimi), lahde = `${entry}:kokoelmabanneri:${b.kokoelma}`, id = `kokoelmabanneri-${b.kokoelma}`;
  return (
    <section className="kob" style={{ "--vari": b.vari } as CSSProperties} aria-labelledby={id} data-tn-entry={lahde}>
      <div className="kob-k">
        <div className="kob-vari">
          <div className="kob-sisus">
            <h2 id={id} className="kob-nimi" data-rivit={rivit.length} style={{ "--em": leveinRivi(rivit) } as CSSProperties}>
              {rivit.map((r, i) => <span key={r} data-pisteet={/[äöå]/i.test(r) || undefined}>{r}{i < rivit.length - 1 && " "}</span>)}
            </h2>
            {/* "1980-luvulle" ei katkea yhdysmerkistä. */}
            <p className="kob-teksti">{katko(b.teksti).replace(/(\d-)\u200B?(?=\p{L})/gu, "$1\u2060")}</p>
            <a className="kob-nappi" href={b.href} data-tn-entry={`${lahde}:nappi`}>{b.nappi}</a>
          </div>
        </div>
        <ul className="kob-visat" aria-labelledby={id} data-tn-entry={`${lahde}:visat`}>
          {b.visat.map((v) => (
            <li key={v.id}>
              <a href={v.href}>
                <span className="kob-kuva" data-sovitus={v.sovitus}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={v.kuva} alt="" width={320} height={200} loading="lazy" decoding="async" style={{ objectPosition: v.pos }} />
                </span>
                <span className="kob-visa" style={{ "--lw": rivinMerkit(katko(v.nimi)) } as CSSProperties}>{katko(v.nimi)}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
