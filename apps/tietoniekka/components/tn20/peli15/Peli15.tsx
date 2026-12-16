"use client";
// TIETONIEKKA 1.5 — PELINÄKYMIEN YHTEISET OSAT (Heikki 15.12.2026, paketti Tietoniekka-1.5, vaihe 1).
// Viisi pelimuotoa (Tietovisa, Kuvavisa, Kumpi?, Kaksi totta yksi tarua, Järjestä) käyttävät samaa rakennetta:
// Pelipalkki (tunnus, pelin nimi, paluu kokoelmaan) → PeliEteneminen → [PeliMedia | tehtävä] → Vaihtoehto-kortit →
// PeliPalaute. Osat ovat pelkkää esitystä: arvot ja tapahtumat tulevat peliltä, pelilogiikka pysyy pelien omissa
// komponenteissa. Tyylit rajattu .tg-luokan sisään (peli15.css).
import "./peli15.css";
import { forwardRef, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { sovitaOtsikko } from "./sovita";

export type Askel = "ok" | "bad" | "osa" | "now" | "todo";

/** Pelialueen kääre: leveys, palstat ja turvalliset reunat. data-* -tilat ohjaavat mobiiliasettelua. */
export function PeliAlue({
  children,
  laji,
  className,
  style,
}: {
  children: ReactNode;
  /** visa = A–D, kuva = kuvavisa, kaksi = Kumpi?, kolme = väitepeli, rivi = Järjestä */
  laji: "visa" | "kuva" | "kaksi" | "kolme" | "rivi";
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={["tg", className].filter(Boolean).join(" ")} data-laji={laji} style={style}>
      {children}
    </div>
  );
}

/** Kysymys tai rivi X/Y, etenemispalkki ja pelin oma tila (pisteet, putki tai oikeiden määrä). */
export function PeliEteneminen({
  nimi = "Kysymys",
  nyt,
  yhteensa,
  askeleet,
  tila,
  sr,
  korostus,
}: {
  /** Laskuri kullalla (Kumpi? "Viimeinen pari"). */
  korostus?: boolean;
  nimi?: string;
  nyt?: number;
  yhteensa?: number;
  askeleet?: Askel[];
  tila?: ReactNode;
  /** Ruudunlukijan tila (aria-live). Oletus: "Kysymys 3/10". */
  sr?: string;
}) {
  const laskuri = nyt != null && yhteensa != null ? `${nimi} ${nyt} / ${yhteensa}` : nimi;
  const n = askeleet?.length ?? 0;
  /* Yli 20 askelta (Megavisat 50 ja 100): yksi jatkuva palkki, muuten askeleet olisivat alle 3 px:n viivoja. */
  const jatkuva = n > 20;
  const valmiit = askeleet ? askeleet.filter((a) => a === "ok" || a === "bad" || a === "osa").length : 0;
  return (
    <div className="tg-status">
      <span className="tg-laskuri" data-korostus={korostus || undefined} aria-hidden="true">{laskuri}</span>
      {n > 0 ? (
        jatkuva ? (
          <span className="tg-palkki" aria-hidden="true">
            <i style={{ "--tg-fill": valmiit / n } as CSSProperties} />
          </span>
        ) : (
          <span className="tg-askeleet" aria-hidden="true">
            {askeleet!.map((a, i) => (
              <span key={i} data-a={a} />
            ))}
          </span>
        )
      ) : (
        <span className="tg-askeleet" aria-hidden="true" />
      )}
      {tila != null ? <span className="tg-tila">{tila}</span> : null}
      <span className="tg-sr" aria-live="polite">{sr ?? laskuri}</span>
    </div>
  );
}

/** Kokoelmakuva tai teeman tausta, aihe ja alaotsikko. Ilman kuvaa teeman väri ja aiheotsikko. */
export function PeliMedia({ kuva, kuvaPos, srcSet, otsikko, ala }: { kuva?: string | null; kuvaPos?: string; srcSet?: string; otsikko: string; ala?: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useSovitus(ref, otsikko, 20);
  return (
    <section className="tg-media" data-kuva={kuva ? "1" : undefined} aria-label={otsikko}>
      {kuva ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img className="tg-media-kuva" src={kuva} srcSet={srcSet} sizes={srcSet ? "(min-width: 851px) 41vw, 100vw" : undefined} alt="" decoding="async" style={kuvaPos ? { objectPosition: kuvaPos } : undefined} />
      ) : null}
      <h2 ref={ref} className="tg-aihe">{otsikko}</h2>
      {ala ? <p className="tg-ala">{ala}</p> : null}
    </section>
  );
}

/** Otsikon sovitus (KORTTISÄÄNTÖ): sisällön vaihtuessa ja ikkunan koon muuttuessa. */
export function useSovitus(ref: React.RefObject<HTMLElement | null>, avain: unknown, min = 14) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const aja = () => sovitaOtsikko(ref.current, min);
    aja();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(aja) : null;
    if (ro && el.parentElement) ro.observe(el.parentElement);
    document.fonts?.ready.then(aja).catch(() => {});
    return () => ro?.disconnect();
  }, [ref, avain, min]);
}

