// KUMPI? · KOLME ELÄMÄÄ — piirretyt osat (Claude Design, lukittu 29.12.2026): mitali, sydän, aihekuvake, aihekuvio ja
// vastauskortin laatta. Ei tilaa, joten toimivat palvelimella ja selaimessa.
/* eslint-disable @next/next/no-img-element */
import Paita from "@/components/tn20/promo/Paita";
import { AIHEKUVIOT, type AihekuvioAvain } from "@/lib/aihekuviot";
import type { Laatta as LaattaTiedot } from "@/lib/kumpi15/tyypit";

/** Aihekuvion väri: pelin oma muste (Kumpi? sininen, Yhdistä violetti). */
const MUSTE = "var(--k3-muste, #0B1F2A)";
const MITALI = [["Pronssimitali", "#D08A4E", "#8A4E1E"], ["Hopeamitali", "#E3E7EC", "#7C8794"], ["Kultamitali", "#F6C445", "#A8700A"]] as const;

/** taso −1 = ei mitalia (katkoviivainen ääriviiva). */
export function Mitali({ taso, className }: { taso: -1 | 0 | 1 | 2; className?: string }) {
  const m = taso !== -1 ? MITALI[taso] : null;
  if (!m) return (
    <svg className={className} role="img" aria-label="Ei mitalia" viewBox="0 0 120 150" fill="none" stroke="#0B1F2A" strokeOpacity="0.6" strokeWidth="3" strokeDasharray="7 6" strokeLinejoin="round">
      <path d="M30 2h24l12 40M90 2H66L54 42" /><circle cx="60" cy="98" r="45" />
    </svg>
  );
  const [nimi, vaalea, tumma] = m;
  return (
    <svg className={className} role="img" aria-label={nimi} viewBox="0 0 120 150" fill="none">
      <path d="M30 0h24l14 46-20 8z" fill="#0B1F2A" /><path d="M90 0H66L52 46l20 8z" fill="#0B1F2A" />
      <path d="M38 0h8l14 48-7 3z" fill="#F4EFE1" /><path d="M82 0h-8L60 48l7 3z" fill="#F4EFE1" />
      <circle cx="60" cy="98" r="48" fill="#0B1F2A" /><circle cx="60" cy="98" r="44" fill={tumma} />
      <circle cx="60" cy="98" r="44" stroke={vaalea} strokeWidth="6" strokeDasharray="5 6.52" />
      <circle cx="60" cy="98" r="37" fill={vaalea} /><circle cx="60" cy="98" r="29" stroke={tumma} strokeWidth="2" />
      <path d="M33 86a30 30 0 0 1 22-17" stroke="#FFFFFF" strokeOpacity="0.7" strokeWidth="4" strokeLinecap="round" />
      <path d="M60.0 82.0L64.3 93.0L76.2 93.7L67.0 101.3L70.0 112.8L60.0 106.4L50.0 112.8L53.0 101.3L43.8 93.7L55.7 93.0z" fill={tumma} stroke={tumma} strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

export function Sydan({ taysi, className }: { taysi: boolean; className?: string }) {
  return (
    <svg className={className} aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
      <path d="M12 20.5S3.5 15.4 3.5 9.2A4.7 4.7 0 0 1 12 6.6a4.7 4.7 0 0 1 8.5 2.6c0 6.2-8.5 11.3-8.5 11.3z" fill={taysi ? "#E5533F" : "transparent"} stroke={taysi ? "#E5533F" : "rgba(244,239,225,0.5)"} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );
}

export function Viivakuva({ d, koko, paksuus = 2, className }: { d: string; koko: number | string; paksuus?: number; className?: string }) {
  return (
    <svg className={className} aria-hidden="true" width={koko} height={koko} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={paksuus} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  );
}

export const Aihekuvake = ({ kuvio, ...p }: { kuvio: AihekuvioAvain; koko: number; paksuus?: number }) => <Viivakuva d={AIHEKUVIOT[kuvio].ikoni} {...p} />;

/** Aihekuvio omassa kaistassaan: 360 × 192, kaistan leveä ja pystysuunnassa keskitetty. */
export function Aihekuviokaista({ kuvio, className }: { kuvio: AihekuvioAvain; className?: string }) {
  const k = AIHEKUVIOT[kuvio];
  return (
    <svg className={["k3-kuvio", className].filter(Boolean).join(" ")} aria-hidden="true" viewBox="0 0 360 192">
      {k.tayte ? <path d={k.tayte} fill={MUSTE} fillOpacity="0.14" /> : null}
      {k.viiva ? <path d={k.viiva} fill="none" stroke={MUSTE} strokeOpacity="0.16" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" /> : null}
      {k.paksu ? <path d={k.paksu} fill="none" stroke={MUSTE} strokeOpacity="0.16" strokeWidth={k.paksuus} strokeLinecap="round" strokeLinejoin="round" /> : null}
    </svg>
  );
}

/** Kuva-alue vastauskortissa. `ikoni` = sarjan kuvake varalla. */
export function Laatta({ laatta: l, ikoni }: { laatta: LaattaTiedot; ikoni: string | null }) {
  return (
    <span className="k3-laatta" data-laji={l.laji} data-tunnus={l.laji === "kuva" ? l.tunnus : undefined} aria-hidden="true">
      {l.laji === "kuva" ? <img src={l.src} alt="" decoding="async" style={{ objectPosition: l.pos }} />
        : l.laji === "paita" ? <Paita varit={l.varit} />
        : l.laji === "levy" ? (
          <svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="27" fill="#131109" /><circle cx="30" cy="30" r="21" fill="none" stroke="#F4EFE1" strokeOpacity="0.28" strokeWidth="1.2" /><circle cx="30" cy="30" r="16" fill="none" stroke="#F4EFE1" strokeOpacity="0.28" strokeWidth="1.2" /><circle cx="30" cy="30" r="10" fill={l.vari} /><circle cx="30" cy="30" r="2" fill="#131109" /></svg>
        ) : l.laji === "henkilo" ? (
          <svg viewBox="0 0 60 60"><circle cx="30" cy="24" r="11" fill="#0B1F2A" fillOpacity="0.5" /><path d="M8 62c0-14 10-23 22-23s22 9 22 23z" fill="#0B1F2A" fillOpacity="0.5" /></svg>
        ) : <Viivakuva d={ikoni ?? ""} koko="62%" paksuus={1.7} />}
    </span>
  );
}
