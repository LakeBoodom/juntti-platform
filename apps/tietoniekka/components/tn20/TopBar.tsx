"use client";
// TIETONIEKKA 2.0 — NAVIGAATIOJÄRJESTELMÄ (CD:n Navigaatiokonsepti, lukittu 17.8.2026).
// Kaksi valikkoa: Kokoelmat ("mistä aiheesta") + Pelimuodot ("miten pelataan").
// - Palkki on VAKIOKORKEUS 72 px (mobiilissa 56 px) — ei madallu scrollissa.
//   Tausta rgba(19,17,9,.86) + backdrop-blur(18px) + alaraja #241E13 aina
//   (etusivu-README 17.8.2026 voitti nav-konseptin 72→54-madalluksen, Heikki
//   vahvisti B-kohdassa). Alasivuilla 72 px:n spacer, jottei sisältö hypähdä.
// - Valikot aukeavat klikistä tai Enteristä — EI hoverista. Esc, uusi klikkaus
//   painikkeeseen tai klikkaus ulkopuolelle sulkee; fokus palaa avanneeseen
//   painikkeeseen. Nuolinäppäimet liikkuvat valikon riveillä (eivät vieritä sivua).
// - Heikin katselmus 17.8.: valikoissa EI selitetekstejä (footnotet), EI
//   visamääriä eikä erillistä Sulje-nappia — valikko on pelkkä linkkilista.
// - Aktiivinen sijainti: lihavointi + 3 px lime-alleviivaus + aria-current="page".
//   Etusivulla mikään kohta ei ole aktiivinen. Kuvavisat-hub lasketaan Pelimuodoksi
//   (Heikki 17.8.: lippuvisat yms. ovat Kuvavisoja — eri navigaatio kuin kokoelmilla).
// - Mobiili (<760 px): yksi 56 px:n palkki + Selaa-alapaneeli (Pelimuodot ja
//   Kokoelmat ryhminä, kosketuskohteet ≥48 px, sulku kahvasta/X:stä/Escistä/taustasta).
// - ETUSIVU 2026 PROD (design_handoff_etusivu_2026_prod, 28.8.2026): logon alle
//   tagline "Suomalainen tietovisasivusto · 500+ visaa", nostot "Pelaa yhdessä" (31.10.2026, ent. "Uusin kokoelma";
//   piiloon < 1440 px) ja "Suosittu nyt" (piiloon < 700 px), Päivän putki -nappi
//   popoverilla (StreakButton) ja hampurilaisvalikko < 1100 px (aiemmin 760).
//   Palkki on nyt sticky NORMAALIVIRRASSA (ei fixed + spacer) — korkeus elää
//   taglinen mukana. Nostojen sisältö lib/etusivu.ts HEADER_PROMOS (kausivaihto
//   yhdestä paikasta).
// - Piilossa pelinäkymässä (/peli) — pelikuoren omat logosäännöt (lukittu 1.8.2026).
// - Ei Tänään-kohtaa, ei Klassista eikä tiliä (CD:n säännöt). Haku lisätty 16.11.2026 (Heikki): etusivulla näkyvä
//   hakukenttä, suurennuslasi vie siihen; muilla sivuilla suurennuslasi avaa saman kentän palkin alle. Ei
//   ponnahdusikkunaa eikä sivun lukitusta (Heikki 16.11.: "voisin vain scrollata normaalisti").
//   Kaikki linkit vievät todellisille sivuille — ei etusivun ankkureihin.
import "./topbar.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { NAV_COLLECTIONS, isGameRoute, navHref, sivunPolku } from "@/lib/nav";
import { PELIPERHEET, type PerheAvain } from "@/lib/peliperheet";
import { SITE_TAGLINE, onkoJoulukausi, ylapalkinNostot } from "@/lib/etusivu";
import StreakButton from "./StreakButton";
import HakuLaatikko, { HakuIkoni, lataaIndeksi } from "./haku/HakuLaatikko";

/* Valikon pisteet tummalla pohjalla: hubien omat värit ovat tähän liian tummia. */
const PISTE: Record<PerheAvain, string> = { tietopelit: "#E8A320", alypelit: "#C6A9FF", karttapelit: "#4ADE80", "kuva-ja-aanivisat": "#4C9AFF", porukalle: "#FF7A59" };

type MenuId = "kokoelmat" | "pelimuodot";

/* Vaakavieritys 1440 px:ssä toistui neljästi (29.8., 20.9., 31.10., 7.12.2026), koska putkinapin leveys riippuu
   pelaajan putkesta (44–290 px) eikä pelkkä CSS-raja tiedä sitä. Mittaa siksi rivi: menevätkö näkyvät osat
   päällekkäin tai yli sisältöalueen oikean reunan. Logon leveys luetaan sen viimeisestä tekstiosasta, koska
   kutistuva brändilaatikko ei kerro, meneekö teksti seuraavan osan päälle. */
