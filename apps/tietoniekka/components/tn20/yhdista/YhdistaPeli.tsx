"use client";
// YHDISTÄ · KOLME ELÄMÄÄ (Claude Design, lukittu 29.12.2026) — kolme erää, kussakin viisi kohdetta ja 5–7 faktaa. Kohteen tai
// faktan voi valita ensin, ja pari tarkistetaan heti. Oikea pari lukittuu kysymyksen alle, väärä vie elämän ja molemmat
// jäävät pöydälle. Virheetön erä palauttaa yhden elämän. Runko (palkki, elämät, etenemisrivi, väliruudut, loppunäkymä) on
// sama kuin Kumpi?-pelissä: components/tn20/kumpi/. Mitat yhdista.css:ssä, tekstien koko pisimmästä sanasta (KORTTISÄÄNTÖ).
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import KumpiLoppu from "@/components/tn20/kumpi15/KumpiLoppu";
import { Aihekuvake, Aihekuviokaista, Viivakuva } from "@/components/tn20/kumpi15/Kuviot";
import PeliPalkki, { pisinSana, type PelinAihe } from "@/components/tn20/kumpi15/PeliPalkki";
import { Elamat, EranAlku, Etenemisrivi, MitaliRuutu } from "@/components/tn20/kumpi15/Runko";
import PeliKehys from "@/components/tn20/pelikehys/PeliKehys";
import { useNaytaTulos } from "@/lib/naytaTulos";
import { kirjaaKierrosValmis, plausible } from "@/lib/kumpi/kirjaus";
import { ELAMIA, ERASSA, ERAT, PAREJA } from "@/lib/kumpi15/mitalit";
import { kirjaaEnnatys } from "@/lib/kumpi15/tallennus";
import { useAlkuvastaus } from "@/lib/seuraavapeli/alkuvastaus";
import { merkitsePeliPelatuksi } from "@/lib/pelatutPelit";
import { kirjaaAloitus, kirjaaValmis as kirjaaPeliValmis } from "@/lib/pelimittaus";
import { tavuta } from "@/lib/tavuta";
import type { Kuva, PelinEra } from "@/lib/yhdista/tyypit";
import "@/components/tn20/kumpi15/kumpi3.css";
import "./yhdista.css";

const ERAN_ALKU_MS = 1600;
const MITALI_MS = 1900;
const VAARA_MS = 900;
/** Viides pari tai viimeinen elämä: hetki tuloksen näkemiseen ennen seuraavaa näkymää. */
const ERA_VALMIS_MS = 1100;
const JARJESTYS_MS = 170;
/** Erän päättänyt napautus ei saa tuplanapautuksena ohittaa sen tulosta. */
const TUPLANAPAUTUS_MS = 400;

const OIKEA = "M5 12.5l4.5 4.5L19 7.5";
const VAARA = "M6 6l12 12M18 6L6 18";

type Nakyma = { vaihe: "alku" } | { vaihe: "peli" } | { vaihe: "mitali"; taso: 0 | 1; elama: boolean } | { vaihe: "loppu"; n: number; edellinen: number | null };
type Puoli = "kohde" | "fakta";

const pitkaNimi = (s: string) => s.length > 16 || pisinSana(s) >= 10;

/** Teksti omassa palstassaan: koko pienenee vain, jos pisin sana ei muuten mahdu, ja 12 px:n jälkeen pitkä sana tavutetaan. */
const PITKA_SANA = /\p{L}{12,}/gu;
function Teksti({ children }: { children: string }) {
  const sana = pisinSana(children);
  return <span className="yh-palsta"><span className="yh-teksti" data-sana={sana >= 11 || undefined} style={{ "--sana": sana } as CSSProperties}>{children.replace(PITKA_SANA, tavuta)}</span></span>;
}

const KuvaRuutu = ({ kuva }: { kuva: Kuva }) => <span className="yh-kuva" data-tunnus={kuva.tunnus}><img src={kuva.src} alt="" decoding="async" style={kuva.pos ? { objectPosition: kuva.pos } : undefined} /></span>;

const Merkki = ({ oikea }: { oikea?: boolean }) => <span className="yh-merkki" data-oikea={oikea || undefined} role="img" aria-label={oikea ? "Oikea pari" : "Väärä pari"}><Viivakuva d={oikea ? OIKEA : VAARA} koko={13} paksuus={3.6} /></span>;

