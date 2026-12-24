// Tähdet ja legendat: pelikertojen kirjaus sivuston yhteiseen tauluun (pelimuoto_pelit, lib/pelimuotoPelit.ts).
// Esikatselu EI kirjaa mitään tuotantokantaan (ALOITA/TESTIT: esikatselu ei saa sotkea tuotantotilastoja) —
// kirjaus vain, kun NEXT_PUBLIC_VERCEL_ENV === "production". Uudet pelimuodot (kuka_olen, kuka_kuvassa,
// tahtivisa, kumpi_syntyi) lisätty CHECK-rajoitteeseen: supabase/migrations/20261220_tahdet_pelimuodot.sql (ajettu 20.12.2026).
// Kaksi totta, yksi tarua käyttää olemassa olevaa arvoa kaksi_totta.
import { kirjaaPelimuotoPeli, type PelimuotoPeli } from "@/lib/pelimuotoPelit";
import { kirjaaValmis } from "@/lib/pelimittaus";
import { seurantaKentat } from "@/lib/seuranta";

export type TahtiPeli = "kuka_olen" | "kuka_kuvassa" | "tahtivisa" | "kumpi_syntyi" | "kaksi_totta";

export const tuotannossa = () => process.env.NEXT_PUBLIC_VERCEL_ENV === "production";

export function kirjaaTahtipeli(r: { peli: TahtiPeli; avain: string; oikein: number; yhteensa: number; pisteet?: number | null; taso?: string | null }) {
  if (!tuotannossa()) {
    if (process.env.NODE_ENV !== "production") console.debug("[tahdet] kirjaus ohitettu (esikatselu)", r);
    // Yhtenäinen mittaus kirjataan esikatselussakin (testi = true), jotta mittauksen voi tarkistaa ennen julkaisua.
    kirjaaValmis(r.peli, `tahdet:${r.avain}`, { oikein: r.oikein, yhteensa: r.yhteensa, ...seurantaKentat() });
    return;
  }
  void kirjaaPelimuotoPeli({
    pelimuoto: r.peli as PelimuotoPeli,
    avain: `tahdet:${r.avain}`,
    taso: r.taso ?? null,
    oikein: r.oikein,
    yhteensa: r.yhteensa,
    pisteet: r.pisteet ?? null,
  });
}
