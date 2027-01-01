"use client";
// TIETOVISAN TULOKSEN NOSTOT (Heikki 1.1.2027): visan oman kokoelman banneri ja Kokeile heti -rivi. Osat ja mittaus ovat yhteiset pelien
// tuloksen kanssa (jatko/Nostot.tsx), täällä on tietovisan valinta: Ajankohtaista nyt -osion visat ja pelit eivät toistu. Ehdokkaat
// palvelimelta: lib/promo/kokoelmabannerit.ts tuloksenBanneri, lib/visa3/samasta.ts ja paiva.ts.
import { useEffect, useMemo, useState } from "react";
import type { Kokoelmabanneri as BannerinData } from "@/lib/promo/kokoelmabannerit";
import type { Pelipromo } from "@/lib/promo/tyypit";
import { KORTTEJA } from "@/lib/suositukset/jatkoValinta";
import { SUOSITTELEE } from "@/lib/suositukset/suosittelee";
import type { Paiva3, Samastapeli3, Tulos3 } from "@/lib/visa3/tyypit";
import { bannerinVisat, KokeileRivi, TuloksenBanneri, usePelatut, type Nakyma } from "../jatko/Nostot";
import { haePaiva, usePaiva } from "./JaettuLohko";

/** Ajankohtaista nyt -osion visat: id:t ja osoitteet. */
const paivanVisat = (p: Paiva3 | null) => (p ? [p.visa?.quizId, p.sankari?.quizId, ...p.tapahtumat.map((t) => t.href)].filter((x): x is string => !!x) : []);

/* ── Kokoelmabanneri ja visan henkilön tai kaupungin oma sivu ── */
export function Kokoelma({ b, linkki, pois, nakyma }: { b: BannerinData | null; linkki: Tulos3["linkki"]; /** Seuraavan visan kysymys. */ pois: string[]; nakyma: Nakyma }) {
  const pelatut = usePelatut();
  const [paiva, setPaiva] = useState<Paiva3 | null>(null);
  useEffect(() => { let elossa = true; void haePaiva().then((p) => { if (elossa) setPaiva(p); }); return () => { elossa = false; }; }, []);
  const poissa = pois.join();
  const visat = useMemo(() => (b ? bannerinVisat(b.visat, pelatut, [...poissa.split(","), ...paivanVisat(paiva)]) : []), [b, pelatut, poissa, paiva]);
  const nakyy = b && visat.length > 0 ? b : null;
  /* Henkilön tai kaupungin oma sivu. Kokoelmaan vie bannerin nappi. */
  const omaSivu = !nakyy || !linkki.href.startsWith("/kokoelma");
  return (
    <section className="v3-osio v3-kokoelma" aria-label={nakyy?.nimi ?? linkki.teksti}>
      {nakyy && <TuloksenBanneri b={nakyy} visat={visat} lahde="tulos" nakyma={nakyma} />}
      {omaSivu && <a className="kr3-kaikki" href={linkki.href} data-tn-entry="visasivu3:kokoelma:tulos">{linkki.teksti} <span aria-hidden="true">→</span></a>}
    </section>
  );
}

/* ── Kokeile heti: saman aiheen pelit, Aikamatka ja etusivun kierto ── */
const SAMAA_AIHETTA = 2;

/** Neljä eri pelimuotoa. `omat` = Kumpi? ja Yhdistä visan kokoelman aiheesta täytteen päivän aiheen sijaan, `pois` = pelit, jotka
 *  näkyvät jo muualla. */
export function kokeiltavat(aiheen: Samastapeli3[], taytto: Pelipromo[], omat: Pelipromo[], pois: string[]): Pelipromo[] {
  const aihe = aiheen.filter((p) => !pois.includes(p.laji)).slice(0, SAMAA_AIHETTA);
  const varatut = new Set<string>([...pois, ...aihe.map((p) => p.laji)]);
  return [...aihe.map((p) => p.promo), ...taytto.filter((p) => !varatut.has(p.avain)).map((p) => omat.find((o) => o.avain === p.avain) ?? p)].slice(0, KORTTEJA);
}

export function KokeileHeti({ pelit, omat, oma, nakyma }: { pelit: Samastapeli3[]; omat: Pelipromo[]; /** Visan oma kokoelma: Aikamatkan visan jälkeen ei Aikamatkaa. */ oma: string; nakyma: Nakyma }) {
  const { ref, paiva } = usePaiva();
  const pois = [paiva?.saa && "saaniekka", paiva?.kelikamera && "kelikamera", oma === "/aikamatka" && "aikamatka"].filter((x): x is string => !!x);
  const kortit = paiva === undefined ? [] : kokeiltavat(pelit, paiva?.kokeile ?? [], omat, pois);
  /* Pelit linkkeinä, kunnes päivän kortit ovat täällä, ja niiden tilalla, jos haku ei onnistu. */
  const linkit = paiva ? [] : SUOSITTELEE.filter((s) => !s.voimassa && s.kohde !== "tupla" && !pois.includes(s.kohde) && !kortit.some((k) => k.avain === s.kohde)).slice(0, KORTTEJA - kortit.length);
  if (!kortit.length && !linkit.length) return null;
  return (
    <section ref={ref} className="v3-osio v3-kokeile-heti" aria-labelledby="v3-kokeile-heti-h" aria-busy={paiva === undefined || undefined}>
      <div className="kr3-otsake"><h2 id="v3-kokeile-heti-h" className="kr3-h2">Kokeile heti</h2></div>
      <div className="v3-kokeile-heti-sis">
        {kortit.length > 0 && <KokeileRivi kortit={kortit} lahde="tulos" nakyma={nakyma} />}
        {linkit.length > 0 && (
          <div className="v3-kokeile-linkit">
            {linkit.map((s) => <a key={s.kohde} className="kr3-kaikki" href={s.href} data-tn-entry={`tulos:kokeile:${s.kohde}`}>{`${s.nimi} →`}</a>)}
          </div>
        )}
      </div>
    </section>
  );
}
