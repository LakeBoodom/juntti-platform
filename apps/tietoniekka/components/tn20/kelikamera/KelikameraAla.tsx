// KELIKAMERAN TULOSSIVUN JATKO (Heikki 23.12.2026): moottoriurheilun kysymys ilman kuvaa, Kuntaliitos, Sääniekka ja sama
// "Tänään Tietoniekassa" kuin visasivuilla. Kameran kunnan visa on tuloksen omana nappina (KelikameraClient).
import VisaAla from "@/components/tn20/visa2/VisaAla";
import Linkkikortti from "@/components/tn20/visa2/Linkkikortti";
import { helsinginPaiva } from "@/lib/aika";
import { KL_SIVU } from "@/lib/kuntaliitos";
import { paivaNumero } from "@/lib/luonto2/kausi";
import { SN_NIMI, SN_SIVU } from "@/lib/saaniekka/nimet";
import { vuoroVisat, type VuoroVisa } from "@/lib/visa2/data";
import { KUVAPELIT, tiesitkoNostot } from "@/lib/visa2/koostaja";

/** Avauskysymys, jonka autoilija ymmärtää ilman lajin seuraamista. */
const TIEVISAT: VuoroVisa[] = [
  { slug: "juha-kankkunen-laukaan-rallilegenda", nro: 1, alku: "Kankkunen teki Lapissa" },
  { slug: "rallin-mm-sarja-historia-huippuhetket-visa", nro: 1, alku: "Mikä MM-kauden" },
  { slug: "tommi-makinen-rallokuningas", nro: 1, alku: "Missä lajissa Tommi Mäkinen" },
  { slug: "suomen-mm-ralli-jyvaskyla", nro: 3, alku: "Missä Suomen MM-rallin erikoiskokeessa" },
  { slug: "timo-makinen-lentava-suomalainen", nro: 1, alku: "Millä automallilla" },
  { slug: "formula1-suomalaiset", nro: 4, alku: "Minkä tallin riveissä Kimi Räikkönen" },
  { slug: "jari-matti-latvala-rallisankari-tuurista", nro: 2, alku: "Missä pikku-Latvala" },
  { slug: "suomalaiset-rallin-mm-sarjassa-visa", nro: 1, alku: "Minkä merkin autolla Marcus Grönholm" },
];

export default async function KelikameraAla() {
  const { iso } = helsinginPaiva(), paiva = paivaNumero(iso);
  const [visat, yllatys] = await Promise.all([
    vuoroVisat(TIEVISAT, paiva).catch(() => []),
    tiesitkoNostot({ slug: "kelikamera", collection: null }, iso, TIEVISAT.map((v) => v.slug)).catch(() => []),
  ]);
  return (
    <VisaAla
      slug="kelikamera" mitta="kelikamera-tulos"
      asetus={{
        kuvapeli: KUVAPELIT[(paiva + 1) % KUVAPELIT.length], yllatys,
        toinen: paiva % 2 ? "kaksi-totta" : { jarjesta: "kaupungit-asukasluku", kysymys: "Laita kaupungit suurimmasta pienimpään" },
      }}
      aihe={{
        otsikko: "Tien päällä", visat,
        pino: (
          <>
            <Linkkikortti tunnus="Kuntaliitos" nimi="Reitti kunnasta kuntaan" href={KL_SIVU} kuva="/20/kuntaliitos/palapeli.webp" cta="Pelaa" entry="kelikamera-tulos:kuntaliitos" />
            <Linkkikortti tunnus="Päivän sää" nimi={SN_NIMI} href={SN_SIVU} kuva="/20/saaniekka/hero-800.webp" cta="Pelaa" entry="kelikamera-tulos:saaniekka" />
          </>
        ),
      }}
    />
  );
}
