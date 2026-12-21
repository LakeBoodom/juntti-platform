"use client";
// JAKOIKKUNA (Suositukset 1.2, "Jakaminen", Heikki 15.12.2026). Jaa visa avaa esikatselun.
// Oletuksena viesti on vain juuri päättyneen visan tunnistettava nimi ("Suomen linnut -visa") ja suora linkki omalla
// rivillään. "Lisää oma tulokseni" (aina aluksi pois, nollautuu joka avauksella) lisää nimen ja linkin väliin
// "Sain 8/10 oikein." ja vaihtaa linkin tulokselliseksi (haastelinkki /h/… tai ?tulos=8-10), jolloin myös linkin
// esikatselu kertoo tuloksen. Kytkin päivittää kaikki kanavat ja esikatselun yhdellä kertaa.
// Kanavat: WhatsApp, laitteen jakovalikko (vain kun tuettu) ja Kopioi viesti ja linkki; jos kopiointi estyy, viesti
// näytetään valittavana tekstinä. Linkki annetaan vain kerran (jakovalikolle teksti ja osoite erikseen).
// Peruutus jakovalikossa ei ole jako. Jakoseuranta ennallaan (useJako: ?j=-tunnus, jako_tapahtumat, quiz_plays.share_channel).
import { useLayoutEffect, useRef, useState } from "react";
import { useJako, type Jakokanava } from "./Jakoalue";
import "./jakoikkuna.css";

/** "Suomen linnut" → "Suomen linnut -visa", "Kuikka" → "Kuikka-visa"; nimi, jossa visa jo on sanana tai sanan lopussa
 *  ("Joulupukin visa lapsille", "Joulun kuvavisa pienille"), tai välimerkkiin päättyvä nimi sellaisenaan. */
export function jakoOtsikko(nimi: string): string {
  const n = nimi.trim();
  if (/visa(?=$|[\s,])/i.test(n) || /[?!.…]$/.test(n)) return n;
  return /\s/.test(n) ? `${n} -visa` : `${n}-visa`;
}

/** Jakoviestin rivit ilman linkkiä (linkki lisätään omalle rivilleen). */
export function jakoRivit(nimi: string, tulos: string | null): string {
  return tulos ? `${jakoOtsikko(nimi)}\n${tulos}` : jakoOtsikko(nimi);
}

