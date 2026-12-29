// VISASIVU 2.0 — pelattava läpileikkaus Tietoniekasta (Heikki 22.12.2026). Sama osuus aloituksen alla ja tulosnäkymässä
// suositusten alla; pelin aikana ei näy. Palvelimella renderöity. Rytmi: saman aiheen visa ja Kumpi? → Päivän visa leveänä
// → kuvapeli ja toinen pelimuoto → toisen kokoelman kysymys leveänä → kokoelmat.
// `aihe.levea` (Sääniekka, Heikki 29.12.2026): ≥ 741 px jokainen ehdotus on koko sisältöalueen levyinen, ja linkkikortit ovat
// yhteisiä pelipromoja (promo/Pelipromo, leveä). Puhelimessa kortit ovat samat kuin ennen.
import "@/app/(tn20)/kokoelma/luonto/luonto2.css";
import "./visa2.css";
import type { ReactNode } from "react";
import { helsinginPaiva } from "@/lib/aika";
import { kerrostaloNakyvissa } from "@/lib/alypelit/pelit";
import { KOKOELMA_KORTIT } from "@/lib/kokoelmat/rekisteri";
import { kaksiTotta } from "@/lib/luontopelit";
import { kuvaKierros } from "@/lib/luonto2/data";
import { paivaNumero } from "@/lib/luonto2/kausi";
import type { Visa2 } from "@/lib/visa2/pilotti";
import type { VisaKortti } from "@/lib/luonto2/tyypit";
import { haePaivanVisaHeti, jarjestaHaaste, jouluKortit, kumpiHaaste, nostokortit, visakortit } from "@/lib/visa2/data";
import PelimuotoKortit from "@/components/tn20/pelimuotokortti/PelimuotoKortit";
import { LuontoJatko } from "@/components/tn20/luonto2/KorttiVisa";
import Pelipromo from "@/components/tn20/promo/Pelipromo";
import { sopivat, type PromoAvain } from "@/lib/kokoelmat/runko3/promot";
import { haastePromo, omaPromo } from "@/lib/promo/data";
import type { Pelipromo as PelipromoData } from "@/lib/promo/tyypit";
import Linkkikortti from "./Linkkikortti";
import KuvaPeli from "@/components/tn20/luonto2/KuvaPeli";
import PaivanVisaHeti from "./PaivanVisaHeti";
import VisaPaikka from "./VisaPaikka";

const KUVAPELI = {
  linnut: { nimi: "Suomen linnut kuvista", href: "/kuvavisa/linnut" },
  elaimet: { nimi: "Suomen eläimet kuvista", href: "/kuvavisa/elaimet?alue=suomi" },
  kasvit: { nimi: "Kasvit kuvista", href: "/kuvavisa/kasvit" },
  liput: { nimi: "Maailman liput", href: "/kuvavisa/liput" },
} as const;
const MUOTO_NIMI = { tunnista: null, lahelta: "Liian läheltä!", sprintti: "Eläinsprintti" } as const;

const ALYPELIT = { tunnus: "Päivän pulmat", nimi: "Älypelit", href: "/peli/alypelit", kuva: "/20/kerrostalo/mikko-kurkkii-800.webp", cta: "Pelaa" };

/** Muun pelin kuin tietovisan tulossivu (Sääniekka, Heikki 23.12.2026): oma otsikko, omat jatkokortit Kumpi?-kortin
 *  tilalla ja oma mittaustunnus. */
type Aihe = { otsikko: string; visat: VisaKortti[]; pino: ReactNode; /** Pinon kortit leveinä promoina ≥ 741 px. */ levea?: ReactNode };
type Asetus = Omit<Visa2, "lahi" | "kumpi" | "linkki"> & Partial<Pick<Visa2, "lahi" | "kumpi" | "linkki">>;

/** Sivuston omat leveät promot samoilla teksteillä ja kuvilla kuin kokoelmasivuilla. */
export const omatPromot = async (avaimet: PromoAvain[], iso: string): Promise<PelipromoData[]> =>
  (await Promise.all(sopivat({ promot: avaimet, pelit: { otsikko: "" } }).map((p) => omaPromo(p, { saaniekka: null, kelikamera: null }, iso).catch(() => null)))).flatMap((p) => p ?? []);