function riviYlivuotaa(inner: HTMLElement): boolean {
  const reuna = inner.getBoundingClientRect().right - parseFloat(getComputedStyle(inner).paddingRight);
  const osat = inner.querySelectorAll<HTMLElement>(".tn-logo, .tn-topnav, .tn-topbar-right > *");
  let edellinen = -Infinity;
  for (const osa of osat) {
    if (osa.getClientRects().length === 0) continue; // display: none
    const r = osa.getBoundingClientRect();
    if (r.left < edellinen - 0.5) return true;
    edellinen = osa.classList.contains("tn-logo")
      ? (osa.lastElementChild ?? osa).getBoundingClientRect().right
      : r.right;
  }
  return edellinen > reuna + 0.5;
}

/* Piilottaa nostot HEADER_PROMOS-järjestyksessä, kunnes rivi mahtuu (CSS: .tn-promo[data-ei-mahdu]). Lopuksi
   varmistus: jos pääviestirivi ei mahdu brändin tilaan (ellipsi), näytetään vain sen alku (.tn-tagline[data-lyhyt]). */
function sovitaNostot(inner: HTMLElement) {
  const nostot = Array.from(inner.querySelectorAll<HTMLElement>(".tn-promo"));
  for (const n of nostot) n.removeAttribute("data-ei-mahdu");
  for (const n of nostot) {
    if (!riviYlivuotaa(inner)) break;
    n.setAttribute("data-ei-mahdu", "");
  }
  const tagline = inner.querySelector<HTMLElement>(".tn-tagline");
  if (!tagline) return;
  tagline.removeAttribute("data-lyhyt");
  if (tagline.getClientRects().length && tagline.scrollWidth > tagline.clientWidth + 0.5) tagline.setAttribute("data-lyhyt", "");
}


