"use client";
// LUONTO 2.0 — KUVAPELIT (CD-paketti 1.3 §3–4). Kolme tapaa samalla kuvavisojen datalla (kuvavisas: linnut, Suomen
// eläimet, kasvit):
//  • tunnista — kymmenen kuvaa, ensimmäinen kortissa heti; peli jatkuu kortissa.
//  • lahelta — Liian läheltä!: kuva tarkoituksella lähikuvana, "Näytä enemmän" loitontaa (−1 piste). Palaute paljastaa
//    koko kuvan. Viisi kuvaa, 4/3/2/1 pistettä.
//  • sprintti — neljän sekunnin nopeuspeli: erillinen promokuva (laji ei ole kierroksessa), selkeä 4 s ja kymmenen kuvaa.
//    Ajastin käynnistyy vasta, kun kuva on ladattu ja näkyvissä (img.decode). "Pelaa ilman kelloa" = sama kierros ilman aikaa.
// Kierros haetaan ensimmäisen vastauksen jälkeen samalla siemenellä, jolla palvelin arpoi kortin ensimmäisen kuvan.
// Kuvan alt ei paljasta vastausta ("Tunnistettava lintu"); laji näkyy vasta palautteessa.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { KuvaKysymys, KuvaLaji } from "@/lib/luonto2/tyypit";
import { kirjaa, naytaNappi } from "./yhteiset";
import { kaksiSaraketta } from "./KorttiVisa";

const KYSYMYS: Record<KuvaLaji, string> = { linnut: "Mikä lintu?", elaimet: "Mikä eläin?", kasvit: "Mikä kasvi?", liput: "Minkä maan lippu?" };
const ALT: Record<KuvaLaji, string> = { linnut: "Tunnistettava lintu", elaimet: "Tunnistettava eläin", kasvit: "Tunnistettava kasvi", liput: "Tunnistettava lippu" };
const ZOOM = [3.4, 2.3, 1.5, 1];
const SPRINTTI_MS = 4000;

type Muoto = "tunnista" | "lahelta" | "sprintti";

