// KELIKAMERAN BANNERI (Heikki 23.12.2026): pelattavana olevan kierroksen aito kamerakuva ja kolme kylttiä: kaksi muuta kuntaa
// ja sumennettu täyteteksti, joka on aina sama. Oikea paikka ei ole propseissa. Muoto paikan leveydestä (promot.css);
// muoto="tiivis" = etusivun sivupalsta tietokoneella, muoto="mainos" = kokoelmasivun mainospaikka 300 × 250. Visasivun bannerissa kuvan lähde on kuvan alla, ei kuvan päällä: tienviitat ovat vihjeitä.
// Etusivulla ja mainoksessa ei lähderiviä (Heikki 24.12.2026): lähde on pelisivulla ja sivulla /kuvien-lahteet.
import type { KkNosto } from "@/lib/kelikamera/data";
import { KK_KAMEROITA, KK_NIMI } from "@/lib/kelikamera/kelikamera";
import "@/components/tn20/promot/promot.css";

export default function KelikameraNosto({ href, src, srcSet, muutPaikat, entry, muoto, paivanPeli }: KkNosto & { entry: string; muoto?: "tiivis" | "mainos"; paivanPeli?: boolean }) {
  return (
    <div className="tn-pb-paikka" data-muoto={muoto}>
      <div className="tn-pb tn-pb--keli" data-paivan-peli={paivanPeli ? "slotti" : undefined}>
        <div className="tn-pb-kuva">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} srcSet={srcSet} sizes={muoto === "mainos" ? "300px" : "(min-width: 1100px) 520px, (min-width: 768px) 60vw, 100vw"} width={1280} height={673} alt="Kelikameran kuva Suomesta" loading="lazy" decoding="async" />
          <div className="tn-pb-kyltit">
            {muutPaikat && <span className="tn-pb-kyltti">{muutPaikat[0]}</span>}
            <span className="tn-pb-kyltti tn-pb-kyltti--salattu">
              <span className="tn-pb-sumu" aria-hidden="true">Paikkala</span>
              <span className="tn-pb-kys" aria-hidden="true">?</span>
              <span className="tn-pb-vh">Paikka selviää pelaamalla.</span>
            </span>
            {muutPaikat && <span className="tn-pb-kyltti">{muutPaikat[1]}</span>}
          </div>
          {!muoto && <span className="tn-pb-lahde">Kuva: Fintraffic, CC BY 4.0</span>}
        </div>
        <div className="tn-pb-teksti">
          <span className="tn-pb-nimi">{KK_NIMI}</span>
          <h3 className="tn-pb-ots">Tunnistatko, missä ollaan?</h3>
          {muoto !== "mainos" && <p className="tn-pb-selite tn-pb-pitka">Suomessa on <b>yli {KK_KAMEROITA} virallista kelikameraa</b>. Yksi niistä otti tämän kuvan.</p>}
          {muoto === "tiivis" && <p className="tn-pb-selite tn-pb-lyhyt">Yksi Suomen yli {KK_KAMEROITA} kelikamerasta</p>}
          <a className="tn-pb-cta" href={href} data-tn-entry={entry}>Tunnista paikka</a>
        </div>
      </div>
    </div>
  );
}
