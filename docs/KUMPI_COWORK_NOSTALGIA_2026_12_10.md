# Cowork-brief: lisää aineistoa Kumpi? Nostalgiaan (10.12.2026)

**Tausta.** Nostalgia-kokoelma julkaistiin 10.12.2026. Sen Kumpi?-pelissä kysytään, kumpi tuli ensin: kaksi kotimaista
tv-ohjelmaa, kaksi suomalaista elokuvaa, kaksi Suomen euroviisuedustajaa tai kaksi tapahtumaa vuosilta 1960–2005.

Pois rajausten jälkeen pelattavaa on noin 117 kohdetta (21 tv-ohjelmaa, 18 elokuvaa, 35 euroviisuedustajaa ja
43 tapahtumaa). Tapahtumista suurin osa on maailmanpolitiikkaa, kuten Kioton sopimus tai Windows 3.0, eikä suomalaista
nostalgiaa. Sama kohde alkaa toistua jo muutaman kierroksen jälkeen.

**Tavoite:** 150–200 uutta kohdetta, jotka 30–60-vuotias suomalainen muistaa omasta arjestaan. Jokaiselle tarvitaan yksi
yksiselitteinen vuosiluku lähteineen.

Supabase `pkfsdzqwfxqczirjddue`, taulut `fact_entities` ja `fact_attributes`.

## 1. Mitä haetaan

| Ryhmä | Määrä | Laji (`kind`) | Esimerkkejä aiheista (vuodet tarkistettava) |
|---|---|---|---|
| Kotimaiset tv-ohjelmat: lasten ohjelmat, visailut, viihde, ajankohtaisohjelmat | 40–50 | `tv_series` | Pikku Kakkosen ohjelmat, Ruutu-uutiset, Tuttu juttu -show, Ihmemaa Oz |
| Tuotteet ja herkut kauppoihin | 30–40 | `event` | uusi karkki, limsa tai jäätelö markkinoille, kotimaiset merkkituotteet |
| Kodin laitteet, lelut ja pelit Suomessa | 25–30 | `event` | ensimmäiset kotitietokoneet, pelikonsolit, matkapuhelinmallit, videonauhurit |
| Arjen ilmiöt ja palvelut | 30–40 | `event` | Teksti-TV, ensimmäinen pikaruokaravintola, pankkiautomaatit, kauppakeskukset, paikallisradiot |
| Kotimaiset hitit ja musiikki-ilmiöt | 15–25 | `event` | levyn julkaisu, festivaalin ensimmäinen kerta, kotimainen listaykkönen |
| Yhteiset urheilu- ja juhlahetket | 10–15 | `event` | hetket, jotka koko kansa katsoi televisiosta |

Vuosikymmenet tasaisesti, koska peli vertaa kohteita, joiden väli on 2–30 vuotta:
- 1960-luku ≥ 20
- 1970-luku ≥ 35
- 1980-luku ≥ 40
- 1990-luku ≥ 40
- 2000–2005 ≥ 15

## 2. Nimen säännöt (kortti mahtuu puhelimeen)

- **Tapahtuma** on lause menneessä aikamuodossa, koska kysymys on "Kumpi tapahtui aiemmin?". Esimerkiksi
  "Suomen ensimmäinen McDonald's avattiin" tai "Teksti-TV aloitti Ylellä".
- **Tv-ohjelma** on pelkkä ohjelman nimi, koska kysymys on "Kumpi alkoi televisiossa aiemmin?".
- Enintään 45 merkkiä. Yksikään sana ei saa olla yli 18 merkkiä, koska pidempää peli ei näytä.
- Nimi ei saa paljastaa vuotta. Siinä ei saa olla vuosilukua, vuosikymmentä ("80-luvun") eikä järjestysnumeroa, joka
  kertoo järjestyksen.
- Jos asia on tullut maailmalle ennen Suomea, nimeen merkitään, että kyse on Suomesta ("… tuli Suomen kauppoihin").
- Ulkomaisia nimiä ei käännetä, ellei suomennos ole yleisesti käytössä.

## 3. Vuoden säännöt

- Yksi vuosi, josta lähteet ovat samaa mieltä. Tuotteelle se on vuosi, jolloin tuote tuli Suomen kauppoihin, ja
  tv-ohjelmalle ensimmäisen jakson esitysvuosi Suomessa.
