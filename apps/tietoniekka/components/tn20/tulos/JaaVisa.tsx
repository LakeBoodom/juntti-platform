"use client";
// JAA VISA — tietovisan jako tuloksessa (Suositukset 1.2, Heikki 15.12.2026): yhteinen JaaPainike visan tekstillä. Tulosnäkymät,
// Visasivu 3 ja kokoelmasivun avausvisa (Heikki 27.12.2026).
import JaaPainike, { type Jako } from "@/components/tn20/jako/JaaPainike";

export type VisanJako = Omit<Jako, "kortti" | "tulosValinta">;

/** tulosValinta false = pelattu aiemmin ilman tallennettua tulosta, jolloin tulosta ei voi lisätä. */
export default function JaaVisa({ jako, tulosValinta }: { jako: VisanJako; tulosValinta?: boolean }) {
  return <JaaPainike laji="visa" jako={{ ...jako, tulosValinta }} />;
}
