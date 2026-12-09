// Päivän visa -adminin välilehdet: nykyinen kalenteri (Lista/Viikko) ja Päivän visa 2.0 (Päivä/Kuukausi).
import Link from "next/link";

export function V2Valilehdet({ aktiivinen, pvm }: { aktiivinen: "kalenteri" | "paiva" | "kuukausi"; pvm: string }) {
  const tab = (on: boolean) =>
    `rounded-md px-3 py-1.5 text-sm ${on ? "bg-foreground text-background" : "border hover:bg-muted"}`;
  return (
    <nav aria-label="Näkymä" className="flex flex-wrap gap-2">
      <Link href="/paivan-visa" className={tab(aktiivinen === "kalenteri")}>Kalenteri</Link>
      <Link href={`/paivan-visa/paiva/${pvm}`} className={tab(aktiivinen === "paiva")}>Päivä</Link>
      <Link href={`/paivan-visa/kuukausi?kk=${pvm.slice(0, 7)}`} className={tab(aktiivinen === "kuukausi")}>Kuukausi</Link>
    </nav>
  );
}
