"use client";
// KELIKAMERA — arkisto (Heikki 12.12.2026): kahdeksan edellistä kameraa kuvarivinä, uusin ensin. Mobiilissa vaakasuunnassa vieritettävä,
// leveällä ruudukko. Pelaamattomasta kuva ja päivä, pelatusta myös paikka ja oma tulos (selaimen tallenteesta).
// Arkiston kameran sivulla rivi alkaa uusimmasta ("Uusin"), joten paluu uusimpaan peliin on aina mukana.
// 1.5 (16.12.2026): tulos pisteinä; vanhan kuuden yrityksen mallin tulos näytetään ennallaan (✓ / ✗).

import { useEffect, useState } from "react";
import { kkPisteet, lueTila, lueVanhaTulos, type KkArkistoPaiva } from "@/lib/kelikamera/kelikamera";

type Merkki = { ok: boolean; teksti: string; sr: string };

function merkki(p: KkArkistoPaiva): Merkki | null {
  const t = lueTila(p.iso);
  if (t && t.kohde === p.kohde && t.loppu) {
    const ok = t.loppu === "ratkaistu";
    // Väärät arvaukset = kaikki paitsi ratkaiseva viimeinen.
    const pisteet = kkPisteet(t, ok ? t.arvaukset.length - 1 : t.arvaukset.length);
    return { ok, teksti: ok ? `✓ ${pisteet} p` : "✗ 0 p", sr: ok ? `Ratkesi, ${pisteet} pistettä` : "Ei ratkennut, 0 pistettä" };
  }
  const v = lueVanhaTulos(p.iso);
  if (v && v.kohde === p.kohde) return { ok: v.ratkesi, teksti: v.ratkesi ? "✓" : "✗", sr: v.ratkesi ? "Ratkesi" : "Ei ratkennut" };
  return null;
}

export default function KelikameraArkisto({ paivat, iso, className }: { paivat: KkArkistoPaiva[]; iso: string; className?: string }) {
  const [tulokset, setTulokset] = useState<Record<string, Merkki>>({});
  useEffect(() => {
    const t: Record<string, Merkki> = {};
    for (const p of paivat) {
      const m = merkki(p);
      if (m) t[p.iso] = m;
    }
    setTulokset(t);
  }, [paivat]);
  const muut = paivat.filter((p) => p.iso !== iso);
  if (!muut.length) return null;
  return (
    <section className={`kk-arkisto${className ? ` ${className}` : ""}`} aria-labelledby="kk-arkisto-h">
      <h2 className="kk-arkisto-h" id="kk-arkisto-h">Edelliset kamerat</h2>
      <ul>
        {muut.map((p) => {
          const t = tulokset[p.iso];
          return (
            <li key={p.iso}>
              <a href={p.href} data-pelattu={t ? "" : undefined}>
                <span className="kk-arkisto-kuva">
                  <img src={p.kuva} alt="" width={288} height={216} loading="lazy" decoding="async" />
                  {t && (
                    <span className="kk-arkisto-tulos" data-ratkesi={t.ok ? "" : undefined}>
                      <span aria-hidden="true">{t.teksti}</span>
                      <span className="mm-sr">{t.sr}</span>
                    </span>
                  )}
                </span>
                <span className="kk-arkisto-pv">{p.uusin ? "Uusin" : p.paiva}</span>
                {t && <span className="kk-arkisto-nimi">{p.nimi}</span>}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
