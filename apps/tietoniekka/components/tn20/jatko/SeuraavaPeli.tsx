// SEURAAVA PELI AUKI (Heikki 2.1.2027, CC-brief 1): yksi yhteinen osa jokaisen pelin tuloksessa. Kutsuja antaa tämän pelin selainosalle
// propsina `seuraava`, ja peli piirtää sen Tulosrungossa (Tulosrunko.tsx) tuloksen viereen. Uusi pelimuoto: rivi lib/seuraavapeli/data.ts:ään.
import { Suspense } from "react";
import type { JatkoPeli } from "@/lib/suositukset/pelienJatko";
import { haeSeuraavat, type Kierros } from "@/lib/seuraavapeli/data";
import SeuraavaKortti from "./SeuraavaKortti";

type Props = { peli: JatkoPeli } & Kierros;

async function Haettu({ peli, ...kierros }: Props) {
  const d = await haeSeuraavat(peli, kierros);
  return d && <SeuraavaKortti d={d} />;
}

export default function SeuraavaPeli(p: Props) {
  return <Suspense fallback={null}><Haettu {...p} /></Suspense>;
}
