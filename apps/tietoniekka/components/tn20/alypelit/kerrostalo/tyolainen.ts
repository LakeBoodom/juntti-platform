// Arvonta taustasäikeessä: vaikean korttelin arvonta voi kestää hitaalla puhelimella yli 300 ms (raja, Heikki 22.12.2026).
import { teeLauta, type KerrostaloTaso } from "@/lib/alypelit/kerrostalo/peli";

self.onmessage = (e: MessageEvent<{ taso: KerrostaloTaso; siemen: number }>) => {
  (self as unknown as { postMessage: (x: unknown) => void }).postMessage(teeLauta(e.data.taso, e.data.siemen));
};
