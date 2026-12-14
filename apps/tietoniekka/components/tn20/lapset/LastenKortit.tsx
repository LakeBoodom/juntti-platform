// LASTEN VISAKORTTI JA VISAPAKETTIRIVI: yhteiset /lapset-sivulle ja Juhlat-sivun lasten saarekkeelle (Heikki 14.12.2026:
// sama komponentti, ei uutta). Kääreenä .lps-sivu tai .lps-saareke, josta värit tulevat.
import type { ReactNode } from "react";
import type { LastenListaKortti } from "@/lib/lapset/data";
import { IKA_LYHYT, LASTEN_AIHEET } from "@/lib/lapset/juontajat";
import { pieniKuva } from "@/lib/pienetKuvat";
import type { SivuPaketti } from "@/lib/lapset/paketti";
import "./lastenKortti.css";

export const visaHref = (slug: string) => `/visa/${encodeURIComponent(slug)}`;

export const kuvaTaiEmoji = (kuva: string | null, emoji: string, aksentti: string, kohdistus?: string | null) =>
  kuva ? (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img src={pieniKuva(kuva)} alt="" loading="lazy" style={kohdistus ? { objectPosition: kohdistus } : undefined} />
  ) : (
    <span className="lps-emoji-pohja" style={{ background: aksentti }} aria-hidden>{emoji}</span>
  );

/** `yhdenAiheen`: kaikki kortit samaa aihetta (Juhlat-sivun jouluvisat), joten aihetta ei toisteta kortissa.
 *  `merkki`: pelattu-merkki kuvan kulmaan. */
export function LastenVisaKortti({ v, yhdenAiheen, merkki }: { v: LastenListaKortti; yhdenAiheen?: boolean; merkki?: ReactNode }) {
  const a = v.aihe ? LASTEN_AIHEET[v.aihe] : null;
  const merkit = (
    <>
      <span className="lps-merkki" data-ika={v.ika}>{IKA_LYHYT[v.ika]}</span>
      {v.aani && <span className="lps-merkki lps-merkki--aani">🔊 Äänikysymyksiä</span>}
    </>
  );
  return (
    <a className="lps-visa" data-visa-id={v.id} href={visaHref(v.slug)}>
      <span className="lps-visa-kuva">
        {kuvaTaiEmoji(v.kuva, a?.emoji ?? "⭐", a?.aksentti ?? "#2F6B45")}
        <span className="lps-visa-merkit lps-visa-merkit--kuva">{merkit}</span>
        {merkki}
      </span>
      <span className="lps-visa-teksti">
        {a && !yhdenAiheen && <span className="lps-visa-aihe" style={v.aihe === "joulu" ? { color: a.aksentti } : undefined}>{a.nimi}</span>}
        <span className="lps-visa-nimi">{v.otsikko}</span>
        <span className="lps-visa-merkit">{merkit}</span>
      </span>
    </a>
  );
}

export function LastenPakettiRivi({ p }: { p: SivuPaketti }) {
  return (
    <a className="lps-paketti" href={p.href}>
      <span className="lps-paketti-teksti">
        <span className="lps-paketti-nimi">{p.nimi}</span>
        <span className="lps-paketti-meta">{p.meta}</span>
      </span>
      <span className="lps-nuoli" aria-hidden>→</span>
    </a>
  );
}
