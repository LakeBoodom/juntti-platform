// KAHVITAUKO 1.1 — Helsingin päivä ja toimituksen rytmi. Päivä määräytyy aina Europe/Helsinki-ajassa.

/** Helsingin päivä YYYY-MM-DD (kesäaika ja vuodenvaihde Intl:n kautta). */
export function helsinginPvm(nyt: Date = new Date()): string {
  const o = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Helsinki", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(nyt);
  const g = (t: string) => o.find((x) => x.type === t)?.value ?? "";
  return `${g("year")}-${g("month")}-${g("day")}`;
}

/** Helsingin kellonaika HH:MM. */
export function helsinginKello(nyt: Date = new Date()): string {
  return new Intl.DateTimeFormat("fi-FI", { timeZone: "Europe/Helsinki", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(nyt).replace(".", ":");
}

/** Päivämäärän siirto (YYYY-MM-DD ± n päivää), UTC-keskipäivän kautta ettei kesäaika siirrä päivää. */
export function siirraPvm(pvm: string, n: number): string {
  const d = new Date(`${pvm}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export const PVM = /^\d{4}-\d{2}-\d{2}$/;
export const onPvm = (s: unknown): s is string => typeof s === "string" && PVM.test(s) && !Number.isNaN(Date.parse(`${s}T12:00:00Z`));

/** Pilotin rytmi Suomen ajassa (testiehdotus, 02-Toimitus.md). Ei iltapainosta. */
export const RYTMI = {
  /** Edellisenä iltana: varapainoksen varmistus (täydellinen hyväksytty painos huomiselle). */
  varmistus: "20:00",
  /** Ehdokkaiden haku. */
  haku: "05:00",
  /** Aineiston sulkeminen. */
  sulku: "06:00",
  /** Yksi painos ilmestyy (RLS: hyväksytty ja pvm <= tänään; ennen sitä edellinen päivä oikein päivättynä). */
  julkaisu: "06:15",
} as const;

/** Onko tämän päivän painos jo "ilmestynyt" (julkaisuaika ohitettu). Ennen sitä näytetään eilinen omalla päivämäärällään. */
export function painosIlmestynyt(nyt: Date = new Date()): boolean {
  return helsinginKello(nyt) >= RYTMI.julkaisu;
}
