// EILEN SUOMESSA — ääripäät tekstinä (palvelimella renderöity, hakukoneen tärkein sisältö). Hubissa tiiviinä, päiväsivulla kaikki.
import { paivaLukema, paivaOtsikko, paivaPaikka, type PaivaRivi } from "@/lib/saaniekka/paiva";

export default function PaivanAaripaat({ rivit }: { rivit: PaivaRivi[] }) {
  return (
    <dl className="sh-rivit">
      {rivit.map((r) => (
        <div key={r.laji}>
          <dt>{paivaOtsikko(r.laji)}</dt>
          <dd className="sh-luku">{paivaLukema(r)}</dd>
          <dd className="sh-paikka">{paivaPaikka(r)}</dd>
        </div>
      ))}
    </dl>
  );
}
