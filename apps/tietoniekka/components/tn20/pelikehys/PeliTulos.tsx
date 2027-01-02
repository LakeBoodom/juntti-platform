// PELIN TULOS (Heikki 2.1.2027, CC-brief 1): iso luku, tasonimi, yksi lause ja pelin oma tulosvisuaali tiiviissä kortissa pelin värillä,
// vieressä seuraava peli auki (jatko/Tulosrunko + jatko/SeuraavaPeli). Kortin alareunassa uusi kierros ja Jaa peli, pelin omat linkit
// pieninä. Pitkä läpikäynti tulee `alla`-osaan seuraavan pelin jälkeen. Pelin nimi on pelipalkissa (UI-sääntö 9).
import type { ReactNode } from "react";
import JaaPainike, { type Jako } from "@/components/tn20/jako/JaaPainike";
import { KaveriVertailu } from "@/components/tn20/kaveri/Kaveri";
import Tulosrunko, { Tulosluku, Uudelleen, type Toiminto } from "@/components/tn20/jatko/Tulosrunko";
import type { KaverinTulos, OmaTulos } from "@/lib/kaveri";
import type { Savy } from "@/lib/seuraavapeli/tyypit";

export default function PeliTulos({ savy, luku, kaikki, yksikko, tasonimi, lause, vertailu, lisa, jako, jakolaji = "peli", jakoNappi, uudelleen, toiminnot, seuraava, alla }: {
  savy: Savy;
  /** Iso luku "32" ja sen pari pienenä: kaikki={50} → "32/50". */
  luku: ReactNode;
  kaikki?: ReactNode;
  /** Yksikkö ruudunlukijalle ja luvun viereen: "kiekkoa", "oikein". */
  yksikko?: string;
  /** Tasonimi (lib/pelitasot.ts) luvun viereen. */
  tasonimi?: string;
  lause?: ReactNode;
  /** Haastetun polku (v4 §5): oma ja kaverin tulos ensimmäisenä, jako on vastahaaste. */
  vertailu?: { oma: OmaTulos; kaveri: KaverinTulos } | null;
  /** Pelin oma tulosvisuaali kortissa (tikapuut, rivit). */
  lisa?: ReactNode;
  jako?: Jako;
  /** Megavisassa "visa", muuten "peli". */
  jakolaji?: "peli" | "visa";
  /** Karttapelien jako omilla teksteillään: peli renderöi JakoIkkunan itse. */
  jakoNappi?: ReactNode;
  uudelleen?: Toiminto;
  toiminnot?: Toiminto[];
  /** jatko/SeuraavaPeli palvelimelta. */
  seuraava: ReactNode;
  alla?: ReactNode;
}) {
  return (
    <Tulosrunko
      savy={savy} linkit={toiminnot} seuraava={seuraava} lisaa={alla}
      napit={<>{uudelleen && <Uudelleen {...uudelleen} />}{jako ? <JaaPainike laji={jakolaji} jako={jako} /> : jakoNappi}</>}
    >
      <div className="tr-yla">
        {vertailu ? <KaveriVertailu oma={vertailu.oma} kaveri={vertailu.kaveri} taso="h1" /> : (
          <>
            <h1 className="tr-sr">{luku}{kaikki != null && <>/{kaikki}</>} {yksikko}</h1>
            <Tulosluku n={luku} kaikki={kaikki}>{yksikko}{tasonimi && <small>{tasonimi}</small>}</Tulosluku>
          </>
        )}
        {lause && <p className="tr-lause">{lause}</p>}
      </div>
      {lisa}
    </Tulosrunko>
  );
}
