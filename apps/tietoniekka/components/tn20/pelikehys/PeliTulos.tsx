// K4 v2 TULOS (pelimuotojen kehys ja jako, Heikki 25.10.2026; CD "TN Pelimuodot – kehys ja jako" 2a–2r).
// Järjestys: 1 tulos (iso luku + yksikkö, tasonimi, yksi lause) → pelin oma tulosvisuaali → (2 metapeli, lipun takana)
// → 3 jatko: saman pelin seuraava kierros lime-nappina, hillitty "Jaa peli" (JakoIkkuna) ja pelin omat linkit. Tuloksen alle
// peli renderöi suosittelumallin ehdotukset (jatko/PelinJalkeen, 30.12.2026).
// Leveällä (sisältö ≥ 900 px) tulos ja visuaali vasemmalla, jatko oikealla.
// Pelin ja muunnelman nimi on pelipalkissa ("Laita järjestykseen: Presidentit"), ei yläotsikkona (UI-sääntö 9).
import type { ReactNode } from "react";
import JaaPainike, { type Jako } from "@/components/tn20/jako/JaaPainike";
import { KaveriVertailu } from "@/components/tn20/kaveri/Kaveri";
import type { KaverinTulos, OmaTulos } from "@/lib/kaveri";

export type PeliToiminto = { teksti: string; onClick?: () => void; href?: string; /** Avaa ja sulkee tuloksen osan (aria-expanded). */ auki?: boolean };

export default function PeliTulos({
  luku,
  yksikko,
  tasonimi,
  lause,
  lisa,
  jako,
  jakolaji = "peli",
  jatka,
  toiminnot,
  vertailu,
  jalki,
  jakoNappi,
  aiheet,
}: {
  /** Iso luku: "32", "6/7", "41/50". */
  luku: ReactNode;
  /** Yksikkö luvun perässä: "kiekkoa", "yhteyttä", "oikein". */
  yksikko?: string;
  /** Tasonimi otsikkona (lib/pelitasot.ts). Puuttuu megavisalta (12.11.2026): otsikko vain ruudunlukijalle. */
  tasonimi?: string;
  /** Yksi lause tuloksesta. */
  lause?: ReactNode;
  /** Pelin oma tulosvisuaali (tikapuut, reitti kartalla, ketju, vastausten läpikäynti). */
  lisa?: ReactNode;
  /** Yhteinen jako (JaaPainike → JakoIkkuna). */
  jako?: Jako;
  /** Megavisassa "visa", muuten "peli". */
  jakolaji?: "peli" | "visa";
  /** Ensisijainen jatko lime-nappina: saman pelin seuraava kierros. */
  jatka?: PeliToiminto;
  /** Toissijaiset toiminnot linkkeinä: "Pelaa uusi kierros", "Pelaa sama sarja uudelleen". */
  toiminnot: PeliToiminto[];
  /** Haastetun polku (v4 §5): oma ja kaverin tulos rinnakkain, tuomio otsikkona; jako on vastahaaste. */
  vertailu?: { oma: OmaTulos; kaveri: KaverinTulos } | null;
  /** Pelin oma sisältö omien linkkien jälkeen (Sääniekka: vastaukset). */
  jalki?: ReactNode;
  /** Karttapelien jako omilla teksteillään: painike omien linkkien alussa, peli renderöi JakoIkkunan itse (Sääniekka 22.12.2026). */
  jakoNappi?: ReactNode;
  /** Pelaa toinen aihe -rivi (luettelo/MuutAiheet) jatkonapin ja jaon välissä. */
  aiheet?: ReactNode;
}) {
  const linkit = toiminnot.length > 0 || jakoNappi ? (
    <nav className="pk-tulos-linkit" aria-label="Muut toiminnot">
      {jakoNappi}
      {toiminnot.map((t) =>
        t.href ? (
          <a key={t.teksti} href={t.href}>{t.teksti}</a>
        ) : (
          <button key={t.teksti} type="button" onClick={t.onClick} aria-expanded={t.auki}>{t.teksti}</button>
        ),
      )}
    </nav>
  ) : null;
  return (
    /* Ulompi kääre on container: kaksipalstaisuus seuraa pelin oman sisältöalueen leveyttä (Tupla ~500 px,
       Laita järjestykseen ~600 px), ei ikkunan leveyttä. */
    <div className="pk-tulos-ulko">
    <div className="pk-tulos">
      <div className="pk-tulos-vasen">
        <section className="pk-tulos-tulos" aria-labelledby="pk-tulos-h">
          {vertailu ? (
            <KaveriVertailu oma={vertailu.oma} kaveri={vertailu.kaveri} id="pk-tulos-h" />
          ) : (
            <>
              <div className="pk-tulos-luku" aria-hidden="true">
                <b>{luku}</b>
                {yksikko && <span>{yksikko}</span>}
              </div>
              {tasonimi ? (
                <>
                  <span className="pk-sr">{luku} {yksikko}.</span>
                  <h1 id="pk-tulos-h" className="pk-tulos-taso">{tasonimi}</h1>
                </>
              ) : (
                <h1 id="pk-tulos-h" className="pk-sr">{luku} {yksikko}</h1>
              )}
            </>
          )}
          {lause && <p className="pk-tulos-ala">{lause}</p>}
        </section>
        {lisa && <div className="pk-tulos-lisa">{lisa}</div>}
        {/* 2 · Metapelilohko: METAPELI_ENABLED-lipun takana (ei vielä toteutettu, ei jätä aukkoa). */}
      </div>
      {jako ? (
        <div className="pk-tulos-jatko">
          {jatka && <PeliJatka {...jatka} />}
          {aiheet}
          <JaaPainike laji={jakolaji} jako={jako} />
          {linkit}
        </div>
      ) : linkit}
      {jalki && <div className="pk-tulos-jalki">{jalki}</div>}
    </div>
    </div>
  );
}

/** Ensisijainen jatko: saman pelin seuraava kierros jaettuna lime-nappina (UI-sääntö 5). */
export function PeliJatka({ teksti, href, onClick }: PeliToiminto) {
  const t = teksti.replace(/\s*→$/, "");
  const sisus = <>{t} <span aria-hidden="true">→</span></>;
  return href
    ? <a className="tn-cta-lime pk-jatka" href={href}>{sisus}</a>
    : <button type="button" className="tn-cta-lime pk-jatka" onClick={onClick}>{sisus}</button>;
}
