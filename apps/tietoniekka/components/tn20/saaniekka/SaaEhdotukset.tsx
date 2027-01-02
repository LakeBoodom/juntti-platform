// SÄÄNIEKAN EHDOTUKSET (Heikki 29.12.2026), samat tulossivulla ja hubissa: säävisat, Aikamatka, Päivän visa ja kuvavisat (Suomen
// eläimet ensin), Kerrostalokyttääjä. Suosittelumallin kierros 2, joka säilyi Sääniekassa, kun muut pelit saivat uuden tulosnäkymän
// (Heikki 1.1.2027). Sääniekan rivi lib/suositukset/pelienJatko.ts. Eilen Suomessa ei ole ehdotuksena, koska siellä ei ole pelattavaa.
import "@/components/tn20/runko3/runko3.css";
import "@/components/tn20/runko3/runko3-tietokone.css";
import "@/components/tn20/jatko/jatko.css";
import { Suspense } from "react";
import { KokoelmatLinkkeina } from "@/components/tn20/jatko/PelinJalkeen";
import LeveaVisa from "@/components/tn20/jatko/LeveaVisa";
import { Visakortti } from "@/components/tn20/runko3/Osat";
import { helsinginPaiva } from "@/lib/aika";
import { laskeRivit } from "@/lib/kokoelmat/runko3/rivit";
import { haeEhdokkaat, type Korttitiedot, type Levea } from "@/lib/suositukset/jatko";
import { KUVAVISOJA, valitseJatko } from "@/lib/suositukset/jatkoValinta";
import { SAANIEKKA, type KaistaEhdokas } from "@/lib/suositukset/pelikaistat";
import { katko } from "@/lib/tavuta";
import SaaKaista from "./SaaKaista";
import SaaValinta from "./SaaValinta";

type Props = { mitta: "saaniekka-tulos" | "saaniekka-hubi" };

async function Ehdotukset({ mitta }: Props) {
  const { iso } = helsinginPaiva();
  const { otsikko, ...e } = await haeEhdokkaat(iso);
  /* Kuvakoot lasketaan rivistä, joka näkyy ennen pelattujen ohitusta. */
  const [aiherivi, paririvi] = laskeRivit([
    { maara: Math.max(1, valitseJatko(e, null).visat.length), otsikko, ryhma: 0 },
    { maara: KUVAVISOJA, otsikko: "Kuvavisat", ryhma: 1 },
  ]);
  const visa = <T extends Korttitiedot>(v: T, rivi: typeof aiherivi) => ({ id: v.id, kortti: <Visakortti key={v.id} v={v} rivi={rivi} /> });
  const levea = (v: Levea) => ({ id: v.id, kortti: <LeveaVisa key={v.id} v={v} entry={`${mitta}:${v.paiva ? "paivan-visa" : "suosittu-visa"}`} /> });
  const kaista = ({ avain, laji, pelattu, promo }: KaistaEhdokas) => ({ avain, laji, pelattu, kortti: <SaaKaista key={avain} avain={avain} promo={promo} iso={iso} entry={`${mitta}:${avain}`} /> });
  return (
    <SaaValinta
      peli={SAANIEKKA} mitta={mitta} otsikko={katko(otsikko)}
      data={{
        visat: e.visat.map((v) => ({ ...visa(v, aiherivi), kohde: v.kohde, karki: v.karki, teema: v.teema, ryhma: v.ryhma })), paivanVisa: e.paivanVisa && levea(e.paivanVisa), suositut: e.suositut.map(levea),
        kuvavisat: e.kuvavisat.map((k) => ({ ...visa(k, paririvi), pelattu: k.pelattu })), aihepelit: e.aihepelit.map(kaista), paivanPelit: e.paivanPelit.map(kaista),
      }}
    >
      {mitta === "saaniekka-tulos" && <KokoelmatLinkkeina />}
    </SaaValinta>
  );
}

export default function SaaEhdotukset(p: Props) {
  return <Suspense fallback={null}><Ehdotukset {...p} /></Suspense>;
}