/** Tehtävän otsikko (h1). Fokus palaa tähän seuraavassa tehtävässä (tabIndex -1). Koko ei muutu vastauksen jälkeen. */
export const PeliKysymys = forwardRef(function PeliKysymys(
  { children, avain, pitka, id }: { children: ReactNode; avain: unknown; pitka?: boolean; id?: string },
  ref: Ref<HTMLHeadingElement>,
) {
  const oma = useRef<HTMLHeadingElement | null>(null);
  useSovitus(oma, avain, 18);
  return (
    <h1
      id={id}
      ref={(el) => {
        oma.current = el;
        if (typeof ref === "function") ref(el);
        else if (ref) (ref as React.MutableRefObject<HTMLHeadingElement | null>).current = el;
      }}
      className="tg-kysymys"
      data-pitka={pitka ? "1" : undefined}
      tabIndex={-1}
    >
      {children}
    </h1>
  );
});

export type VaihtoehtoTila = "" | "valittu" | "oikein" | "vaarin" | "poistettu" | "muu" | "kohde";

/** Vastausvaihtoehto: tunnus, teksti, valinta, lukitus ja palaute. Leima kertoo tilan sanoin (ei pelkkä väri). */
export const Vaihtoehto = forwardRef(function Vaihtoehto(
  {
    tunnus,
    children,
    tila = "",
    leima,
    arvo,
    lukittu,
    disabled,
    onClick,
    ariaLabel,
    painettu,
    liike,
    loppu,
    className,
    ...muut
  }: {
    tunnus?: ReactNode;
    children: ReactNode;
    tila?: VaihtoehtoTila;
    leima?: ReactNode;
    /** Arvo oikeassa reunassa (Järjestä, Kumpi?). */
    arvo?: ReactNode;
    /** Vastaus annettu: nappi ei enää valitse (aria-disabled, jotta fokus ja luettavuus säilyvät). */
    lukittu?: boolean;
    disabled?: boolean;
    onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
    ariaLabel?: string;
    painettu?: boolean;
    /** Palautteen liike: ponnahdus (oikein) tai tärähdys (väärin). */
    liike?: "pop" | "shake";
    /** Kortin loppuun (esim. Järjestän vetokahva). */
    loppu?: ReactNode;
    className?: string;
  } & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "disabled" | "children" | "className">,
  ref: Ref<HTMLButtonElement>,
) {
  return (
    <button
      ref={ref}
      type="button"
      className={["tg-vaihtoehto", className].filter(Boolean).join(" ")}
      data-tila={tila || undefined}
      data-liike={liike}
      aria-disabled={lukittu || undefined}
      aria-pressed={painettu}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={(e) => {
        if (lukittu) return;
        onClick?.(e);
      }}
      {...muut}
    >
      {tunnus != null ? <span className="tg-tunnus" aria-hidden="true">{tunnus}</span> : null}
      <span className="tg-runko">
        <span className="tg-teksti">{children}</span>
        {leima ? <span className="tg-leima">{leima}</span> : null}
      </span>
      {arvo != null ? <span className="tg-arvo">{arvo}</span> : null}
      {loppu}
    </button>
  );
});

/** Vaihtoehtojen ryhmä. */
export const Vaihtoehdot = forwardRef(function Vaihtoehdot(
  { children, label, labelledBy, ruudukko, kiireinen, onKeyDown }: { children: ReactNode; label?: string; labelledBy?: string; ruudukko?: boolean; kiireinen?: boolean; onKeyDown?: React.KeyboardEventHandler<HTMLDivElement> },
  ref: Ref<HTMLDivElement>,
) {
  return (
    <div ref={ref} className="tg-vaihtoehdot" role="group" aria-label={label} aria-labelledby={labelledBy} aria-busy={kiireinen || undefined} data-ruudukko={ruudukko ? "1" : undefined} onKeyDown={onKeyDown}>
      {children}
    </div>
  );
});

