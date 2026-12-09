// PÄIVÄN VISA 2.0 — kuukausinäkymä (toteutusbrief 9.12.2026, vaihe 1; CD AdminKuukausi).
// Jokaisella päivällä seitsemän ruutua (julkaistu / tarkistettu / luonnos / tyhjä) ja kannen pääotsikko.
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { supabaseFromCookies } from "@/lib/supabase-server";
import { Nav } from "@/components/nav";
import { helsinkiTanaan } from "@/lib/paivan-visa";
import { haeKuukausi } from "@/lib/paivan-visa-2";
import { V2Valilehdet } from "../v2-valilehdet";

export const dynamic = "force-dynamic";

const KUUT = ["Tammikuu", "Helmikuu", "Maaliskuu", "Huhtikuu", "Toukokuu", "Kesäkuu", "Heinäkuu", "Elokuu", "Syyskuu", "Lokakuu", "Marraskuu", "Joulukuu"];
const VP = ["Ma", "Ti", "Ke", "To", "Pe", "La", "Su"];
const RUUTU = { julkaistu: "bg-sky-600", tarkistettu: "bg-emerald-500", luonnos: "bg-amber-400", tyhja: "bg-zinc-200" } as const;
const NIMI = { julkaistu: "julkaistu", tarkistettu: "tarkistettu", luonnos: "luonnos", tyhja: "tyhjä" } as const;

export default async function KuukausiSivu({ searchParams }: { searchParams: Promise<{ kk?: string }> }) {
  const sp = await searchParams;
  const tanaan = helsinkiTanaan();
  const kk = sp.kk && /^\d{4}-\d{2}$/.test(sp.kk) ? sp.kk : tanaan.slice(0, 7);
  const [vuosi, kuu] = kk.split("-").map(Number);
  const sb = await supabaseFromCookies();
  const { data: { user } } = await sb.auth.getUser();
  const paivat = await haeKuukausi(vuosi, kuu);
  const siirto = (n: number) => {
    const d = new Date(Date.UTC(vuosi, kuu - 1 + n, 1));
    return d.toISOString().slice(0, 7);
  };
  const alkuTyhjat = (new Date(`${kk}-01T12:00:00Z`).getUTCDay() + 6) % 7;
  const nuoli = "inline-flex h-9 w-9 items-center justify-center rounded-md border hover:bg-muted";
  const valmiita = paivat.filter((p) => p.tila === "julkaistu").length;

  return (
    <>
      <Nav email={user?.email} />
      <main className="mx-auto max-w-7xl space-y-5 px-4 py-6">
        <V2Valilehdet aktiivinen="kuukausi" pvm={kk === tanaan.slice(0, 7) ? tanaan : `${kk}-01`} />
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`?kk=${siirto(-1)}`} className={nuoli} aria-label="Edellinen kuukausi"><ChevronLeft className="h-4 w-4" /></Link>
          <h1 className="text-2xl font-semibold">{KUUT[kuu - 1]} {vuosi}</h1>
          <Link href={`?kk=${siirto(1)}`} className={nuoli} aria-label="Seuraava kuukausi"><ChevronRight className="h-4 w-4" /></Link>
          <span className="ml-2 rounded-full border px-2.5 py-0.5 text-xs">{valmiita}/{paivat.length} päivää hyväksytty</span>
          <div className="ml-auto flex flex-wrap gap-3 text-xs">
            {(Object.keys(RUUTU) as Array<keyof typeof RUUTU>).map((t) => (
              <span key={t} className="inline-flex items-center gap-1.5"><i className={`h-2.5 w-2.5 rounded-sm ${RUUTU[t]}`} />{NIMI[t][0].toUpperCase() + NIMI[t].slice(1)}</span>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-7 gap-1.5">
          {VP.map((v) => <div key={v} className="px-1 text-xs font-medium text-muted-foreground">{v}</div>)}
          {Array.from({ length: alkuTyhjat }, (_, i) => <div key={`t${i}`} />)}
          {paivat.map((p) => {
            const paiva = Number(p.pvm.slice(8));
            const tarkistettu = p.ruudut.filter((r) => r === "tarkistettu" || r === "julkaistu").length;
            return (
              <Link key={p.pvm} href={`/paivan-visa/paiva/${p.pvm}`}
                aria-label={`${paiva}.${kuu}.: ${p.tila === "julkaistu" ? "hyväksytty" : p.tila ? `${tarkistettu}/7 tarkistettu` : "ei luotu"}`}
                className={`flex min-h-[104px] flex-col gap-1.5 rounded-md border p-2 hover:bg-muted/50 ${p.pvm === tanaan ? "border-amber-400 ring-1 ring-amber-300" : ""} ${p.tila ? "" : "bg-muted/20"}`}>
                <div className="flex items-baseline justify-between text-sm font-semibold">
                  {paiva}
                  {p.tila && <span className="text-[11px] font-normal text-muted-foreground">{p.tila === "julkaistu" ? "✓" : `${tarkistettu}/7`}</span>}
                </div>
                {p.tila && (
                  <div className="flex gap-0.5" aria-hidden="true">
                    {p.ruudut.map((r, i) => <i key={i} title={`${i + 1}: ${NIMI[r]}`} className={`h-2.5 flex-1 rounded-sm ${RUUTU[r]}`} />)}
                  </div>
                )}
                {p.otsikko && <span className="line-clamp-3 text-xs leading-snug">{p.otsikko}</span>}
              </Link>
            );
          })}
        </div>
      </main>
    </>
  );
}
