# Kahvitauko 1.1: yhteinen tietomalli (sopimus 18.12.2026)

Pelaajan näkymä (`apps/tietoniekka`) ja toimitus (`admin/`) etenevät rinnakkain tämän sopimuksen varassa.
Tietokantamuutokset ja julkaisuoperaation omistaa yksi toteuttaja: `supabase/kahvitauko/`.

**Tila:** pilotin migraatio on ajettu vain paikalliseen testikantaan, ei tuotantoon. Testikannan käynnistys on kuvattu kohdassa 6.

## 1. Mikä säilyy

- Päivän visa 2.0:n taulut `paivan_visa_paivat` ja `paivan_visa_kysymykset` (`pvm`, `nro`, `paikka`, `versio`, `quiz_id`/`question_id`, editorin rajat) sekä kaikki `pv_*`-tarkistukset ja -triggerit pysyvät ennallaan. Testikannan funktioiden md5 täsmää tuotantoon: kahdessa funktiossa ero on vain kommenteissa.
- **Hyväksyntävaatimus säilyy.** Pelaaja näkee päivän vain, jos `tila = 'julkaistu'` ja `pvm <= helsinki_tanaan()` (RLS).
  - Admin hyväksyy päivän Hyväksy päivä -toiminnolla. Hyväksyntä ei julkaise heti: päivä tulee näkyviin vasta omana päivänään.
  - Hyväksytty päivä on lukittu.
- Päivän visa 1.0 (`schedule_rules`, etusivu, kalenteri, putki `tn_paivan_visa_putki`) pysyy koskemattomana. Kahvitauko ei kirjoita mitään 1.0:n avaimiin eikä tauluihin.

## 2. Pilotin lisäys (`supabase/kahvitauko/20261219_kahvitauko_pilotti.sql`, palautus `…_palautus.sql`)

| Kohde | Mitä | Kuka kirjoittaa |
|---|---|---|
| `paivan_visa_paivat.painos uuid` | Pysyvä painostunniste. Syntyy hyväksyttäessä eikä muutu myöhemmin. Myöhäinen ajo ei muuta julkaistua painosta. | Trigger |
| `paivan_visa_paivat.korvaukset_estetty` | Estää päivän automaattiset korvaukset. | Admin |
| `paivan_visa_kysymykset.lukittu` | Käsin lukittu kohta. Ehdotus ei voi korvata sitä, eikä sitä voi muokata avaamatta lukitusta samassa päivityksessä. | Admin |
| `kansi.kohdistus` (jsonb) | Kannen nostojen kysymysnumerot, versio 1. Tarkistus: `kt_kohdistuksen_virheet`. | Admin / toimitus |
| `kahvitauko_kytkimet` | `nakyvyys`, `uutisajo`, `automaattivalinta`, `etusivun_nosto`. Kaikki oletuksena pois. | Admin (service role) |
| `kahvitauko_julkinen_kytkin(k)` | Julkinen luku vain kytkimille `nakyvyys` ja `etusivun_nosto`. | – |
| `kahvitauko_ajot` | Ajoloki: malli, kutsut, tokenit, haut, hinta (null = tuntematon), hintatiedon päiväys, kesto, aineisto. | Toimitus |
| `kahvitauko_ehdotukset` | Varjoehdotukset paikoille 1–2: sisältö, kansimuutos, lähteet, riippumattomat vahvistukset, tarkistukset, hylkäyssyy, yhdistelmä. | Toimitus |
| `kahvitauko_tapahtumat` | Varapainos, julkaisuvirhe, kriittinen virhe, pysäytys, palautus. | Toimitus / sivu |
| `kahvitauko_kirjaa_varapainos(p, naytetty)` | Sivu kirjaa varapainoksen käytön kerran päivässä. | Sivu (anon) |
| `kt_vie_ehdotus(id, vieja)` | Vie ehdotuksen päivään atomisesti. Tarkistaa lukituksen, korvausten eston ja hyväksytyn päivän. Viety kysymys jää tilaan `luonnos`. | Admin (service role) |

Pilotin taulut ovat vain service rolelle: anon ja authenticated eivät näe ehdotuksia, ajoja, kytkimiä eivätkä tapahtumia. Testit ovat tiedostossa `supabase/kahvitauko/testi/10_tietomalli_testit.sql` (36/36 läpi).

## 3. Kannen kohdistus

```json
{ "versio": 1, "paajuttu": 1, "nauha": 4, "laatat": [5, 3] }
```

