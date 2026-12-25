"use client";
// KOKOELMARUNKO 3 — sisäänheitto: kokoelman valittu visa pelattavana heti heron alla (brief §4).
//   1 Vastaamatta: kysymys ja vaihtoehdot, ensimmäinen napautus on jo vastaus.
//   2 Vastattu: oikea ja väärä merkitty, selitys ja Seuraava. Ei automaattista siirtymää.
//   3 Pelattu: tulos ja jako, ja heti alla kokoelman suosituimman pelaamattoman visan ensimmäinen kysymys.
// Pisteytys, tallennus ja kysymysten haku ovat samat kuin visasivun kortissa (components/tn20/luonto2: kirjaa,
// pisteetVastauksesta, /api/luonto/visa). Ensimmäisen visan kysymykset tulevat sivun mukana, seuraavan vasta sitten,
// kun edellinen on pelattu. Kesken jäänyt visa säilyy istunnon muistissa.
import { useCallback, useEffect, useRef, useState } from "react";
import Jakoalue from "@/components/tn20/jako/Jakoalue";
import { kaksiSaraketta } from "@/components/tn20/luonto2/KorttiVisa";
import { kirjaa, lueMuisti, naytaNappi, pisteetVastauksesta, tallennaMuisti } from "@/components/tn20/luonto2/yhteiset";
import { katko } from "@/lib/kokoelmat/data";
import type { JatkoVisa, SisaanheittoVisa } from "@/lib/kokoelmat/runko3/data";
import { jaaPeliTeksti, tulosjakoteksti } from "@/lib/korttinimi";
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
      className="kr3-visa-kortti"
      aria-label={(k?.visa ?? tulos?.visa ?? visa).nimi}
      data-tn-entry={lahde}
      data-vastattu={valinta !== null || undefined}
    >
      {tulos && <TulosOsa key={tulos.visa.id} tulos={tulos} />}
      {k && kysymys ? (
        <div key={k.visa.id} className="kr3-peliosa" data-jatko={tulos ? "" : undefined}>
          <div className="kr3-visa-paa"><span>{katko(vara?.nimi ?? k.visa.nimi)}</span><span>{k.n + 1}/{k.visa.kysymykset.length}</span></div>
          <div className="kr3-askeleet" aria-hidden="true">
            {k.visa.kysymykset.map((q, i) => <i key={q.id} data-on={i <= k.n || undefined} />)}
          </div>
          {soitin && <Soitin key={kysymys.id} src={aani.src} kesto={aani.kesto} onVirhe={() => setAanettomat((x) => [...x, kysymys.id])} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {kuva && <img key={kysymys.id} className="kr3-kysymyskuva" src={kuva} alt="" data-leve={vara ? "" : undefined} style={{ objectPosition: kysymys.kuvaPos }} />}
          <h2 className="kr3-kysymys" tabIndex={-1}>{katko(vara?.teksti ?? kysymys.teksti)}</h2>
          <div className="kr3-vaihtoehdot" data-kaksi={kaksiSaraketta(kysymys.vaihtoehdot) || undefined} role="group" aria-label="Vastausvaihtoehdot">
            {kysymys.vaihtoehdot.map((x) => {
              const tila = valinta === null ? undefined : x === kysymys.oikea ? "oikea" : x === valinta ? "vaara" : "muu";
              return (
                <button key={x} type="button" className="kr3-vaihtoehto" data-tila={tila} data-valittu={x === valinta || undefined} aria-disabled={valinta !== null || undefined} onClick={() => vastaa(x)}>
                  <span>{katko(x)}</span>
                  {tila === "oikea" && <span role="img" aria-label="oikea vastaus">✓</span>}
                  {tila === "vaara" && <span role="img" aria-label="väärä vastaus">✗</span>}
                </button>
              );
            })}
          </div>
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
      ) : lataa ? (
        <p className="kr3-lataa" role="status">Seuraava visa latautuu…</p>
      ) : (
        <a className="kr3-kaikki kr3-osioihin" href="#osiot">Valitse seuraava visa <span aria-hidden="true">↓</span></a>
      )}
    </section>
  );
}

function TulosOsa({ tulos: { visa, oikein, yhteensa } }: { tulos: Tulos }) {
  /* Osoite selaimessa: jaettu linkki on täysi osoite tuloksineen (sama ?tulos= kuin visasivulla). */
  const [juuri, setJuuri] = useState<string | null>(null);
  useEffect(() => setJuuri(location.origin), []);
  const url = juuri && juuri + (visa.polku ?? `/visa/${visa.slug}${oikein != null ? `?tulos=${oikein}-${yhteensa}` : ""}`);
  return (
    <div className="kr3-tulos">
      <div className="kr3-visa-paa"><span>{katko(visa.nimi)}</span><span>Pelattu</span></div>
      {oikein != null && <p className="kr3-tulos-luku" tabIndex={-1}>{oikein}/{yhteensa}<span className="kr3-sr"> oikein</span></p>}
      <Jakoalue
        className="kr3-jako" id="kr3-jako-h" otsikko="Haasta kaveri" waNappi="Jaa WhatsAppissa" natiiviOtsikko={visa.nimi} url={url}
        teksti={oikein ? tulosjakoteksti(visa.nimi, `sain ${oikein}/${yhteensa} oikein`) : jaaPeliTeksti(visa.nimi)}
      />
    </div>
  );
}
