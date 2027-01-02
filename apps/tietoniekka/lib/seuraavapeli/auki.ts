"use client";
// Tuloksessa auki olevan pelin muoto: Kokeile heti -rivi jättää sen pois, ettei sama peli ole sivulla kahdesti.
import { useSyncExternalStore } from "react";

let auki: string | null = null;
const kuuntelijat = new Set<() => void>();
export function asetaAuki(muoto: string | null) {
  if (auki === muoto) return;
  auki = muoto;
  kuuntelijat.forEach((k) => k());
}
const tilaa = (k: () => void) => { kuuntelijat.add(k); return () => { kuuntelijat.delete(k); }; };
export const useAukiOleva = () => useSyncExternalStore(tilaa, () => auki, () => null);
