// LASTEN VISAT — juhlan lasten visa etusivun juhlabannerin alle (Heikki 5.12.2026: Suomi-visa itsenäisyyspäiväksi).
//
// Avain = juhlan slug (lib/juhlat.ts). Rivi näkyy vain, kun juhlabanneri on countdown-tilassa tälle juhlalle
// (≤ 14 pv ennen juhlaa → juhlapäivän loppuun) ja visa on julkaistu; esikatselussa myös luonnos.
// Juhlan jälkeen banneri vaihtuu seuraavaan juhlaan, ja rivi poistuu ilman koodimuutosta.
export type LastenJuhlanosto = { visa: string; ika: "4-7" | "8-12" };

export const LASTEN_JUHLANOSTOT: Record<string, LastenJuhlanosto> = {
  itsenaisyyspaiva: { visa: "suomi-tietovisa-lapsille", ika: "8-12" },
};
