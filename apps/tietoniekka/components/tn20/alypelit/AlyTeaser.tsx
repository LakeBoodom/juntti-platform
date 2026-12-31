// ÄLYPELIT — noston kuva (palvelinkomponentti). Päivän sisältö näkyy jo kuvassa oikeana HTML-tekstinä teemakuvan päällä
// (01-HUBI, taulukko "Näytä jo ennen avaamista"). Teksti pysyy luettavana kuvan puuttuessa (graafinen varakuva). Ei
// koskaan vastausta: ei oikeaa järjestystä, ei puuttuvia nimiä, ei Sanasokkelon reittiä. Kuvat ovat koristeita (alt="").
import type { Tehtava } from "@/lib/alypelit/paiva";
import { teemaKuva } from "@/lib/alypelit/kuvat";
import { KURKKIJAT, paivanKurkkija } from "@/lib/alypelit/kerrostalo/peli";
import { helsinginPaiva } from "@/lib/aika";
import { kuvanSrcSet } from "@/lib/kuvaVariantit";
import { Sudokukuvio } from "./kahvisudoku/Kuvio";
import KuvaAlue from "@/components/tn20/promo/KuvaAlue";
import "@/components/tn20/promo/pelipromo.css";
import { alyPeli } from "@/lib/alypelit/pelit";
import { virheenKohde } from "@/lib/alypelit/jako";
import { arpoja, sekoitettu } from "@/lib/alypelit/jako";

const otsikkoIso = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

function Kuva({ avain, sizes }: { avain: string | null; sizes: string }) {
  const k = teemaKuva(avain);
  if (!k) return null;
  return <img src={k.src} srcSet={k.srcSet} sizes={sizes} alt="" loading="lazy" decoding="async" />;
}

/** Graafinen varakuva pelin tunnusvärillä (kun teemakuvaa ei ole tai se on epävarma). */
function Grafiikka({ vari }: { vari: string }) {
  return (
    <svg className="aly-grafiikka" viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="400" height="225" fill="#1b1430" />
      <circle cx="320" cy="40" r="140" fill={vari} opacity=".22" />
      <circle cx="60" cy="210" r="110" fill={vari} opacity=".14" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx="200" cy="112" r={40 + i * 34} fill="none" stroke="#fff" strokeOpacity=".06" />
      ))}
    </svg>
  );
}

function Elokuvateatteri() {
  const varit = ["#ff876d", "#ffc95a", "#c4ff55", "#75e0df", "#b7abff"];
  return (
    <svg className="aly-grafiikka" viewBox="-255 -145 510 290" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style={{ background: "#241547" }}>
      <path d="M-165 -145L95 140H-247L-202 -145M165 -145L-95 140H247L202 -145" fill="#fff" opacity=".07" />
      <ellipse cy="94" rx="213" ry="15" fill="#1e1049" opacity=".55" />
      {Array.from({ length: 24 }, (_, k) => (
        <circle key={k} r="2" fill="#ffe2aa" cx={k * 21 - 240} cy={-94 - 19 * Math.cos(k / 4 - 3)} />
      ))}
      {varit.map((c, n) => (
        <g key={n} transform={`translate(${(n - 2) * 88} ${Math.abs(n - 2) * 9}) rotate(${(n - 2) * 5})`}>
          <rect x="-40" y="-55" width="80" height="103" rx="18" fill="#160d3b" />
          <rect x="-39" y="-60" width="78" height="98" rx="18" fill={c} />
          <text y="3" textAnchor="middle" fill="#21153f" style={{ font: "800 46px var(--aly-cond)" }}>{n === 2 ? "?" : n + 1}</text>
          <rect x="-37" y="23" width="74" height="29" rx="9" fill="#231249" />
          <rect x="-36" y="21" width="72" height="20" rx="8" fill={c} />
        </g>
      ))}
    </svg>
  );
}

/** Sanasokkelon kuva: lähtö (lime), maali (kulta) ja ruudukon muita sanoja. Ei reittiä. */
/* Kuvassa lähtö, maali ja seitsemän muuta sanaa samanvärisinä. Muut sanat valitaan ensin reitin ulkopuolelta ja
   sekoitetaan, jotta kuva ei vihjaa ratkaisuun (ruudukon lukujärjestyksessä lähdön naapurit ovat usein reitillä). */