- Kaksi lähdettä tai yksi ensisijainen lähde, kuten yrityksen oma historiasivu, Yle Elävä arkisto tai lähteistetty
  fi.wikipedia. Jos lähteet ovat eri mieltä tai vuosi on epäselvä (esimerkiksi "1980-luvun alussa"), jätä kohde pois.
- Vain vuodet 1960–2005.

## 4. Ei päällekkäisyyttä

**a) Kannassa jo olevat.** Älä lisää kohdetta, joka on jo kannassa, missä tahansa tilassa. Tarkista myös
Aikamatkan vuosikortit (tagi `aikamatka-vain`, noin 580 kpl). Jos sama asia on jo vuosikorttina, jätä se pois, vaikka
nimi olisi eri.

```sql
select name, kind, status, tags from fact_entities where name ilike '%hakusana%';
```

**b) Nostalgiavisojen vastaukset.** Kohde ei saa esiintyä yhdenkään Nostalgia-visan kysymyksessä, oikeassa vastauksessa
tai selityksessä, koska peli paljastaisi visan vastauksen. Hae lista ennen aloittamista:

```sql
select q.slug, qu.question_text, qu.explanation,
  (select a->>'text' from jsonb_array_elements(qu.answers) a where (a->>'is_correct')::boolean) oikea
from quizzes q join questions qu on qu.quiz_id = q.id
where q.section_tags @> array['nostalgia'] order by q.slug, qu.sort_order;
```

Esimerkiksi Lapsuuden herkut -visan herkut, Kadonneet kaupat ja kapineet -visan esineet (Walkman, videovuokraamot) ja
Pikku Kakkonen -visan ohjelmat jäävät pois.

## 5. Tallennus

- Vanhoja rivejä ei muuteta, vain lisätään uusia. Aja lisäykset yhdessä transaktiossa ja kirjaa uusien rivien id:t
  lokitauluun `_fact_kumpi_nostalgia_20261210 (entity_id uuid)`, jotta erän voi tarvittaessa poistaa kokonaan.
  Ota lokitaulussa RLS käyttöön (`alter table _fact_kumpi_nostalgia_20261210 enable row level security;`).
- **Kaikki uudet rivit `status = 'draft'`.** Claude Code tarkistaa ja julkaisee ne Heikin luvalla.
- Tapahtuma:
  - `kind = 'event'`, `role_label = 'Tapahtuma'`, `domain = 'event'`, `group_key = 'historia'`, `show_role = false`
  - `tags`: `{suomi, nostalgia, <aihe>}`, jossa aihe on `tuote`, `laite`, `arki`, `musiikki` tai `urheilu`. Ei
    tageja `vuosikortti` eikä `aikamatka-*`.
  - Attribuutti `year`: `num_value` on vuosi ja `display_value` sama tekstinä, esimerkiksi "1984".
- Tv-ohjelma:
  - `kind = 'tv_series'`, `role_label = 'Tv-sarja'`, `domain = 'tv'`, `show_role = true`
  - `tags`: `{kotimainen, nostalgia, tv-sarja}`
  - Attribuutti `tv_start_year`. Lisäksi `tv_channel` (`display_value`, esim. "Yle TV1" tai "MTV3"), jos se on
    tiedossa.
- Kaikille kohteille lisätään `tunnettuus` (1–3, toimituksellinen arvio: 1 = melkein kaikki muistavat, 3 = harva
  muistaa). Lähteeksi kirjataan "Tietoniekan toimituksellinen luokitus 1–3 (pvm)".
- Jokaisessa vuosiattribuutissa on `source` (lähteen nimi tai URL ja hakupäivä), `verified_at = current_date` ja
  `volatility = 'stable'`.

## 6. Raportti Claude Codelle

- Lisättyjen kohteiden määrä ryhmittäin ja vuosikymmenittäin.
- Pois jätetyt kohteet ja syyt: lähteet ristiriidassa, jo kannassa tai visan vastaus.
- Kohteet, joiden vuosi on vain yhdestä lähteestä.

Claude Code tekee sen jälkeen nämä:
- ajaa Kumpi?-pelin laatuportin (`scripts/kumpi-laatu.ts`)
- tarkistaa nimien pituudet 320 px:n kortissa
- päivittää Nostalgian vuotolistan (`lib/nostalgiaPelit.ts`)
- päättää, näkyvätkö uudet tapahtumat myös Kumpi? Historiassa
- julkaisee kohteet Heikin luvalla
