// KAHVITAUKO 1.1 — adminin tärkein näkymä (02-Toimitus.md, "Adminin tärkein näkymä"): 14 päivän valmius, huomisen
// varapainos, viimeisin ajo, ehdotusten erot lähteineen, lukitut kohdat, kulut, erähyväksyntä, korvausten esto ja
// uutisajon pysäytyskytkin. Sopimus: docs/KAHVITAUKO_TIETOMALLI.md.
import { supabaseFromCookies } from "@/lib/supabase-server";
import { Nav } from "@/components/nav";
import { haeKahvitauko } from "@/lib/kahvitauko";
import { KahvitaukoNakyma } from "./kahvitauko-nakyma";

export const dynamic = "force-dynamic";

export default async function KahvitaukoSivu({ searchParams }: { searchParams: Promise<{ alku?: string; ehdotukset?: string }> }) {
  const sp = await searchParams;
  const sb = await supabaseFromCookies();
  const { data: { user } } = await sb.auth.getUser();
  const data = await haeKahvitauko({ alku: sp.alku, ehdotusPvm: sp.ehdotukset });
  return (
    <>
      <Nav email={user?.email} />
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6">
        <KahvitaukoNakyma data={data} />
      </main>
    </>
  );
}
