// LEVEÄ VISAKORTTI pelin tuloksessa (Heikki 2.1.2027, CC-brief 1 luku 7): Päivän visa etusivun kortin sisällöllä (merkki, koukku, teksti
// ja kuva). Pelatun tilalla Suosittu visa samassa kortissa ilman päivää. Nappi on reunaviivalla, koska näkymän lime on seuraavan pelin kehys.
// Käyttäjät: PelinNostot.tsx ja Sääniekka (saaniekka/SaaValinta.tsx).
/* eslint-disable @next/next/no-img-element */
import type { CSSProperties } from "react";
import { lyhennettyNimi } from "@/lib/korttinimi";
import { pieniKuva } from "@/lib/pieniKuva";
import type { Levea } from "@/lib/suositukset/jatko";
import { katko } from "@/lib/tavuta";

/** Pisin katkeamaton osa (KORTTISÄÄNTÖ --sana). */
export const pisinOsa = (t: string) => ({ "--sana": Math.max(...t.split(/[\s\u200B\u00AD]+/).map((s) => s.length), 6) }) as CSSProperties;
/** Puhelimessa 640 px:n kopio, tietokoneella alkuperäinen. */
export const kuvalahteet = (kuva: string) => { const k = pieniKuva(kuva, "640"); return k === kuva ? undefined : `${k} 640w, ${kuva} 1280w`; };

export default function LeveaVisa({ v, entry }: { v: Levea; entry: string }) {
  const otsikko = katko(v.paiva ? v.otsikko : lyhennettyNimi(v.otsikko), true);
  return (
    <section className="lv" aria-labelledby={`lv-${v.id}`}>
      <a className="lv-kortti" href={v.href} data-tn-entry={entry} data-kuva={v.kuva ? "" : undefined}>
        {v.kuva && <img src={v.kuva} srcSet={kuvalahteet(v.kuva)} sizes="(min-width: 768px) 720px, 100vw" alt="" loading="lazy" decoding="async" style={v.kuvaPos ? { objectPosition: v.kuvaPos } : undefined} />}
        <span className="lv-sis">
          <span className="lv-merkki" style={v.paiva && ({ "--lv-vari": `var(--pv-${v.paiva.vari})` } as CSSProperties)}>{v.paiva ? `Päivän visa ${v.paiva.teksti}` : "Suosittu visa"}</span>
          <h2 id={`lv-${v.id}`} className="lv-otsikko" style={pisinOsa(otsikko)}>{otsikko}</h2>
          {v.teksti && <span className="lv-teksti">{v.teksti}</span>}
          <span className="lv-nappi">{v.paiva ? "Pelaa päivän visa" : "Pelaa visa"}</span>
        </span>
      </a>
    </section>
  );
}
