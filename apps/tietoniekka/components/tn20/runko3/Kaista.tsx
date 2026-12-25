// KOKOELMARUNKO 3 — promokaista (tietokone ≥ 768 px, Heikki 25.12.2026): koko leveyden kaista osioiden välissä. Kaistalla
// on yksi leveä promo tai kaksi vaakakorttia, ei koskaan yhtä kapeaa. Puhelimessa samat promot ovat mainospaikoissa
// (Mainospaikka.tsx). Kortit ja koot: /kirjasto, HYVAKSYTYT_ESITYSTAVAT.md.
import KerrostaloBanneri from "@/components/tn20/alypelit/kerrostalo/KerrostaloBanneri";
import SaaniekkaKortti from "@/components/tn20/etusivu5/SaaniekkaKortti";
import type { Runko3Data } from "@/lib/kokoelmat/runko3/data";
import type { Kaista as KaistaData, Promo } from "@/lib/kokoelmat/runko3/promot";
import { katko } from "@/lib/kokoelmat/data";
import { pieniKuva } from "@/lib/pieniKuva";
import TuplaLevea from "./TuplaLevea";
import TuplaPromo from "./TuplaPromo";

type Elavat = Runko3Data["elavat"];

/** Kortin kuva näyttää pelin: Sääniekan kysymys, Kelikameran kuva ja paikat, Kumpi?-pari, järjestettävä rivi. */
function Taide({ promo, elavat: { saaniekka, kelikamera } }: { promo: Promo; elavat: Elavat }) {
  if (promo.avain === "saaniekka" && saaniekka?.uutinen) {
    return <span className="kr3-vk-saa">{saaniekka.uutinen.alku} <b>{saaniekka.uutinen.lukema.replace(/ /g, "\u00a0")}</b></span>;
  }
  if (promo.haaste?.vaihtoehdot) {
    const [a, b] = promo.haaste.vaihtoehdot;
    return <span className="kr3-vk-pari"><span>{katko(a.teksti)}</span><i>vai</i><span>{katko(b.teksti)}</span></span>;
  }
  if (promo.haaste?.rivi) {
    return <span className="kr3-vk-rivi">{promo.haaste.rivi.slice(0, 3).map((r, i) => <span key={r}><i>{i + 1}</i>{r}</span>)}</span>;
  }
  const keli = promo.avain === "kelikamera" ? kelikamera : null;
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={keli?.src ?? pieniKuva(promo.kuva, "640")} srcSet={keli?.srcSet} sizes={keli ? "360px" : undefined} alt="" loading="lazy" decoding="async" style={promo.kuvaPos ? { objectPosition: promo.kuvaPos } : undefined} />
      {keli?.muutPaikat && <span className="kr3-vk-paikat"><span>{keli.muutPaikat[0]}</span><b>?</b><span>{keli.muutPaikat[1]}</span></span>}
    </>
  );
}

/** Vaakakortti: kuva vasemmalla, kapeassa paikassa (alle 440 px) kuva ylhäällä. */
export function Vaakakortti({ promo, elavat, entry }: { promo: Promo; elavat: Elavat; entry: string }) {
  return (
    <div className="kr3-vk-paikka" data-koko="vaaka" data-tn-entry={entry} data-promo={promo.avain}>
      <a className="kr3-vk" href={promo.href}>
        <span className="kr3-vk-kuva" aria-hidden="true"><Taide promo={promo} elavat={elavat} /></span>
        <span className="kr3-vk-teksti">
          <span className="kr3-vk-nimi">{promo.nimi}</span>
          <span className="kr3-vk-lause">{katko(promo.lause)}</span>
          <span className="kr3-vk-nappi">Pelaa</span>
        </span>
      </a>
    </div>
  );
}

/** Leveä promo: etusivun bannerit ja Tuplan leveä muoto. Tupla on 768–1023 px:n näytöllä CD:n Kapea A. */
export function LeveaPromo({ promo, elavat: { saaniekka }, iso, entry }: { promo: Promo; elavat: Elavat; iso: string; entry: string }) {
  return (
    <div className="kr3-levea" data-koko="levea" data-tn-entry={entry} data-promo={promo.avain}>
      {promo.avain === "saaniekka" && saaniekka && <SaaniekkaKortti {...saaniekka} entry={entry} />}
      {promo.avain === "kerrostalokyttaaja" && <KerrostaloBanneri paiva={iso} entry={entry} />}
      {promo.avain === "tupla" && <><TuplaLevea aihe={promo.lause} href={promo.href} /><TuplaPromo aihe={promo.lause} href={promo.href} muoto="kapea" /></>}
    </div>
  );
}

export default function Kaista({ kaista, elavat, iso, lahde }: { kaista: KaistaData; elavat: Elavat; iso: string; /** Promon lähde: kokoelma:<slug>:promo:<tunnus>. */ lahde: (avain: string) => string }) {
  return (
    <div className="kr3-kaista" data-muoto={kaista.muoto}>
      {kaista.muoto === "levea"
        ? <LeveaPromo promo={kaista.promo} elavat={elavat} iso={iso} entry={lahde(kaista.promo.avain)} />
        : kaista.promot.map((p) => <Vaakakortti key={p.avain} promo={p} elavat={elavat} entry={lahde(p.avain)} />)}
    </div>
  );
}
