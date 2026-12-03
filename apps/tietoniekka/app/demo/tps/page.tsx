// SEURADEMO · HC TPS — /demo/tps. Sisältö ja pelit: TpsDemo.tsx + sisalto.ts.
import type { Metadata } from "next";
import TpsDemo from "./TpsDemo";
import "./tps-demo.css";

export const metadata: Metadata = {
  title: { absolute: "TPS-pelit – demo" },
  description: "Tietoniekan demo HC TPS:lle: viikkovisa tulostauluineen ja kolme peliä.",
  robots: { index: false, follow: false },
  openGraph: { title: "TPS-pelit – demo", description: "Viikkovisa tulostauluineen ja kolme peliä." },
};

export default function Page() {
  return <TpsDemo />;
}
