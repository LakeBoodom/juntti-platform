"use client";

import { useEffect, useState } from "react";

type Tila = "lataa" | "ei" | "on" | "tallentaa" | "virhe";

function istunto(): string {
  let id = localStorage.getItem("tn_session_id");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("tn_session_id", id);
  }
  return id;
}

export default function Testiselain() {
  const [tila, setTila] = useState<Tila>("lataa");
  const [nimi, setNimi] = useState("");
  const [tunniste, setTunniste] = useState("");

  useEffect(() => {
    try {
      setTunniste(istunto());
      setTila(localStorage.getItem("tn_testi") === "1" ? "on" : "ei");
    } catch {
      setTila("virhe");
    }
  }, []);

  async function merkitse() {
    setTila("tallentaa");
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    try {
      const id = istunto();
      const r = await fetch(`${url}/rest/v1/testiselaimet`, {
        method: "POST",
        headers: { "Content-Type": "application/json", apikey: key!, Authorization: `Bearer ${key}`, Prefer: "return=minimal" },
        body: JSON.stringify({ session_id: id, nimi: nimi.trim().slice(0, 40) || null }),
      });
      // 409 = tämä selain on jo rekisterissä.
      if (!r.ok && r.status !== 409) throw new Error(String(r.status));
      localStorage.setItem("tn_testi", "1");
      setTila("on");
    } catch {
      setTila("virhe");
    }
  }

  if (tila === "lataa") return null;
  return (
    <div style={{ display: "grid", gap: 16, fontSize: 16, lineHeight: 1.5 }}>
      {tila === "on" ? (
        <p role="status">Tämä selain on merkitty testiselaimeksi. Sen pelit eivät näy tilastoissa.</p>
      ) : (
        <>
          <p>Merkitse tämä selain omaksi testiselaimeksi. Sen pelit jäävät pois tilastoista, myös jo pelatut.</p>
          <label style={{ display: "grid", gap: 6 }}>
            Laite
            <input
              value={nimi}
              onChange={(e) => setNimi(e.target.value)}
              maxLength={40}
              placeholder="esim. iPhone Safari"
              style={{ minHeight: 44, padding: "0 12px", fontSize: 16, borderRadius: 10, border: "1px solid currentColor" }}
            />
          </label>
          <button type="button" className="tn-cta-lime" onClick={merkitse} disabled={tila === "tallentaa"}>
            {tila === "tallentaa" ? "Tallennetaan…" : "Merkitse testiselaimeksi"}
          </button>
          {tila === "virhe" && <p role="alert">Tallennus ei onnistunut. Yritä uudelleen.</p>}
        </>
      )}
      <p style={{ fontSize: 13, opacity: 0.7, wordBreak: "break-all" }}>Selaimen tunniste: {tunniste}</p>
    </div>
  );
}
