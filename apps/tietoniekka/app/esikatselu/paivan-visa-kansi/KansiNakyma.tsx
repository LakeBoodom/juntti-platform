"use client";
// Kannen esikatselu adminille: sama Kansi-komponentti kuin pelissä, napit eivät tee mitään.
import Kansi from "@/components/tn20/tanaan/Kansi";
import type { Kansi as KansiData } from "@/lib/tanaan/tyypit";

export default function KansiNakyma(props: { kansi: KansiData; pvLyhyt: string; juhla: string | null; julkaisija: string; luonnos: boolean }) {
  return (
    <div className="tv" data-iho="kerma">
      <Kansi {...props} arkisto={false} leima={null} onPelaa={() => {}} onVastaukset={() => {}} />
    </div>
  );
}
