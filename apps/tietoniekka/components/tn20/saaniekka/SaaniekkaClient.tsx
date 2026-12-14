"use client";
// SÄÄNIEKKA — pelinäkymä ja tulos (CD "Sääniekka 1.0" 13.–14.12.2026; säännöt ja laskenta lib/saaniekka/saa.ts).
// Ei aloitusnäkymää: peli avautuu uusimman kierroksen karttaan. Aamu ja ilta vaihdetaan valitsimella, ja kumpikin jatkuu
// siitä, mihin jäi (localStorage tn_saaniekka, avaimena kierroksen päivä ja vuoro).
import { useEffect, useMemo, useRef, useState } from "react";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import PeliTulos from "@/components/tn20/pelikehys/PeliTulos";
import { kirjaaPelattuTanaan } from "@/components/tn20/etusivu5/PelattuTanaan";
import { seuraavatPelit } from "@/lib/pelimuodot";
import { tulosjakoteksti } from "@/lib/korttinimi";
import { kirjaaPelimuotoPeli } from "@/lib/pelimuotoPelit";
import {
  aikarivi, ero, jarjestys, kysymys, LAJIT, lukema, lyhytPvm, pisteet, saauutinen, sija, slottiNimi, SN_KOTI, SN_MAX, SN_NIMI, SN_SIVU,
  tasonimi, tunnus, tunti, VIHJE_HINTA, vihjeAsemat, type Asema, type Kierros,
} from "@/lib/saaniekka/saa";
import SaaKartta, { type Lapputieto } from "./SaaKartta";

/** v = valittu asema tehtävittäin, h = tehtävät joissa vihje, i = näytettävä tehtävä (6 = tulos), u = uusinta. */
type Tila = { v: string[]; h: number[]; i: number; u: boolean };
const TYHJA: Tila = { v: [], h: [], i: 0, u: false };
const MUISTI = "tn_saaniekka";

function lueMuisti(kierrokset: Kierros[]): Record<string, Tila> {
  const out: Record<string, Tila> = {};
  try {
    const m = JSON.parse(localStorage.getItem(MUISTI) ?? "{}") as Record<string, Tila>;
    for (const k of kierrokset) {
      const t = m[tunnus(k)];
      if (!t || !Array.isArray(t.v) || !Array.isArray(t.h) || t.v.length > 6) continue;
      if (!t.v.every((id, i) => k.tehtavat[i].asemat.some((a) => a.id === id))) continue;
      if (!(t.i >= 0 && t.i <= t.v.length) || t.i < t.v.length - 1) continue;
      out[tunnus(k)] = { v: t.v, h: t.h, i: t.i, u: !!t.u };
    }
  } catch { /* yksityinen selaus */ }
  return out;
}
const kierroksenNimi = (k: Kierros) => `${slottiNimi(k.slotti)} ${lyhytPvm(k.pvm)} klo ${tunti(k.slotti)}`;

