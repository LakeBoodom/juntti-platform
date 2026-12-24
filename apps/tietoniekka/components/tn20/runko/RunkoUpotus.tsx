"use client";
// VASTATTAVA KYSYMYS HERON ALLA (Heikki 24.12.2026): heron nappi ja upotus pelaavat samaa visaa. Ensikävijälle päivän
// nosto (palvelin), palaavalle seuraava pelaamaton siitä eteenpäin (sama sääntö kuin RunkoHeroCta). Kohde valitaan
// kerran sivun latauksessa: se ei vaihdu kesken pelin, vaikka visa merkitään pelatuksi. Pelikortti on Luonnon
// KorttiVisa sellaisenaan (muoto "upotus"): kysymyksestä 2 eteenpäin peli jatkuu samassa kortissa.
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import KorttiVisa, { LuontoJatko } from "@/components/tn20/luonto2/KorttiVisa";
import type { RunkoKohde } from "@/lib/kokoelmat/data";
import { kohteenKuva } from "@/lib/kokoelmat/upotus";
import type { Kysymys, VisaKortti } from "@/lib/luonto2/tyypit";
import { luePelatut } from "@/lib/pelatutPelit";
import "@/app/(tn20)/kokoelma/luonto/luonto2.css";
import "./upotus.css";

type Arvo = { kortti: VisaKortti; href: string };
const Konteksti = createContext<Arvo | null>(null);

/** Palaavan pelaajan visa ei ole palvelimen antamissa korteissa → ensimmäinen kysymys samasta rajapinnasta kuin jatko. */
async function haeKortti(v: RunkoKohde): Promise<VisaKortti | null> {
  try {
    const r = await fetch(`/api/luonto/visa?slug=${encodeURIComponent(v.slug)}`);
    if (!r.ok) return null;
    const { kysymykset } = (await r.json()) as { kysymykset: Kysymys[] };
    return kysymykset[0]?.nro === 1 ? { slug: v.slug, id: v.id, nimi: v.nimi, ...kohteenKuva(v), maara: kysymykset.length, alku: kysymykset[0] } : null;
  } catch {
    return null;
  }
}

/** Enintään näin monta visaa kokeillaan palaavalle, sitten jää päivän nosto. */
const YRITYKSIA = 4;

export function UpotusKehys({ kortit, jarjestys, children }: { kortit: VisaKortti[]; jarjestys: RunkoKohde[]; children: ReactNode }) {
  const [kortti, setKortti] = useState(kortit[0]);
  useEffect(() => {
    let peruttu = false;
    const pelatut = luePelatut();
    if (!pelatut.has(kortit[0].id)) return;
    const i0 = Math.max(0, jarjestys.findIndex((v) => v.id === kortit[0].id));
    const kierto = [...jarjestys.slice(i0), ...jarjestys.slice(0, i0)].filter((v) => v.slug && !pelatut.has(v.id));
    void (async () => {
      for (const v of kierto.slice(0, YRITYKSIA)) {
        const k = kortit.find((x) => x.id === v.id) ?? (await haeKortti(v));
        if (peruttu) return;
        if (k) return setKortti(k);
      }
    })();
    return () => {
      peruttu = true;
    };
  }, [kortit, jarjestys]);
  const href = jarjestys.find((v) => v.id === kortti.id)?.href ?? `/visa/${kortti.slug}`;
  return (
    <LuontoJatko kortit={kortit}>
      <Konteksti.Provider value={{ kortti, href }}>{children}</Konteksti.Provider>
    </LuontoJatko>
  );
}

/** Heron nappi ilman visan nimeä: kysymys on heti napin alla. */
export function UpotusCta() {
  const a = useContext(Konteksti);
  if (!a) return null;
  return (
    <a className="rk-cta-ryhma" href={a.href}>
      <span className="rk-cta tn-cta-lime">Aloita visa <span aria-hidden="true">→</span></span>
    </a>
  );
}

export function UpotusKortti({ entry }: { entry: string }) {
  const a = useContext(Konteksti);
  if (!a) return null;
  return (
    <section className="rk-upotus" aria-labelledby="rk-upotus-h" data-tn-entry={entry}>
      <h2 id="rk-upotus-h" className="rk-sr">Vastaa heti</h2>
      <KorttiVisa key={a.kortti.slug} kortti={a.kortti} avain="vastaa" muoto="upotus" />
    </section>
  );
}
