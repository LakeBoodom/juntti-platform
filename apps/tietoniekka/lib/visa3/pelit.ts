// VISASIVU 3 — päivän Kumpi?-pari ja Järjestä-rivi teemasta. Kerran päivässä teemaa kohti (yhteinen välimuisti), koska
// sama pari näkyy monella sivulla. Siemen kulkee linkissä, joten eilinen välimuistisivukin avaa oman parinsa.
import { helsinginPaiva } from "@/lib/aika";
import { JP_CLUBS, JP_EURO } from "@/lib/jalkapallo";
import { JK_TEAMS } from "@/lib/jaakiekko";
import { haePaivanRivi } from "@/lib/jarjesta/kierros";
import { haePakka } from "@/lib/jarjesta/pakat";
import { nostoKysymys } from "@/lib/kumpi/sivu";
import { mikaTahansaTeema } from "@/lib/kumpi/teemat";
import { kerranPaivassa } from "@/lib/paivavalimuisti";
import type { Vaihtoehto3 } from "./tyypit";

const VARIT = new Map<string, [string, string]>([
  ...[...JP_CLUBS, ...JP_EURO].map((s): [string, [string, string]] => [s.name, [s.color, "#F4EFE1"]]),
  ...JK_TEAMS.map((s): [string, [string, string]] => [s.name, s.varit]),
]);

export type Kumpi3 = { teema: string; kysymys: string; href: string; vaihtoehdot: [Vaihtoehto3, Vaihtoehto3] };

/** Kortissa ja rivissä kysymyksen ja nimien pitää mahtua. */
const LAUSE_MAX = 60, NIMI_MAX = 24;

export const paivanKumpi = (slug: string, iso = helsinginPaiva().iso): Promise<Kumpi3 | null> =>
  kerranPaivassa(["visa3-kumpi-v1", slug, iso], async () => {
    const t = mikaTahansaTeema(slug);
    const n = t && (await nostoKysymys(t, iso, (q) => q.lause.length <= LAUSE_MAX && q.vaihtoehdot.every((v) => v.nimi.length <= NIMI_MAX)));
    if (!n) return null;
    const v = n.q.vaihtoehdot.map((x): Vaihtoehto3 => ({ nimi: x.nimi, kuva: x.kuva, varit: VARIT.get(x.nimi) ?? null }));
    const kaikilla = (k: "kuva" | "varit") => v.every((x) => x[k]);
    /* Kumpikin puoli samalla tavalla: pelipaidat, kuvat tai nimilaatat. */
    const puolet = v.map((x) => ({ nimi: x.nimi, varit: kaikilla("varit") ? x.varit : null, kuva: !kaikilla("varit") && kaikilla("kuva") ? x.kuva : null }));
    const polku = slug.startsWith("seura-") ? `/kumpi/seura/${slug.slice(6)}` : `/kumpi/${slug}`;
    return { teema: t.nimi, kysymys: n.q.lause, href: `${polku}?sarja=${n.siemen}`, vaihtoehdot: puolet as [Vaihtoehto3, Vaihtoehto3] };
  });

export const paivanPakka = (slug: string, iso = helsinginPaiva().iso): Promise<{ otsikko: string; href: string; kortit: string[] } | null> =>
  kerranPaivassa(["visa3-jarjesta-v1", slug, iso], async () => {
    const p = haePakka(slug);
    const rivi = p ? await haePaivanRivi(slug, iso) : [];
    if (!p || rivi.length < 4) return null;
    return { otsikko: p.otsikko, href: `/peli/jarjesta/${slug}?kohteet=${rivi.map((r) => r.id).join(",")}`, kortit: rivi.map((r) => r.name) };
  });
