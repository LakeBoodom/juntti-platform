"use client";
// KOKOELMARUNKO 3 — sisäänheitto: kokoelman valittu visa pelattavana heti heron alla (brief §4).
//   1 Vastaamatta: kysymys ja vaihtoehdot, ensimmäinen napautus on jo vastaus.
//   2 Vastattu: oikea ja väärä merkitty, selitys ja Seuraava. Ei automaattista siirtymää.
//   3 Pelattu: tulos ja jako, ja heti alla kokoelman suosituimman pelaamattoman visan ensimmäinen kysymys.
// Pisteytys, tallennus ja kysymysten haku ovat samat kuin visasivun kortissa (components/tn20/luonto2: kirjaa,
// pisteetVastauksesta, /api/luonto/visa). Ensimmäisen visan kysymykset tulevat sivun mukana, seuraavan vasta sitten,
// kun edellinen on pelattu. Kesken jäänyt visa säilyy istunnon muistissa.
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import JaaVisa from "@/components/tn20/tulos/JaaVisa";
import { kirjaa, lueMuisti, naytaNappi, pisteetVastauksesta, tallennaMuisti } from "@/components/tn20/luonto2/yhteiset";
import { visanTuloslause } from "@/lib/korttinimi";
import { katko, katkoKysymys } from "@/lib/kokoelmat/data";
import type { JatkoVisa, SisaanheittoVisa } from "@/lib/kokoelmat/runko3/data";
import { aihepillerit, kortinOtsikko } from "@/lib/kokoelmat/runko3/nauha";
import type { Kysymys } from "@/lib/luonto2/tyypit";
import { kirjaaTahtipeli } from "@/lib/tahdet/kirjaus";
import { luePelatut, merkitseVisaPelatuksi } from "@/lib/pelatutPelit";
import { kirjaaLahteella } from "@/lib/seuranta";
import { lueTulokset, tallennaTulos } from "@/lib/visaTulokset";
import Soitin from "./Soitin";

type Tulos = { visa: JatkoVisa & Pick<SisaanheittoVisa, "polku">; /** null = pelattu aiemmin ilman tallennettua tulosta. */ oikein: number | null; yhteensa: number };
type Kierros = { visa: SisaanheittoVisa; n: number; vastaukset: string[]; putki: number; pisteet: number };
type Tila = { kierros: Kierros | null; /** Juuri pelattu visa, näkyy seuraavan visan ensimmäisen kysymyksen yllä. */ tulos: Tulos | null };

const uusi = (visa: SisaanheittoVisa): Kierros => ({ visa, n: 0, vastaukset: [], putki: 0, pisteet: 0 });
/** Pelimuoto ja kohde kirjaukseen: visa, tähtipeli tai äänivisa. */
const peli = (v: SisaanheittoVisa) =>
  v.tahtipeli ? { pelimuoto: "tahtivisa", kohde: `tahdet:${v.tahtipeli}` } : v.aanivisa ? { pelimuoto: "aanivisa", kohde: v.aanivisa } : { pelimuoto: "tietovisa", kohde: v.slug, quizId: v.id };
/** Näin monen epäonnistuneen äänen jälkeen loput kysymykset tulevat suoraan kuvina. */
const AANIVIRHEITA = 2;
const oikeita = (k: Kierros) => k.vastaukset.filter((v, i) => v === k.visa.kysymykset[i]?.oikea).length;

/** Seuraava = suosituin visa, jota tämä selain ei ole pelannut. Korttiin sopimaton visa (404) ohitetaan. */
async function haeSeuraava(jatkot: JatkoVisa[]): Promise<SisaanheittoVisa | null> {
  const pelatut = luePelatut();
  for (const j of jatkot.filter((x) => !pelatut.has(x.id))) {
    try {
      const r = await fetch(`/api/luonto/visa?slug=${encodeURIComponent(j.slug)}`);
      if (r.status === 404) continue;
      if (!r.ok) return null;
      const { kysymykset } = (await r.json()) as { kysymykset: Kysymys[] };
      if (kysymykset?.length) return { ...j, kysymykset };
    } catch {
      return null;
    }
  }
  return null;
}