function SokkeloKuva({ id, sanat, maali, ratkaisu }: { id: string; sanat: string[]; maali: number; ratkaisu: number[] }) {
  const reitilla = new Set(ratkaisu);
  const ehdokkaat = sanat.map((_, i) => i).filter((i) => i !== 0 && i !== maali);
  const muut = [...sekoitettu(ehdokkaat.filter((i) => !reitilla.has(i)), arpoja(id)), ...sekoitettu(ehdokkaat.filter((i) => reitilla.has(i)), arpoja(id + "r"))]
    .slice(0, 7).map((i) => sanat[i]);
  const ruudut = [sanat[0], ...muut.slice(0, 3), sanat[maali], ...muut.slice(3, 7)].slice(0, 9);
  return (
    <svg className="aly-grafiikka" viewBox="0 0 400 258" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style={{ background: "#2a1d55" }}>
      <g transform="rotate(-6 200 130)">
        {ruudut.map((w, i) => {
          const x = 81 + (i % 3) * 119;
          const y = 63 + Math.floor(i / 3) * 67;
          const tausta = i === 0 ? "#baff48" : i === 4 ? "#ffbf57" : "#7456b3";
          return (
            <g key={i} transform={`translate(${x} ${y})`}>
              <rect x="-52" y="-19" width="104" height="53" rx="12" fill="#211442" />
              <rect x="-52" y="-26" width="104" height="53" rx="12" fill={tausta} />
              <text textAnchor="middle" y="10" fill={i === 0 || i === 4 ? "#281748" : "#f1eaff"} style={{ font: `800 ${Math.min(30, Math.floor(150 / w.length))}px var(--aly-cond)` }}>
                {w.toUpperCase()}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}

export default function AlyTeaser({ t, sizes = "(min-width: 820px) 520px, 100vw" }: { t: Tehtava; sizes?: string }) {
  const vari = alyPeli(t.peli).vari;
  switch (t.peli) {
    /* Sama kurkkija kuin etusivun bannerissa samana päivänä. Kuvassa sisältö: kasvot rajataan object-positionilla. */
    case "kerrostalokyttaaja": {
      const k = paivanKurkkija(t.paiva ?? helsinginPaiva().iso);
      const { kuva, alt } = KURKKIJAT[k];
      return (
        <div className="aly-teaser aly-teaser--kerrostalo" data-kuka={k}>
          <img src={kuva} srcSet={kuvanSrcSet(kuva)} sizes={sizes} alt={alt} width={1536} height={1024} loading="lazy" decoding="async" />
        </div>
      );
    }
    /* Sama kuva-alue kuin pelin kortissa. */
    case "sanaetsiva":
      return <div className="aly-teaser aly-teaser--sana"><KuvaAlue kuva={{ laji: "sana" }} /></div>;
    case "rakenna-rivi": {
      const [a, b] = t.kohteet.slice(0, 2).sort((x, y) => x.arvo - y.arvo);
      const uusi = t.kohteet[2];
      const kasvot = t.aihe.kuva === "kasvot";
      return (
        <div className="aly-teaser">
          {kasvot && uusi.kuva ? (
            <div className="aly-kasvot" style={{ gridTemplateColumns: "1fr", padding: "14px 32%" }}>
              <figure><img src={uusi.kuva} alt="" loading="lazy" /></figure>
            </div>
          ) : teemaKuva(t.aihe.kuva) ? <Kuva avain={t.aihe.kuva} sizes={sizes} /> : <Grafiikka vari={vari} />}
          <div className="aly-kerros" style={{ marginTop: "auto", alignSelf: "end", paddingBottom: 16 }}>
            <span className="aly-lappu">{uusi.nimi}</span>
            <span className="aly-vuosirivi" aria-label={`Kolme mahdollista kohtaa: ennen ${a.teksti}, välissä tai jälkeen ${b.teksti}`}>
              <i>?</i><b>{a.teksti}</b><i>?</i><b>{b.teksti}</b><i>?</i>
            </span>
          </div>
        </div>
      );
    }
    case "etsi-virhe": {
      const rivi = t.rivit[0];
      const virhe = virheenKohde(rivi);
      /* Kolme rivin kohdetta, ei virheellistä: kuvan käsittely tai sijoittelu ei vihjaa virheeseen. */
      const kolme = rivi.filter((k) => k !== virhe).filter((_, i) => i !== 1).slice(0, 3);
      if (t.aihe.kuva === "kasvot" && kolme.every((k) => k.kuva)) {
        return (
          <div className="aly-teaser">
            <div className="aly-kasvot">
              {kolme.map((k) => (
                <figure key={k.id}><img src={k.kuva!} alt="" loading="lazy" /></figure>
              ))}
            </div>
          </div>
        );
      }
      return (
        <div className="aly-teaser">
          {teemaKuva(t.aihe.kuva) ? <Kuva avain={t.aihe.kuva} sizes={sizes} /> : <Grafiikka vari={vari} />}
          <div className="aly-kerros">
            {kolme.map((k) => <span key={k.id} className="aly-lappu tumma">{k.nimi}</span>)}
          </div>
        </div>
      );
    }
    case "loyda-yhteys": {
      const r = t.ruudukko;
      const musiikki = r.laji === "musiikki";
      const kolme = r.ryhmat.map((g, i) => g.kohteet[(i * 2 + 1) % 4]);
      return (
        <div className="aly-teaser">
          {teemaKuva(r.kuva) ? <Kuva avain={r.kuva} sizes={sizes} /> : <Grafiikka vari={vari} />}
          <div className="aly-kerros" style={{ alignItems: "flex-start" }}>
            {kolme.map((k, i) => (
              <span key={k} className="aly-lappu tumma" style={{ marginLeft: i === 1 ? 24 : 0 }}>{musiikki ? "♪ " : ""}{k}</span>
            ))}
          </div>
        </div>
      );
    }
    case "joukko": {
      const e = t.sarja.tehtavat[0];
      return (
        <div className="aly-teaser">
          {teemaKuva(t.sarja.kuva) ? <Kuva avain={t.sarja.kuva} sizes={sizes} /> : <Grafiikka vari={vari} />}
          <div className="aly-kerros">
            <div className="aly-trio">{e.lahto.map((n) => <span key={n} className="aly-lappu">{n}</span>)}</div>
            <div className="aly-trio" aria-label="Kaksi puuttuvaa"><span className="aly-lappu kysymys">?</span><span className="aly-lappu kysymys">?</span></div>
          </div>
        </div>
      );
    }
    case "kahvisudoku":
      return <div className="aly-teaser aly-teaser--sudoku"><Sudokukuvio /></div>;
    case "leffailta":
      return <div className="aly-teaser"><Elokuvateatteri /></div>;
    case "sanasokkelo":
      return (
        <div className="aly-teaser">
          <SokkeloKuva id={t.sokkelo.id} sanat={t.sokkelo.sanat} maali={t.sokkelo.maali} ratkaisu={t.sokkelo.ratkaisu} />
          <span className="aly-sr">{otsikkoIso(t.sokkelo.sanat[0])} → {t.sokkelo.sanat[t.sokkelo.maali]}</span>
        </div>
      );
  }
}
