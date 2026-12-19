// PÄIVÄN VISA 2.0 — päivänäkymä (toteutusbrief 9.12.2026, vaihe 1; CD AdminPaiva).
// Seitsemän paikkaa, sivupalkissa kansi ja automaattiset tarkistukset. Hyväksy päivä julkaisee päivän
// (kanta hylkää, jos jokin paikka ei ole tarkistettu tai rajat ylittyvät).
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { supabaseFromCookies } from "@/lib/supabase-server";
import { Nav } from "@/components/nav";
import { getCurrentSite } from "@/lib/sites";
import { helsinkiTanaan, lisaaPaivia } from "@/lib/paivan-visa";
import { haePaivaNakyma, kansiUrl, lahdeTeksti, paivaTeksti } from "@/lib/paivan-visa-2";
import { V2Valilehdet } from "../../v2-valilehdet";
import { PaivaNakyma } from "./paiva-nakyma";

export const dynamic = "force-dynamic";

export default async function PaivaV2Sivu({ params }: { params: Promise<{ pvm: string }> }) {
  const { pvm } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(pvm)) notFound();
  const sb = await supabaseFromCookies();
  const { data: { user } } = await sb.auth.getUser();
  const site = await getCurrentSite();
  const data = await haePaivaNakyma(pvm, site.id);
  const tanaan = helsinkiTanaan();
  const lahteet = Object.fromEntries(data.kysymykset.map((k) => [k.nro, lahdeTeksti(k, data.visat)]));
  const nuoli = "inline-flex h-9 w-9 items-center justify-center rounded-md border hover:bg-muted";

  return (
    <>
      <Nav email={user?.email} />
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6">
        <V2Valilehdet aktiivinen="paiva" pvm={pvm} />
        <div className="flex items-center gap-2">
          <Link href={`/paivan-visa/paiva/${lisaaPaivia(pvm, -1)}`} className={nuoli} aria-label="Edellinen päivä"><ChevronLeft className="h-4 w-4" /></Link>
          <h1 className="text-2xl font-semibold">
            {paivaTeksti(pvm).pitka}
            {pvm === tanaan && <span className="ml-2 text-base font-medium text-amber-600">tänään</span>}
          </h1>
          <Link href={`/paivan-visa/paiva/${lisaaPaivia(pvm, 1)}`} className={nuoli} aria-label="Seuraava päivä"><ChevronRight className="h-4 w-4" /></Link>
          {pvm !== tanaan && <Link href={`/paivan-visa/paiva/${tanaan}`} className="ml-2 text-sm text-muted-foreground hover:underline">Tänään</Link>}
        </div>
        <PaivaNakyma key={pvm} data={data} lahteet={lahteet} kansiUrl={data.paiva?.kansi ? kansiUrl(pvm) : null} />
      </main>
    </>
  );
}
