"use client";
// KELIKAMERA — arkisto (Heikki 12.12.2026): kahdeksan edellistä kameraa kuvarivinä, uusin ensin. Mobiilissa vaakasuunnassa vieritettävä,
// leveällä ruudukko. Pelaamattomasta kuva ja päivä, pelatusta myös paikka ja oma tulos (selaimen tallenteesta).
// Arkiston kameran sivulla rivi alkaa uusimmasta ("Uusin"), joten paluu uusimpaan peliin on aina mukana.

import { useEffect, useState } from "react";
import { ARVAUKSIA, lueTallenne, type KkArkistoPaiva, type KkTallenne } from "@/lib/kelikamera/kelikamera";

export default function KelikameraArkisto({ paivat, iso, className }: { paivat: KkArkistoPaiva[]; iso: string; className?: string }) {
  const [tulokset, setTulokset] = useState<Record<string, KkTallenne>>({});
  useEffect(() => {
    const t: Record<string, KkTallenne> = {};
    for (const p of paivat) {
      const v = lueTallenne(p.iso);
      if (v && v.kohde === p.kohde) t[p.iso] = v;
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
                    <span className="kk-arkisto-tulos" data-ratkesi={t.ratkesi ? "" : undefined}>
                      <span aria-hidden="true">{t.ratkesi ? `✓ ${t.arvaukset.length}/${ARVAUKSIA}` : "✗"}</span>
                      <span className="mm-sr">{t.ratkesi ? `Ratkesi, yrityksiä ${t.arvaukset.length}` : "Ei ratkennut"}</span>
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
