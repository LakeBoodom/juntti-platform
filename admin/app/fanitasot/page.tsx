import { getSupabaseAdmin } from "@juntti/db";
import { supabaseFromCookies } from "@/lib/supabase-server";
import { getCurrentSite } from "@/lib/sites";
import { Nav } from "@/components/nav";
import { KUTSUJA_PAIVASSA, haeEhdotukset, kutsujaTanaan, tekoalyPaalla, viimeisetKutsut } from "@/lib/fanitasot";
import { EhdotusRivi, Kytkin, LuoEhdotuksia } from "./client";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Fanitasojen hyväksyntäjono. Tekoäly ehdottaa (jos kytkin on päällä), ylläpitäjä
// hyväksyy; vasta hyväksyntä kirjoittaa tasot visaan (quizzes.fanitasot).

export default async function FanitasotPage() {
  const sb = await supabaseFromCookies();
  const { data: { user } } = await sb.auth.getUser();
  const site = await getCurrentSite();
  const admin = getSupabaseAdmin();
  const [paalla, ehdotukset, kutsut, tanaan, { count: puuttuu }] = await Promise.all([
    tekoalyPaalla(site.id),
    haeEhdotukset(site.id),
    viimeisetKutsut(site.id, 20),
    kutsujaTanaan(site.id),
    admin.from("quizzes").select("id", { count: "exact", head: true }).eq("site_id", site.id).eq("status", "published").is("fanitasot" as never, null),
  ]);
  const ids = [...new Set([...ehdotukset.map((e) => e.quizId), ...kutsut.map((k) => k.quizId).filter(Boolean) as string[]])];
  const { data: visat } = ids.length
    ? await admin.from("quizzes").select("id, title, display_title, fanitasot").in("id", ids)
    : { data: [] };
  const visa = new Map(((visat ?? []) as unknown as Array<{ id: string; title: string; display_title: string | null; fanitasot: unknown }>).map((v) => [v.id, v]));
  const nimi = (id: string | null) => (id ? (visa.get(id)?.display_title ?? visa.get(id)?.title ?? id) : "–");
  const aika = (iso: string) => new Date(iso).toLocaleString("fi-FI", { timeZone: "Europe/Helsinki", dateStyle: "short", timeStyle: "short" });
  const tokenit = kutsut.reduce((s, k) => s + (k.inputTokens ?? 0) + (k.outputTokens ?? 0), 0);

  return (
    <div>
      <Nav email={user?.email} />
      <main className="mx-auto max-w-5xl space-y-8 px-4 py-8">
        <header className="space-y-2">
          <h1 className="text-2xl font-semibold">Fanitasot</h1>
          <p className="text-sm text-muted-foreground">
            Visan viisi tulostasoa. Tekoäly vain ehdottaa: tasot tallentuvat visaan vasta, kun hyväksyt ne.
          </p>
        </header>

        <section className="space-y-3 rounded-lg border p-4">
          <Kytkin paalla={paalla} />
          <div className="text-sm text-muted-foreground">
            Julkaistuja visoja ilman tasoja: {puuttuu ?? 0} · Tekoälykutsuja viim. 24 h: {tanaan}/{KUTSUJA_PAIVASSA}
          </div>
          <LuoEhdotuksia paalla={paalla} />
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Odottavat ehdotukset ({ehdotukset.length})</h2>
          {ehdotukset.length === 0 && <p className="text-sm text-muted-foreground">Ei odottavia ehdotuksia.</p>}
          {ehdotukset.map((e) => {
            const nyk = visa.get(e.quizId)?.fanitasot;
            return (
              <EhdotusRivi
                key={e.quizId}
                quizId={e.quizId}
                nimi={nimi(e.quizId)}
                tasot={e.tasot}
                nykyiset={Array.isArray(nyk) ? (nyk as string[]) : null}
                luotu={aika(e.luotu)}
              />
            );
          })}
        </section>

        <section className="space-y-2">
          <h2 className="text-lg font-semibold">Viimeisimmät tekoälykutsut</h2>
          <p className="text-sm text-muted-foreground">20 viimeisintä yhteensä {tokenit.toLocaleString("fi-FI")} tokenia.</p>
          {kutsut.length === 0 ? (
            <p className="text-sm text-muted-foreground">Ei kutsuja.</p>
          ) : (
            <table className="w-full text-left text-xs">
              <thead className="text-muted-foreground">
                <tr><th className="py-1">Aika</th><th>Visa</th><th>Malli</th><th>Tokenit (sisään/ulos)</th><th>Tulos</th></tr>
              </thead>
              <tbody>
                {kutsut.map((k, i) => (
                  <tr key={i} className="border-t">
                    <td className="py-1 pr-2">{aika(k.luotu)}</td>
                    <td className="pr-2">{nimi(k.quizId)}</td>
                    <td className="pr-2">{k.malli}</td>
                    <td className="pr-2">{k.inputTokens ?? "–"} / {k.outputTokens ?? "–"}</td>
                    <td className={k.ok ? "text-green-700" : "text-red-700"}>{k.ok ? "ehdotus" : (k.virhe ?? "virhe").slice(0, 80)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  );
}
