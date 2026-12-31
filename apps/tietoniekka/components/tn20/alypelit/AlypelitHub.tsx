"use client";
// ÄLYPELIT-HUBIN SELAINOSA: Älypassi, päivän älypeli tasovalintoineen, paluurivi, korttien mittaus ja päivän vaihtuminen keskiyöllä.
// Palvelin piirtää pelaamattoman tilan, joten sivu pysyy välimuistissa. Vastauksia ei kulje selaimelle hubissa.
import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Paluurivi from "@/components/tn20/hubi/Paluurivi";
import { Sudokukuvio } from "@/components/tn20/alypelit/kahvisudoku/Kuvio";
import { LautaRyhma, useKerrostalo } from "@/components/tn20/visa3/KerrostaloLauta";
import KuvaAlue from "@/components/tn20/promo/KuvaAlue";
import "@/components/tn20/promo/pelipromo.css";
import "@/components/tn20/promo/pelipromo-hubit.css";
import { helsinginPaiva } from "@/lib/aika";
import { SUDOKU_KOOT, SUDOKU_TASOT } from "@/lib/alypelit/kahvisudoku/asetukset";
import { ratkaistutTanaan, sudokunTila, viimeksiPelattu } from "@/lib/alypelit/kahvisudoku/tallenne";
import { KERROSTALO_TASOT } from "@/lib/alypelit/kerrostalo/peli";
import { kirjaaAly } from "@/lib/alypelit/mittaus";
import { alypassinMerkinnat, type AlyMerkinta } from "@/lib/alypelit/passi";
import { alyHref, onSokkeloTaso, passinPelit, SOKKELO_TASOT } from "@/lib/alypelit/pelit";
import { KIRJAIMIA } from "@/lib/alypelit/sanaetsiva/asetukset";
import { lueTila } from "@/lib/alypelit/sanaetsiva/tila";
import { alypelinTila, keskenKorttelit, seuraaAlypeleja } from "@/lib/alypelit/tila";
import type { AlyPeli } from "@/lib/alypelit/tyypit";
import type { PromoKuva, PromoTila } from "@/lib/promo/tyypit";
import AlyDialogi from "./AlyDialogi";

export type HubinNosto = { peli: AlyPeli; nimi: string; kehote: string; kuva: PromoKuva };

/** Sanaetsivän lauta nostossa: pelaajan omat arvaukset ilman tulosta, koska päivän sanaa ei tuoda hubiin. */
function Sanalauta({ paiva, tila }: { paiva: string; tila: PromoTila | null }) {
  const [arvaukset, setArvaukset] = useState<string[]>([]);
  useEffect(() => setArvaukset(tila === "kesken" ? (lueTila(paiva)?.arvaukset ?? []).slice(-2) : []), [paiva, tila]);
  return (
    <span className="ss-rivit">
      {[0, 1, 2].map((r) => <span key={r} className="ss-rivi">{Array.from({ length: KIRJAIMIA }, (_, i) => <i key={i} data-t={arvaukset[r] ? "k" : undefined}>{arvaukset[r]?.[i]}</i>)}</span>)}
    </span>
  );
}
function Kortteli({ paiva }: { paiva: string }) {
  return <svg viewBox="0 0 140 140"><LautaRyhma tila={useKerrostalo(paiva, true)} x={0} y={0} sivu={140} /></svg>;
}
function Nostokuva({ nosto, paiva, tila }: { nosto: HubinNosto; paiva: string; tila: PromoTila | null }) {
  switch (nosto.peli) {
    case "sanaetsiva": return tila === "tehty" ? <KuvaAlue kuva={nosto.kuva} tila="tehty" /> : <Sanalauta paiva={paiva} tila={tila} />;
    case "kahvisudoku": return <Sudokukuvio valmis={tila === "tehty"} />;
    case "kerrostalokyttaaja": return <Kortteli paiva={paiva} />;
    default: return <KuvaAlue kuva={nosto.kuva} />;
  }
}

type Valinta = { koko: string; taso: string };
const OLETUS: Valinta = { koko: "6", taso: "helppo" };
type Ryhma = { avain: keyof Valinta; nimi: string; vaihdot: { id: string; nimi: string; selko?: string }[] };
const VALINNAT: Partial<Record<AlyPeli, Ryhma[]>> = {
  kahvisudoku: [
    { avain: "koko", nimi: "Koko", vaihdot: SUDOKU_KOOT.map((x) => ({ id: String(x.id), nimi: x.kahvi, selko: x.selko })) },
    { avain: "taso", nimi: "Taso", vaihdot: SUDOKU_TASOT.map((x) => ({ id: x.id, nimi: x.kahvi, selko: x.selko })) },
  ],
  sanasokkelo: [{ avain: "taso", nimi: "Taso", vaihdot: SOKKELO_TASOT }],
  kerrostalokyttaaja: [{ avain: "taso", nimi: "Taso", vaihdot: KERROSTALO_TASOT }],
};

