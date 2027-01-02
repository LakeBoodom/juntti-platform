"use client";
// HENKILÖHAASTE (pilotti 12.12.2026, CD "henkilohaaste", Suunta D): henkilösivu pelisivuna. Eteneminen, henkilövisan
// ensimmäinen kysymys, kortissa pelattavat "Kaksi totta, yksi tarua" ja Kumpi?, Järjestä omassa näkymässään.
// Poikkeamat CD:stä (Heikki 12.12.): ikä ja syntymäpäivä mukana, ei selitysriviä tilassa 0, visakortissa kysymys
// vastausnappeineen, lime vain visan CTA:ssa, seuraavan pelin kehys kultainen, jako JaaPainikkeella.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import JaaPainike from "@/components/tn20/jako/JaaPainike";
import { henkilohaasteTeksti } from "@/lib/korttinimi";
import { kirjaaHaaste } from "@/lib/korttiKokeilu";
import { merkitseValmis, tallennaPeli, useEteneminen, type PeliTulos } from "@/lib/henkilohaaste/edistyminen";
import type { HaasteData, HaastePeli, KaksiKysymys, KumpiPari } from "@/lib/henkilohaaste/tyypit";
import type { VisaNosto } from "@/lib/henkilo";
import "./henkilohaaste.css";

const KIRJAIMET = ["A", "B", "C", "D"];
/* Yhdysmerkki ei katkaise sanaa: Safari ei riko sitä keep-all-otsikossa (KORTTISÄÄNTÖ). */
const pisin = (t: string) => Math.max(...t.split(/\s+/).map((w) => w.length), 4);
const lw = (t: string) => ({ "--hh-lw": pisin(t) }) as CSSProperties;

function Pokaali({ taynna }: { taynna?: boolean }) {
  return (
    <svg className="hh-pokaali" data-taynna={taynna ? "" : undefined} width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M8 4h8v5a4 4 0 0 1-8 0V4z" />
      <path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8M10 17h4" />
    </svg>
  );
}

function otsikkoTilasta(pelattu: number, kaikki: number): string {
  if (pelattu >= kaikki) return "Haaste suoritettu!";
  if (pelattu === 0) return "Henkilöhaaste";
  if (pelattu === kaikki - 1) return "Enää yksi peli!";
  return pelattu * 2 === kaikki ? "Puolivälissä!" : "Hyvä alku!";
}

/** Pelatun pelin tulos kortin kulmassa. */
function Kulma({ t }: { t?: PeliTulos }) {
  if (!t) return null;
  return (
    <span className="hh-kulma">
      <span aria-hidden="true">✓</span> <span className="hh-sr">Pelattu: </span>{t.o}/{t.n}
    </span>
  );
}

function VisaKortti({ nosto, aloitaHref, tulos, seuraava }: { nosto: VisaNosto; aloitaHref: string; tulos?: PeliTulos; seuraava: boolean }) {
  const sep = aloitaHref.includes("?") ? "&" : "?";
  return (
    <section className="hh-visa" aria-labelledby="hh-visa-k" data-tn-entry="henkilohaaste:visa" data-seuraava={seuraava ? "" : undefined}>
      <span className="hh-visa-merkki" aria-hidden="true">?</span>
      <div className="hh-ylarivi">
        <span className="hh-laji">Henkilövisa</span>
        <Kulma t={tulos} />
      </div>
      <h2 id="hh-visa-k" className="hh-visa-kysymys">{nosto.kysymys}</h2>
      {!tulos && (
        <ul className="hh-visa-lista">
          {nosto.vaihtoehdot.map((v, i) => (
            <li key={i}>
              <a className="hh-visa-vastaus" href={`${aloitaHref}${sep}k=${encodeURIComponent(nosto.id)}&valinta=${i + 1}`}>
                <span className="hh-visa-kirjain" aria-hidden="true">{KIRJAIMET[i]}</span>
                <span className="hh-visa-teksti">{v}</span>
              </a>
            </li>
          ))}
        </ul>
      )}
      <a className={tulos ? "hh-nappi hh-nappi--kulta" : "tn-cta-lime hh-cta"} href={aloitaHref} data-tn-entry="henkilohaaste:visa-kaikki">
        {tulos ? "Pelaa uudelleen" : "Aloita visa"} <span aria-hidden="true">→</span>
      </a>
    </section>
  );
}

