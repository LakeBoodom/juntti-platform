// K4 v2 TULOS (pelimuotojen kehys ja jako, Heikki 25.10.2026; CD "TN Pelimuodot – kehys ja jako" 2a–2r).
// Järjestys: 1 tulos (iso luku + yksikkö, tasonimi, yksi lause) → pelin oma tulosvisuaali → (2 metapeli, lipun takana)
// → 3 jatko: saman pelin seuraava kierros lime-nappina, hillitty "Jaa peli" (JakoIkkuna) ja pelin omat linkit → 4 seuraava
// peli (muut pelimuodot). Omat linkit aina ennen muita pelimuotoja (PELINÄKYMÄSÄÄNNÖT 5, Heikki 16.–17.12.2026).
// Leveällä (sisältö ≥ 900 px) tulos ja visuaali vasemmalla, jatko oikealla; seuraava peli koko leveydellä.
// Pelin ja muunnelman nimi on pelipalkissa ("Laita järjestykseen: Presidentit"), ei yläotsikkona (UI-sääntö 9).
import type { CSSProperties, ReactNode } from "react";
import type { Pelimuoto } from "@/lib/pelimuodot";
import { PeliIkoniSvg } from "@/components/tn20/runko/PeliIkoni";
import JaaPainike, { type Jako } from "@/components/tn20/jako/JaaPainike";
import { KaveriVertailu } from "@/components/tn20/kaveri/Kaveri";
import SkMittari from "@/components/tn20/seuraavaksi/SkMittari";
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
  seuraavat,
  toiminnot,
  vertailu,
  jalki,
  jakoNappi,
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
  seuraavat: Pelimuoto[];
  /** Toissijaiset toiminnot linkkeinä: "Pelaa uusi kierros", "Pelaa sama sarja uudelleen". */
  toiminnot: PeliToiminto[];
  /** Haastetun polku (v4 §5): oma ja kaverin tulos rinnakkain, tuomio otsikkona; jako on vastahaaste. */
  vertailu?: { oma: OmaTulos; kaveri: KaverinTulos } | null;
  /** Pelin oma sisältö omien linkkien jälkeen, ennen muita pelimuotoja (Aikamatka: "Vuosi 1994 lyhyesti"). */
  jalki?: ReactNode;
  /** Karttapelien jako omilla teksteillään: painike omien linkkien alussa, peli renderöi JakoIkkunan itse (Sääniekka 22.12.2026). */
  jakoNappi?: ReactNode;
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
          <JaaPainike laji={jakolaji} jako={jako} />
          {linkit}
        </div>
      ) : linkit}
      {jalki && <div className="pk-tulos-jalki">{jalki}</div>}
      <SeuraavaPeli seuraavat={seuraavat} />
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

/** K4:n viides osa erikseen pelien omiin tulosnäkymiin (Vaalipiiriketju): 2–3 peliä rekisteristä. */
export function SeuraavaPeli({ seuraavat }: { seuraavat: Pelimuoto[] }) {
  if (!seuraavat.length) return null;
  return (
    <nav className="pk-seuraava" aria-labelledby="pk-seuraava-h" data-tn-entry="tulos:seuraava">
      <h2 id="pk-seuraava-h" className="pk-seuraava-h">Pelaa seuraavaksi</h2>
      {/* Lähtötason mittaus "Pelaa seuraavaksi" -pilottia varten (9.11.2026). */}
      <SkMittari avain={seuraavat.map((p) => p.slug).join(",")}>
        <Pelikortit pelit={seuraavat} />
      </SkMittari>
    </nav>
  );
}

/** Pelikortit (pikakorjaus 22.10.2026): kuvake yläreunassa, nimi ≥ 16 px ja saa rivittyä, kuvaus enintään
 *  2 rivillä, "Pelaa →" omalla rivillään. Mobiilissa kortit allekkain. Myös Laita järjestykseen -aloituksen
 *  "Muut järjestyspelit". */
export function Pelikortit({ pelit }: { pelit: Pelimuoto[] }) {
  return (
    <div className="pk-seuraava-rivi">
      {pelit.map((p, i) => (
        <a key={p.slug} className="pk-pelikortti" href={p.href} data-sk-paikka={i + 1} data-sk-tyyppi="peli">
          {/* Pelin oma kuva kortin yläosassa (pelimuotojen kehys, Heikki 25.10.2026); ilman kuvaa kuvake. Ei valinnan syy
              -labelia (UI-sääntö 9). */}
          {p.kuva ? (
            <span className="pk-pelikortti-kuva" data-contain={p.kuva.contain || undefined} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.kuva.src} alt="" loading="lazy" />
            </span>
          ) : (
            <span className="pk-pelikortti-ikoni" aria-hidden="true"><PeliIkoniSvg ikoni={p.ikoni} /></span>
          )}
          <span className="pk-pelikortti-nimi" style={{ "--pk-lw": Math.max(...p.nimi.split(/[\s-]+/).map((w) => w.length)) } as CSSProperties}>{p.nimi}</span>
          <span className="pk-pelikortti-kuvaus">{p.kuvaus}</span>
          <span className="pk-pelikortti-cta">Pelaa →</span>
        </a>
      ))}
    </div>
  );
}