export default function YhdistaPeli({ erat, aihe, siemen, polku, jatko, seuraava, alkuValinta = null }: {
  erat: PelinEra[];
  aihe: PelinAihe;
  siemen: string;
  polku: string;
  /** Tuloksen kortissa valittu ensimmäinen kortti: peli alkaa siitä ilman erän aloitusruutua. */
  alkuValinta?: { puoli: Puoli; paikka: number } | null;
  /** Suosittelumallin ehdotukset palvelimelta (jatko/PelinJalkeen). */
  jatko: ReactNode;
  /** Loppunäkymän seuraava peli palvelimelta (jatko/SeuraavaPeli). */
  seuraava: ReactNode;
}) {
  const [nakyma, setNakyma] = useState<Nakyma>({ vaihe: alkuValinta ? "peli" : "alku" });
  const [e, setE] = useState(0);
  /** Erän yhdistetyt parit tekojärjestyksessä. */
  const [tehty, setTehty] = useState<string[]>([]);
  const [valittu, setValittu] = useState<{ puoli: Puoli; id: string } | null>(() => alkuValinta && { puoli: alkuValinta.puoli, id: erat[0][alkuValinta.puoli === "kohde" ? "kohteet" : "faktat"][alkuValinta.paikka].id });
  const [vaara, setVaara] = useState<{ kohde: string; fakta: string } | null>(null);
  const [juuri, setJuuri] = useState<string | null>(null);
  const [elamat, setElamat] = useState(ELAMIA);
  const virheita = useRef(0);
  const viimeksi = useRef(0);
  const ajastin = useRef<ReturnType<typeof setTimeout> | null>(null);
  const poyta = useRef<HTMLDivElement>(null);
  const kysRef = useRef<HTMLHeadingElement>(null);

  const era = erat[e];
  const n = e * ERASSA + tehty.length;
  const eraValmis = tehty.length === ERASSA;
  const lukossa = eraValmis || elamat === 0;

  useAlkuvastaus(null, () => {});
  useEffect(() => { plausible("yhdista_start", { teema: aihe.slug }); }, [aihe.slug]);

  // Kaikkien erien kuvat valmiiksi, jotta ruutu ei välähdä tyhjänä.
  useEffect(() => { for (const x of erat) for (const k of [...x.kohteet, ...x.faktat]) if (k.kuva) new Image().src = k.kuva.src; }, [erat]);

  const lopeta = useCallback((tulos: number) => {
    setNakyma({ vaihe: "loppu", n: tulos, edellinen: kirjaaEnnatys(aihe.slug, tulos, "yhdista") });
    plausible("yhdista_finish", { teema: aihe.slug, tulos });
    kirjaaKierrosValmis();
    kirjaaPeliValmis("yhdista", `kierros:${aihe.slug}`, { oikein: tulos, yhteensa: PAREJA });
    merkitsePeliPelatuksi(`yhdista:${aihe.slug}`);
    window.scrollTo({ top: 0 });
  }, [aihe.slug]);

  /** Seuraava näkymä ajastimella tai napautuksella. */
  const eteenpain = useCallback(() => {
    if (nakyma.vaihe === "loppu" || (nakyma.vaihe === "peli" && !lukossa)) return;
    if (ajastin.current) clearTimeout(ajastin.current);
    if (nakyma.vaihe === "alku") return setNakyma({ vaihe: "peli" });
    if (nakyma.vaihe === "mitali") return setNakyma({ vaihe: "alku" });
    if (!eraValmis || e === ERAT.length - 1) return lopeta(n);
    const elama = virheita.current === 0 && elamat < ELAMIA;
    if (elama) setElamat(elamat + 1);
    virheita.current = 0;
    setE(e + 1);
    setTehty([]); setValittu(null); setVaara(null); setJuuri(null);
    setNakyma({ vaihe: "mitali", taso: e as 0 | 1, elama });
  }, [nakyma, lukossa, eraValmis, e, n, elamat, lopeta]);
  const eteenpainRef = useRef(eteenpain);
  useNaytaTulos(() => setNakyma({ vaihe: "loppu", n: 6, edellinen: 3 }));
  eteenpainRef.current = eteenpain;

  useEffect(() => {
    const ms = nakyma.vaihe === "alku" ? ERAN_ALKU_MS : nakyma.vaihe === "mitali" ? MITALI_MS : nakyma.vaihe === "peli" && lukossa ? ERA_VALMIS_MS : 0;
    if (!ms) return;
    ajastin.current = setTimeout(() => eteenpainRef.current(), ms);
    return () => { if (ajastin.current) clearTimeout(ajastin.current); };
  }, [nakyma, lukossa]);

  // Punainen kehys näkyy 900 ms, sitten kortit palaavat lepotilaan.
  useEffect(() => {
    if (!vaara || lukossa) return;
    const t = setTimeout(() => setVaara(null), VAARA_MS);
    return () => clearTimeout(t);
  }, [vaara, lukossa]);

  // Jäljelle jääneet kortit nousevat uudelle paikalleen (FLIP): paikat mitataan ennen yhdistämistä.
  const paikat = useRef<Map<string, number> | null>(null);
  const mittaa = () => new Map([...(poyta.current?.querySelectorAll<HTMLElement>("[data-kortti]") ?? [])].map((el) => [el.dataset.kortti!, el.getBoundingClientRect().top]));
  useLayoutEffect(() => {
    const vanhat = paikat.current;
    paikat.current = null;
    if (!vanhat || window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    for (const el of poyta.current?.querySelectorAll<HTMLElement>("[data-kortti]") ?? []) {
      const dy = (vanhat.get(el.dataset.kortti!) ?? 0) - el.getBoundingClientRect().top;
      if (vanhat.has(el.dataset.kortti!) && Math.abs(dy) > 1) el.animate?.([{ transform: `translateY(${dy}px)` }, { transform: "none" }], { duration: JARJESTYS_MS, easing: "ease-out" });
    }
  }, [tehty]);

  const valitse = (puoli: Puoli, id: string) => {
    if (nakyma.vaihe !== "peli" || lukossa) return;
    setVaara(null); setJuuri(null);
    if (!valittu || valittu.puoli === puoli) return setValittu(valittu?.id === id ? null : { puoli, id });
    const kohde = puoli === "kohde" ? id : valittu.id, fakta = puoli === "fakta" ? id : valittu.id;
    setValittu(null);
    viimeksi.current = performance.now();
    if (n === 0 && virheita.current === 0) kirjaaAloitus("yhdista", `kierros:${aihe.slug}`);
    if (kohde !== fakta) {
      virheita.current += 1;
      setElamat(elamat - 1);
      return setVaara({ kohde, fakta });
    }
    paikat.current = mittaa();
    // Näppäimistöllä pelaava: napautettu kortti poistuu, joten kohdistus siirtyy kysymykseen eikä sivun alkuun.
    if (document.activeElement?.matches(":focus-visible")) kysRef.current?.focus({ preventScroll: true });
    setJuuri(kohde);
    setTehty([...tehty, kohde]);
  };

  if (nakyma.vaihe === "loppu") {
    return <KumpiLoppu peli="yhdista" n={nakyma.n} edellinen={nakyma.edellinen} aihe={aihe} siemen={siemen} polku={polku} jatko={jatko} seuraava={seuraava} />;
  }

  const valmiita = nakyma.vaihe === "peli" ? n : e * ERASSA;
  const merkinta = nakyma.vaihe === "alku" ? "" : nakyma.vaihe === "mitali" ? `${ERAT[nakyma.taso]} ${ERASSA}/${ERASSA}` : `${ERAT[e]} ${Math.min(ERASSA, tehty.length + 1)}/${ERASSA}`;
  const nimi = (id: string) => era.kohteet.find((k) => k.id === id)!.nimi;
  const fakta = (id: string) => era.faktat.find((f) => f.id === id)!.teksti;
  const ilmoitus = juuri ? `Oikein. ${nimi(juuri)}${era.kuvana ? "" : ` ja ${fakta(juuri)}`}.` : vaara ? `Väärä pari. ${elamat} ${elamat === 1 ? "elämä" : "elämää"} jäljellä.` : "";
  const napautus = () => { if (performance.now() - viimeksi.current > TUPLANAPAUTUS_MS) eteenpain(); };

  const kortti = (puoli: Puoli, id: string, luokka: string, sisus: ReactNode, muut: Record<string, unknown> = {}) => {
    const oma = valittu?.puoli === puoli && valittu.id === id, vika = vaara?.[puoli] === id;
    return (
      <button
        key={id} type="button" className={`yh-kortti ${luokka}`} data-kortti={`${puoli}-${id}`} aria-pressed={oma} aria-disabled={lukossa || undefined}
        data-tila={oma ? "valittu" : vika ? "vaara" : undefined} {...muut}
        onClick={(ev) => { if (!lukossa) { ev.stopPropagation(); valitse(puoli, id); } }}
      >
        {sisus}{vika ? <Merkki /> : null}
      </button>
    );
  };
  const kohteet = era.kohteet.filter((k) => !tehty.includes(k.id));

  return (
    <PeliKehys iho="tumma" className="k3 yh">
      <div className="k3-runko">
        <PeliPalkki peli="yhdista" aihe={aihe}>
          <Elamat n={elamat} pois={!!vaara} takaisin={nakyma.vaihe === "mitali" && nakyma.elama} />
        </PeliPalkki>
        <Etenemisrivi merkinta={merkinta} valmiita={valmiita} nyt={nakyma.vaihe === "peli" && !eraValmis ? n : null} verbi="yhdistetty" />
        <main id="main" className="k3-alue" data-vali={nakyma.vaihe !== "peli" || undefined} onClick={napautus}>
          <div className="k3-kaista" aria-hidden="true"><Aihekuviokaista kuvio={aihe.kuvio} /></div>
          {nakyma.vaihe === "alku" ? <EranAlku aihe={aihe} nimi={aihe.nimi} era={e} kysymys={era.kysymys} /> : nakyma.vaihe === "mitali" ? <MitaliRuutu taso={nakyma.taso} elama={nakyma.elama} /> : (
            <div key={e} className="k3-peli yh-peli">
              <p className="k3-sarja" data-pilleri={aihe.kuvio === "yleis" || undefined}><Aihekuvake kuvio={era.kuvio} koko={16} />{era.nimi}</p>
              <h2 ref={kysRef} tabIndex={-1} className="k3-kysymys" style={{ "--sana": pisinSana(era.kysymys) } as CSSProperties}>{era.kysymys}</h2>
              <div className="yh-poyta" ref={poyta} data-valmis={eraValmis || undefined}>
                {!era.kuvana && tehty.length ? (
                  <ul className="yh-valmiit" aria-label="Valmiit parit">
                    {tehty.map((id) => (
                      <li key={id} data-juuri={juuri === id || undefined}>
                        <span className="yh-valmis-kohde"><Teksti>{nimi(id)}</Teksti></span>
                        <span className="yh-valmis-fakta"><Teksti>{fakta(id)}</Teksti><Merkki oikea /></span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {era.kuvana ? (
                  <>
                    <div className="yh-ruudukko" role="group" aria-label="Kuvat">
                      {era.faktat.map((f, i) => tehty.includes(f.id) ? (
                        <div key={f.id} className="yh-kortti yh-ruutu" data-juuri={juuri === f.id || undefined}>
                          {f.kuva ? <KuvaRuutu kuva={f.kuva} /> : null}<span className="yh-ruudun-nimi" data-pitka={pisinSana(nimi(f.id)) >= 10 || undefined}>{nimi(f.id)}</span><Merkki oikea />
                        </div>
                      ) : kortti("fakta", f.id, "yh-ruutu", f.kuva ? <KuvaRuutu kuva={f.kuva} /> : null, { "aria-label": `Kuva ${i + 1}` }))}
                    </div>
                    <div className="yh-nimet" role="group" aria-label="Nimet">
                      {kohteet.map((k) => kortti("kohde", k.id, "yh-nimilaatta", <Teksti>{k.nimi}</Teksti>, { "data-pitka": pitkaNimi(k.nimi) || undefined }))}
                    </div>
                  </>
                ) : (
                  <div className="yh-sarakkeet" data-kuvia={era.kohteet.some((k) => k.kuva) || undefined}>
                    <div role="group" aria-label="Kohteet">
                      {kohteet.map((k) => kortti("kohde", k.id, "yh-kohde", <>{k.kuva ? <KuvaRuutu kuva={k.kuva} /> : null}<Teksti>{k.nimi}</Teksti></>, { "data-pitka": pitkaNimi(k.nimi) || undefined, "data-kuva": k.kuva ? "" : undefined }))}
                    </div>
                    <div role="group" aria-label="Faktat">
                      {era.faktat.filter((f) => !tehty.includes(f.id)).map((f) => kortti("fakta", f.id, "yh-fakta", <Teksti>{f.teksti}</Teksti>))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          <p className="k3-sr" aria-live="polite">{ilmoitus}</p>
        </main>
      </div>
    </PeliKehys>
  );
}
