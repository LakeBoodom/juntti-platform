// Upotetun visan kuva kokoelmakortista (sama kuva ja rajaus kuin visan omassa kortissa). Erillään data.ts:stä, koska
// selainosa (RunkoUpotus) käyttää samaa, eikä palvelimen datakerros saa päätyä selaimeen.
import type { VisaKortti } from "@/lib/luonto2/tyypit";

export function kohteenKuva(v: { kuva: string | null; kuvaPos?: string }): Pick<VisaKortti, "kuva" | "rajaus"> {
  const r = { suhde: "16 / 10", pos: v.kuvaPos ?? "50% 45%" };
  return { kuva: v.kuva, rajaus: { kapea: r, levea: r } };
}
