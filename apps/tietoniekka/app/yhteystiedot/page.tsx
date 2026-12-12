import type { Metadata } from "next";
import Link from "next/link";
import { jakoMeta } from "@/lib/jakoMeta";
import { YHTEYS_EMAIL } from "@/lib/yhteystiedot";

// YHTEYSTIEDOT (Heikki 10.12.2026): yksi sähköpostiosoite kaikkeen (info@tietoniekka.fi, Google Workspace -alias).
// Kolme syytä ottaa yhteyttä: visaehdotus, virhe visassa, kaupallinen yhteistyö. Jokaisella oma mailto-linkki
// valmiilla aiherivillä, jotta viestit on helppo lajitella postilaatikossa. Sama ulkoasu kuin /tietosuoja.

const OTSIKKO = "Ota yhteyttä";
const KUVAUS =
  "Ehdota tietovisaa Tietoniekkaan, kerro virheestä visassa tai kysy kaupallisesta yhteistyöstä: info@tietoniekka.fi.";

export const metadata: Metadata = {
  title: OTSIKKO,
  description: KUVAUS,
  robots: { index: true, follow: true },
  alternates: { canonical: "/yhteystiedot" },
  ...jakoMeta({ title: OTSIKKO, description: KUVAUS, url: "/yhteystiedot", kuva: "/og/sivu/yhteystiedot" }),
};

const mailto = (aihe: string) => `mailto:${YHTEYS_EMAIL}?subject=${encodeURIComponent(aihe)}`;

export default function YhteystiedotPage() {
  return (
    <main
      style={{
        minHeight: "100vh",
        background: "var(--color-surface-dark, #0f1520)",
        color: "white",
        padding: "var(--space-xl, 40px) var(--space-md, 16px)",
      }}
    >
      <article
        style={{
          maxWidth: 760,
          margin: "0 auto",
          fontFamily: "var(--font-body, system-ui)",
          lineHeight: 1.65,
        }}
      >
        <Link
          href="/"
          style={{
            display: "inline-block",
            color: "rgba(255,255,255,0.6)",
            fontSize: 14,
            textDecoration: "none",
            padding: "12px 0",
            marginBottom: 12,
          }}
        >
          ← Etusivulle
        </Link>

        <h1
          style={{
            fontFamily: "var(--font-display, system-ui)",
            fontWeight: 900,
            fontSize: "clamp(36px, 7vw, 56px)",
            color: "var(--color-brand-gold, #E8A320)",
            textTransform: "uppercase",
            letterSpacing: "-0.01em",
            lineHeight: 1.05,
            marginBottom: 16,
          }}
        >
          {OTSIKKO}
        </h1>

        <p style={{ fontSize: 18, margin: "0 0 36px", color: "rgba(255,255,255,0.85)" }}>
          Tavoitat Tietoniekan sähköpostilla:{" "}
          <a href={`mailto:${YHTEYS_EMAIL}`} style={{ ...linkki, fontWeight: 700 }}>
            {YHTEYS_EMAIL}
          </a>
        </p>

        <Section title="Ehdota tietovisaa">
          <p>
            Onko mielessäsi aihe, josta pitäisi tehdä tietovisa? Tai onko sinulla valmis visa, jonka haluaisit
            Tietoniekkaan? Kerro aihe ja kenelle visa sopisi. Jos kysymykset ovat jo valmiina, lähetä ne mukana.
            Tarkistamme faktat ennen julkaisua.
          </p>
          <p>
            <a href={mailto("Visaehdotus")} style={linkki}>
              Lähetä visaehdotus →
            </a>
          </p>
        </Section>

        <Section title="Huomasitko virheen?">
          <p>
            Jos kysymyksessä, vastauksessa tai kuvassa on virhe, kerro visan nimi ja mikä kohta on väärin. Korjaamme
            virheet mahdollisimman nopeasti.
          </p>
          <p>
            <a href={mailto("Virhe visassa")} style={linkki}>
              Ilmoita virheestä →
            </a>
          </p>
        </Section>

        <Section title="Kaupallinen yhteistyö">
          <p>
            Teemme tietovisoja myös yrityksille, urheiluseuroille ja tapahtumiin, esimerkiksi oman visan seuran
            kannattajille, asiakastilaisuuteen tai kampanjaan. Kerro, mitä mietit, niin palaamme asiaan.
          </p>
          <p>
            <a href={mailto("Kaupallinen yhteistyö")} style={linkki}>
              Kysy yhteistyöstä →
            </a>
          </p>
        </Section>
        <Section title="Näin Tietoniekka tehdään">
          <p>
            Tietoniekka hyödyntää julkisia ja avoimia tietolähteitä, kuten Tilastokeskuksen, Wikipedian ja Wikimedia
            Commonsin aineistoja. Apuna käytetään myös tekoälyä, esimerkiksi kysymysten luonnostelussa ja faktojen
            tarkistamisessa. Ihminen valitsee aiheet, käy sisällöt läpi ja päättää jokaisesta julkaisusta.
          </p>
        </Section>
      </article>
    </main>
  );
}

const linkki: React.CSSProperties = {
  color: "var(--color-brand-gold, #E8A320)",
  display: "inline-block",
  padding: "10px 0",
};

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 36 }}>
      <h2
        style={{
          fontFamily: "var(--font-display, system-ui)",
          fontWeight: 800,
          fontSize: "clamp(20px, 3.5vw, 26px)",
          color: "white",
          textTransform: "uppercase",
          letterSpacing: "-0.01em",
          marginBottom: 12,
          marginTop: 0,
        }}
      >
        {title}
      </h2>
      <div style={{ color: "rgba(255,255,255,0.85)", fontSize: 16 }}>{children}</div>
    </section>
  );
}