/** Valinta, joka näkyy valmiina: kesken jäänyt, muuten viimeksi pelattu, uudelle pelaajalle helpoin. */
function lueValinta(peli: AlyPeli, iso: string): Valinta {
  if (peli === "kahvisudoku") {
    const v = sudokunTila(iso) ?? viimeksiPelattu();
    return { koko: String(v.koko), taso: v.taso };
  }
  if (peli !== "kerrostalokyttaaja") return OLETUS;
  let taso: string | null = null;
  try { taso = localStorage.getItem("tn-kerrostalo-taso"); } catch { /* ei muistia */ }
  const kesken = keskenKorttelit(iso);
  return { ...OLETUS, taso: onSokkeloTaso(taso) && (!kesken.length || kesken.includes(taso)) ? taso : kesken[0] ?? OLETUS.taso };
}
/** Tänään ratkaistut ja kesken olevat vaihtoehdot ("6-helppo" tai "helppo"). */
function lueVaihdot(peli: AlyPeli, iso: string, m?: AlyMerkinta): { tehdyt: Set<string>; kesken: Set<string> } {
  if (peli === "kahvisudoku") {
    const s = sudokunTila(iso);
    return { tehdyt: ratkaistutTanaan(iso), kesken: new Set(s?.tila === "kesken" ? [`${s.koko}-${s.taso}`] : []) };
  }
  return { tehdyt: new Set(Object.keys(m?.tasot ?? {})), kesken: new Set(peli === "kerrostalokyttaaja" ? keskenKorttelit(iso) : []) };
}
const Vaakku = () => <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" /></svg>;

/** Päivän pelin kortti hubin herossa. Tila tulee ylhäältä, joten kirjasto näyttää saman kortin kaikissa tiloissa. */
export function Nostokortti({ nosto, paiva, tila, href, avaa }: { nosto: HubinNosto; paiva: string; tila: PromoTila | null; href: string; avaa?: () => void }) {
  const tehty = tila === "tehty";
  return (
    <a className="hb-nosto" href={href} data-peli={nosto.peli} data-tila={tila ?? undefined} onClick={avaa}>
      <span className="hb-nosto-kuva pp-paikka" aria-hidden="true"><Nostokuva nosto={nosto} paiva={paiva} tila={tila} /></span>
      <span className="hb-nosto-teksti">
        <span className="hb-nosto-yla">
          <span className="hb-nosto-merkki" data-tehty={tehty || undefined}>{tehty ? <><Vaakku />Tehty tänään</> : "Päivän älypeli"}</span>
          <h2 className="hb-nosto-nimi">{nosto.nimi}</h2>
        </span>
        <span className="hb-nosto-nappi">{tehty ? "Pelaa muut älypelit" : tila === "kesken" ? "Jatka" : nosto.kehote}</span>
      </span>
    </a>
  );
}

