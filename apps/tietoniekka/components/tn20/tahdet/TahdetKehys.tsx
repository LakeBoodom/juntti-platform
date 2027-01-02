"use client";
// TÄHDET JA LEGENDAT — sivun kehys (esiversio 19.12.2026). Kokoelmasivu renderöidään palvelimella (kaikki linkit
// tavallisina <a href> -linkkeinä hakukoneille); pelit avautuvat samalle sivulle hash-osoitteella #peli-<nimi>,
// jolloin selaimen takaisin-nappi palaa kokoelmaan ja vierityskohtaan. Ei upotettua HTML-protoa.
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useNaytaTulos } from "@/lib/naytaTulos";
import { TEEMAVISAT } from "@/lib/tahdet/sisalto";
import { Konteksti, useHelsinkiIso, type TahdetAineisto } from "./yhteiset";
import KukaOlen from "./KukaOlen";
import KukaKuvassa from "./KukaKuvassa";
import Kysymyssarja from "./Kysymyssarja";
import KaksiTotta from "./KaksiTotta";
import { nollaaHeti, type Alku } from "./Jatko";

const PELIT = new Set(["kuka-olen", "kuka-kuvassa", "kaikki-kasvot", "kaksi-totta", ...TEEMAVISAT.map((t) => `teema-${t.slug}`)]);
const lueHash = () => {
  const h = typeof location === "undefined" ? "" : decodeURIComponent(location.hash);
  const p = h.startsWith("#peli-") ? h.slice(6).split("?")[0] : "";
  return PELIT.has(p) ? p : null;
};

export default function TahdetKehys({ aineisto, jatko, children }: { aineisto: TahdetAineisto; /** Suosittelumallin ehdotukset palvelimelta (jatko/PelinJalkeen), pelin oman jatkonoston alle. */ jatko: ReactNode; children: ReactNode }) {
  const iso = useHelsinkiIso(aineisto.paiva);
  const [peli, setPeli] = useState<string | null>(null);
  const [loppu, setLoppu] = useState(false);
  /* Jatkonoston "aloita heti" koskee vain seuraavaa nopeuspeliä: muualle siirryttäessä se nollataan. */
  useEffect(() => {
    if (peli !== "kuka-kuvassa") nollaaHeti();
  }, [peli]);
  const paluuY = useRef(0);
  /** Tällä sivulla avatut pelit järjestyksessä (silloin "Kaikki pelit" = history.go(-pino)). */
  const pino = useRef<string[]>([]);
  const ylin = useRef<HTMLElement>(null);

  useEffect(() => {
    const paivita = () => {
      const p = lueHash();
      const q = pino.current;
      if (!p) pino.current = [];
      else if (q.length >= 2 && q[q.length - 2] === p) q.pop(); // selaimen takaisin pelistä peliin
      setPeli(p);
    };
    paivita();
    window.addEventListener("hashchange", paivita);
    return () => {
      window.removeEventListener("hashchange", paivita);
    };
  }, []);

  /* Linkki teemavisan korttiin (#leijonalegendat): puhelimessa näkyy kortin toinen kopio, jolla id:tä ei voi olla. */
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id || document.getElementById(id)?.offsetParent) return;
    [...document.querySelectorAll<HTMLElement>("[data-ankkuri]")].find((k) => k.dataset.ankkuri === id && k.offsetParent)?.scrollIntoView();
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

  useNaytaTulos(() => setPeli((p) => p ?? lueHash() ?? "kuka-olen"));

  const alkuRef = useRef<Alku | null>(null);
  const alku = useCallback((p: string) => (alkuRef.current?.peli === p ? alkuRef.current : null), []);
  const nollaaAlku = useCallback(() => { alkuRef.current = null; }, []);

  const avaa = useCallback((p: string, valinta: Alku | null = null) => {
    if (!PELIT.has(p)) return;
    alkuRef.current = valinta;
    /* Esikatselun ?nayta=tulos koskee vain avattua tulosta, ei seuraavaa peliä. */
    const u = new URL(location.href);
    if (u.searchParams.has("nayta")) { u.searchParams.delete("nayta"); history.replaceState(history.state, "", u); }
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

  const arvo = useMemo(() => ({ ...aineisto, iso, avaa, sulje, alku, nollaaAlku, loppu: setLoppu }), [aineisto, iso, avaa, sulje, alku, nollaaAlku]);

  return (
    <Konteksti.Provider value={arvo}>
      <main ref={ylin} id="tl-peli" className="tl" hidden={!peli}>
        {peli && (
          <div className={loppu ? "tl-tulosalue" : "tl-in tl-pelialue"}>
            <div className="tl-paluu">
              <button type="button" onClick={sulje}>← Kaikki pelit</button>
            </div>
            {peli === "kuka-olen" && <KukaOlen key={iso} />}
            {peli === "kuka-kuvassa" && <KukaKuvassa />}
            {peli === "kaikki-kasvot" && <Kysymyssarja key="kaikki" teema={null} />}
            {peli === "kaksi-totta" && <KaksiTotta />}
            {peli.startsWith("teema-") && <Kysymyssarja key={peli} teema={peli.slice(6)} />}
          </div>
        )}
      </main>
      {peli && loppu && jatko}
      <div hidden={!!peli} onClick={klikki}>
        {children}
      </div>
    </Konteksti.Provider>
  );
}
