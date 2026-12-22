"use client";
// SÄÄNIEKKA — pelinäkymä ja tulos (CD "Sääniekka 1.0" 13.–14.12.2026; säännöt ja laskenta lib/saaniekka/saa.ts).
// Ei aloitusnäkymää: peli avautuu uusimman kierroksen karttaan. Aamu ja ilta vaihdetaan valitsimella, ja kumpikin jatkuu
// siitä, mihin jäi (localStorage tn_saaniekka, avaimena kierroksen päivä ja vuoro).
import { useEffect, useMemo, useRef, useState } from "react";
import Pelipalkki from "@/components/tn20/pelikehys/Pelipalkki";
import PeliTulos from "@/components/tn20/pelikehys/PeliTulos";
import { kirjaaPelattuTanaan } from "@/components/tn20/etusivu5/PelattuTanaan";
import { KaveriRivi } from "@/components/tn20/kaveri/Kaveri";
import type { KaverinTulos } from "@/lib/kaveri";
import { seuraavatPelit, type Pelimuoto } from "@/lib/pelimuodot";
import JakoIkkuna from "@/components/tn20/jako/JakoIkkuna";
import { kirjaaKartta } from "@/lib/karttamittaus";
import { SN_JAKO_PERUS, snTuloslause } from "@/lib/karttapelijako";
import { esikatselu } from "@/lib/esikatselu";
import { kirjaaPelimuotoPeli } from "@/lib/pelimuotoPelit";
import { merkitseKarttapassiin } from "@/lib/karttapassi";
import {
  aikarivi, asemanNimi, ero, jarjestys, kysymys, LAJIT, lukema, lyhytPvm, pisteet, saauutinen, sija, slottiNimi, SN_KOTI, SN_MAX, SN_NIMI, SN_SIVU,
  tasonimi, tunnus, tunti, VIHJE_HINTA, vihjeAsemat, type Asema, type Kierros, type Tehtava,
} from "@/lib/saaniekka/saa";
import { kirjaaAloitus } from "@/lib/pelimittaus";
import SaaOhjeet from "./SaaOhjeet";
import SaaKartta, { type Lapputieto } from "./SaaKartta";

/** v = valittu asema tehtävittäin, h = tehtävät joissa vihje, i = näytettävä tehtävä (6 = tulos), u = uusinta.
 *  e = ensimmäinen kierros uusinnan aikana ja jälkeen: se on virallinen tulos, koska uusinnassa vastaukset on jo nähty.
 *  p = virallinen pistemäärä, kun kierros on pelattu (etusivun kortti lukee sen). */
type Yritys = { v: string[]; h: number[] };
type Tila = Yritys & { i: number; u: boolean; e?: Yritys; p?: number };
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
      const e = t.e && Array.isArray(t.e.v) && Array.isArray(t.e.h) && t.e.v.length === 6 && t.e.v.every((id, i) => k.tehtavat[i].asemat.some((a) => a.id === id)) ? { v: t.e.v, h: t.e.h } : undefined;
      out[tunnus(k)] = { v: t.v, h: t.h, i: t.i, u: !!t.u, e, p: typeof t.p === "number" ? t.p : undefined };
    }
  } catch { /* yksityinen selaus */ }
  return out;
}
/** Muut kierrokset säilyvät (haastelinkki voi avata vanhan); enintään 12 uusinta. */
function kirjoitaMuisti(avain: string, tila: Tila) {
  try {
    const m = { ...(JSON.parse(localStorage.getItem(MUISTI) ?? "{}") as Record<string, Tila>), [avain]: tila };
    const pidetaan = Object.keys(m).filter((a) => a !== avain).sort().slice(-11).concat(avain);
    localStorage.setItem(MUISTI, JSON.stringify(Object.fromEntries(pidetaan.map((a) => [a, m[a]]))));
  } catch { /* yksityinen selaus */ }
}
const laskeTulokset = (k: Kierros, y: Yritys) => y.v.map((id, i) => {
  const teht = k.tehtavat[i], a = teht.asemat.find((x) => x.id === id)!;
  return { teht, a, sija: sija(teht, a), vihje: y.h.includes(i), p: pisteet(teht, a, y.h.includes(i)) };
});
/** Oikea vastaus tulosriviin; jaettu kärki mainitaan kokonaan. */
const karjet = (t: Tehtava) => { const j = jarjestys(t), k = j.filter((a) => a.v === j[0].v); return k.length > 1 ? k.map((a) => a.n).join(" ja ") : asemanNimi(k[0]); };
const summaa = (r: Array<{ p: number }>) => r.reduce((s, x) => s + x.p, 0);
/** Luonnon pelit, mutta ensin toinen päivittäinen karttapeli (Heikki 14.12.2026). */
const MIKA_MAA: Pelimuoto = { slug: "mika-maa", nimi: "Mikä maa?", ikoni: "kartta", kuvaus: "Tunnista maa vihjeistä ja siluetista.", href: "/peli/mika-maa", tila: "pelattava", serves: ["matkakohteet"], kuva: { src: "/20/mika-maa/tunnus.webp" } };
const SEURAAVAT = [MIKA_MAA, ...seuraavatPelit("saaniekka", "luonto", 2)];
const kierroksenNimi = (k: Kierros) => `${slottiNimi(k.slotti)} ${lyhytPvm(k.pvm)} klo ${tunti(k.slotti)}`;

