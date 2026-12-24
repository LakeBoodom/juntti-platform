// V4 TUNNUSOSA asetuksesta (runko §3): kokoelman asetus nimeää tunnusosan (signature), runko piirtää sen.
// Sijoitusnauha (Euroviisut, vaihe 2).
import type { RunkoData } from "@/lib/kokoelmat/data";
import Sijoitusnauha from "./Sijoitusnauha";

export default function Tunnusosa({ d }: { d: RunkoData }) {
  switch (d.k.signature) {
    case "sijoitusnauha":
      return <Sijoitusnauha />;
    default:
      return null;
  }
}
