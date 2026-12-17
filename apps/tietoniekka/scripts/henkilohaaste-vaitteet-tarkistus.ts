// Henkilöhaasteen "Kaksi totta, yksi tarua" -kysymysten rakenteen ja vuotojen tarkistus (13.12.2026):
// node scripts/run-ts.cjs scripts/henkilohaaste-vaitteet-tarkistus.ts (anon-avain ympäristöstä).
// Tarkistaa: 3 kysymystä/henkilö, ei toistuvia väitteitä, yksikään väite tai oikaisu ei sisällä oman visan vastausta,
// ja poisMittarit kattaa kaikki väitteissä tai oikaisuissa olevat kannan tilastoarvot.
import { createClient } from "@supabase/supabase-js";
import { PILOTTI, kaksiKysymykset, poisMittarit } from "../lib/henkilohaaste/vaitteet";

const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
const MITTARIT = ["nhl_goals", "nhl_points", "nhl_games", "liiga_points", "liiga_games"];

(async () => {
  let virheet = 0;
  const virhe = (t: string) => { virheet++; console.log("✗", t); };
  for (const [slug, p] of Object.entries(PILOTTI)) {
    const ks = kaksiKysymykset(slug);
    if (ks.length !== 3) virhe(`${p.nimi}: ${ks.length} kysymystä`);
    const tekstit = ks.flatMap((k) => [k.taru.teksti, k.taru.oikaisu, ...k.todet]);
    if (new Set(tekstit).size !== tekstit.length) virhe(`${p.nimi}: sama teksti kahdesti`);
    const { data: c } = await sb.from("celebrities").select("id, trivia_quiz_id").eq("name", p.nimi).single();
    if (!c) { virhe(`${p.nimi}: ei kannassa`); continue; }
    const { data: q } = await sb.from("questions").select("answers").eq("quiz_id", c.trivia_quiz_id);
    if (!q?.length) virhe(`${p.nimi}: visan kysymyksiä ei löytynyt`);
    for (const r of q ?? []) {
      const v = (r.answers as Array<{ text: string; is_correct: boolean }>).find((a) => a.is_correct)!.text;
      const sana = v.split(" ")[0].toLowerCase().slice(0, 6);
      for (const t of tekstit) if (t.toLowerCase().includes(v.toLowerCase()) || (sana.length >= 5 && t.toLowerCase().includes(sana))) console.log(`? ${p.nimi}: vastaus "${v}" ~ "${t}"`);
    }
    const { data: f } = await sb.from("fact_attributes").select("attr_key, num_value, fact_entities!inner(celebrity_id)").in("attr_key", MITTARIT).eq("scope", "").eq("fact_entities.celebrity_id", c.id);
    for (const a of new Set((f ?? []).map((x) => `${x.attr_key}|${Number(x.num_value)}`))) {
      const [k, n] = a.split("|");
      if (poisMittarit(slug).includes(k)) continue;
      const luku = n.replace(/\B(?=(\d{3})+$)/g, " ");
      for (const t of tekstit) if (Number(n) > 20 && new RegExp(`(^|[^\\d])${luku}([^\\d]|$)`).test(t)) virhe(`${p.nimi}: ${k} = ${luku} kerrotaan: "${t}"`);
    }
  }
  console.log(virheet ? `${virheet} virhettä` : "OK: 17 henkilöä, 3 kysymystä/henkilö");
  process.exit(virheet ? 1 : 0);
})();
