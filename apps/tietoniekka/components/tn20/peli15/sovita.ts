// TIETONIEKKA 1.5 — otsikon sovitus (KORTTISÄÄNTÖ, CLAUDE.md). Sanat eivät katkea keskeltä (keep-all), joten fonttia
// pienennetään, kunnes pisin sana mahtuu palstaan. Mitataan sanat siinä muodossa kuin ne näkyvät (canvas, ei scrollWidth).
// Sama periaate kuin Tietovisan aiemmassa fitHeadingissa, yleistettynä kaikkien viiden pelin otsikoille.

let canvas: HTMLCanvasElement | null = null;

/** Elementin sisältöleveys ilman sisennystä. */
function sisalto(el: HTMLElement): number {
  const cs = getComputedStyle(el);
  return el.clientWidth - parseFloat(cs.paddingLeft || "0") - parseFloat(cs.paddingRight || "0");
}

/**
 * Pienentää otsikon fonttia CSS:n koosta alaspäin, kunnes pisin sana mahtuu lähimmän lohkovanhemman leveyteen.
 * Rivitys välilyönneistä ja yhdysmerkin jälkeen. min = alaraja pikseleinä.
 */
export function sovitaOtsikko(el: HTMLElement | null, min = 14): void {
  if (!el) return;
  el.style.fontSize = "";
  const cs = getComputedStyle(el);
  const perus = parseFloat(cs.fontSize);
  const teksti = (el.textContent ?? "").replace(/­|​/g, "");
  const sanat = teksti.split(/\s+|(?<=[-–])/).filter(Boolean);
  if (!sanat.length || !Number.isFinite(perus)) return;
  canvas ??= document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const isot = cs.textTransform === "uppercase";
  const vali = parseFloat(cs.letterSpacing) || 0;
  const leveys = (k: number) => {
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${k}px ${cs.fontFamily}`;
    return Math.max(...sanat.map((w) => ctx.measureText(isot ? w.toUpperCase() : w).width + vali * (k / perus) * w.length));
  };
  let lohko: HTMLElement | null = el;
  while (lohko && getComputedStyle(lohko).display.startsWith("inline")) lohko = lohko.parentElement;
  const tila = Math.min(sisalto(el) || Infinity, lohko && lohko !== el ? sisalto(lohko) : Infinity);
  if (!Number.isFinite(tila) || tila <= 0) return;
  let koko = perus;
  let suoja = 0;
  while (koko > min && leveys(koko) > tila * 0.97 && suoja++ < 60) koko = Math.max(min, Math.floor(koko * 0.95));
  if (koko !== perus) el.style.fontSize = `${koko}px`;
}
