"use client";
// KERROSTALOKYTTÄÄJÄ (Heikki 22.12.2026, prototyyppi hyväksytty): talo joka pihan viereen niin, etteivät talot näe
// toisiaan. Napautus: talo → rasti → tyhjä; talon voi myös raahata laudan alta. Säännöt lib/alypelit/kerrostalo/peli.ts,
// piirto ../kerrostalo/piirto.ts, arvonta taustasäikeessä. Keskeneräinen lauta säilyy istunnon ajan (sivun päivitys).
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { Tehtava } from "@/lib/alypelit/paiva";
import { KERROSTALO_TASOT, ratkaistu, ristiriidat, ruudunNimi, talot, vihje, type KerrostaloTaso, type Lauta, type Merkit } from "@/lib/alypelit/kerrostalo/peli";
import { arvoLauta } from "../kerrostalo/arvo";
import { LASI, piirraLauta, talo, type Tehosteet } from "../kerrostalo/piirto";
import { naytaTulos } from "@/lib/naytaTulos";
import { useAlku, type LautaProps } from "./yhteiset";
import "../kerrostalo/kerrostalo.css";

type T = Extract<Tehtava, { peli: "kerrostalokyttaaja" }>;
type Viesti = { teksti: string; virhe?: boolean; kasvot?: boolean };
type Tallenne = { m: Merkit; vihjeet: number; kesto: number };

const RAKENTANUT = "tn-kerrostalo-rakentanut";
const kesken = (tunniste: string) => `tn-kerrostalo:${tunniste}`;
const lue = <X,>(s: () => Storage, k: string): X | null => { try { return JSON.parse(s().getItem(k) ?? "null") as X | null; } catch { return null; } };
const kirjoita = (s: () => Storage, k: string, v: unknown) => { try { if (v === null) s().removeItem(k); else s().setItem(k, JSON.stringify(v)); } catch { /* ei muistia */ } };
/** Valmis kortteli näkyy hetken ennen tulosnäkymää. */
const VOITON_VIIVE = 900;