export default function SaaniekkaClient({ kierrokset, tanaan }: { kierrokset: Kierros[]; tanaan: string }) {
  const [auki, setAuki] = useState(0);
  const [tilat, setTilat] = useState<Record<string, Tila>>({});
  const k = kierrokset[auki];
  const t = tilat[tunnus(k)] ?? TYHJA;
  const jatko = useRef<HTMLButtonElement>(null);
  const otsikko = useRef<HTMLHeadingElement>(null);

  useEffect(() => setTilat(lueMuisti(kierrokset)), [kierrokset]);
  const paivita = (uusi: Tila) => {
    const m = { ...tilat, [tunnus(k)]: uusi };
    setTilat(m);
    try { localStorage.setItem(MUISTI, JSON.stringify(m)); } catch { /* yksityinen selaus */ }
  };

  const tulokset = useMemo(() => t.v.map((id, i) => {
    const teht = k.tehtavat[i], a = teht.asemat.find((x) => x.id === id)!;
    return { teht, a, sija: sija(teht, a), vihje: t.h.includes(i), p: pisteet(teht, a, t.h.includes(i)) };
  }), [k, t]);
  const summa = tulokset.reduce((s, r) => s + r.p, 0);
  const osumia = tulokset.filter((r) => r.sija === 1).length;

  /* Vaihto tehtävästä toiseen: sivu ylös ja fokus kysymykseen. */
  const alkuun = () => requestAnimationFrame(() => { window.scrollTo({ top: 0 }); otsikko.current?.focus({ preventScroll: true }); });

  if (t.i >= 6) {
    const toinen = kierrokset.findIndex((_, i) => i !== auki);
    return (
      <div className="sn" data-iho="tumma">
        <Pelipalkki iho="tumma" peli={SN_NIMI} koti={SN_KOTI} />
        <PeliTulos
          luku={summa} yksikko={`/ ${SN_MAX} p`} tasonimi={tasonimi(summa)} lause={`${kierroksenNimi(k)} · Täysosumia ${osumia} / 6`}
          lisa={
            <ol className="sn-rivit" aria-label="Tehtävät">
              {tulokset.map((r) => (
                <li key={r.teht.laji}>
                  <span><b>{LAJIT[r.teht.laji].otsikko}</b><span>{[r.a.n, `${r.sija}. sija`, r.vihje && "vihje"].filter(Boolean).join(" · ")}</span></span>
                  <strong>{r.p} p</strong>
                </li>
              ))}
            </ol>
          }
          jako={{ teksti: tulosjakoteksti(`${SN_NIMI} ${lyhytPvm(k.pvm)}`, `sain ${summa}/${SN_MAX} pistettä`), url: typeof location === "undefined" ? null : `${location.origin}${SN_SIVU}`, natiiviOtsikko: SN_NIMI }}
          toiminnotEnsin
          toiminnot={[
            ...(toinen >= 0 ? [{ teksti: `Pelaa ${kierrokset[toinen].slotti}kierros ${lyhytPvm(kierrokset[toinen].pvm)}`, onClick: () => { setAuki(toinen); alkuun(); } }] : []),
            { teksti: "Pelaa uudelleen", onClick: () => { paivita({ ...TYHJA, u: true }); alkuun(); } },
            { teksti: SN_KOTI.nimi, href: SN_KOTI.href },
          ]}
          jalki={<Lisatiedot />}
          seuraavat={seuraavatPelit("saaniekka", "luonto")}
        />
      </div>
    );
  }

  const teht = k.tehtavat[t.i];
  const vastattu = t.v.length > t.i;
  const tulos = tulokset[t.i];
  const vihje = t.h.includes(t.i);
  const ehdokkaat = vihjeAsemat(teht);

  const valitse = (a: Asema) => {
    if (vastattu) return;
    paivita({ ...t, v: [...t.v, a.id] });
    requestAnimationFrame(() => jatko.current?.focus());
  };
  const eteenpain = () => {
    if (t.i === 5) {
      void kirjaaPelimuotoPeli({ pelimuoto: "saaniekka", avain: tunnus(k), taso: `${t.u ? "uusinta" : "ensi"}/${t.h.length}`, oikein: osumia, yhteensa: 6, pisteet: summa });
      if (k.pvm === tanaan) kirjaaPelattuTanaan("saaniekka");
    }
    paivita({ ...t, i: t.i + 1 });
    alkuun();
  };
  const tieto = (a: Asema): Lapputieto => {
    if (!vastattu) return { tila: !vihje ? "valittavissa" : ehdokkaat.includes(a) ? "ehdokas" : "himmea", rivi2: a.t, label: a.nimi };
    const l = lukema(teht.laji, a.v), oikea = sija(teht, a) === 1, oma = a.id === tulos.a.id;
    return {
      tila: oikea ? "oikea" : oma ? "oma" : "muu", rivi2: `${oikea ? "✓ " : oma ? "● " : ""}${l}`, ponnahda: oikea && oma,
      label: `${a.nimi}, ${l}${oikea ? ", oikea vastaus" : ""}${oma ? ", valintasi" : ""}`,
    };
  };
  const uutinen = vastattu ? saauutinen(teht) : null;
  const [karki, toinen] = jarjestys(teht), jaettu = karki.v === toinen.v; /* täysosuman lukema on jo tulosrivillä */

  return (
    <div className="sn" data-iho="tumma">
      <Pelipalkki iho="tumma" peli={SN_NIMI} koti={SN_KOTI} tila={`${t.i + 1}/6 · ${summa} p`} pelissa paluuNuoli />
      <main className="sn-main">
        <h1 className="pk-sr">{SN_NIMI}</h1>
        <div className="sn-yla">
          {kierrokset.length > 1 && (
            <div className="sn-valitsin" role="group" aria-label="Kierros">
              {kierrokset.map((x, i) => (
                <button key={tunnus(x)} type="button" aria-pressed={i === auki} onClick={() => setAuki(i)}>{kierroksenNimi(x)}</button>
              ))}
            </div>
          )}
          <h2 className="sn-kysymys" ref={otsikko} tabIndex={-1}>{kysymys(teht)}</h2>
          <p className="sn-aika">{aikarivi(k, teht.laji, tanaan)}</p>
        </div>
        <SaaKartta key={`${tunnus(k)}-${t.i}`} asemat={teht.asemat} tieto={tieto} valitse={valitse} lukittu={vastattu} />
        <div className="sn-palaute">
          <div aria-live="polite" className="sn-live">
            {vastattu && (
              <section className="sn-kortti sn-tulos">
                <b>{tulos.sija === 1 ? "Täysosuma!" : `${tulos.sija}. sija`}</b>
                <strong>+{tulos.p} p</strong>
                <span>{tulos.a.nimi} · {lukema(teht.laji, tulos.a.v)}</span>
                {tulos.sija > 1 && <span>Ero kärkeen {ero(teht.laji, Math.abs(tulos.a.v - karki.v))}</span>}
              </section>
            )}
            {!vastattu && vihje && (
              <section className="sn-kortti sn-vihje">
                <span>Vihje −{VIHJE_HINTA} p · kärki on näiden joukossa</span>
                <b>{ehdokkaat.map((a) => a.n).join(" · ")}</b>
              </section>
            )}
          </div>
          {!vastattu && !vihje && (
            <button type="button" className="sn-vihjenappi" onClick={() => paivita({ ...t, h: [...t.h, t.i] })}>Vihje <span>−{VIHJE_HINTA} p</span></button>
          )}
          {vastattu && (
            <button type="button" ref={jatko} className="tn-cta-lime sn-jatko" onClick={eteenpain}>{t.i === 5 ? "Katso tulos" : "Seuraava kartta"} <span aria-hidden="true">→</span></button>
          )}
          {uutinen && <section className="sn-kortti sn-uutinen">{(tulos.sija > 1 || jaettu) && <b>{uutinen.otsikko}</b>}<p>{uutinen.teksti}</p></section>}
        </div>
      </main>
    </div>
  );
}

