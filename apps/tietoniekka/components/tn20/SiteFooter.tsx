"use client";
// TIETONIEKKA 2.0 — yhteinen alatunniste (QA-005, 29.8.2026).
// Aiemmin vain etusivulla; kokoelmasivuilla oli minifooter tai ei footeria
// lainkaan → Tietosuoja-linkki puuttui 8 sivulta. Renderöidään layoutista
// kaikille sivuille; pelinäkymä (/peli, /visa, /h) on headeriton ja footeriton (pelikuoren
// säännöt), samoin kuin TopBar.
// Pelisivut (Heikki 11.12.2026): ei alatunnistetta lainkaan. Kevyt rivi (Tietosuoja, Kuvien lähteet, Ota yhteyttä, 17.11.)
// näkyi jokaisen visan aloitus- ja tulosnäkymän alla liian usein. Kuvien lähteet ja Tietosuoja löytyvät muiden sivujen
// alatunnisteesta. Ota yhteyttä vain etusivun alatunnisteessa.
import { usePathname } from "next/navigation";
import { isGameRoute, sivunPolku } from "@/lib/nav";
import { FOOTER_COLLECTIONS, footerModes, FOOTER_SITE, FOOTER_INSTAGRAM } from "@/lib/etusivu";
import "./footer.css";

export default function SiteFooter() {
  const pathname = sivunPolku(usePathname());
  if (isGameRoute(pathname)) return null;
  const sivu = pathname === "/" ? FOOTER_SITE : FOOTER_SITE.filter((m) => m.href !== "/yhteystiedot");
  const year = new Date().getFullYear();
  return (
      <footer className="tn-es-foot">
        <div className="tn-es-foot-in">
          <div className="tn-es-foot-grid">
            <div className="tn-es-foot-brand">
              <a className="tn-logo tn-es-foot-logo" href="/">
                <b>TIETO</b>
                <span>NIEKKA</span>
              </a>
              <p className="tn-es-foot-desc">Suomalainen tietovisasivusto. Uusia tietovisoja jatkuvasti.</p>
              <div className="tn-es-foot-h">Seuraa Tietoniekkaa somessa</div>
              <a className="tn-es-foot-ig" href={FOOTER_INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="Tietoniekka Instagramissa">
                <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1" />
                </svg>
                Instagram
              </a>
            </div>
            {/* Mobiili (< 768, Heikki 11.11.2026): Kokoelmat ja Pelimuodot suljettuina (<details>), linkit DOMissa. Desktopin
                sarakkeet alla ennallaan (piilossa < 768). Ei JavaScriptiä → ei hyppäystä latauksessa. */}
            <div className="tn-es-foot-mob">
              <details className="tn-es-foot-det">
                <summary>Kokoelmat<span aria-hidden="true">+</span></summary>
                <nav aria-label="Kokoelmat">{FOOTER_COLLECTIONS.map((c) => <a key={c.href} href={c.href}>{c.label}</a>)}</nav>
              </details>
              <details className="tn-es-foot-det">
                <summary>Pelimuodot<span aria-hidden="true">+</span></summary>
                <nav aria-label="Pelimuodot">{footerModes().map((m) => <a key={m.href} href={m.href}>{m.label}</a>)}</nav>
              </details>
            </div>
            <nav className="tn-es-foot-col tn-es-foot-col--desk" aria-label="Kokoelmat">
              <div className="tn-es-foot-h">Kokoelmat</div>
              {FOOTER_COLLECTIONS.map((c) => <a key={c.href} href={c.href}>{c.label}</a>)}
            </nav>
            <nav className="tn-es-foot-col tn-es-foot-col--desk" aria-label="Pelimuodot">
              <div className="tn-es-foot-h">Pelimuodot</div>
              {footerModes().map((m) => <a key={m.href} href={m.href}>{m.label}</a>)}
            </nav>
            <nav className="tn-es-foot-col tn-es-foot-col--site" aria-label="Tietoniekka">
              <div className="tn-es-foot-h">Tietoniekka</div>
              {sivu.map((m) => <a key={m.href} href={m.href}>{m.label}</a>)}
            </nav>
          </div>
          <div className="tn-es-foot-base">
            <span>© {year} Tietoniekka</span>
            <span>Tehty Suomessa</span>
          </div>
        </div>
      </footer>
  );
}