export default function Kerrostalo({ t, odota, onTaso, onAloitus, onValmis, alku }: LautaProps<T> & {
  /** Viimeksi pelattua tasoa ei ole vielä luettu: näytetään tyhjä lauta. */
  odota: boolean;
  onTaso: (x: KerrostaloTaso) => void;
}) {
  const [p, setP] = useState<Lauta | null>(null);
  const [m, setM] = useState<Merkit>([]);
  const [hist, setHist] = useState<Merkit[]>([]);
  const [viesti, setViesti] = useState<Viesti>({ teksti: "" });
  const [fx, setFx] = useState<Tehosteet>({});
  const [valmis, setValmis] = useState(false);
  const [rakentanut, setRakentanut] = useState(true);
  const [vilautus, setVilautus] = useState(0);
  const vihjeet = useRef(0);
  const kesto = useRef(0);
  const kay = useRef(false);
  const vuoro = useRef(0);
  const ruudut = useRef<HTMLDivElement>(null);
  const peruRaahaus = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (odota) return;
    setRakentanut(!!lue(() => localStorage, RAKENTANUT));
    return arvoLauta(t.taso, t.siemen, (x) => {
      if (!x) return;
      if (naytaTulos()) return onValmis({ pisteet: 1, max: 1, palautettu: true, ratkaisut: ratkaisukuva(x, Array.from({ length: x.n * x.n }, (_, i) => (x.sol.includes(i) ? 1 : 0))) });
      const v = lue<Tallenne>(() => sessionStorage, kesken(t.tunniste));
      const jatko = v && Array.isArray(v.m) && v.m.length === x.n * x.n && v.m.every((q, i) => q === 0 || ((q === 1 || q === 2) && x.shore[i] >= 0)) && !ratkaistu(x, v.m);
      setM(jatko ? v.m : Array(x.n * x.n).fill(0));
      if (jatko) { vihjeet.current = v.vihjeet || 0; kesto.current = v.kesto || 0; kay.current = talot(v.m).length > 0; }
      setP(x);
    });
    // Kerran tehtävää kohti: onValmis vaihtuu joka piirrolla, tehtävä ei.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [odota, t.taso, t.siemen, t.tunniste]);

  /* Peliaika mittausta varten (ei näy pelissä): käy ensimmäisestä siirrosta, pysähtyy sivun ollessa piilossa. */
  useEffect(() => {
    const a = window.setInterval(() => { if (kay.current && !document.hidden) kesto.current++; }, 1000);
    return () => { window.clearInterval(a); peruRaahaus.current?.(); };
  }, []);

  const paata = useCallback((lauta: Lauta, uusi: Merkit, luovutus = false) => {
    setValmis(true);
    kay.current = false;
    kirjoita(() => sessionStorage, kesken(t.tunniste), null);
    window.setTimeout(() => onValmis({
      pisteet: luovutus ? 0 : 1, max: 1, vihjeet: vihjeet.current, kesto: kesto.current, ...(luovutus ? { luovutus } : {}),
      ratkaisut: ratkaisukuva(lauta, uusi),
    }), luovutus ? 0 : VOITON_VIIVE);
  }, [onValmis, t.tunniste]);

  /** Jumissa: ratkaisu näkyviin. Kuten Sanasokkelossa: kirjataan luovutukseksi, ei merkintää Älypassiin. */
  function nayta() {
    if (!p || valmis) return;
    onAloitus();
    paata(p, m.map((_, i) => (p.sol.includes(i) ? 1 : 0)), true);
  }

  /** Siirto: asettaa merkin, tarkistaa ristiriidat ja ratkaisun. */
  function siirra(i: number, v: 0 | 1 | 2, o: { teksti?: string; merkki?: number } = {}) {
    if (!p || valmis) return;
    const uusi = m.slice();
    uusi[i] = v;
    setHist((h) => [...h, m]);
    setM(uusi);
    kay.current = true;
    if (v === 1) {
      onAloitus();
      if (!rakentanut) { setRakentanut(true); kirjoita(() => localStorage, RAKENTANUT, 1); }
    }
    setFx({ ...(v === 1 ? { pop: i, tarina: true } : {}), merkki: o.merkki });
    kirjoita(() => sessionStorage, kesken(t.tunniste), { m: uusi, vihjeet: vihjeet.current, kesto: kesto.current } satisfies Tallenne);
    if (ratkaistu(p, uusi)) { setViesti({ teksti: o.teksti ?? "" }); return paata(p, uusi); }
    const bad = ristiriidat(p, uusi);
    const viim = bad[bad.length - 1];
    if (!viim) return setViesti({ teksti: o.teksti ?? "" });
    if (viim[2] === "piha") return setViesti({ teksti: "Tällä pihalla on jo talo.", virhe: true });
    setViesti({ teksti: vuoro.current++ % 2 ? "Mikko kyttää Lauraa!" : "Laura kyttää Mikkoa!", virhe: true, kasvot: true });
  }

  /* Jatketulla laudalla valintaa ei toisteta. */
  useAlku(alku, (i) => { if (p && p.shore[i] >= 0 && !m.some(Boolean)) siirra(i, 1); }, !!p);

  function anna() {
    if (!p || valmis) return;
    const h = vihje(p, m);
    if (!h) return;
    vihjeet.current++;
    if (h.asetus === null) { setFx({ merkki: h.ruutu }); setViesti({ teksti: h.teksti }); return; }
    siirra(h.ruutu, h.asetus, { teksti: h.teksti, merkki: h.ruutu });
  }

  function kumoa() {
    const e = hist[hist.length - 1];
    if (!e || valmis) return;
    setHist(hist.slice(0, -1));
    setM(e);
    setFx({});
    setViesti({ teksti: "" });
    kirjoita(() => sessionStorage, kesken(t.tunniste), { m: e, vihjeet: vihjeet.current, kesto: kesto.current } satisfies Tallenne);
  }

  /* Raahaus: haamu seuraa sormea suoraan DOM:ssa (ei uudelleenpiirtoa). Kohde katsotaan hieman sormen yläpuolelta, jotta
     sormi ei peitä sitä. Pelkkä napautus vilauttaa vapaita paikkoja. touch-action: none estää sivun vierimisen. */
  const siirto = useRef(siirra);
  siirto.current = siirra;
  function tartu(e: React.PointerEvent<HTMLSpanElement>) {
    if (!p || valmis || peruRaahaus.current || e.button > 0) return;
    e.preventDefault();
    const lahde = e.currentTarget;
    const w = ruudut.current!.clientWidth / p.n;
    const [x0, y0, id] = [e.clientX, e.clientY, e.pointerId];
    const haamu = lahde.firstElementChild!.cloneNode(true) as SVGElement;
    haamu.setAttribute("class", "krt-raahattava");
    haamu.style.width = `${w}px`;
    document.body.append(haamu);
    lahde.dataset.kadessa = "";
    let kaukana = false;
    let kohde: HTMLButtonElement | null = null;
    const liiku = (q: { clientX: number; clientY: number }) => {
      kaukana ||= Math.hypot(q.clientX - x0, q.clientY - y0) > 8;
      haamu.style.transform = `translate(${q.clientX - w / 2}px,${q.clientY - w}px)`;
      const b = document.elementFromPoint(q.clientX, q.clientY - w * 0.4)?.closest<HTMLButtonElement>(".krt-ruudut button") ?? null;
      kohde?.classList.remove("on-kohde");
      kohde = b && !b.disabled && b.dataset.talo === undefined ? b : null;
      kohde?.classList.add("on-kohde");
    };
    const liike = (q: PointerEvent) => { if (q.pointerId === id) liiku(q); };
    const siivoa = () => {
      window.removeEventListener("pointermove", liike);
      window.removeEventListener("pointerup", loppu);
      window.removeEventListener("pointercancel", loppu);
      haamu.remove();
      kohde?.classList.remove("on-kohde");
      delete lahde.dataset.kadessa;
      peruRaahaus.current = null;
    };
    const loppu = (q: PointerEvent) => {
      if (q.pointerId !== id) return;
      const i = kohde && q.type === "pointerup" ? Number(kohde.dataset.i) : -1;
      siivoa();
      if (i >= 0) siirto.current(i, 1);
      else if (!kaukana) setVilautus((v) => v + 1);
    };
    window.addEventListener("pointermove", liike);
    window.addEventListener("pointerup", loppu);
    window.addEventListener("pointercancel", loppu);
    peruRaahaus.current = siivoa;
    liiku(e);
  }

  const cs = talot(m);
  const jaljella = p ? Math.max(0, p.cand.length - cs.length) : 0;
  const bad = p ? ristiriidat(p, m) : [];
  const haamu = p && !rakentanut && !cs.length ? p.sol[0] : -1;

  return (
    <div className="krt">
      <h1 className="aly-sr">Kerrostalokyttääjä</h1>
      <div className="krt-tasot" role="group" aria-label="Vaikeus">
        {KERROSTALO_TASOT.map((x) => (
          <button key={x.id} type="button" aria-pressed={!odota && x.id === t.taso} disabled={valmis} onClick={() => { if (x.id !== t.taso) onTaso(x.id); }}>{x.nimi}</button>
        ))}
      </div>
      <p className="krt-saanto">Rakenna talo joka pihan viereen. Naapuri ei saa päästä kyttäämään, mutta puut antavat suojan.</p>
      <div className="krt-lauta" data-vilautus={vilautus ? (vilautus % 2 ? "a" : "b") : undefined} aria-busy={!p}>
        {p && <Piirros p={p} html={piirraLauta(p, m, bad, { valmis, haamu, fx })} />}
        <div ref={ruudut} className="krt-ruudut" role="group" aria-label="Pelilauta" style={{ gridTemplate: p ? `repeat(${p.n}, 1fr) / repeat(${p.n}, 1fr)` : undefined }}>
          {p && m.map((v, i) => (
            <button key={i} type="button" data-i={i} data-talo={v === 1 ? "" : undefined} disabled={p.shore[i] < 0 || valmis}
              aria-label={ruudunNimi(p, m, i)} onClick={() => siirra(i, ((v + 1) % 3) as 0 | 1 | 2)} />
          ))}
        </div>
      </div>
      <div className="krt-talot" role="img" aria-label={`Taloja rakentamatta: ${jaljella}`}>
        {p?.cand.map((_, k) => (
          <span key={k} data-kaytetty={k >= jaljella || undefined} onPointerDown={k < jaljella ? tartu : undefined}>
            <svg viewBox="-42 -60 84 98" aria-hidden="true" dangerouslySetInnerHTML={TALO} />
          </span>
        ))}
      </div>
      <div className="krt-viesti" data-virhe={viesti.virhe || undefined}>
        {viesti.kasvot && <Image key={`l${vuoro.current}`} className="krt-kasvot" src="/20/kerrostalo/kasvot-vasen.webp" alt="" width={56} height={56} unoptimized />}
        <p role="status">{viesti.teksti}</p>
        {viesti.kasvot && <Image key={`m${vuoro.current}`} className="krt-kasvot oikea" src="/20/kerrostalo/kasvot-oikea.webp" alt="" width={56} height={56} unoptimized />}
      </div>
      <div className="krt-napit">
        <button type="button" onClick={kumoa} disabled={!hist.length || valmis}>Kumoa</button>
        <button type="button" onClick={anna} disabled={!p || valmis}>Vihje</button>
      </div>
      {/* Vasta ensimmäisen siirron jälkeen: ennen sitä kukaan ei ole jumissa. Viimeisenä, joten ilmestyminen ei siirrä mitään. */}
      {m.some(Boolean) && !valmis && <button type="button" className="aly-linkki krt-nayta" onClick={nayta}>Näytä ratkaisu</button>}
    </div>
  );
}

const ratkaisukuva = (p: Lauta, m: Merkit) => <div className="krt-lauta" role="img" aria-label="Ratkaistu kortteli"><Piirros p={p} html={piirraLauta(p, m, [], { valmis: true, haamu: -1, fx: {} })} /></div>;

const TALO = { __html: `<g transform="translate(0 -1) scale(.94)">${talo(LASI)}</g>` };

function Piirros({ p, html }: { p: Lauta; html: string }) {
  return <svg className="krt-piirros" viewBox={`0 0 ${p.n * 100} ${p.n * 100}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: html }} />;
}
