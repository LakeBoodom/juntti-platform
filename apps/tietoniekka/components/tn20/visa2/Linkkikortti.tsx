// VISASIVU 2.0 — linkkikortti (Tupla tai kuitti, Kuntaliitos, Älypelit, Aikamatka …). Toimii palvelimella ja selaimessa.
import type { Visa2 } from "@/lib/visa2/pilotti";

export default function Linkkikortti({ tunnus, nimi, href, kuva, cta, ikoni, leva, entry }: Visa2["linkki"] & { entry: string }) {
  return (
    <a className="ln-kortti ln-tupla vs2-linkki" data-ikoni={ikoni || undefined} data-leva={leva || undefined} href={href} data-tn-entry={entry}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={kuva} alt="" width={96} height={96} loading="lazy" decoding="async" />
      <span>
        <span className="ln-tunnus">{tunnus}</span>
        <span className="ln-kortti-nimi">{nimi}</span>
        <span className="ln-tupla-cta">{cta} <span aria-hidden="true">→</span></span>
      </span>
    </a>
  );
}