- Numerot ovat väliltä 1–6. Loppupeli 7 ei ole nosto. Sama numero ei saa esiintyä kahdesti, ja laattoja on yhtä monta kuin `kansi.laatat`-taulukossa.
- Mallit `taysi`, `kaksi` ja `yksi` toimivat. Jos kannessa ei ole nauhaa tai laattoja, niiden numerot jätetään pois.
- Kohdistetussa kannessa aloitusnappi avaa pääjutun kysymyksen ("Aloitusnapista pääjuttuun"). Jos kohdistusta ei ole tai se on virheellinen, sivulla näkyy vain tavallinen aloitusnappi, joka aloittaa kysymyksestä 1. Numeroa ei koskaan päätellä otsikosta eikä järjestyksestä.
- Pelijärjestys (`pelijarjestys(aloitus)`): klikattu nosto ensin, sitten muut 1–6 numerojärjestyksessä ja loppupeli 7 viimeisenä. Edistyminen lasketaan vastausten määrästä, ja vastaus tallennetaan aina kysymyksen alkuperäiselle numerolle.

## 4. Jaettu koodi: `packages/kahvitauko` (`@juntti/kahvitauko`)

Paketti on puhdasta TypeScriptiä eikä riipu Nextistä tai Supabasesta. Testit ajetaan komennolla `npm test -w packages/kahvitauko`.

- `tyypit.ts`: `Kansi`, `Kohdistus`, `KysymysSisalto`, `Peli`, `Ajo`, `Lahde`, `Ehdotus`, `Kytkin`, `Yhdistelma`.
- `kohdistus.ts`: `kohdistuksenVirheet` (sama tarkistus kuin SQL:ssä), `lueKohdistus`, `pelijarjestys`, `mahdollisetAloitukset`.
- `tarkistukset.ts`:
  - `vastausvuodot`: tarkistaa vuodot kaikissa kannen sallimissa aloitusjärjestyksissä (kansi, lööppi, juonnot, alt-tekstit, vaihtoehdot ja aiemmin pelattujen selitykset)
  - `kysymyksenVirheet`, `painoksenVirheet`, `aihetoistot` (7 päivää)
  - `RAJAT`: editorin rajat
- `aika.ts`: `helsinginPvm`, `siirraPvm` ja rytmi `RYTMI` (iltavarmistus 20.00, haku 05.00, sulku 06.00, julkaisu 06.15).
- `kulut.ts`: `HINNASTO` (päivätty), `hinta()` (tuntematon malli antaa `null`), `KATTO` (ehdotettu kulukatto ja uusintarajat), `ARVIO_AJO`.

## 5. Rajat, joita molemmat noudattavat

- **Pelaajalle ei koskaan lähetetä** luonnoksia, tulevia päiviä, ehdotuksia eikä tarkistuslokeja.
  - Julkinen sivu lukee vain anon-avaimella (RLS).
  - Luonnoksen esikatselu toimii vain adminin allekirjoittamalla linkillä (HMAC, `kansiAvain`-malli). Avain on päiväkohtainen, ja sivu on `noindex`.
- Mikään ei kirjoita tauluihin `schedule_rules`, `quizzes` tai Instagramin tauluihin. Cowork pysyy luonnosten kirjoittajana.
- Automaatio kirjoittaa vain tauluihin `kahvitauko_ajot`, `kahvitauko_ehdotukset` ja `kahvitauko_tapahtumat`.
- Maksulliset ajot ovat pois päältä. Kytkimen `uutisajo` lisäksi tarvitaan Heikin erillinen päätös. Testit ajetaan tallennetulla aineistolla.
- Pelaajan tallennus pidetään erillään 1.0:sta:
  - etenemisavain `tn_kahvitauko_<pvm>` ja oma putki `tn_kahvitauko_putki`
  - tilastotunniste `pelimuoto_pelit (pelimuoto 'paivan_visa', avain 'kahvitauko:<pvm>')`
  - 1.0:n putkeen ei kirjoiteta.

## 6. Paikallinen testiympäristö

1. Postgres 16 portissa 54322 (`/var/lib/kt-testi`). Kanta `kt_testi`, joka luodaan tiedostoilla `supabase/kahvitauko/testi/00–03` ja pilotin migraatiolla.
2. PostgREST portissa 54331 ja Supabase-tyylinen välityspalvelin `http://127.0.0.1:54321/rest/v1`. JWT:t on allekirjoitettu paikallisella testisalaisuudella.
3. Aineisto: kolme tuotannon luonnospäivää (6.12., 19.12., 20.12.), luettu tuotannosta muuttamatta mitään (`tuotannon_luonnokset_3pv.json`).
