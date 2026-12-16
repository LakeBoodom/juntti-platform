# Tietoniekka: avoimet tehtävät

Lyhyt lista sovituista, vielä tekemättömistä töistä. Merkitse päivä ja kuka päätti. Valmis tehtävä poistetaan
listalta, kun muutos on tuotannossa.

## Avoimet

- **Henkilöhaasteen tulostarkistus** (Heikki 16.12.2026). `apps/tietoniekka/scripts/tulos-tarkistus.cjs` ei pääse
  henkilöhaasteen pilottivisan (esim. `/visa/aleksander-barkov-nhl-suomalainen`) läpi: aloitusnappia ei löydy
  (valitsin `.tng-herobtn, .tng-start-btn, .vv-btn`), ja ajo kaatuu aikakatkaisuun sekä tuotannossa että esikatselussa.
  Korjataan skripti tunnistamaan henkilöhaasteen aloitus ja vanha tulosnäkymä, ja lisätään pilottivisa sen oletuspolkuihin.

## Odottaa dataa

- **Suositukset 1.2:n jatkokehitys** (Heikki 16.12.2026: ei toteuteta vielä, kerätään ensin käyttökokemuksia ja dataa).
  Kohteet: `docs/SUOSITUKSET_1_2.md` → Jatkokehitys.
