// KOKOELMARUNKO 3 — kokoelman megavisa omana korttinaan pelien alla (Heikki 25.12.2026). Kaikilla leveyksillä vaakaan:
// puhelimessa matala rivi (enintään noin 120 px). Kysymysmäärä kannasta. muoto="puhelin" on vain kirjastoa varten.
import { katko } from "@/lib/kokoelmat/data";
import type { Megavisa } from "@/lib/kokoelmat/runko3/data";
import { pieniKuva } from "@/lib/pieniKuva";

export default function Megakortti({ mega, muoto }: { mega: Megavisa; muoto?: "puhelin" }) {
  return (
    <a className="kr3-mega" href={mega.href} data-promo="megavisa" data-koko={muoto ? "megavisa-puhelin" : "megavisa"} data-muoto={muoto}>
      <span className="kr3-mega-kuva">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pieniKuva(mega.kuva, "640")} alt="" loading="lazy" decoding="async" style={{ objectPosition: mega.kuvaPos }} />
      </span>
      <span className="kr3-mega-teksti">
        <span className="kr3-mega-otsikko">
          <span className="kr3-mega-merkki">Megavisa</span>
          <h3 className="kr3-mega-nimi">{katko(mega.nimi).replace(/[ \u00A0]-/, " -\u2060")}</h3>
        </span>
        <span className="kr3-mega-maara">{mega.kysymyksia} kysymystä</span>
      </span>
      <span className="kr3-mega-nappi">Pelaa</span>
    </a>
  );
}