export default async function VisaAla({ asetus, slug, quizId, aihe, mitta = "visasivu2" }: { asetus: Asetus; slug: string; quizId?: string; aihe?: Aihe; mitta?: string }) {
  const { iso } = helsinginPaiva();
  const { laji, muoto } = asetus.kuvapeli;
  const siemen = `vs2-${laji}-${iso}`;
  const ei = () => null;
  const joulu = asetus.joulu ? await jouluKortit(iso).catch(ei) : null;
  const vari = [...slug].reduce((s, c) => (s * 31 + c.charCodeAt(0)) % 9973, 7) % 5;
  const [lahi, kumpi, paivan, kuvat, toinen, yllatys] = await Promise.all([
    aihe ? aihe.visat : visakortit(asetus.lahi ?? []).catch(() => []),
    joulu ? joulu.kumpi : !asetus.kumpi ? null : kumpiHaaste(asetus.kumpi, iso, vari, asetus.kumpiAiheet).catch(ei),
    haePaivanVisaHeti().catch(ei),
    kuvaKierros(laji, siemen, muoto === "sprintti" ? 2 : 1).catch(() => []),
    (joulu ? Promise.resolve(joulu.kaksiTotta) : asetus.toinen === "kaksi-totta" ? kaksiTotta(paivaNumero(iso)) : asetus.toinen === "kaksi-totta-euroviisut" ? kaksiTotta(paivaNumero(iso), "euroviisut") : jarjestaHaaste(asetus.toinen.jarjesta, asetus.toinen.kysymys, iso)).catch(ei),
    nostokortit(asetus.yllatys).catch(() => []),
  ]);
  const promo = muoto === "sprintti" && kuvat[1] ? { src: kuvat[0].kuva, pois: kuvat[0].oikea } : undefined;
  const eka = promo ? kuvat[1] : kuvat[0];
  const levea = Boolean(aihe?.levea);
  const [toinenPromo, kerrostalo] = levea
    ? await Promise.all([toinen ? haastePromo(toinen).catch(ei) : null, omatPromot(["kerrostalokyttaaja"], iso).then((l) => l[0] ?? null)])
    : [null, null];
  const kokoelmat = KOKOELMA_KORTIT.filter((k) => k.avoin !== false).sort((a, b) => a.suosio - b.suosio);

  return (
    <div className="ln-sivu vs2" data-levea={levea || undefined} data-tn-entry={`${mitta}:${aihe ? "tulos" : slug}`}>
      <LuontoJatko kortit={[...lahi, ...yllatys]}>
        <div className="ln-kehys">
          <section className="ln-osio" aria-labelledby="vs2-aihe">
            <h2 id="vs2-aihe" className="ln-h2">{aihe?.otsikko ?? "Samasta aiheesta"}</h2>
            <div className="ln-ruudukko">
              {lahi.length > 0 && <div className="ln-paikka" data-tn-entry={`${mitta}:lahivisa`}><VisaPaikka ehdokkaat={lahi} avain="lahi" /></div>}
              <div className="ln-paikka vs2-pino">
                {kumpi && <div data-tn-entry={`${mitta}:kumpi`}><PelimuotoKortit kortit={[kumpi]} nimi="Kumpi?" /></div>}
                {asetus.linkki && <Linkkikortti {...asetus.linkki} entry={`${mitta}:linkki`} />}
                {aihe?.pino}
              </div>
              {aihe?.levea}
            </div>
          </section>
          <section className="ln-osio" aria-labelledby="vs2-tanaan">
            <h2 id="vs2-tanaan" className="ln-h2">Tänään Tietoniekassa</h2>
            <div className="ln-ruudukko">
              {paivan && paivan.quizId !== quizId && <div className="ln-paikka ln-paikka--levea"><PaivanVisaHeti kortti={paivan} mitta={mitta} /></div>}
              {eka && (
                <div className="ln-paikka" data-tn-entry={`${mitta}:kuvapeli`}>
                  <KuvaPeli laji={laji} siemen={siemen} eka={eka} muoto={muoto} nimi={MUOTO_NIMI[muoto] ?? KUVAPELI[laji].nimi} maara={muoto === "lahelta" ? 5 : 10} avain="vs2-kuvapeli" promo={promo} kuvavisaHref={KUVAPELI[laji].href} lahde={mitta} />
                </div>
              )}
              <div className="ln-paikka vs2-pino">
                {toinen && <div data-tn-entry={`${mitta}:toinen`}><PelimuotoKortit kortit={[toinen]} nimi="Pikapeli" /></div>}
                {kerrostaloNakyvissa(iso) && <Linkkikortti {...ALYPELIT} entry={`${mitta}:alypelit`} />}
              </div>
              {toinenPromo && <div className="vs2-levea"><Pelipromo promo={toinenPromo} entry={`${mitta}:toinen`} /></div>}
              {kerrostalo && <div className="vs2-levea"><Pelipromo promo={kerrostalo} entry={`${mitta}:alypelit`} /></div>}
              {yllatys.length > 0 && (
                <div className="ln-paikka ln-paikka--levea" data-tn-entry={`${mitta}:yllatys`}>
                  <VisaPaikka ehdokkaat={yllatys} avain="yllatys" muoto="nosto" savyt={Object.fromEntries(asetus.yllatys.map((y) => [y.slug, y.savy]))} />
                </div>
              )}
            </div>
          </section>
          <section className="ln-osio" aria-labelledby="vs2-kokoelmat" data-tn-entry={`${mitta}:kokoelmat`}>
            <h2 id="vs2-kokoelmat" className="ln-h2">Kokoelmat</h2>
            <ul className="vs2-kokoelmat">
              {kokoelmat.map((k) => (
                <li key={k.slug}>
                  <a href={k.href}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={k.img} alt="" loading="lazy" decoding="async" style={k.pos ? { objectPosition: k.pos } : undefined} />
                    <span>{k.nimi}</span>
                  </a>
                </li>
              ))}
            </ul>
            <a className="vs2-nappi vs2-etusivulle" href="/">Tietoniekan etusivu</a>
          </section>
        </div>
      </LuontoJatko>
    </div>
  );
}
