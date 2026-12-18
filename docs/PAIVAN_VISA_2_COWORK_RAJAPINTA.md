# Päivän visa 2.0: Coworkin kirjoitusrajapinta (vaihe 1, 9.12.2026)

Cowork kirjoittaa päivät luonnoksina suoraan Supabaseen (projekti `pkfsdzqwfxqczirjddue`). Heikki tarkistaa ja
hyväksyy päivät adminissa (Päivän visa → Päivä / Kuukausi). **Cowork ei koskaan aseta päivää julkaistuksi eikä
kysymystä tarkistetuksi.**

Kanta tarkistaa merkkirajat jokaisessa tallennuksessa ja hylkää liian pitkät tekstit suomenkielisellä virheellä
(esim. `Päivän visa 2026-12-09 kysymys 6: juonto on 82 merkkiä (enintään 80)`). Lyhennä ja yritä uudelleen.

## Taulut

### `paivan_visa_paivat` (yksi rivi per päivä)

| Sarake | Arvo |
|---|---|
| `pvm` | päivä, `2026-12-09` (avain) |
| `tila` | aina `luonnos` (vain admin asettaa `julkaistu`) |
| `juhla` | esim. `Itsenäisyyspäivä`, enintään 40 merkkiä, muuten `null` |
| `kansi` | kannen tiedot, ks. alla |
| `loppi` | loppusanat: 4–6 riviä, kukin enintään 48 merkkiä, tai tyhjä taulukko |

### `paivan_visa_kysymykset` (seitsemän riviä per päivä, `nro` 1–7)

| Sarake | Arvo |
|---|---|
| `pvm`, `nro` | päivä ja paikka 1–7 (yhdessä avain) |
| `paikka` | `ajankohtaista`, `paivan_visa`, `synttarit`, `tana_paivana` tai `pelimuoto` (vain nro 7, aina) |
| `lahde_tyyppi` | `viikkoajo`, `kuukausiajo`, `kalenteri`, `synttarit`, `wikipedia`, `breaking` tai `kasin` |
| `tila` | `luonnos` (tai `tyhja`, jos paikka jää auki). **Ei koskaan `tarkistettu`.** |
| `aihe` | henkilö tai aihe yhdellä nimellä (`Judi Dench`, `Nobel`), enintään 60. Admin varoittaa, jos sama aihe oli edellisen 7 päivän aikana. |
| `juonto` | enintään 80 merkkiä, pisin sana enintään 22 |
| `kysymys` | enintään 140 merkkiä |
| `vaihtoehdot` | tasan 4 eri tekstiä, kukin enintään 60 (ei pelimuodolle) |
| `oikea` | oikean vaihtoehdon indeksi 0–3 |
| `selitys` | enintään 400 merkkiä |
| `lahde_nimi`, `lahde_url` | lähde (enintään 40) ja sen osoite (`https://…`) |
| `quiz_id`, `question_id` | kun kysymys on olemassa olevasta visasta. **Päivän visa -paikalla `question_id` on pakollinen**: kysymys piilotetaan sinä päivänä jatkovisasta. |
| `jatko` | `{"teksti": "Pelaa Real Madrid -visa", "quiz_id": "<uuid>"}` tai `{"teksti": "…", "url": "/kokoelma/…"}`; teksti enintään 40 |
| `kuva`, `kuva_alt`, `kuva_oikeus` | kuvan osoite, alt-teksti (pakollinen kuvalle, ≤ 120) ja käyttöoikeus (`CC BY-SA 4.0, Tekijä / Wikimedia Commons`, ≤ 160). Vain CC0, PD, CC BY tai CC BY-SA. |
| `peli` | vain nro 7, ks. alla |

Älä kirjoita sarakkeisiin `versio`, `created_at` tai `updated_at`: kanta hoitaa ne.

## Pelimuoto (nro 7)

`vaihtoehdot` ja `oikea` jäävät tyhjiksi; tiedot ovat `peli`-kentässä.

**Kumpi?** `kysymys` enintään 140 merkkiä.
```json
{"muoto": "kumpi", "a": {"teksti": "Judi Dench", "arvo": "1934"}, "b": {"teksti": "John Malkovich", "arvo": "1953"}, "oikea": 0}
```
Teksti enintään 30, arvo enintään 20, `oikea` 0 (a) tai 1 (b).

**Järjestä** `kysymys` on sääntö (enintään 80), esim. `Järjestä presidentit virkaanastumisen mukaan, vanhin ensin`.
```json
{"muoto": "jarjesta", "kohteet": [{"teksti": "Ståhlberg", "arvo": "1919", "sija": 1}, …]}
```
Tasan 4 kohdetta, sijat 1–4, eikä taulukko saa olla valmiiksi oikeassa järjestyksessä. Piste vain täysin oikeasta.

## Kansi (`kansi`)

```json
{
  "malli": "taysi",
  "paajuttu": {"karki": "Kärkirivi", "rivit": ["RIVI", "TOINEN"], "tarra": "Lyhyt", "kuva": null, "kuva_alt": null, "kuva_oikeus": null},
  "nauha": {"a": "Lihava alku", "b": "ja jatko"},
  "laatat": [{"otsikko": "Laatta", "alarivi": "Alarivi", "koukku": "Koukku", "kuva": null, "kuva_alt": null, "kuva_oikeus": null}],
  "myos": null
}
```

- `malli`: `taysi` (pääjuttu, nauha ja 2 laattaa), `kaksi` (pääjuttu ja 1 laatta) tai `yksi` (pääjuttu ja Myös tänään).
- Kärkirivi enintään 48. Pääotsikossa 2–3 riviä, kukin enintään 12. Tarra enintään 24, pisin sana enintään 14.
- Nauha: lihava osa enintään 32, jatko enintään 48.
- Laattoja enintään 2. Otsikko enintään 28 (pisin sana 12), alarivi enintään 56, koukku enintään 20 (pisin sana 11).
- Myös tänään: 3–5 riviä, kukin enintään 32.
- Kuvalla on aina `kuva_alt` ja `kuva_oikeus`.

## Vastausvuodot

Admin vertaa jokaisen oikean vastauksen kanteen, juontoihin, kysymysteksteihin, toisten kysymysten vaihtoehtoihin
ja aiempien kysymysten selityksiin. Vertailu sallii taivutuksen (`Lontoo` ↔ `Lontoossa`). Kirjoita niin, ettei
yhtään vastausta näy muualla päivässä.

## Esimerkki

```sql
insert into paivan_visa_paivat (pvm, tila, kansi, loppi) values ('2026-12-14', 'luonnos', '{…}'::jsonb, '{}');
insert into paivan_visa_kysymykset (pvm, nro, paikka, lahde_tyyppi, tila, aihe, juonto, kysymys, vaihtoehdot, oikea, selitys, lahde_nimi, lahde_url, jatko)
values ('2026-12-14', 1, 'ajankohtaista', 'viikkoajo', 'luonnos', 'Nobel', 'Tukholmassa jaetaan tänään…', 'Kuka…?',
        array['A','B','C','D'], 2, 'Selitys…', 'Yle', 'https://yle.fi/…', '{"teksti": "Pelaa Nobel-visa", "quiz_id": "…"}');
```

Olemassa olevan päivän päivitys: `update … where pvm = '…' and nro = …`. Hyväksyttyä päivää ei voi muuttaa
(kanta hylkää). Jos hyväksytyssä päivässä on virhe, pyydä Heikkiä perumaan hyväksyntä.
