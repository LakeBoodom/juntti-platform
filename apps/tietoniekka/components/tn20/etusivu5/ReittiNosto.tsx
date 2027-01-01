// Etusivu — Päivän pelit, kolmas paikka reittipelille (viikkokierto lib/paivanPaikka.ts, Heikki 14.12.2026): Rajanaapurit,
// Kuntaliitos, Junankuljettaja ja Kartanlukija (31.12.2026, kuvassa päivän ensimmäisen paikan viitta). Kuvassa viikon reitin kartta (lähtö ja maali, ei ratkaisua) tai päivän junavuoron
// päätepisteet, joten kortti vaihtuu ilman kuvatuotantoa kuten Mikä maa? ja Kelikamera. Nappi ääriviivana — lime on
// Päivän visan. CSS: app/(tn20)/etusivu-v5.css, luokat .tn-es-rtn-*.
import type { ReittiNosto as Nosto } from "@/lib/paivanPaikka";

export default function ReittiNosto({ slug, nimi, href, reitti, kuva, juna }: Nosto) {
  return (
    <div className="tn-es-rtn-paikka">
      <a className="tn-es-rtn" href={href} data-paivan-peli="slotti" data-tn-entry={`etusivu:paivan-${slug}`}>
        <span className="tn-es-rtn-kuva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {kuva && <img src={kuva} width={640} height={290} alt="" loading="lazy" decoding="async" />}
          {/* 4:3-kartta tabletin kaksipalstaiseen korttiin; piilossa oleva lazy-kuva ei lataudu. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {kuva && <img className="tn-es-rtn-iso" src={kuva.replace("/nosto?", "/hub?")} width={640} height={480} alt="" loading="lazy" decoding="async" />}
          {juna && (
            <span className="tn-pk tn-pk--jbn" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="tn-jbn-kaista"><img src="/20/junankuljettaja/hero-juna.svg" alt="" width={700} height={100} loading="lazy" /></span>
              <span className="tn-jbn-rivi">
                <span className="tn-jbn-p" data-paa=""><span className="tn-jbn-l">Lähtö</span><i />{juna.lahto}</span>
                <s data-katko="" />
                <span className="tn-jbn-p" data-aukko=""><b>?</b></span>
                <s data-katko="" />
                <span className="tn-jbn-p" data-aukko=""><b>?</b></span>
                <s data-katko="" />
                <span className="tn-jbn-p" data-paa=""><span className="tn-jbn-l">Määränpää</span><i />{juna.maaranpaa}</span>
              </span>
              <span className="tn-jbn-irto" data-n="a"><i />{juna.irti[0]}</span>
              <span className="tn-jbn-irto" data-n="b"><i />{juna.irti[1]}</span>
            </span>
          )}
        </span>
        <span className="tn-es-rtn-teksti">
          <span className="tn-es-rtn-ots">
            <span className="tn-es-rtn-nimi">{nimi}</span>
            <span className="tn-es-rtn-reitti">{reitti}</span>
          </span>
          <span className="tn-es-nappi tn-es-rtn-nappi">Pelaa</span>
        </span>
      </a>
    </div>
  );
}
