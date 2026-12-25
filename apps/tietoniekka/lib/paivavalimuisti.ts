// Sama kysely kerran vuorokaudessa kaikille kävijöille. Virheestä tai tyhjästä palautuu null, eikä sitä jätetä välimuistiin.
import { unstable_cache } from "next/cache";

const VUOROKAUSI = 86_400;

export async function kerranPaivassa<T>(avain: string[], hae: () => Promise<T | null | undefined>): Promise<T | null> {
  try {
    return await unstable_cache(async () => {
      const t = await hae();
      if (t == null) throw new Error(`tyhjä ${avain.join(":")}`);
      return t;
    }, avain, { revalidate: VUOROKAUSI })();
  } catch {
    return null;
  }
}