export default function AlypelitHub({ paiva, paivaTeksti, nosto, muut }: { paiva: string; paivaTeksti: string; nosto: HubinNosto; /** Muiden pulmien osion ankkuri. */ muut: string }) {
  const router = useRouter();
  const [m, setM] = useState<Partial<Record<AlyPeli, AlyMerkinta>>>({});
  const [tila, setTila] = useState<PromoTila | null>(null);
  const [valinta, setValinta] = useState<Valinta>(OLETUS);
  const [vaihdot, setVaihdot] = useState<{ tehdyt: Set<string>; kesken: Set<string> }>({ tehdyt: new Set(), kesken: new Set() });
  /* Pelaaja on vaihtanut kokoa tai tasoa: kortin tila on valinnan eikä koko pelin. */
  const [vaihdettu, setVaihdettu] = useState(false);
  const [passi, setPassi] = useState(false);
  const { peli } = nosto;

  useEffect(() => {
    if (window.location.hash === "#passi") setPassi(true);
    kirjaaAly("nosto_naytto", { peli, lahde: "hubi" });
    setVaihdettu(false);
    setValinta(lueValinta(peli, paiva));
    const lopeta = seuraaAlypeleja(() => {
      const nyt = alypassinMerkinnat(paiva);
      setM(nyt);
      setTila(alypelinTila(peli, paiva));
      setVaihdot(lueVaihdot(peli, paiva, nyt[peli]));
    });
    const tarkista = () => { if (!document.hidden && helsinginPaiva().iso !== paiva) router.refresh(); };
    document.addEventListener("visibilitychange", tarkista);
    window.addEventListener("pageshow", tarkista);
    /* Näkyvissä pidetty sivu keskiyön yli: tarkistus kerran minuutissa. */
    const ajastin = window.setInterval(tarkista, 60_000);
    return () => {
      lopeta();
      window.clearInterval(ajastin);
      document.removeEventListener("visibilitychange", tarkista);
      window.removeEventListener("pageshow", tarkista);
    };
  }, [paiva, router, peli]);

  const pelit = passinPelit(paiva), koko = pelit.length;
  const pelattu = pelit.filter((p) => m[p.id]).length;
  const ryhmat = VALINNAT[peli];
  const tunnus = (v: Valinta) => (peli === "kahvisudoku" ? `${v.koko}-${v.taso}` : v.taso);
  const nyt: PromoTila | null = !vaihdettu ? tila : vaihdot.tehdyt.has(tunnus(valinta)) ? "tehty" : vaihdot.kesken.has(tunnus(valinta)) ? "kesken" : null;
  const tehty = nyt === "tehty";
  const href = tehty ? `#${muut}` : alyHref(peli, { pv: paiva, l: "nosto", ...(ryhmat && { taso: valinta.taso }), ...(peli === "kahvisudoku" && { koko: valinta.koko }) });

  return (
    <>
      <div className="hb-tila">
        <span>{paivaTeksti} · {pelattu}/{koko} pelattu</span>
        <button type="button" className="hb-passi" onClick={() => { setPassi(true); kirjaaAly("passi_avaus", { passi: pelattu }); }}>Älypassi <b>{pelattu}/{koko}</b></button>
      </div>
      <Nostokortti nosto={nosto} paiva={paiva} tila={nyt} href={href} avaa={() => { if (!tehty) kirjaaAly("nosto_avaus", { peli, lahde: "nosto" }); }} />
      {ryhmat?.map((r) => (
        <div key={r.avain} className="hb-valinta" data-avain={r.avain} role="group" aria-label={r.nimi}>
          {r.vaihdot.map((x) => {
            const valmis = r.avain === "taso" && vaihdot.tehdyt.has(tunnus({ ...valinta, taso: x.id }));
            return (
              <button key={x.id} type="button" aria-pressed={valinta[r.avain] === x.id} onClick={() => { setVaihdettu(true); setValinta((v) => ({ ...v, [r.avain]: x.id })); }}>
                <b>{!x.selko && valmis && <Vaakku />}{x.nimi}</b>
                {x.selko && <small>{valmis && <Vaakku />}{x.selko}</small>}
                {valmis && <span className="aly-sr">, ratkaistu</span>}
              </button>
            );
          })}
        </div>
      ))}
      <AlyDialogi auki={passi} sulje={() => setPassi(false)} otsikko={`Älypassi ${pelattu}/${koko}`} ala={`Tänään · ${paivaTeksti}`}>
        <p>Pelaa jokainen peli loppuun kerran. Merkinnät säilyvät tässä selaimessa Suomen keskiyöhön asti.</p>
        {pelit.map((p) => {
          const x = m[p.id];
          const tasoja = p.id === "sanasokkelo" || p.id === "kerrostalokyttaaja" ? Object.keys(x?.tasot ?? {}).length : 0;
          return (
            <a key={p.id} className={`aly-passirivi${x ? " on-pelattu" : ""}`} href={alyHref(p.id, { l: "hubi" })}>
              <span>{p.nimi}{tasoja > 0 && ` · ${tasoja}/3 tasoa`}</span>
              <strong>{!x ? "Pelaa →" : p.max > 1 ? `✓ ${x.tulos}` : p.id === "sanaetsiva" ? "✓ Pelattu" : "✓ Ratkaistu"}</strong>
            </a>
          );
        })}
      </AlyDialogi>
    </>
  );
}

/** Paluurivi: kaikki pelattu, kun perheen jokainen päivän pulma on merkitty passiin. */
export function AlypelitPaluu({ paiva, pelit }: { paiva: string; pelit: AlyPeli[] }) {
  const [kaikki, setKaikki] = useState(false);
  useEffect(() => seuraaAlypeleja(() => { const m = alypassinMerkinnat(paiva); setKaikki(pelit.every((p) => m[p])); }), [paiva, pelit]);
  return <Paluurivi perhe="alypelit" sana="pulmat" kaikki={kaikki} />;
}

/** Korttien avaukset mittaukseen. */
export function KorttiMittaus({ className, kolme, children }: { className: string; /** Kolmen kortin rivi (hubipohja.css). */ kolme?: boolean; children: ReactNode }) {
  return (
    <div className={className} data-kolme={kolme ? "" : undefined} onClick={(e) => {
      const kortti = (e.target as Element).closest("a")?.closest<HTMLElement>("[data-promo]");
      if (kortti) kirjaaAly("kortti_avaus", { peli: kortti.dataset.promo as AlyPeli, lahde: "hubi" });
    }}>{children}</div>
  );
}