export default function SaaniekkaClient({ kierrokset, tanaan, kaveri }: {
  kierrokset: Kierros[]; tanaan: string; /** Haastelinkin tulos; koskee ensimmäistä kierrosta. */ kaveri: KaverinTulos | null;
}) {
  const [auki, setAuki] = useState(0);
  const [jakoAuki, setJakoAuki] = useState(false);
  const jakoNappi = useRef<HTMLButtonElement>(null);
  const [tilat, setTilat] = useState<Record<string, Tila>>({});
  const k = kierrokset[auki];
  const t = tilat[tunnus(k)] ?? TYHJA;
  const jatko = useRef<HTMLButtonElement>(null);
  const otsikko = useRef<HTMLHeadingElement>(null);

  useEffect(() => setTilat(lueMuisti(kierrokset)), [kierrokset]);
  const paivita = (uusi: Tila) => {
    setTilat({ ...tilat, [tunnus(k)]: uusi });
    kirjoitaMuisti(tunnus(k), uusi);
  };

  const tulokset = useMemo(() => laskeTulokset(k, t), [k, t]);
  const summa = summaa(tulokset);
  const osumia = tulokset.filter((r) => r.sija === 1).length;

  /* Vaihto tehtävästä toiseen: sivu ylös ja fokus kysymykseen. */
  const alkuun = () => requestAnimationFrame(() => { window.scrollTo({ top: 0 }); otsikko.current?.focus({ preventScroll: true }); });

  if (t.i >= 6) {
    const toinen = kierrokset.findIndex((_, i) => i !== auki);
    const viralliset = t.e ? laskeTulokset(k, t.e) : tulokset, tulos = summaa(viralliset);
    const haastaja = auki === 0 ? kaveri : null;
    return (
      <div className="sn" data-iho="tumma">
        <Pelipalkki iho="tumma" peli={SN_NIMI} koti={SN_KOTI} />
        <main>
        <PeliTulos
          luku={tulos} yksikko={`/ ${SN_MAX} p`} tasonimi={tasonimi(tulos)}
          lause={<>{kierroksenNimi(k)} · Täysosumia {viralliset.filter((r) => r.sija === 1).length} / 6{t.e && <span className="sn-uusinta">Uusinnassa {summa} p</span>}</>}
          vertailu={haastaja ? { oma: { luku: String(tulos), lyhyt: String(tulos), arvo: tulos }, kaveri: haastaja } : null}
          lisa={
            <ol className="sn-rivit" aria-label="Tehtävät">
              {viralliset.map((r) => (
                <li key={r.teht.laji}>
                  <span>
                    <b>{LAJIT[r.teht.laji].otsikko}</b>
                    <span className="sn-rivi-oikea"><span aria-hidden="true">✓ </span><span className="pk-sr">Oikea vastaus: </span>{karjet(r.teht)} · {lukema(r.teht.laji, jarjestys(r.teht)[0].v)}</span>
                    {r.sija === 1 ? r.vihje && <span>Vihje</span> : <span>Sinä: {r.a.n} · {lukema(r.teht.laji, r.a.v)} · {r.sija}. sija{r.vihje && " · vihje"}</span>}
                  </span>
                  <strong>{r.p} p</strong>
                </li>
              ))}
            </ol>
          }
          jakoNappi={
            <button ref={jakoNappi} type="button" className="kp-jaa" onClick={() => { kirjaaKartta("jako_avaus", { peli: "saaniekka" }); setJakoAuki(true); }} aria-haspopup="dialog">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" /></svg>
              Jaa peli
            </button>
          }
          toiminnot={[
            ...(toinen >= 0 ? [{ teksti: `Pelaa ${kierrokset[toinen].slotti}kierros ${lyhytPvm(kierrokset[toinen].pvm)}`, onClick: () => { setAuki(toinen); alkuun(); } }] : []),
            { teksti: "Pelaa uudelleen", onClick: () => { paivita({ ...TYHJA, u: true, e: t.e ?? { v: t.v, h: t.h }, p: tulos }); alkuun(); } },
            { teksti: SN_KOTI.nimi, href: SN_KOTI.href },
          ]}
          jalki={<SaaOhjeet />}
          seuraavat={SEURAAVAT}
        />
        </main>
        {/* Uusi jakomalli (JakoIkkuna, Heikki 22.12.2026): oletuksena pelin kysymys ja linkki kierrokseen; tulos vasta
            "Lisää oma tulokseni" -valinnalla, jolloin linkki on haastelinkki (?kierros=…&tulos=…). */}
        {(() => {
          const url = typeof location === "undefined" ? null : `${location.origin}${SN_SIVU}?kierros=${tunnus(k)}`;
          const kortti = esikatselu({ nimi: SN_NIMI, muoto: "saaniekka" });
          return (
            <JakoIkkuna
              auki={jakoAuki}
              sulje={() => { setJakoAuki(false); jakoNappi.current?.focus(); }}
              otsikko="Jaa peli"
              nimi={SN_NIMI}
              kuva="/og/sivu/saaniekka"
              viesti={{ perus: SN_JAKO_PERUS }}
              tuloslause={snTuloslause({ pisteet: tulos, max: SN_MAX, taysosumia: viralliset.filter((r) => r.sija === 1).length })}
              url={url}
              tulosUrl={url && `${url}&tulos=${tulos}`}
              linkkikortti={{ otsikko: kortti.title, kuvaus: kortti.description }}
              onKanava={(kk, v, tt) => kirjaaKartta(v === "aloitus" ? "jako_kanava" : "jako_vahvistettu", { peli: "saaniekka", tapa: kk === "jaa" ? "jakovalikko" : kk, tulos: tt })}
            />
          );
        })()}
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
    /* Yhteinen mittaus (peli_tapahtumat): aloitus ensimmäisestä vastauksesta, ei sivun avauksesta. */
    if (t.i === 0 && t.v.length === 0) kirjaaAloitus("saaniekka", tunnus(k));
    paivita({ ...t, v: [...t.v, a.id] });
    /* Vastaus, lukemat ja jatkonappi samaan näkymään: jos nappi jää ruudun alle, kartan yläreuna vieritetään ylös. */
    requestAnimationFrame(() => {
      const nappi = jatko.current;
      if (!nappi) return;
      nappi.focus({ preventScroll: true });
      if (nappi.getBoundingClientRect().bottom > window.innerHeight)
        document.querySelector(".sn-kartta")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
  };
  const eteenpain = () => {
    if (t.i === 5) {
      void kirjaaPelimuotoPeli({ pelimuoto: "saaniekka", avain: tunnus(k), taso: `${t.u ? "uusinta" : "ensi"}/${t.h.length}`, oikein: osumia, yhteensa: 6, pisteet: summa });
      if (k.pvm === tanaan) kirjaaPelattuTanaan("saaniekka");
      /* Karttapassi (Karttapelit 2.4): merkintä kierroksen päättyessä, yhteinen haaste = päivän kierros. */
      merkitseKarttapassiin("saaniekka", { pisteet: summa, teksti: `${summa} p · ${osumia}/6 osumaa` }, tunnus(k));
    }
    paivita({ ...t, i: t.i + 1, p: t.p ?? (t.i === 5 ? summa : undefined) });
    alkuun();
  };
  const tieto = (a: Asema): Lapputieto => {
    if (!vastattu) return { tila: !vihje ? "valittavissa" : ehdokkaat.includes(a) ? "ehdokas" : "himmea", rivi2: a.t, label: asemanNimi(a) };
    const l = lukema(teht.laji, a.v), oikea = sija(teht, a) === 1, oma = a.id === tulos.a.id;
    return {
      tila: oikea ? "oikea" : oma ? "oma" : "muu", rivi2: `${oikea ? "✓ " : oma ? "● " : ""}${l}`, ponnahda: oikea && oma,
      label: `${asemanNimi(a)}, ${l}${oikea ? ", oikea vastaus" : ""}${oma ? ", valintasi" : ""}`,
    };
  };
  const haasteAlku = !!kaveri && auki === 0 && !t.v.length; /* haastettu pelaa juuri tämän kierroksen: valitsin vasta sen jälkeen */
  const uutinen = vastattu ? saauutinen(teht) : null;
  const [karki, toinen] = jarjestys(teht), jaettu = karki.v === toinen.v; /* täysosuman lukema on jo tulosrivillä */

  return (
    <div className="sn" data-iho="tumma">
      <Pelipalkki iho="tumma" peli={SN_NIMI} koti={SN_KOTI} tila={`${t.i + 1}/6 · ${summa} p`} pelissa paluuNuoli />
      <main className="sn-main">
        <h1 className="pk-sr">{SN_NIMI}</h1>
        <div className="sn-yla">
          {haasteAlku ? <KaveriRivi kaveri={kaveri!} className="sn-kaveri" /> : kierrokset.length > 1 && (
            <div className="sn-valitsin" data-kesken={t.v.length > 0 || undefined} role="group" aria-label="Kierros">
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
                <span>{asemanNimi(tulos.a)} · {lukema(teht.laji, tulos.a.v)}</span>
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
