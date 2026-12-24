"use client";
// TÄHDET JA LEGENDAT — sivun kehys (esiversio 19.12.2026). Kokoelmasivu renderöidään palvelimella (kaikki linkit
// tavallisina <a href> -linkkeinä hakukoneille); pelit avautuvat samalle sivulle hash-osoitteella #peli-<nimi>,
// jolloin selaimen takaisin-nappi palaa kokoelmaan ja vierityskohtaan. Ei upotettua HTML-protoa.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { TEEMAVISAT } from "@/lib/tahdet/sisalto";
import { Konteksti, useHelsinkiIso, type TahdetAineisto } from "./yhteiset";
import KukaOlen from "./KukaOlen";
import KukaKuvassa from "./KukaKuvassa";
import Kysymyssarja from "./Kysymyssarja";
import { nollaaHeti } from "./Jatko";

const PELIT = new Set(["kuka-olen", "kuka-kuvassa", "kaikki-kasvot", ...TEEMAVISAT.map((t) => `teema-${t.slug}`)]);
const lueHash = () => {
  const h = typeof location === "undefined" ? "" : decodeURIComponent(location.hash);
  const p = h.startsWith("#peli-") ? h.slice(6) : "";
  return PELIT.has(p) ? p : null;
};

const viimeisinLahde = () => {
  try {
    return sessionStorage.getItem("tn_last_entry") ?? undefined;
  } catch {
    return undefined;
  }
};

export default function TahdetKehys({ aineisto, children }: { aineisto: TahdetAineisto; children: ReactNode }) {
  const iso = useHelsinkiIso(aineisto.paiva);
  const [peli, setPeli] = useState<string | null>(null);
  /* Jatkonoston "aloita heti" koskee vain seuraavaa nopeuspeliä: muualle siirryttäessä se nollataan. */
  useEffect(() => {
    if (peli !== "kuka-kuvassa") nollaaHeti();
  }, [peli]);
  /** Pelin lähde (data-tn-entry): kortti, josta peli avattiin, tai ulkoinen linkki suoraan peliin. Säilyy pelin omien
   *  nappien ja uusien kierrosten yli (lib/seuranta.ts tyhjentää lähteen jokaisen kierroksen lopussa). */
  const [lahde, setLahde] = useState<string | undefined>(undefined);
  const paluuY = useRef(0);
  /** Tällä sivulla avatut pelit järjestyksessä (silloin "Kaikki pelit" = history.go(-pino)). */
  const pino = useRef<string[]>([]);
  const ylin = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const paivita = () => {
      const p = lueHash();
      const q = pino.current;
      if (!p) pino.current = [];
      else if (q.length >= 2 && q[q.length - 2] === p) q.pop(); // selaimen takaisin pelistä peliin
      if (!p) setLahde(undefined);
      else setLahde((l) => l ?? viimeisinLahde());
      setPeli(p);
    };
    /* Vanhat ryhmäankkurit (#osio-henkilot-<ryhmä>): suljettu ryhmälista auki ja näkyviin. */
    const avaaRyhma = () => {
      const el = location.hash.startsWith("#osio-") ? document.getElementById(decodeURIComponent(location.hash.slice(1))) : null;
      if (el instanceof HTMLDetailsElement) {
        el.open = true;
        el.scrollIntoView();
      }
    };
    paivita();
    avaaRyhma();
    window.addEventListener("hashchange", paivita);
    window.addEventListener("hashchange", avaaRyhma);
    return () => {
      window.removeEventListener("hashchange", paivita);
      window.removeEventListener("hashchange", avaaRyhma);
    };
  }, []);

  /* Pelin avaus: ylös pelin alkuun; sulkeminen: takaisin samaan kohtaan. */
  const edellinen = useRef<string | null>(null);
  useEffect(() => {
    if (peli && !edellinen.current) {
      window.scrollTo(0, Math.max(0, (ylin.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 8));
      requestAnimationFrame(() => ylin.current?.querySelector<HTMLElement>("h2, button, input")?.focus({ preventScroll: true }));
    } else if (peli) {
      window.scrollTo(0, Math.max(0, (ylin.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 8));
    } else if (!peli && edellinen.current) {
      requestAnimationFrame(() => window.scrollTo(0, paluuY.current));
    }
    edellinen.current = peli;
  }, [peli]);

  const avaa = useCallback((p: string) => {
    if (!PELIT.has(p)) return;
    if (!lueHash()) paluuY.current = window.scrollY;
    pino.current.push(p);
    window.location.hash = `peli-${p}`;
  }, []);
  const sulje = useCallback(() => {
    const n = pino.current.length;
    if (n > 0) {
      pino.current = [];
      history.go(-n);
      return;
    }
    history.replaceState(null, "", location.pathname + location.search);
    setPeli(null);
  }, []);

  /* Tavalliset linkit #peli-… (kortit) → paluukohta talteen ennen hyppyä. */
  const klikki = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest("a[href^='#peli-']");
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    avaa(a.getAttribute("href")!.slice(6));
  };

  const arvo = useMemo(() => ({ ...aineisto, iso, avaa, sulje }), [aineisto, iso, avaa, sulje]);

  return (
    <Konteksti.Provider value={arvo}>
      <div ref={ylin} id="tl-peli" className="tl-pelialue" data-tn-entry={lahde} hidden={!peli}>
        {peli && (
          <>
            <div className="tl-paluu">
              <button type="button" onClick={sulje}>← Kaikki pelit</button>
            </div>
            {peli === "kuka-olen" && <KukaOlen key={iso} />}
            {peli === "kuka-kuvassa" && <KukaKuvassa />}
            {peli === "kaikki-kasvot" && <Kysymyssarja key="kaikki" teema={null} />}
            {peli.startsWith("teema-") && <Kysymyssarja key={peli} teema={peli.slice(6)} />}
          </>
        )}
      </div>
      <div className="tl-koti" hidden={!!peli} onClick={klikki}>
        {children}
      </div>
    </Konteksti.Provider>
  );
}