export default function JakoIkkuna(p: {
  auki: boolean;
  sulje: () => void;
  /** Visan tunnistettava nimi (korttinimi tai lyhennetty otsikko). */
  nimi: string;
  kuva: string | null;
  /** Pelimuodon oma mittari lauseena: "Sain 8/10 oikein." */
  tuloslause: string;
  /** Visan suora linkki ilman tulosta. */
  url: string | null;
  /** Linkki tuloksen kanssa (haastelinkki tai ?tulos=). */
  tulosUrl: string | null;
  onJaettu?: (k: Jakokanava) => void | Promise<unknown>;
  /** Mittaus (Karttapelit 2.4 §10): kanavan napautus ("aloitus") ja onnistunut jako ("vahvistettu": jakovalikko palasi
   *  onnistuneena tai kopiointi onnistui; WhatsAppia ei voi vahvistaa) sekä oliko oma tulos mukana. */
  onKanava?: (k: Jakokanava, vaihe: "aloitus" | "vahvistettu", tulos: boolean) => void;
  /** Ikkunan otsikko (oletus "Jaa visa"). */
  otsikko?: string;
  /** Pelimuodon oma saateviesti (Kelikamera 1.6): ilman tulosta perus, tuloksen kanssa tuloslause sellaisenaan.
   *  Ilman tätä viesti on visan nimi (+ tuloslause). */
  viesti?: { perus: string };
  /** Linkin esikatselukortti kuten WhatsApp sen näyttää: iso jakokuva, og:title ja og:description. */
  linkkikortti?: { otsikko: string; kuvaus: string };
  /** false = ei "Lisää oma tulokseni" -kytkintä (pelit ilman pisteitä, esim. pienten lasten visa). Oletus true. */
  tulosValinta?: boolean;
  /** Vaalea arkki vaalealle pohjalle (lasten visat, Heikki 18.12.2026). Oletus tumma pelikehyksen iho. */
  iho?: "tumma" | "vaalea";
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [tulos, setTulos] = useState(false);
  const [valittava, setValittava] = useState(false);
  const [ilmoitus, setIlmoitus] = useState("");
  const teksti = p.viesti ? (tulos ? p.tuloslause : p.viesti.perus) : jakoRivit(p.nimi, tulos ? p.tuloslause : null);
  const j = useJako({
    teksti, url: tulos ? p.tulosUrl : p.url,
    onJaettu: (k) => { if (k !== "whatsapp") p.onKanava?.(k, "vahvistettu", tulos); return p.onJaettu?.(k); },
  });
  const aloitus = (k: Jakokanava) => p.onKanava?.(k, "aloitus", tulos);
  const viesti = j.url ? `${teksti}\n${j.url}` : teksti;

  /* useLayoutEffect: valinta nollautuu ennen kuin avattu ikkuna piirretään (ei välähdystä edellisestä tilasta). */
  useLayoutEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (p.auki && !d.open) {
      /* Valinta nollataan aina avattaessa. */
      setTulos(false);
      setValittava(false);
      setIlmoitus("");
      try { d.showModal(); } catch { d.setAttribute("open", ""); }
    } else if (!p.auki && d.open) {
      d.close();
    }
  }, [p.auki]);

  function kopioi() {
    if (!j.url) return;
    const onnistui = () => { setIlmoitus("Viesti ja linkki kopioitu."); setValittava(false); void j.onJaettu("kopioi"); };
    const estyi = () => { setValittava(true); setIlmoitus("Kopiointi estyi. Valitse teksti ja kopioi se itse."); };
    try {
      if (!navigator.clipboard?.writeText) { estyi(); return; }
      navigator.clipboard.writeText(viesti).then(onnistui, estyi);
    } catch {
      estyi();
    }
  }

  return (
    <dialog
      ref={ref}
      className="tn-jakoikkuna"
      data-iho={p.iho === "vaalea" ? "vaalea" : undefined}
      aria-labelledby="tn-jakoikkuna-h"
      onClose={p.sulje}
      onCancel={(e) => { e.preventDefault(); p.sulje(); }}
      onClick={(e) => { if (e.target === e.currentTarget) p.sulje(); }}
    >
      <div className="tn-ji">
        <div className="tn-ji-yla">
          <h2 id="tn-jakoikkuna-h" className="tn-ji-h">{p.otsikko ?? "Jaa visa"}</h2>
          <button type="button" className="tn-ji-sulje" onClick={p.sulje} aria-label="Sulje">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" /></svg>
          </button>
        </div>

        {/* Esikatselu: viesti sellaisena kuin se lähtee + linkin kortti. */}
        <div className="tn-ji-esikatselu" aria-label="Esikatselu">
          <p className="tn-ji-viesti">
            {teksti.split("\n").map((r, i) => <span key={i} className="tn-ji-viestirivi">{r}</span>)}
            <span className="tn-ji-linkki">{j.url ?? ""}</span>
          </p>
          {p.linkkikortti ? (
            <div className="tn-ji-kortti" data-iso="" aria-hidden="true">
              {p.kuva ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.kuva} alt="" width={1200} height={630} loading="lazy" decoding="async" />
              ) : null}
              <span className="tn-ji-kortti-nimi">{p.linkkikortti.otsikko}</span>
              <span className="tn-ji-kortti-tulos">{p.linkkikortti.kuvaus}</span>
            </div>
          ) : (
          <div className="tn-ji-kortti" aria-hidden="true">
            {p.kuva ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={p.kuva} alt="" loading="lazy" decoding="async" />
            ) : null}
            <span className="tn-ji-kortti-nimi">{jakoOtsikko(p.nimi)}</span>
            {tulos ? <span className="tn-ji-kortti-tulos">{p.tuloslause}</span> : null}
          </div>
          )}
        </div>

        {p.tulosValinta === false ? null : (
          <button type="button" role="switch" aria-checked={tulos} className="tn-ji-kytkin" onClick={() => { setTulos((t) => !t); setValittava(false); setIlmoitus(""); }}>
            <span className="tn-ji-kytkin-teksti">Lisää oma tulokseni</span>
            <span className="tn-ji-kytkin-pohja" aria-hidden="true"><span className="tn-ji-kytkin-nuppi" /></span>
          </button>
        )}

        <div className="tn-ji-kanavat">
          <a
            className="tn-ji-wa"
            href={j.waHref}
            target="_blank"
            rel="noopener"
            aria-disabled={!j.valmis || undefined}
            onClick={() => { aloitus("whatsapp"); void j.onJaettu("whatsapp"); }}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 004.79 1.22c5.46 0 9.9-4.45 9.9-9.91C21.94 6.45 17.5 2 12.04 2zm5.8 14.16c-.24.68-1.4 1.3-1.93 1.35-.53.05-1.03.24-3.47-.72-2.94-1.16-4.78-4.2-4.92-4.4-.14-.2-1.16-1.55-1.16-2.96 0-1.4.73-2.09 1-2.38.26-.29.57-.36.76-.36h.56c.18.01.42-.07.65.5.24.58.82 2 .89 2.15.07.14.12.31.02.5-.1.2-.15.32-.29.5-.15.17-.31.39-.44.52-.15.14-.3.3-.13.59.17.29.75 1.23 1.6 2 1.1.97 2.03 1.28 2.32 1.42.29.15.46.12.63-.07.17-.2.73-.85.93-1.14.2-.29.39-.24.66-.15.27.1 1.7.8 1.99.95.29.14.48.22.55.34.07.12.07.71-.17 1.39z" /></svg>
            WhatsApp
          </a>
          {j.jaa ? (
            <button type="button" className="tn-ji-kanava" onClick={() => { aloitus("jaa"); j.jaa?.(); }} disabled={!j.valmis}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 13v6a2 2 0 002 2h10a2 2 0 002-2v-6" /></svg>
              Jaa…
            </button>
          ) : null}
          <button type="button" className="tn-ji-kanava" onClick={() => { aloitus("kopioi"); kopioi(); }} disabled={!j.valmis}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="7" y="7" width="10" height="10" rx="2.4" /><path d="M13 4.6A2.6 2.6 0 0010.4 2H5.6A2.6 2.6 0 003 4.6v4.8A2.6 2.6 0 005.6 12" /></svg>
            Kopioi viesti ja linkki
          </button>
        </div>

        {valittava ? (
          <textarea className="tn-ji-valittava" readOnly value={viesti} rows={4} aria-label="Viesti ja linkki" onFocus={(e) => e.currentTarget.select()} />
        ) : null}
        <p className="tn-ji-tila" role="status" aria-live="polite">{ilmoitus || j.tila}</p>
      </div>
    </dialog>
  );
}
