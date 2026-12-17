// Etusivu — Päivän pelit, kolmas paikka Kelikameralle tiistaisin ja torstaisin (viikkokierto lib/paivanPaikka.ts, Heikki 14.12.2026).
// Nostossa päivän oikea kamerakuva (Heikki: "aidosti se kuva siinä" koukuttaa), joten kortti vaihtuu päivittäin ilman
// kuvatuotantoa kuten Mikä maa? -vihje. Ilme CD:n "Kelikamera – Bannerit ja jakokuvat" -ehdotuksesta: tumma pohja ja
// tekstittömät teipit kuvan kulmissa (Heikki hyväksyi: teipit ilman tekstiä, ei punaista pistettä, ei "Kuvattu tänään"
// -merkintää, koska päivän kuva on otettu edellisenä päivänä klo 12.30). Nappi ääriviivana kuten Mikä maa? ja
// Synttärit — lime on Päivän visan. CSS: app/(tn20)/etusivu-v5.css, luokat .tn-es-kkn-*.
import type { KkNosto } from "@/lib/kelikamera/data";
import { KK_NIMI } from "@/lib/kelikamera/kelikamera";

export default function KelikameraNosto({ href, src, srcSet }: KkNosto) {
  return (
    <div className="tn-es-kkn-paikka">
      <a className="tn-es-kkn" href={href} data-paivan-peli="slotti" data-tn-entry="etusivu:kelikamera">
        <span className="tn-es-kkn-kuva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            srcSet={srcSet}
            sizes="(min-width: 1100px) 520px, (min-width: 768px) 92vw, 100vw"
            width={1280}
            height={673}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <i className="tn-es-kkn-teippi" data-p="v" aria-hidden="true" />
          <i className="tn-es-kkn-teippi" data-p="o" aria-hidden="true" />
        </span>
        <span className="tn-es-kkn-teksti">
          <span className="tn-es-kkn-nimi">{KK_NIMI}</span>
          <span className="tn-es-kkn-kysymys">Missä päin Suomea ollaan?</span>
          <span className="tn-es-nappi tn-es-kkn-nappi">Pelaa {KK_NIMI}</span>
        </span>
      </a>
    </div>
  );
}