/** Järjestä-pelin tuloksen kortissa annettu ensimmäinen vastaus (?peli=kaksi&valinta=2): kortti näkyviin ja vastaus kerran. */
function useAlku(alku: number | null, juuri: RefObject<HTMLElement | null>, valitse: (i: number) => void) {
  const tehty = useRef(false);
  useEffect(() => {
    if (alku === null || tehty.current) return;
    tehty.current = true;
    juuri.current?.scrollIntoView({ block: "start" });
    valitse(alku - 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [alku]);
}

function KaksiTotta({ kysymykset, tulos, seuraava, valmis, alku }: { alku: number | null; kysymykset: KaksiKysymys[]; tulos?: PeliTulos; seuraava: boolean; valmis: (o: number, n: number) => void }) {
  const [i, setI] = useState(0);
  const [valinta, setValinta] = useState<number | null>(null);
  const [oikein, setOikein] = useState(0);
  const [vaihe, setVaihe] = useState<"alku" | "peli" | "tulos">("alku");
  const korttiRef = useRef<HTMLElement>(null);
  const jatkaRef = useRef<HTMLButtonElement>(null);
  const siirto = useRef(false);
  const k = kysymykset[i];
  const n = kysymykset.length;
  const auki = valinta !== null;
  const taru = k.vaitteet.findIndex((v) => !v.totta);
  const osui = valinta === taru;
  /* Aiemmin pelattu kortti on suljettu, kunnes pelaaja avaa sen uudelleen. */
  const suljettu = !!tulos && vaihe === "alku";

  /* Fokus etenemisnappiin vastauksen jälkeen ja uuden kysymyksen ensimmäiseen väitteeseen. Uusi kysymys alkaa kortin
     yläreunasta, jos se on vieritetty piiloon. */
  useEffect(() => {
    if (!siirto.current) return;
    siirto.current = false;
    if (valinta !== null) { jatkaRef.current?.focus({ preventScroll: true }); return; }
    const kortti = korttiRef.current;
    if (!kortti) return;
    kortti.querySelector("button")?.focus({ preventScroll: true });
    if (kortti.getBoundingClientRect().top < 64) kortti.scrollIntoView({ block: "start" });
  }, [valinta, i, vaihe]);

  const valitse = (j: number) => {
    if (auki) return;
    siirto.current = true;
    setVaihe("peli");
    setValinta(j);
    if (j === taru) setOikein((x) => x + 1);
  };
  useAlku(alku, korttiRef, (j) => { if (k.vaitteet[j]) valitse(j); });
  const jatka = () => {
    siirto.current = true;
    setValinta(null);
    if (i + 1 < n) { setI(i + 1); return; }
    setVaihe("tulos");
    valmis(oikein, n);
  };
  const uudelleen = () => { siirto.current = true; setI(0); setValinta(null); setOikein(0); setVaihe("peli"); };

  return (
    <section ref={korttiRef} className="hh-peli hh-peli--kaksi" aria-labelledby="hh-kaksi-h" data-seuraava={seuraava ? "" : undefined}>
      <div className="hh-ylarivi">
        <span className="hh-laji">Kaksi totta, yksi tarua</span>
        {vaihe === "tulos" || suljettu ? <Kulma t={tulos} /> : <span className="hh-kulma">{i + 1}/{n}</span>}
      </div>
      {suljettu || vaihe === "tulos" ? (
        <>
          <h2 id="hh-kaksi-h" className="hh-peli-h hh-peli-h--iso" style={lw("Täydellinen tulos!")} aria-live="polite">
            {vaihe === "tulos" ? (oikein === n ? "Täydellinen tulos!" : `Sait ${oikein}/${n}`) : "Mikä on tarua?"}
          </h2>
          <button type="button" className="hh-nappi" onClick={uudelleen}>Pelaa uudelleen</button>
        </>
      ) : (
        <>
          <h2 id="hh-kaksi-h" className="hh-peli-h hh-peli-h--iso" style={lw("Mikä on tarua?")}>Mikä on tarua?</h2>
          <div className="hh-vaitteet" role="group" aria-labelledby="hh-kaksi-h" key={i}>
            {k.vaitteet.map((v, j) => {
              const tila = !auki ? undefined : !v.totta ? "taru" : "totta";
              return (
                <button
                  key={j} type="button" className="hh-vaite" data-tila={tila} data-valittu={valinta === j ? (osui ? "oikein" : "vaarin") : undefined}
                  aria-disabled={auki || undefined} onClick={() => valitse(j)}
                >
                  <span>{v.teksti}</span>
                  {auki && <span className="hh-tuomio">{v.totta ? "✓ Totta" : "✗ Tarua"}</span>}
                </button>
              );
            })}
          </div>
          <div aria-live="polite">
            {auki && <p className="hh-palaute"><strong>{osui ? "Oikein, löysit tarun." : "Väärin, tämä oli totta."}</strong> {k.oikaisu}</p>}
          </div>
          {auki && (
            <button type="button" ref={jatkaRef} className="hh-nappi" onClick={jatka}>{i + 1 < n ? "Seuraava" : "Tulos"} <span aria-hidden="true">→</span></button>
          )}
        </>
      )}
    </section>
  );
}

function JarjestaKortti({ otsikko, href, tulos, seuraava }: { otsikko: string; href: string; tulos?: PeliTulos; seuraava: boolean }) {
  return (
    <a className="hh-peli hh-peli--jarjesta" href={href} data-seuraava={seuraava ? "" : undefined} data-tn-entry="henkilohaaste:jarjesta">
      <span className="hh-ylarivi">
        <span className="hh-laji">Järjestä</span>
        <Kulma t={tulos} />
      </span>
      <span className="hh-peli-h" style={lw(otsikko)}>{otsikko}</span>
      <span className="hh-rivikuvio" aria-hidden="true">
        {[70, 55, 80, 45].map((w) => (
          <span key={w}><i>?</i><b style={{ width: `${w}%` }} /></span>
        ))}
      </span>
      <span className="hh-peli-cta">{tulos ? "Pelaa uudelleen" : "Pelaa"} <span aria-hidden="true">→</span></span>
    </a>
  );
}

function KumpiKortti({ parit, tulos, seuraava, valmis, alku }: { alku: number | null; parit: KumpiPari[]; tulos?: PeliTulos; seuraava: boolean; valmis: (o: number, n: number) => void }) {
  const [i, setI] = useState(0);
  const [valinta, setValinta] = useState<"a" | "b" | null>(null);
  const [oikein, setOikein] = useState(0);
  const [vaihe, setVaihe] = useState<"alku" | "peli" | "tulos">("alku");
  const jatkaRef = useRef<HTMLButtonElement>(null);
  const parit0Ref = useRef<HTMLDivElement>(null);
  const siirto = useRef(false);
  const p = parit[i];
  const n = parit.length;
  const suljettu = !!tulos && vaihe === "alku";

  /* Fokus etenemisnappiin vastauksen jälkeen ja uuden parin ensimmäiseen vaihtoehtoon (näppäimistö, ruudunlukija). */
  useEffect(() => {
    if (!siirto.current) return;
    siirto.current = false;
    if (valinta) jatkaRef.current?.focus({ preventScroll: true });
    else parit0Ref.current?.querySelector("button")?.focus({ preventScroll: true });
  }, [valinta, i, vaihe]);

  const valitse = (v: "a" | "b") => {
    if (valinta) return;
    siirto.current = true;
    setVaihe("peli");
    setValinta(v);
    if (v === p.voittaja) setOikein((x) => x + 1);
  };
  const korttiRef = useRef<HTMLElement>(null);
  useAlku(alku, korttiRef, (j) => valitse(j === 0 ? "a" : "b"));
  const jatka = () => {
    siirto.current = true;
    if (i + 1 < n) { setI(i + 1); setValinta(null); return; }
    setVaihe("tulos");
    valmis(oikein, n);
  };
  const uudelleen = () => { siirto.current = true; setI(0); setValinta(null); setOikein(0); setVaihe("peli"); };

  const puoli = (k: "a" | "b") => {
    const x = p[k];
    const tila = !valinta ? undefined : k === p.voittaja ? "voitti" : "havisi";
    return (
      <button type="button" className="hh-puoli" data-tila={tila} data-valittu={valinta === k ? (valinta === p.voittaja ? "oikein" : "vaarin") : undefined} aria-disabled={valinta ? true : undefined} onClick={() => valitse(k)}>
        <span className="hh-puoli-kuva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={x.kuva} alt="" loading="lazy" decoding="async" width={320} height={320} style={x.pos ? { objectPosition: x.pos } : undefined} />
        </span>
        <span className="hh-puoli-nimi">{x.nimi}</span>
        <span className="hh-puoli-arvo">{valinta ? x.arvo : " "}</span>
      </button>
    );
  };

  return (
    <section ref={korttiRef} className="hh-peli hh-peli--kumpi" aria-labelledby="hh-kumpi-h" data-seuraava={seuraava ? "" : undefined}>
      <div className="hh-ylarivi">
        <span className="hh-laji">Kumpi?</span>
        {vaihe === "peli" ? <span className="hh-kulma">{i + 1}/{n}</span> : <Kulma t={tulos} />}
      </div>
      {suljettu || vaihe === "tulos" ? (
        <>
          <h2 id="hh-kumpi-h" className="hh-peli-h" style={lw("Täydellinen tulos!")} aria-live="polite">
            {vaihe === "tulos" ? (oikein === n ? "Täydellinen tulos!" : `Sait ${oikein}/${n}`) : parit[0].kysymys}
          </h2>
          <button type="button" className="hh-nappi" onClick={uudelleen}>Pelaa uudelleen</button>
        </>
      ) : (
        <>
          <h2 id="hh-kumpi-h" className="hh-peli-h" style={lw(p.kysymys)}>{p.kysymys}</h2>
          <div className="hh-pari" ref={parit0Ref} role="group" aria-labelledby="hh-kumpi-h" key={i}>
            {puoli("a")}
            {puoli("b")}
            <span className="hh-vs" aria-hidden="true">VS</span>
          </div>
          <div aria-live="polite">
            {valinta && (
              <p className="hh-palaute">
                <strong>{valinta === p.voittaja ? "✓ Oikein" : "✗ Väärin"}</strong>
                {p.tilastot && <span className="hh-tilastot">{p.tilastot}</span>}
              </p>
            )}
          </div>
          {valinta && (
            <button type="button" ref={jatkaRef} className="hh-nappi" onClick={jatka}>{i + 1 < n ? "Seuraava pari" : "Tulos"} <span aria-hidden="true">→</span></button>
          )}
        </>
      )}
    </section>
  );
}

export default function HenkiloHaaste({
  slug, nimi, hero, visa, data, jarjesta,
}: {
  slug: string;
  nimi: string;
  /** Kuva, nimi, rooli ja ikä palvelimelta. */
  hero: ReactNode;
  visa: { id: string; aloitaHref: string; nosto: VisaNosto };
  data: HaasteData;
  jarjesta: { otsikko: string; href: string } | null;
}) {
  const { pelit, ladattu } = useEteneminen(slug, visa.id);
  const lista: HaastePeli[] = ["visa", "kaksi", ...(jarjesta ? (["jarjesta"] as const) : []), ...(data.kumpi.length ? (["kumpi"] as const) : [])];
  const pelatut = lista.filter((p) => pelit[p]);
  const n = lista.length;
  const maara = pelatut.length;
  const suoritettu = maara === n;
  const seuraava = maara > 0 ? lista.find((p) => !pelit[p]) : undefined;
  const pisteet = pelatut.reduce((s, p) => ({ o: s.o + pelit[p]!.o, n: s.n + pelit[p]!.n }), { o: 0, n: 0 });

  const [alku, setAlku] = useState<{ peli: string; valinta: number } | null>(null);
  useEffect(() => {
    const u = new URL(location.href), peli = u.searchParams.get("peli"), v = Number(u.searchParams.get("valinta"));
    if (!peli) return;
    u.searchParams.delete("peli"); u.searchParams.delete("valinta");
    history.replaceState(history.state, "", u);
    if (v >= 1 && v <= (peli === "kaksi" ? 3 : 2)) setAlku({ peli, valinta: v });
  }, []);
  const alkuPelille = (peli: HaastePeli) => (alku?.peli === peli ? alku.valinta : null);

  const [origin, setOrigin] = useState<string | null>(null);
  useEffect(() => { setOrigin(location.origin); kirjaaHaaste("sivu", slug); }, [slug]);
  useEffect(() => { if (ladattu && suoritettu && merkitseValmis(slug)) kirjaaHaaste("valmis", slug); }, [ladattu, suoritettu, slug]);

  const osoite = origin && `${origin}/henkilo/${encodeURIComponent(slug)}`;
  const pelattu = (peli: HaastePeli) => (o: number, kaikki: number) => {
    if (tallennaPeli(slug, peli, o, kaikki)) kirjaaHaaste(peli, slug);
  };

  return (
    <>
      <div className="hh-yla">
        <div className="hh-hero">
          {hero}
          <div className="hh-edistys" aria-live="polite">
            <div className="hh-edistys-rivi">
              <span className="hh-edistys-h">{otsikkoTilasta(maara, n)}</span>
              <span className="hh-edistys-n"><span className="hh-sr">Pelattu </span>{maara}/{n}</span>
            </div>
            <div className="hh-edistys-palkki" aria-hidden="true">
              {lista.map((p, i) => <span key={p} data-on={i < maara ? "" : undefined} />)}
              <Pokaali taynna={suoritettu} />
            </div>
          </div>
        </div>
        <VisaKortti nosto={visa.nosto} aloitaHref={visa.aloitaHref} tulos={pelit.visa} seuraava={seuraava === "visa"} />
      </div>

      <div className="hh-pelit" id="pelit" data-n={n}>
        <KaksiTotta kysymykset={data.kaksi} tulos={pelit.kaksi} seuraava={seuraava === "kaksi"} valmis={pelattu("kaksi")} alku={alkuPelille("kaksi")} />
        {jarjesta && <JarjestaKortti {...jarjesta} tulos={pelit.jarjesta} seuraava={seuraava === "jarjesta"} />}
        {data.kumpi.length > 0 && <KumpiKortti parit={data.kumpi} tulos={pelit.kumpi} seuraava={seuraava === "kumpi"} valmis={pelattu("kumpi")} alku={alkuPelille("kumpi")} />}
      </div>

      {suoritettu && (
        <section className="hh-valmis" aria-labelledby="hh-valmis-h">
          <Pokaali taynna />
          <h2 id="hh-valmis-h" className="hh-valmis-h" style={lw("Henkilöhaaste")}>Henkilöhaaste suoritettu!</h2>
          <p className="hh-valmis-n">{pisteet.o}/{pisteet.n} <span>oikein</span></p>
          <JaaPainike
            laji="peli"
            jako={{ nimi, tuloslause: henkilohaasteTeksti(nimi, pisteet.o, pisteet.n), url: osoite, tulosUrl: osoite, tulosValinta: pisteet.o > 0 }}
          />
          <a className="hh-linkki" href="#seuraavaksi">Kenet tunnet seuraavaksi? <span aria-hidden="true">→</span></a>
        </section>
      )}
    </>
  );
}