function Lisatiedot() {
  return (
    <div className="pk-ohjeet">
      <details className="pk-ohje">
        <summary>Säännöt <span aria-hidden="true">+</span></summary>
        <div className="pk-ohje-sisalto">
          <ul>
            <li>Kierroksessa on kuusi karttaa. Valitse joka kartalta asema, jolla oli kysytty sään ääriarvo.</li>
            <li>Paras asema tuo 100 pistettä ja heikoin 0. Muut saavat pisteitä sen mukaan, miten lähellä kärkeä niiden lukema oli.</li>
            <li>Vihje näyttää kolme parasta asemaa ja maksaa {VIHJE_HINTA} pistettä.</li>
            <li>Uusi kierros julkaistaan joka päivä klo 5.30 ja 18.30.</li>
          </ul>
        </div>
      </details>
      <details className="pk-ohje">
        <summary>Havaintolähteet <span aria-hidden="true">+</span></summary>
        <div className="pk-ohje-sisalto">
          Havainnot: <a href="https://www.ilmatieteenlaitos.fi/avoin-data" rel="noopener">Ilmatieteen laitos</a>, avoin data,{" "}
          <a href="https://creativecommons.org/licenses/by/4.0/deed.fi" rel="noopener">CC BY 4.0</a>. Tietoniekka on poiminut havainnoista kuusi asemaa
          jokaiseen tehtävään, rajannut näkyvyyden 20 kilometriin ja lyhentänyt asemien nimiä. Yksittäiset lukemat ovat tarkistamattomia. Karttapohja: Natural Earth.
        </div>
      </details>
    </div>
  );
}