export default function KuvaPeli({
  laji, siemen, eka, muoto, nimi, maara, avain, promo, kuvavisaHref, lahde = "luonto",
}: {
  laji: KuvaLaji;
  siemen: string;
  eka: KuvaKysymys;
  muoto: Muoto;
  nimi: string;
  maara: number;
  avain: string;
  /** Sprintin promokuva (laji ei ole kierroksessa). */
  promo?: { src: string; pois: string };
  kuvavisaHref: string;
  /** Sivu, jolla peliä pelataan (pelimittauksen kohde "<lahde>:<muoto>:<laji>"). */
  lahde?: string;
}) {
  const [kierros, setKierros] = useState(0);
  const [kuvat, setKuvat] = useState<KuvaKysymys[]>([eka]);
  const [n, setN] = useState(0);
  const [vastaukset, setVastaukset] = useState<Array<string | null>>([]);
  const [pisteet, setPisteet] = useState(0);
  const [taso, setTaso] = useState(0);
  const [vaihe, setVaihe] = useState<"promo" | "peli" | "tulos">(muoto === "sprintti" ? "promo" : "peli");
  const [kello, setKello] = useState(true);
  const [jaljella, setJaljella] = useState(SPRINTTI_MS);
  const [ladattu, setLadattu] = useState(false);
  const aloitettu = useRef(false);
  const juuri = useRef<HTMLElement>(null);
  const seuraavaRef = useRef<HTMLButtonElement>(null);
  const kuvaRef = useRef<HTMLImageElement>(null);
  const k = kuvat[n];
  const valinta = vastaukset[n];
  const vastattu = valinta !== undefined;
  const nykSiemen = kierros ? `${siemen}-${kierros}` : siemen;

  const haeKierros = useCallback(async (s: string) => {
    const pois = promo ? `&pois=${encodeURIComponent(promo.pois)}` : "";
    try {
      const r = await fetch(`/api/luonto/kuvat?laji=${laji}&siemen=${encodeURIComponent(s)}&n=${maara}${pois}`);
      if (!r.ok) return;
      const d = (await r.json()) as { kuvat: KuvaKysymys[] };
      setKuvat((vanha) => (vanha.length > 1 ? vanha : [vanha[0], ...d.kuvat.filter((x) => x.id !== vanha[0].id)].slice(0, maara)));
    } catch {
      /* verkko poikki: peli päättyy ladattuihin kuviin */
    }
  }, [laji, maara, promo]);

  const vastaa = useCallback((x: string | null) => {
    if (vastaukset[n] !== undefined) return;
    if (!aloitettu.current) {
      aloitettu.current = true;
      kirjaa({ tapahtuma: "aloitus", pelimuoto: "kuvavisa", kohde: `${lahde}:${muoto}:${laji}` });
      if (kuvat.length < 2) void haeKierros(nykSiemen);
    }
    const ok = x === k.oikea;
    const p = !ok ? 0 : muoto === "lahelta" ? ZOOM.length - taso : 1;
    setVastaukset((v) => { const u = [...v]; u[n] = x; return u; });
    setPisteet((s) => s + p);
    naytaNappi(seuraavaRef.current);
    requestAnimationFrame(() => naytaNappi(seuraavaRef.current));
  }, [vastaukset, n, k, muoto, laji, lahde, taso, kuvat.length, haeKierros, nykSiemen]);

  const yhteensa = Math.min(maara, Math.max(kuvat.length, vastaukset.length ? maara : 1));
  const odottaa = kuvat.length < 2 && maara > 1;
  const seuraava = () => {
    if (odottaa) return;
    if (n + 1 < Math.min(maara, kuvat.length)) {
      setN(n + 1);
      setTaso(0);
      setLadattu(false);
      setJaljella(SPRINTTI_MS);
      requestAnimationFrame(() => {
        const r = juuri.current?.getBoundingClientRect();
        if (r && r.top < 0) juuri.current?.scrollIntoView({ block: "start" });
      });
      return;
    }
    setVaihe("tulos");
    const oikein = vastaukset.filter((v, i) => v === kuvat[i]?.oikea).length;
    kirjaa({ tapahtuma: "valmis", pelimuoto: "kuvavisa", kohde: `${lahde}:${muoto}:${laji}`, oikein, yhteensa: vastaukset.length, pisteet });
  };
  const uusiKierros = () => {
    const kr = kierros + 1;
    setKierros(kr);
    setN(0);
    setVastaukset([]);
    setPisteet(0);
    setTaso(0);
    setLadattu(false);
    setJaljella(SPRINTTI_MS);
    aloitettu.current = false;
    setVaihe(muoto === "sprintti" ? "promo" : "peli");
    /* Uusi kierros: ensimmäinen kuva tulee haetusta kierroksesta. */
    setKuvat([]);
    void (async () => {
      try {
        const pois = promo ? `&pois=${encodeURIComponent(promo.pois)}` : "";
        const r = await fetch(`/api/luonto/kuvat?laji=${laji}&siemen=${encodeURIComponent(`${siemen}-${kr}`)}&n=${maara}${pois}`);
        const d = (await r.json()) as { kuvat: KuvaKysymys[] };
        setKuvat(d.kuvat.slice(0, maara));
      } catch {
        setKuvat([eka]);
      }
    })();
  };

  /* Sprintti: kello käy vasta, kun kuva on ladattu ja näkyvissä. Aika loppui = väärä vastaus. */
  useEffect(() => {
    if (muoto !== "sprintti" || vaihe !== "peli" || !kello || !ladattu || vastattu) return;
    const alku = performance.now();
    const id = window.setInterval(() => {
      const j = Math.max(0, SPRINTTI_MS - (performance.now() - alku));
      setJaljella(j);
      if (j <= 0) {
        window.clearInterval(id);
        vastaa(null);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [muoto, vaihe, kello, ladattu, vastattu, vastaa]);

  /* Sprintti etenee itse 1,4 s palautteen jälkeen (kellolla pelattaessa). */
  useEffect(() => {
    if (muoto !== "sprintti" || !kello || !vastattu || vaihe !== "peli") return;
    const id = window.setTimeout(() => seuraavaRef.current?.click(), 1400);
    return () => window.clearTimeout(id);
  }, [muoto, kello, vastattu, vaihe, n]);

  /* Kuva ladattu ja dekoodattu → ajastin saa käynnistyä. */
  useEffect(() => {
    const img = kuvaRef.current;
    if (!img) return;
    let peru = false;
    const valmis = () => !peru && setLadattu(true);
    if (img.complete && img.naturalWidth) void img.decode().then(valmis, valmis);
    else img.addEventListener("load", () => void img.decode().then(valmis, valmis), { once: true });
    return () => { peru = true; };
  }, [k?.kuva, vaihe]);

  const tunnus = muoto === "lahelta" ? "🔍 Liian läheltä!" : muoto === "sprintti" ? "⚡ 4 sekuntia" : "Tunnista kuvasta";

  if (vaihe === "promo") {
    return (
      <article ref={juuri} className="ln-kortti ln-kuvapeli ln-sprintti-promo" id={avain} aria-label={nimi}>
        {promo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="ln-promo-kuva" src={promo.src} alt="" loading="lazy" />
        )}
        <div className="ln-kortti-sisus">
          <span className="ln-tunnus ln-tunnus--sprintti">{tunnus}</span>
          <div className="ln-kello-iso" aria-hidden="true"><b>4</b><small>s</small></div>
          <h3 className="ln-kortti-nimi"><a className="ln-nimilinkki" href={kuvavisaHref}>{nimi}</a></h3>
          <button type="button" className="tn-cta-lime ln-cta" onClick={() => { setKello(true); setVaihe("peli"); }}>Käynnistä kello <span aria-hidden="true">→</span></button>
          <button type="button" className="ln-toissijainen" onClick={() => { setKello(false); setVaihe("peli"); }}>Pelaa ilman kelloa</button>
        </div>
      </article>
    );
  }

  if (vaihe === "tulos" || !k) {
    const oikein = vastaukset.filter((v, i) => v === kuvat[i]?.oikea).length;
    return (
      <article ref={juuri} className="ln-kortti ln-kuvapeli" id={avain} aria-label={nimi}>
        <div className="ln-kortti-sisus">
          <div className="ln-kortti-paa"><span className="ln-tunnus">{tunnus}</span><h3 className="ln-kortti-nimi"><a className="ln-nimilinkki" href={kuvavisaHref}>{nimi}</a></h3></div>
          {k || vaihe === "tulos" ? (
            <>
              <p className="ln-tulos-h"><strong>{oikein}/{vastaukset.length}</strong> oikein{muoto === "lahelta" && <> · {pisteet} p</>}</p>
              <button type="button" className="tn-cta-lime ln-cta" onClick={uusiKierros}>Uusi kierros <span aria-hidden="true">→</span></button>
              <div className="ln-toiminnot">
                <a className="ln-toissijainen" href={kuvavisaHref}>Koko kuvavisa</a>
              </div>
            </>
          ) : <p className="ln-lataa" aria-live="polite">Ladataan…</p>}
        </div>
      </article>
    );
  }

  const ok = vastattu && valinta === k.oikea;
  const zoom = muoto === "lahelta" && !vastattu ? ZOOM[taso] : 1;
  return (
    <article ref={juuri} className="ln-kortti ln-kuvapeli" data-muoto={muoto} id={avain} aria-label={nimi}>
      <div className="ln-kuvapeli-kuva" data-lahelta={muoto === "lahelta" || undefined} style={{ "--ln-zoom": zoom } as CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img ref={kuvaRef} key={k.id} src={k.kuva} alt={vastattu ? k.oikea : ALT[laji]} decoding="async" loading={n === 0 && muoto !== "sprintti" ? "lazy" : "eager"} />
        {muoto === "sprintti" && kello && (
          <span className="ln-kello" aria-hidden="true" style={{ "--ln-aika": jaljella / SPRINTTI_MS } as CSSProperties}>
            {Math.ceil(jaljella / 1000)}
          </span>
        )}
      </div>
      <div className="ln-kortti-sisus">
        <div className="ln-kortti-paa">
          <span className="ln-tunnus">{tunnus}</span>
          <h3 className="ln-kortti-nimi"><a className="ln-nimilinkki" href={kuvavisaHref}>{nimi}</a></h3>
        </div>
        <div className="ln-eteneminen">
          <span className="ln-laskuri">Kuva {n + 1}/{vastaukset.length ? yhteensa : maara}</span>
          <span className="ln-tila">{muoto === "lahelta" ? `${pisteet} p` : `${vastaukset.filter((v, i) => v === kuvat[i]?.oikea).length} oikein`}</span>
        </div>
        <p className="ln-kysymys">{KYSYMYS[laji]}</p>
        <div className="ln-vaihtoehdot" data-kaksi={kaksiSaraketta(k.vaihtoehdot) || undefined} role="group" aria-label={KYSYMYS[laji]}>
          {k.vaihtoehdot.map((x) => {
            const tila = !vastattu ? undefined : x === k.oikea ? "oikea" : x === valinta ? "vaara" : "muu";
            return (
              <button key={x} type="button" className="ln-vaihtoehto" data-tila={tila} data-valittu={(vastattu && x === valinta) || undefined} aria-disabled={vastattu || undefined} onClick={() => vastaa(x)}>
                <span>{x}</span>
                {tila === "oikea" && <span className="ln-merkki" aria-label="oikea vastaus">✓</span>}
                {tila === "vaara" && <span className="ln-merkki" aria-label="väärä vastaus">✗</span>}
              </button>
            );
          })}
        </div>
        {muoto === "lahelta" && !vastattu && taso < ZOOM.length - 1 && (
          <button type="button" className="ln-toissijainen ln-nayta" onClick={() => setTaso(taso + 1)}>Näytä enemmän · −1 piste</button>
        )}
        <div className="ln-palaute" aria-live="polite">
          {vastattu && (
            <>
              <p className="ln-tuomio" data-ok={ok || undefined}>
                {valinta === null ? "Aika loppui!" : ok ? "Oikein!" : "Väärin!"} <span>{k.oikea}</span>
              </p>
              {k.fakta && muoto !== "sprintti" && <p className="ln-selitys">{k.fakta}</p>}
              <button ref={seuraavaRef} type="button" className="tn-cta-lime ln-cta ln-seuraava" onClick={seuraava} disabled={odottaa} aria-busy={odottaa}>
                {odottaa ? "Ladataan…" : n + 1 >= Math.min(maara, kuvat.length) ? "Näytä tulos" : "Seuraava kuva"} <span aria-hidden="true">→</span>
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
