// OMAT TESTISELAIMET (Heikki 20.12.2026). Piilotettu sivu, jota ei linkitetä mistään: avataan jokaisella omalla laitteella
// ja selaimella kerran. Rekisteröi selaimen tunnisteen (tn_session_id) tauluun testiselaimet, jolloin sen pelit jäävät pois
// jatkuvuusraporteista myös taannehtivasti, ja asettaa tn_testi=1, jolloin uudet tapahtumat kirjataan testi = true.
// Suuri pelimäärä ei yksin ole peruste poistaa pelaajaa tilastoista.
import type { Metadata } from "next";
import Testiselain from "./Testiselain";

export const metadata: Metadata = {
  title: "Testiselain",
  robots: { index: false, follow: false },
};

export default function Page() {
  return (
    <main id="main" style={{ maxWidth: 430, margin: "0 auto", padding: "32px 20px 64px" }}>
      <h1 style={{ fontSize: 28, margin: "0 0 16px" }}>Testiselain</h1>
      <Testiselain />
    </main>
  );
}
