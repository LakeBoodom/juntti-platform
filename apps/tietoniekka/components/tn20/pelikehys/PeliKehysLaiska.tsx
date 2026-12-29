// Pelikehys GameClientille: sama kuin PeliKehys, mutta otsikkofontti ladataan vasta, kun kehys näkyy (runkoFonttiLaiska.ts).
import "@/app/(tn20)/pelikehys.css";
import type { ComponentProps } from "react";
import { runkoCondLaiska } from "@/components/tn20/runko/runkoFonttiLaiska";
import type PeliKehys from "./PeliKehys";

export default function PeliKehysLaiska({ iho = "tumma", children, className, style }: ComponentProps<typeof PeliKehys>) {
  return (
    <div className={[`pk ${runkoCondLaiska.variable}`, className].filter(Boolean).join(" ")} data-iho={iho} style={style}>
      {children}
    </div>
  );
}