export default function Sisaanheitto({ kokoelma, visa, jatkot, lahteet }: {
  kokoelma: string;
  visa: SisaanheittoVisa;
  jatkot: JatkoVisa[];
  /** data-tn-entry: kokoelman oma visa ja sen jatkot erikseen. */
  lahteet: { eka: string; jatko: string };
}) {
  const muisti = `runko3:${kokoelma}`;
  const [t, setT] = useState<Tila>({ kierros: uusi(visa), tulos: null });
  const [lataa, setLataa] = useState(false);
  /** Kysymykset, joiden ääni ei käynnistynyt. */
  const [aanettomat, setAanettomat] = useState<string[]>([]);
  const juuri = useRef<HTMLElement>(null);
  const seuraavaRef = useRef<HTMLButtonElement>(null);
  /** Viimeksi vastattu kysymys (visa:numero). Lukitsee heti, ennen kuin React on piirtänyt vastauksen. */
  const vastattu = useRef<string | null>(null);
  const { kierros: k, tulos } = t;

  const vieSeuraavaan = useCallback(async (tehty: Tulos) => {
    setT({ kierros: null, tulos: tehty });
    setLataa(true);
    const s = await haeSeuraava(jatkot);
    setLataa(false);
    setT({ kierros: s ? uusi(s) : null, tulos: tehty });
  }, [jatkot]);

  /* Palaava kävijä: kesken jäänyt visa jatkuu; jo pelattu sisäänheittovisa avautuu suoraan tilaan 3. */
  useEffect(() => {
    const m = lueMuisti<Tila>(muisti);
    if (m?.kierros?.vastaukset?.length && !luePelatut().has(m.kierros.visa.id)) return setT(m);
    if (!luePelatut().has(visa.id)) return;
    const r = lueTulokset()[visa.id];
    void vieSeuraavaan({ visa, oikein: r?.right ?? null, yhteensa: r?.total ?? visa.kysymykset.length });
  }, [muisti, visa, vieSeuraavaan]);
  useEffect(() => {
    if (k?.vastaukset.length) tallennaMuisti(muisti, t);
  }, [k, t, muisti]);

  const kohdista = (valitsin: string) =>
    requestAnimationFrame(() => {
      if ((juuri.current?.getBoundingClientRect().top ?? 0) < 0) juuri.current?.scrollIntoView({ block: "start" });
      juuri.current?.querySelector<HTMLElement>(valitsin)?.focus({ preventScroll: true });
    });

  const kysymys = k?.visa.kysymykset[k.n];
  const valinta = k?.vastaukset[k.n] ?? null;
  /* Seuraava kasvokuva valmiiksi, kun edellinen on näkyvissä. */
  const seuraavaKuva = k?.visa.kysymykset[k.n + 1]?.kuva;
  useEffect(() => { if (seuraavaKuva) new Image().src = seuraavaKuva; }, [seuraavaKuva]);
  /* Äänikysymys, tai sama kysymys kuvasta, kun ääni ei käynnisty. Vastaus ja pisteet ovat samat. */
  const aani = kysymys?.aani;
  const soitin = !!aani && !aanettomat.includes(kysymys.id) && aanettomat.length < AANIVIRHEITA;
  const vara = soitin ? undefined : aani?.vara;
  const kuva = kysymys?.kuva ?? vara?.kuva;
  const viimeinen = !!k && k.n + 1 >= k.visa.kysymykset.length;

  const lahde = k && k.visa.id !== visa.id ? lahteet.jatko : lahteet.eka;

  const vastaa = (x: string) => {
    if (!k || !kysymys || valinta !== null) return;
    const avain = `${k.visa.id}:${k.n}`;
    if (vastattu.current === avain) return;
    vastattu.current = avain;
    /* Klikkikuuntelija on jo merkinnyt napautuksen lähteeksi tämän kortin; joka vastaus siivoaa sen pois. */
    kirjaaLahteella(lahde, () =>
      kirjaa({ tapahtuma: k.n === 0 ? "aloitus" : "vastaus", ...peli(k.visa), kysymys: k.n + 1, yhteensa: k.visa.kysymykset.length }, { esikatselussa: true }));
    const ok = x === kysymys.oikea;
    const putki = ok ? k.putki + 1 : 0;
    setT({ tulos, kierros: { ...k, vastaukset: [...k.vastaukset, x], putki, pisteet: k.pisteet + pisteetVastauksesta(ok, putki) } });
    requestAnimationFrame(() => naytaNappi(seuraavaRef.current));
  };

  const seuraava = () => {
    if (!k) return;
    if (!viimeinen) {
      kirjaaLahteella(lahde);
      setT({ kierros: { ...k, n: k.n + 1 }, tulos: null });
      return kohdista(".kr3-kysymys");
    }
    const oikein = oikeita(k);
    const yhteensa = k.visa.kysymykset.length;
    kirjaaLahteella(lahde, () => (k.visa.tahtipeli
      ? kirjaaTahtipeli({ peli: "tahtivisa", avain: k.visa.tahtipeli, oikein, yhteensa })
      : kirjaa({ tapahtuma: "valmis", ...peli(k.visa), oikein, yhteensa, pisteet: k.pisteet }, { esikatselussa: true })));
    tallennaMuisti(muisti, null);
    tallennaTulos(k.visa.id, { right: oikein, total: yhteensa });
    merkitseVisaPelatuksi(k.visa.id);
    void vieSeuraavaan({ visa: { id: k.visa.id, slug: k.visa.slug, nimi: k.visa.nimi, polku: k.visa.polku }, oikein, yhteensa });
    kohdista(".kr3-tulos-luku");
  };

  return (
    <section
      ref={juuri}
      className="on-kortti"
      aria-label={(k?.visa ?? tulos?.visa ?? visa).nimi}
      data-tn-entry={lahde}
      data-vastattu={valinta !== null || undefined}
    >
      {tulos && <TulosOsa key={tulos.visa.id} tulos={tulos} />}
      {k && kysymys ? (
        <div key={k.visa.id} className="kr3-peliosa" data-jatko={tulos ? "" : undefined}>
          <KortinPaa visa={k.visa} n={k.n} />
          <div className="on-peli" data-kuva={(kuva && !vara) || undefined}>
          {soitin && <Soitin key={kysymys.id} src={aani.src} kesto={aani.kesto} onVirhe={() => setAanettomat((x) => [...x, kysymys.id])} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {kuva && <img key={kysymys.id} className="kr3-kysymyskuva" src={kuva} alt="" data-leve={vara ? "" : undefined} style={{ objectPosition: kysymys.kuvaPos }} />}
          <h3 className="kr3-kysymys" tabIndex={-1}>{katkoKysymys(vara?.teksti ?? kysymys.teksti)}</h3>
          <div className="kr3-vaihtoehdot" role="group" aria-label="Vastausvaihtoehdot">
            {kysymys.vaihtoehdot.map((x, i) => {
              const tila = valinta === null ? undefined : x === kysymys.oikea ? "oikea" : x === valinta ? "vaara" : "muu";
              return (
                <button key={x} type="button" className="kr3-vaihtoehto" data-tila={tila} data-valittu={x === valinta || undefined} aria-disabled={valinta !== null || undefined} onClick={() => vastaa(x)}>
                  {tila === "oikea" ? <span className="on-merkki" role="img" aria-label="oikea vastaus">✓</span>
                    : tila === "vaara" ? <span className="on-merkki" role="img" aria-label="väärä vastaus">✗</span>
                      : <span className="on-merkki" aria-hidden="true">{"ABCD"[i]}</span>}
                  <span>{katko(x)}</span>
                </button>
              );
            })}
          </div>
          <div className="on-jalki" data-vastattu={valinta !== null || undefined}>
          <div aria-live="polite">
            {valinta !== null && (
              <>
                <span className="kr3-sr">{valinta === kysymys.oikea ? "Oikein." : `Väärin. Oikea vastaus on ${kysymys.oikea}.`}</span>
                {kysymys.selitys && <p className="kr3-selitys">{kysymys.selitys}</p>}
              </>
            )}
          </div>
          {valinta !== null && (
            <button ref={seuraavaRef} type="button" className="tn-cta-lime kr3-seuraava" onClick={seuraava}>{viimeinen ? "Näytä tulos" : "Seuraava"} <span aria-hidden="true">→</span></button>
          )}
          </div>
          </div>
        </div>
      ) : lataa ? (
        <p className="kr3-lataa" role="status">Seuraava visa latautuu…</p>
      ) : (
        <a className="kr3-kaikki kr3-osioihin" href="#osiot">Valitse seuraava visa <span aria-hidden="true">↓</span></a>
      )}
    </section>
  );
}

/** Visan nimi, alaotsikon aiheet pillereinä (vain tietokone) ja eteneminen. */
function KortinPaa({ visa, n }: { visa: SisaanheittoVisa; n: number }) {
  const { otsikko, em } = kortinOtsikko(visa.nimi);
  const pillerit = aihepillerit(visa.nimi);
  return (
    <div className="on-paa">
      <h2 className="on-kortti-nimi" style={{ "--em": em } as CSSProperties}>{otsikko}</h2>
      {pillerit.length > 0 && <div className="on-pillerit">{pillerit.map((p) => <span key={p}>{p}</span>)}</div>}
      <div className="kr3-askeleet" aria-hidden="true">
        {visa.kysymykset.map((q, i) => <i key={q.id} data-on={i <= n || undefined} />)}
      </div>
      <span className="on-luku">{n + 1}/{visa.kysymykset.length}</span>
    </div>
  );
}

function TulosOsa({ tulos: { visa, oikein, yhteensa } }: { tulos: Tulos }) {
  /* Osoite selaimessa. Oma tulos kulkee linkissä (sama ?tulos= kuin visasivulla) vain, kun pelaaja valitsee sen jakoikkunassa. */
  const [juuri, setJuuri] = useState<string | null>(null);
  useEffect(() => setJuuri(location.origin), []);
  const url = juuri && juuri + (visa.polku ?? `/visa/${visa.slug}`);
  return (
    <div className="kr3-tulos">
      <div className="kr3-visa-paa"><span>{katko(visa.nimi)}</span><span>Pelattu</span></div>
      {oikein != null && <p className="kr3-tulos-luku" tabIndex={-1}>{oikein}/{yhteensa}<span className="kr3-sr"> oikein</span></p>}
      <div className="kr3-jaa">
        <JaaVisa
          jako={{ nimi: visa.nimi, kuva: null, tuloslause: visanTuloslause(oikein ?? 0, yhteensa), url, tulosUrl: url && !visa.polku ? `${url}?tulos=${oikein}-${yhteensa}` : url }}
          tulosValinta={oikein != null}
        />
      </div>
    </div>
  );
}
