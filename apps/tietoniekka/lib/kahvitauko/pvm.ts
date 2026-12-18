// KAHVITAUKO 1.1 — painoksen päiväys tekstinä (kansi, pelipalkki, jako). Puhdas moduuli: kelpaa palvelimelle ja selaimeen.
const VP = ["Sunnuntai", "Maanantai", "Tiistai", "Keskiviikko", "Torstai", "Perjantai", "Lauantai"];

/** "2026-12-18" → { lyhyt: "pe 18.12.", pitka: "Perjantai 18.12.2026", pv: "18.12." } */
export function paivays(pvm: string) {
  const [y, m, d] = pvm.split("-").map(Number);
  const vp = VP[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return { lyhyt: `${vp.slice(0, 2).toLowerCase()} ${d}.${m}.`, pitka: `${vp} ${d}.${m}.${y}`, pv: `${d}.${m}.`, viikonpaiva: vp };
}