/** Ennen vastausta: oljenkorsi ja pelin oma toiminto (Lukitse rivi). */
export function PeliTyokalut({ children }: { children: ReactNode }) {
  return <div className="tg-tyokalut">{children}</div>;
}

/** Palaute ja jatko: osuma, lyhyt perustelu, mahdolliset lisäpisteet ja jatkopainike. Mobiilissa alareunaan tarttuva. */
export const PeliPalaute = forwardRef(function PeliPalaute(
  {
    tulos,
    otsikko,
    lisa,
    children,
    jatko,
    jatkoTeksti,
    onJatko,
    jatkoLabel,
  }: {
    tulos: "ok" | "bad" | "osa";
    otsikko: ReactNode;
    /** Otsikon perään: "+150 p". */
    lisa?: ReactNode;
    /** Perustelu tai Tiesitkö?-sisältö. */
    children?: ReactNode;
    /** Oma jatko-elementti (linkki tms.) jatkoTekstin sijaan. */
    jatko?: ReactNode;
    jatkoTeksti?: string;
    onJatko?: () => void;
    jatkoLabel?: string;
  },
  ref: Ref<HTMLButtonElement>,
) {
  return (
    <div className="tg-palaute" data-tulos={tulos}>
      <div className="tg-palaute-rivi">
        <p className="tg-palaute-otsikko" aria-hidden="true">
          <span className="tg-palaute-merkki">{tulos === "ok" ? "✓" : tulos === "bad" ? "✕" : "◐"}</span>
          {otsikko}
          {lisa ? <span className="tg-palaute-lisa">{lisa}</span> : null}
        </p>
        {jatko ?? (onJatko ? (
          <button ref={ref} type="button" className="tg-jatko tn-cta-lime" onClick={onJatko} aria-label={jatkoLabel}>
            {jatkoTeksti ?? "Seuraava"} <span aria-hidden="true">→</span>
          </button>
        ) : null)}
      </div>
      {children ? <div className="tg-perustelu">{children}</div> : null}
    </div>
  );
});

/** Pisteet ja putki (Tietovisa): "800 p · 🔥2". */
export function PisteTila({ pisteet, putki }: { pisteet: number; putki?: number | null }) {
  return (
    <>
      <b className="tg-pisteet">{pisteet}<span> p</span></b>
      {putki != null ? (
        <span className="tg-putki">
          <svg width="12" height="15" viewBox="0 0 13 16" aria-hidden="true"><path d="M6.4 15.6C3.6 15.6 1.4 13.6 1.4 11c0-3.7 3.4-5.2 3.4-8.5 0-.9-.2-1.7-.5-2.5 3 1.2 5 3.7 5 6.4 0 .8-.2 1.5-.5 2.1 1-.1 1.6-.8 1.8-1.7.7 1 1 2.1 1 3.2 0 3.1-2.4 5.6-5.2 5.6z" fill="currentColor" /></svg>
          {putki}
        </span>
      ) : null}
    </>
  );
}

/** Vastauksen jälkeen: tarttuva palaute (mobiili) ei saa peittää omaa valintaa eikä oikeaa vastausta, joten vaihtoehtojen
 *  alareuna vieritetään sen yläpuolelle. Sivun mukana kulkeva palaute vieritetään näkyviin, jos se jää näkymän alle. */
export function usePalauteNakyviin(auki: boolean, ryhma: React.RefObject<HTMLElement | null>, avain?: unknown) {
  useLayoutEffect(() => {
    if (!auki) return;
    const id = window.requestAnimationFrame(() => {
      const r = ryhma.current;
      const pal = r?.closest(".tg")?.querySelector<HTMLElement>(".tg-palaute");
      if (!r || !pal) return;
      const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      /* Palaute sivun mukana (vaakapuhelin, matala työpöytä): jos tulos ja jatko jäävät näkymän alle, vieritetään
         palautteen alareuna näkyviin (Heikki 15.12.2026, 852 × 393). */
      const yli = getComputedStyle(pal).position === "sticky"
        ? r.getBoundingClientRect().bottom + 10 - pal.getBoundingClientRect().top
        : pal.getBoundingClientRect().bottom + 12 - window.innerHeight;
      if (yli <= 1) return;
      window.scrollBy({ top: yli, behavior: reduce ? "auto" : "smooth" });
    });
    return () => window.cancelAnimationFrame(id);
  }, [auki, ryhma, avain]);
}