/** pakota: visasivu näyttää palkin ennen peliä ja tuloksen jälkeen; pelin aikana sen tilalla on Pelipalkki. */
export default function TopBar({ pakota = false }: { pakota?: boolean }) {
  const pathname = sivunPolku(usePathname());
  const [open, setOpen] = useState<MenuId | null>(null);
  const [sheet, setSheet] = useState(false);
  const [haku, setHaku] = useState(false);
  const hakuRef = useRef<HTMLDivElement>(null);
  const hakuBtn = useRef<HTMLButtonElement>(null);

  /* Palkin alle avattu haku: klikkaus muualle tai Esc piilottaa (ei lukitse sivua). */
  useEffect(() => {
    if (!haku) return;
    const pois = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!hakuRef.current?.contains(t) && !hakuBtn.current?.contains(t)) setHaku(false);
    };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setHaku(false); hakuBtn.current?.focus(); } };
    document.addEventListener("pointerdown", pois);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", pois); document.removeEventListener("keydown", esc); };
  }, [haku]);

  /* Etusivulla suurennuslasi vie näkyvään hakukenttään; muualla avaa kentän palkin alle. */
  const avaaHaku = () => {
    const etusivunKentta = document.getElementById("tn-haku-etusivu-q");
    if (etusivunKentta) {
      etusivunKentta.scrollIntoView({ block: "center", behavior: "smooth" });
      etusivunKentta.focus({ preventScroll: true });
      return;
    }
    setHaku((a) => !a);
  };

  const rootRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  /* Nostot vain jos rivi mahtuu: uudelleen kun leveys, putkinappi (luetaan localStoragesta) tai valikon
     aktiivinen tila muuttuu, ja kun fontit ovat latautuneet. */
  useEffect(() => {
    const inner = innerRef.current;
    if (!inner) return;
    const sovita = () => sovitaNostot(inner);
    sovita();
    const ro = new ResizeObserver(sovita);
    ro.observe(inner);
    inner.querySelectorAll(".tn-brand, .tn-topnav, .tn-putki").forEach((e) => ro.observe(e));
    document.fonts?.ready.then(sovita).catch(() => {});
    return () => ro.disconnect();
  }, [pathname]);
  const kokoelmatBtn = useRef<HTMLButtonElement>(null);
  const pelimuodotBtn = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  /* Sulje valikko: klikkaus ulkopuolelle */
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  /* Avautuessa fokus valikon ensimmäiseen riviin (CD: Enter avaa ja siirtää fokuksen) */
  useEffect(() => {
    if (open && menuRef.current) {
      const first = menuRef.current.querySelector<HTMLElement>("a, button");
      first?.focus();
    }
  }, [open]);

  /* Selaa-paneeli: lukitse taustan vieritys */
  useEffect(() => {
    if (!sheet) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [sheet]);

  const closeMenu = useCallback(
    (refocus = true) => {
      const btn = open === "kokoelmat" ? kokoelmatBtn.current : pelimuodotBtn.current;
      setOpen(null);
      if (refocus) btn?.focus();
    },
    [open],
  );

  /* Esc sulkee valikon ja paneelin */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (sheet) setSheet(false);
      else if (open) closeMenu();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, sheet, closeMenu]);

  /* Pelinäkymä on headeriton (pelikuoren logosäännöt, lukittu 1.8.2026).
     /visa/<slug> on pelisivun kanoninen osoite (julkaisu 31.8.2026) → sama sääntö,
     samoin haastelinkki /h/<koodi> (B1, 18.9.2026). */
  if (isGameRoute(pathname) && !pakota) return null;

  const home = pathname === "/";
  const joulu = onkoJoulukausi();
  const nostot = ylapalkinNostot();
  const isKuvavisat = pathname.startsWith("/kokoelma/kuvavisat");
  const activeKokoelmat =
    (pathname.startsWith("/kokoelma") && !isKuvavisat) || pathname.startsWith("/kokoelmat") || pathname.startsWith("/lapset");
  const activePelimuodot = pathname.startsWith("/megavisat") || isKuvavisat || pathname.startsWith("/peli/") || pathname.startsWith("/aanivisa") || pathname.startsWith("/visapaketti") || pathname.startsWith("/saaniekka") || /^\/(kumpi|yhdista)(\/|$)/.test(pathname);

  /* Nuolinäppäimet valikon riveillä — eivät vieritä sivua */
  const onMenuKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a, button") ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    const next = e.key === "ArrowDown" ? Math.min(i + 1, items.length - 1) : Math.max(i - 1, 0);
    items[next]?.focus();
  };

  const toggle = (id: MenuId) => setOpen((cur) => (cur === id ? null : id));

  return (
    <div ref={rootRef} className="tn-nav-root" data-variant={home ? "home" : "page"}>
      <header className="tn-topbar">
        <div ref={innerRef} className="tn-topbar-in">
          <div className="tn-brand">
            <a className="tn-logo" href="/">
              <b className={joulu ? "tn-logo-joulu" : undefined}>
                {joulu && <Tonttulakki />}
                TIETO
              </b>
              <span>NIEKKA</span>
            </a>
            {/* Pääviestirivi näkyy kaikilla sivuilla, myös etusivulla mobiilissa (Heikki 8.12.2026; 11.11. piilotus poistettu,
                koska rivissä ei enää ole visamäärää). */}
            <span className="tn-tagline">
              {SITE_TAGLINE.alku}
              <span className="tn-tagline-loppu"> · {SITE_TAGLINE.loppu}</span>
            </span>
          </div>

          {/* Työpöytävalikot */}
          <nav className="tn-topnav" aria-label="Päävalikko">
            <div className="tn-topnav-item">
              <button
                ref={kokoelmatBtn}
                type="button"
                className={activeKokoelmat ? "tn-topnav-btn tn-active" : "tn-topnav-btn"}
                aria-expanded={open === "kokoelmat"}
                aria-current={activeKokoelmat ? "page" : undefined}
                onClick={() => toggle("kokoelmat")}
              >
                Kokoelmat <span className="tn-caret" aria-hidden />
              </button>
              {open === "kokoelmat" && (
                <div ref={menuRef} className="tn-menu tn-menu-kokoelmat" onKeyDown={onMenuKeyDown}>
                  <a className="tn-menu-all" href="/kokoelmat" onClick={() => closeMenu(false)}>
                    Kaikki kokoelmat <span aria-hidden>→</span>
                  </a>
                  <div className="tn-menu-grid">
                    {NAV_COLLECTIONS.map((c) => (
                      <a
                        key={c.slug}
                        className="tn-menu-row"
                        href={navHref(c)}
                        style={{ "--dot": c.color } as React.CSSProperties}
                        onClick={() => closeMenu(false)}
                      >
                        <span className="tn-menu-dot" aria-hidden />
                        <span className="tn-menu-label">{c.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="tn-topnav-item">
              <button
                ref={pelimuodotBtn}
                type="button"
                className={activePelimuodot ? "tn-topnav-btn tn-active" : "tn-topnav-btn"}
                aria-expanded={open === "pelimuodot"}
                aria-current={activePelimuodot ? "page" : undefined}
                onClick={() => toggle("pelimuodot")}
              >
                Pelimuodot <span className="tn-caret" aria-hidden />
              </button>
              {open === "pelimuodot" && (
                <div ref={menuRef} className="tn-menu tn-menu-pelimuodot" onKeyDown={onMenuKeyDown}>
                  {PELIPERHEET.map((m) => (
                    <a
                      key={m.href}
                      className="tn-menu-row tn-menu-mode"
                      href={m.href}
                      style={{ "--dot": PISTE[m.avain] } as React.CSSProperties}
                      onClick={() => closeMenu(false)}
                    >
                      <span className="tn-menu-dot" aria-hidden />
                      <span className="tn-menu-modetext">
                        <span className="tn-menu-label">{m.nimi}</span>
                        <span className="tn-menu-desc">{m.rivi}</span>
                      </span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </nav>

          <div className="tn-topbar-right">
            {/* Nostot: Pelaa yhdessä (≥1440 px) · Suosittu nyt (≥700 px; joulukaudella Jouluvisat) */}
            {nostot.map((p) => (
              <a key={p.key} className="tn-promo" data-promo={p.key} href={p.href}>
                <span className="tn-promo-dot" aria-hidden />
                <span className="tn-promo-kicker">{p.kicker}</span>
                <span className="tn-promo-label">{p.label} →</span>
              </a>
            ))}
            <button
              type="button"
              className="tn-haku-btn"
              aria-label="Haku"
              ref={hakuBtn}
              aria-expanded={haku}
              onClick={avaaHaku}
              onPointerEnter={() => void lataaIndeksi().catch(() => {})}
            >
              <HakuIkoni />
            </button>
            <StreakButton />
            {/* Mobiilivalikko: hampurilaisikoni (Heikin katselmus 18.8.2026 —
                korvasi "Selaa"-tekstinapin); < 1100 px (etusivu 2026 prod) */}
            <button type="button" className="tn-selaa" aria-label="Valikko" onClick={() => setSheet(true)}>
              <span className="tn-selaa-icon" aria-hidden>
                <i />
                <i />
                <i />
              </span>
            </button>
          </div>
        </div>
        {haku && (
          <div ref={hakuRef} className="tn-haku-ylapaneeli">
            <HakuLaatikko id="tn-haku-yla-q" autoFocus entry="ylapalkki:haku" />
          </div>
        )}
      </header>

      {/* Mobiilin Selaa-paneeli */}
      {sheet && (
        <div className="tn-sheet-root">
          <button
            type="button"
            className="tn-sheet-backdrop"
            aria-label="Sulje valikko"
            onClick={() => setSheet(false)}
          />
          <div className="tn-sheet" role="dialog" aria-modal="true" aria-label="Selaa">
            <button type="button" className="tn-sheet-handle" aria-label="Sulje" onClick={() => setSheet(false)} />
            <div className="tn-sheet-head">
              <span className="tn-sheet-title">Selaa</span>
              <button type="button" className="tn-sheet-x" aria-label="Sulje" onClick={() => setSheet(false)}>
                ✕
              </button>
            </div>
            <p className="tn-sheet-group">Pelimuodot</p>
            {PELIPERHEET.map((m) => (
              <a
                key={m.href}
                className="tn-sheet-row tn-sheet-mode"
                href={m.href}
                style={{ "--dot": PISTE[m.avain] } as React.CSSProperties}
                onClick={() => setSheet(false)}
              >
                <span className="tn-menu-dot" aria-hidden />
                <span className="tn-menu-modetext">
                  <span className="tn-menu-label">{m.nimi}</span>
                  <span className="tn-menu-desc">{m.rivi}</span>
                </span>
              </a>
            ))}
            <p className="tn-sheet-group">Kokoelmat</p>
            {NAV_COLLECTIONS.map((c) => (
              <a
                key={c.slug}
                className="tn-sheet-row"
                href={navHref(c)}
                style={{ "--dot": c.color } as React.CSSProperties}
                onClick={() => setSheet(false)}
              >
                <span className="tn-menu-dot" aria-hidden />
                <span className="tn-menu-label">{c.label}</span>
              </a>
            ))}
            <a className="tn-sheet-all" href="/kokoelmat" onClick={() => setSheet(false)}>
              Kaikki kokoelmat →
            </a>
          </div>
        </div>
      )}
    </div>
  );
}

/* Joulukauden tonttulakki logon T:llä (Heikki 19.12.2026). Koriste: staattinen, ei animaatiota, ei osuma-aluetta.
   Mitat em-yksiköissä, joten lakki skaalautuu logon fonttikoon mukana (16–29 px). */
function Tonttulakki() {
  return (
    <svg className="tn-tonttulakki" viewBox="0 0 58 50" aria-hidden="true" focusable="false">
      <path d="M6 40 C 12 18, 26 6, 44 10 C 50 12, 52 20, 50 28 C 46 22, 40 20, 36 24 L 48 40 Z" fill="#D8433A" />
      <path d="M6 40 C 12 18, 26 6, 44 10 C 40 14, 30 18, 24 40 Z" fill="#B8322B" opacity="0.6" />
      <rect x="2" y="37" width="50" height="11" rx="5.5" fill="#FFF6E8" />
      <circle cx="50" cy="31" r="6" fill="#FFF6E8" />
    </svg>
  );
}
