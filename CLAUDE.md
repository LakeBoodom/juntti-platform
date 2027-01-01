# Juntti Platform — CLAUDE.md

> **Brand name note:** The final domain/brand name may change from `juntti.com`.
> Never hardcode "Juntti" or "juntti.com" in UI strings, meta tags, OG images,
> share text, or emails. Always pull from `config/brand.ts` + env vars.
> Folder names like `apps/juntti` stay as-is — internal only.

## What this project is

Two-brand Finnish trivia platform sharing one Supabase backend and one admin tool:
- **juntti.com** — 30–50yo Finns. Humor, nostalgia, 90s culture.
- **tietovisa.fi** — 50–70yo Finns. History, classic culture, more serious tone.

First launch target is juntti.com. Tietovisa.fi comes after.

Solopreneur stack — Heikki (non-technical founder) makes product decisions,
Claude does all technical execution.

## Tech Stack

- **Frontend**: Next.js 15 (App Router) + React 19, TypeScript, Tailwind 3
- **Database**: Supabase (Postgres) — project `pkfsdzqwfxqczirjddue`, region eu-north-1
- **Hosting**: Vercel, team `lakeboodoms-projects`
  - `juntti` project (`prj_ViEeVJ2YamK92zyB2nSOnfz9DuV1`) — https://juntti.vercel.app
  - `juntti-admin` project (`prj_Md8AuMx7wBLluHx8uRfSXrCvkERT`) — https://juntti-admin.vercel.app
- **AI**: Anthropic Claude API — model `claude-sonnet-4-6`. Wikipedia article grounding when a source URL is available (drops hallucinations sharply).
- **Admin auth**: Supabase magic-link, email allowlist gated in middleware (`heikki.aura@uplause.com`).
- **Icons in admin**: Lucide React. Homepage uses emoji fallback until `Juntti — Countdown Icons.pdf` is processed into Lucide-style SVG set.
- **Fonts (juntti.com)**: Roboto Condensed 700/900, Nunito 400/700/800/900, Caveat 600/700. Google Fonts in `layout.tsx`.
- **Fontit (tietoniekka)**: Barlow + Barlow Condensed (1.0-näkymät ja 2.0-leipäteksti), Archivo (2.0-korttijärjestelmä: staattinen `@fontsource/archivo` 500/700/900 + `@fontsource-variable/archivo` leveysakselia käyttäville). Ei muita. Instrument Sans poistettu 14.10.2026.
- **Monorepo**: npm workspaces. `npm install --prefix=../..` at Vercel root.

## Project Structure

```
juntti-platform/
├── apps/
│   ├── juntti/          # juntti.com Next.js app  ✓ homepage + play page
│   └── tietovisa/       # tietovisa.fi app  (Phase 5)
├── packages/
│   ├── db/              # typed Supabase clients  ✓ done
│   └── ai/              # Claude API wrapper + Wikipedia grounding  ✓ done
├── admin/               # admin tool  ✓ countdowns, quizzes, celebrities, schedule
├── supabase/
│   └── migrations/      # 001–004 applied
└── CLAUDE.md
```

## Verify ennen committia (Heikki 17.11.2026)

Aja skill `verify` (`.claude/skills/verify/`) ennen jokaista committia ja ennen kuin raportoit työn
valmiiksi. Tarkistuksia ajetaan enintään kolme korjauskierrosta, sitten asia viedään Heikille.
Commit-viestiin tulee leima `Verifioitu: …` (myös `Verifioitu: ei`).

## Tietoniekan preview vain pyynnöstä (Heikki 20.12.2026)

Vercelin build-kulut: `claude/*`-haarojen Tietoniekka-previewt eivät enää rakennu jokaisesta pushista
(`scripts/vercel-ohita.sh`). Preview rakentuu vain, kun pushin **viimeisen** commitin viestissä on `[preview]`.
Tilaa preview vasta, kun sitä tarvitaan testaukseen (esikatselutesti, verify-skillin näkymätarkistus, Heikin
katselmointi), ja kerralla valmiille kokonaisuudelle. Commitin pitää muuttaa tiedostoa kansiossa `apps/tietoniekka`: tyhjää committia Vercel ei
enää rakenna (31.12.2026).
Tuotanto (main) ja muut haarat toimivat kuten ennen. Juntin, juntti-adminin ja synttäreiden preview rakentuu vain, kun haara on
muuttanut niiden omia polkuja, `packages`-kansiota (ei synttärit) tai juuren package-tiedostoja (Heikki 27.12.2026).

## Merget mainiin keskitetysti, 1–2 kertaa päivässä (Heikki 20.12.2026)

Jokainen merge mainiin on täysi tuotantobuild, ja rinnakkaiset sessiot mergesivät kukin erikseen.
Siksi **työsessio ei mergeä mainiin itse**, vaikka Heikki hyväksyisi muutoksen.

1. **Työsession lopussa** haara on pushattu ja verifioitu (verify-skill). Avaa haarasta PR mainiin
   (`gh pr create`, otsikko suomeksi, runkoon mitä muuttui ja verify-leima). Jos `gh` ei toimi, kerro
   haaran nimi Heikille. Raportoi: "valmis seuraavaan merge-ajoon", ei "julkaistu".
2. **Merge-ajo** tehdään, kun Heikki pyytää (esim. "aja merget"), lähtökohtaisesti 1–2 kertaa päivässä:
   - Hae avoimet PR:t (`gh pr list --base main`) ja tarkista Heikin kanssa mukaan otettavat, jos epäselvää.
   - Tee uusi haara uusimmasta mainista ja mergeä jokainen PR-haara siihen (`git merge --no-ff`).
     Konfliktissa jätä se haara pois ja kerro siitä; älä ratkaise toisen session konfliktia arvaamalla.
   - Aja verify kerran koko kokonaisuudelle (Tietoniekalle `tsc` + `next build`).
   - Pushaa mainiin **yhdellä pushilla**, jolloin kaikki tulee yhteen tuotantobuildiin. GitHub merkitsee PR:t
     mergetyiksi itse, kun niiden commitit ovat mainissa.
   - Raportoi mitä julkaistiin, mitä jäi pois ja miksi, ja tuotantobuildin tila (Vercel `list_deployments`).
3. **Poikkeus, julkaistaan heti:** tuotanto rikki, datavirhe näkyvissä, ajastettu julkaisu (esim. pelin
   avautuminen tiettyyn kellonaikaan), uutisreagointi (`tietoniekka-breaking-news`) tai Heikin "julkaise heti".
   Silloin merge yksin, ja raporttiin maininta poikkeuksesta.

## DESIGN_SYSTEM.md ajan tasalla (Heikki 16.12.2026)

Jokainen merkittävä käyttöliittymäuudistus päivittää `apps/tietoniekka/DESIGN_SYSTEM.md`:n **samassa haarassa**.
Merkittävä = uusi tai muuttunut jaettu komponentti, pelimuoto tai hubi, näkymän rakenne tai järjestys, navigaatio
(paluu, hubit) tai CD-paketin toteutus. Ei koske tekstikorjauksia, yksittäisiä bugikorjauksia eikä pelkkää dataa.
Vanhentunut kohta korjataan tai poistetaan. Jos CLAUDE.md:n sääntö ja DESIGN_SYSTEM.md sanovat samasta asiasta eri
asiaa, korjataan molemmat samassa commitissa; CLAUDE.md:ssä tiivistelmä, DESIGN_SYSTEM.md:ssä yksityiskohdat.
Verify-skill tarkistaa tämän ennen committia.

## Julkaisulista uudelle kokoelmalle tai pelimuodolle (Heikki 11.12.2026)

Kun Tietoniekkaan tulee **uusi kokoelma, pelimuoto, hubi, kokoelman alasivu tai pelin uusi aihe**,
lue skill `tietoniekka-julkaisulista` (`.claude/skills/tietoniekka-julkaisulista/`) heti työn alussa
ja käy se läpi ennen merge-lupapyyntöä. Lista kattaa navigaation (kokoelma Kokoelmiin, pelimuoto
Pelimuotoihin), etusivun, Pelaa seuraavaksi -ehdotukset molempiin suuntiin, SEO:n ja jakokuvan,
Search Consolen, analytiikan, tietomallin ja esikatselutestin. Raporttiin tulee skillin
julkaisutaulukko (✅ / ⏭ / ❓). Yksittäinen uusi visa olemassa olevaan kokoelmaan ei vaadi listaa.

## Core rules

1. **Admin UI uses Lucide icons.** Homepage uses emoji until the Countdown Icons PDF is processed. Never mix emoji + lucide in the same section on the homepage.
2. **Mobile-first** — design for 390px, max content width 430px, desktop is a bonus.
3. **One Supabase client per context** — `getSupabaseBrowser`/`getSupabaseServer`/`getSupabaseAdmin` from `@juntti/db`, or `getPublicSupabase` on juntti.com. Never create inline clients.
4. **`platform` field on all content** — never show tietovisa rows on juntti, or vice versa. `"both"` is visible on both.
5. **Finnish UI throughout** — all copy, labels, errors in Finnish.
6. **Brand-agnostic strings** — pull from `config/brand.ts` + env vars, never hardcode "Juntti" in text that ends up in UI.
7. **No login required for playing** — v1 is fully anonymous; `quiz_plays` logs results without PII, `session_id` is client-generated.
8. **Social sharing on every quiz result** — WA, FB, Messenger, X, copy link. Currently placeholders (alert) until Phase 5.
9. **AI quizzes ALWAYS get Wikipedia grounding when possible.** Pass a `sourceContext` to `generateQuiz`. Celebrity flow uses `celebrities.wikipedia_url` automatically; manual `/quizzes/new` has an optional Wikipedia URL field.
10. **Postgres DATE columns** — `like`/`ilike` don't work against them. Either use `to_char`/`extract` in SQL, or fetch and filter client-side (preferred for small tables like celebrities).

## Environment variables

Required in `.env.local` (gitignored) and on both Vercel projects:
```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
SUPABASE_SERVICE_ROLE_KEY          # server-only, never exposed to browser
ANTHROPIC_API_KEY                  # admin + future cron use
NEXT_PUBLIC_SITE_NAME=Juntti
NEXT_PUBLIC_SITE_URL=https://juntti.com
NEXT_PUBLIC_BRAND_KEY=juntti
NEXT_PUBLIC_PLATFORM=juntti
```

All set on both `juntti` and `juntti-admin` Vercel projects as of 2026-04-18.
Local `apps/juntti/.env.local` and `admin/.env.local` carry the same values
for dev.

## Vercel REST quirks

- `NEXT_PUBLIC_*` vars are baked at build time. Set env vars BEFORE the
  first deploy, or trigger a rebuild afterwards.
- The Vercel "New Project" env inputs swallow multi-line paste. POST via
  `/api/v10/projects/:id/env` from a logged-in vercel.com tab
  (Chrome MCP `javascript_tool` with `credentials: "include"`) instead.
- The `type: "sensitive"` flag on Hobby plans can silently skip a
  variable — use `type: "encrypted"`.

## Supabase quirks

- Auth → URL Configuration must include the deploy domain in both Site URL
  and Redirect URLs (`https://juntti-admin.vercel.app/**` already added).
  Without this, magic link redirects break silently.
- Browser clients cannot use `sb_secret_*` keys — Supabase detects the UA
  and returns a 401 "Forbidden use of secret API key in browser". Useful
  as a validity check, but means a flagged key should be rotated.

## Design source of truth

Mockup at `~/Downloads/juntti_mobile_v1.html` on Heikki's laptop (not in
repo — it's a working scratch file; CLAUDE.md previously called this
`juntti_mobile_v2.html`, same file renamed). The homepage CSS (class
names, colors, typography) is copied **verbatim** from this file into
`apps/juntti/app/globals.css`; class names match so future mockup
revisions diff cleanly.

Juntti palette:
- `#C8120A` red (nav, primary CTAs, quiz player bg)
- `#F0C020` gold (accent, quiz score, brand highlights)
- `#1A1008` dark brown (hero, quiz cards)
- `#F5EDD8` cream (page bg, defaults)
- `#3A2810` ink (body text)
- `#2D4A2A` green (murresana block)

Host imagery at `apps/juntti/public/hosts/hero.png` (top) and `hero-2.png`
(mid-page). Black background + `mix-blend-mode: lighten` blends them into
the dark hero naturally. Swap by overwriting the files. Real icons for
countdowns in `Juntti — Countdown Icons.pdf` (in Heikki's Downloads),
not yet processed.

## Do not touch

- `.env.local` — manually maintained secrets
- `packages/db/types.ts` — auto-generated; regenerate via Supabase MCP
  (`generate_typescript_types`) instead of editing by hand
- `apps/juntti/app/globals.css` mockup-copied sections — if mockup
  changes, re-copy whole blocks; don't refactor to Tailwind utilities.

## Where to pick up next

See `docs/PROGRESS.md`. Short version: Phase 4 shipped, Phase 2 has two
remaining items (Murresanat CRUD + manual quiz authoring), Phase 5 lines
up next (social share, AdSense, cron, sitemap, tietovisa.fi).

## KORTTISÄÄNTÖ — tekstien on mahduttava kortteihin (lukittu 2026-08-26)

Sama bugi toistui kolmesti ennen tämän säännön kirjaamista: 2.0-sivujen
otsikot leikkautuivat korttien reunaan, koska Claude Designin prototyypit
käyttävät variaabelia Archivoa (wdth 62–76) mutta tuotannon
@fontsource-Archivo on **staattinen** — `font-variation-settings: "wdth"`
ei tee mitään ja glyyfit ovat ~15–20 % CD:n mitoitusta leveämpiä.
Otsikoissa vaadittu `overflow-wrap: normal; word-break: keep-all`
(suomen sanat eivät saa katketa keskeltä) tarkoittaa, että liian iso
sana ei rivity vaan leikkautuu `overflow: hidden`iin.

1. Jokaisen kortti-/hero-/otsikkotekstin on mahduttava elementtiinsä
   kokonaan kaikilla leveyksillä 320–2560 px. Leikkautunut teksti on
   julkaisublokkeri.
2. CD-paketin fonttikokoja ei koskaan käytetä sellaisenaan — jokainen
   otsikkokoko kalibroidaan mittaamalla ennen valmiiksi raportointia.
   Lähtöarvo: max ≈ 0.95 × (leveys / (0.67 × pisimmän sanan merkkimäärä)).
3. Ainoa kelvollinen mittaus on Range-pohjainen:
   `Range.selectNodeContents(el)` → `getClientRects()` → suurin
   rivileveys vs. lähimmän block-esivanhemman `clientWidth`.
   **`scrollWidth` EI kelpaa** — inline-elementeillä (span-otsikot) se
   palauttaa 0 ja piilottaa ylivuodon.
4. Mittaus jokaiselle otsikkoselektorille vähintään leveyksillä
   320/390/768/1024/1440/1920/2450 px. "0 ylivuotoa" on osa valmiin
   työn määritelmää.
   **Lisäksi WebKitillä** (Safarin moottori, Heikki 19.10.2026) leveyksillä 320/375/390/430:
   `apps/tietoniekka/scripts/korttisaanto-webkit.cjs`. Chromium ei näe Safarin eroja (Safari ei
   katkaise yhdysmerkistä `keep-all`-otsikoissa → runko lisää U+200B:n renderöinnissä, `katko()`).
5. `text-wrap: balance` vain yhdessä `overflow-wrap: normal` +
   `word-break: keep-all` kanssa. **Poikkeus:** jos otsikossa on tavuviivoja (U+00AD, runko `katko()`),
   käytä `word-break: normal` — WebKit ei katkaise tavuviivasta keep-all-tilassa (20.10.2026).
   Latinalaisessa tekstissä keep-all ei muuten eroa normalista; `overflow-wrap: normal` estää katkon.
6. Kalibroitu koko dokumentoidaan CSS-kommenttiin (mitattu tarve +
   CD:n alkuperäinen arvo + marginaali).

## HYVÄKSYTYT ESITYSTAVAT (Heikki 24.12.2026)

Jokaisella pelillä ja toistuvalla osalla (promo, pelikortti, visakortti, henkilökortti, suositusosio, juontajakuva) on yksi
hyväksytty esitystapa per koko. Uusi sivu käyttää sitä sellaisenaan: sama komponentti, samat tekstit, sama nappi. Uutta versiota,
muunnelmaa tai rinnakkaista komponenttia ei tehdä, vaikka brief kuvaisi osan omin sanoin ("iso kortti", "pelikortti"). Jos
hyväksytty osa ei sovi paikkaan, työ pysähtyy siltä osin ja Heikiltä kysytään ennen–jälkeen-kuvilla. Jokaisessa raportissa on rivi
"Uudet visuaaliset osat: ei yhtään" tai lista perusteluineen.

Luettelo: `apps/tietoniekka/HYVAKSYTYT_ESITYSTAVAT.md`.

**Promokirjasto `/kirjasto`** (Heikki 25.12.2026): uutta promoa tai kokoa ei tehdä, jos kirjastossa on paikkaan sopiva. Uusi koko
lisätään ensin kirjastoon (`lib/promokirjasto.json` ja `/kirjasto`-sivu) ja Heikki hyväksyy sen ennen käyttöä. Briefeissä ja
raporteissa promosta käytetään kirjaston nimeä, esim. "Tupla tai kuitti, leveä".

## V4-SÄÄNTÖ — kokoelmasivun tunnusosa (Heikki 19.–20.10.2026)

Kokoelmasivulla on enintään yksi tunnusosa (V4). Sallitut tyypit: (1) V3:n korvaava navigaatio,
(2) yhdellä silmäyksellä luettava tieto, jota sivulla ei muuten ole, (3) kokoelman ydinpelin kuvabanneri,
kun se kertoo pelimuodosta paremmin kuin pelikortti — peli pysyy myös pelihyllyssä (V6). Kartat eivät ole
tunnusosia. Tarkemmin `apps/tietoniekka/DESIGN_SYSTEM.md` → Kokoelmarunko.

## KOUKKUOTSIKOT — kokoelmasivut (Heikki 25.12.2026)

Koukkuotsikko on suora: aihe ja kysymys tai lupaus. Ei kaavaa "Tiedät/Tunnistat/Osaat X. Entä Y?" eikä muita sanaleikkejä.
Hyväksyttyjä malleja: "Kuinka hyvin tunnet eduskuntavaalit?", "Maat, pääkaupungit ja maailman ääret. Kuinka hyvin tunnet
karttasi?", "Sodat, keksinnöt ja käännekohdat, jotka muuttivat maailman."

## UI-LAATUSÄÄNNÖT — tietoniekka (UI-laatukatselmus 2026-10-14)

Skilli `tietoniekka-ui-laatu` on näiden sääntöjen lähde; tässä tiivistelmä.

1. **Liike vain transform/opacity.** Kestot ja käyrät tokeneista (`globals.css` `:root`):
   `--dur-fast/-base/-slow`, `--ease-standard/-emphasized/-exit`. Ei `ease-in-out`ia, ei
   width-, height- eikä box-shadow-transitioita. Palkin täyttö: `transform: scaleX(var(--fill))`.
2. **Yksi looppi per näkymä, ja vain tilan ilmaisin** (latain, live-piste, Putki-liekki
   elossa olevalle putkelle). Koristeloopit eivät ole sallittuja. Sisääntuloanimaatio ajetaan kerran.
3. **Teksti ≥ 12 px mobiilissa.** Badget ja chipit ≥ 11 px. Poikkeuksena aria-hidden-koristeteksti.
4. **Kosketuskohteet ≥ 44 px** (footerin toissijaiset linkit ≥ 32 px + 12 px väli). Pientä
   visuaalista elementtiä voi kasvattaa osuma-alueella (::before + negatiivinen marginaali).
5. **Ensisijainen CTA on aina lime-pilleri:** jaettu luokka `.tn-cta-lime` (tn20.css). Kortin
   oma väri näkyy taustassa, badgessa ja motiivissa, ei napissa. Huom: `.tn-cta` on eri luokka
   (kokoelmasivujen CTA).
6. **Ei kuvia suoraan Wikimediasta etusivulle.** Käytä omia kopioita `public/`-kansiossa,
   krediitit `lib/kuvalahteet.ts`.
   **Näkymiin ei lisätä kuvakohtaisia lähdemerkintöjä** (Heikki 17.11.2026). Uusi kuva = rivi rekisteriin, näkyy
   sivulla /kuvien-lahteet, johon alatunniste linkittää. Pelisivuilla (/visa, /peli, /kumpi, /h, /kuvavisa) ei alatunnistetta
   lainkaan, ja Ota yhteyttä on vain etusivun alatunnisteessa (Heikki 11.12.2026).
   Poikkeukset: jakokortit (OG) ja visapakettien tulosteen lähdeluettelo. Ks. `lib/lahdesivu.ts`.
7. **Fokus näkyy aina** (2 px rengas, ei `outline: none` ilman korvaavaa `:focus-visible`-tyyliä).
   Skip-linkki `#main` on (tn20)-layoutissa.
8. **Kokoelmasivut:** uusi teemasivu käyttää jaettua korttikehotetta (`.tn-card-cta`, "Pelaa →") ja
   metariviä (`.tn-card-meta`), ei omia. Henkilökuvat aina `henkiloKuva()`-apurin kautta (omat kopiot,
   ei Wikimedia-hotlinkkejä). Tarkemmin `apps/tietoniekka/DESIGN_SYSTEM.md` (18.10.2026).
9. **Ei taglineja, aputekstejä eikä toissijaisia labeleita** (Heikki 22.10.2026). Jos näkymä
   tarvitsee niitä ollakseen ymmärrettävä, korjaa layout — älä lisää selitettä. Ei koske
   virheviestejä, tyhjiä tiloja eikä saavutettavuuslabeleita (aria-label, visuaalisesti piilotettu teksti).
   **Poikkeus (Heikki 12.11.2026): pelimuodon hub-sivun herossa intro sallittu** — Tupla tai kuitti, Megavisat ja
   Karttapelit: kuva + nimi (h1) + 2–4 lausetta, ensimmäinen korostettuna, teksti omalla pohjallaan (ei kuvan päällä).
   Kokoelmat ja tavalliset tietovisasivut: enintään yksi rivi. Ei kovakoodattuja lukuja, määrät datasta.
   **Poikkeus (Heikki 25.–27.12.2026): pelipromot ja mainoskortit.** Pelipromoissa ja mainoskorteissa selitetekstit ovat sallittuja ja
   toivottuja. Promon pitää kertoa tuntemattomalle kävijälle, mitä pelissä tehdään ja miksi se kannattaa avata: arvolupaus, tietorivi ja
   pelikohtainen kehote. Kielto koskee edelleen näkymien omia taglineja ja aputekstejä.

## HUB-RUNKO — pelimuotojen ja kokoelmien hub-sivut (Heikki 12.11.2026)

1. **Hero** = `HubHero` (`components/tn20/korttirivi/`): kuva + h1 + intro (ks. UI-sääntö 9, poikkeus).
2. **Nosto** enintään yksi, ja se on sama rivikomponentti korostettuna (kultareunus, merkki esim. "Uusin", CTA-nappi).
   Ei koko leveyden 16:9-kuvaa; nosto ei syö heron tilaa.
3. **Laajuus** = aina jaettu `HubRivit` (`KorttiRivi.tsx`): sama kuvakoko 96 × 72 vasemmalla, lajimerkki, nimi, yksi
   tietorivi. Ei 2- tai 3-sarakkeisia kuvaruudukoita mobiilissa; ≥ 768 sama rivi kahdessa sarakkeessa.
4. **Rivikuvat oikean kokoisina**: 288 × 216 -kopio (`scripts/rivikuvat.py` → `public/20/rivi/`), ei korttikuvaa.
5. **Ei kovakoodattuja lukuja** teksteissä: megojen määrä, kysymysmäärien vaihteluväli ja visamäärät datasta.
6. **Näin pelaat aina auki kolmena korttina** (`NainPelaat`, `components/tn20/ohjeet/`, Heikki 22.11.2026). Sama osio
   kaikissa pelimuodoissa: hubit, pelien aloitusnäkymät (`PeliAloitus` prop `nainPelaat`) ja omat aloitukset. Tasan kolme
   korttia: merkki (pelin luku datasta tai vakioista, esim. 6 yritystä, tai SVG-kuvake, ei emoji) + otsikko + 1–2 lausetta.
   Lisätiedot (pelin tausta, lähteet) suljettuina `HubOhjeet`-osiona korttien alla. Tavallinen tietovisa ilman ohjeita.
   Malli: `/peli/tupla-tai-kuitti` (vaihe 1). **Poikkeus: Sääniekka** (Heikki 29.12.2026): vain pelinäkymässä, tietokoneella kartan vieressä.
7. **Poikkeukset HUB-RUNGOSTA.** Karttapelit on 31.12.2026 alkaen perhehubi (ks. alla), ei enää oma poikkeuksensa.
   **Ensimmäinen poikkeus: luettelosivut** (Heikin paketti 31.12.2026) `/kumpi`, `/yhdista`, `/peli/jarjesta`, `/peli/tupla-tai-kuitti` ja
   `/kokoelma/kuvavisat`: nimi, arvolupaus ja aiheet ryhmittäin, ei HubHeroa eikä HubRivejä. Näin pelaat on sivun lopussa suljetussa Pelin tausta -kohdassa. `DESIGN_SYSTEM.md` → Luettelosivu.
   **Toinen poikkeus: perhehubit** (Heikin paketti 31.12.2026, `/peli/alypelit`, `/peli/tietopelit`, `/peli/karttapelit`,
   `/peli/kuva-ja-aanivisat` ja `/peli/porukalle`) käyttävät yhteistä hubipohjaa
   (`components/tn20/hubi/Hubipohja.tsx`) HubHeron ja HubRivien sijaan, ja Näin pelaat on suljettuna `HubOhjeet`-osiona (Porukallessa
   auki: porukan pelitavat).
   `DESIGN_SYSTEM.md` → Hubipohja.
8. **Nuolisääntö** (Heikki 31.12.2026, korvaa 16.12.2026 paluusäännön): pelin nuoli vie aina oman perheen hubiin (`pelinKoti`,
   `lib/peliperheet.ts`), ei luettelosivulle eikä kokoelmaan. Polku on etusivu → perheen hubi → peli. Tavallinen tietovisa palaa
   kokoelmaansa. Tarkemmin `DESIGN_SYSTEM.md` → Paluu.


## PELINÄKYMÄSÄÄNNÖT — CD-paketit, syöte ja tulos (Heikki 8.–9.11.2026)

Opittu Mikä maa? -pelistä, jossa samat asiat korjattiin useaan kertaan. Sama teksti
laajempana skilliin `tietoniekka-ui-laatu` (luku 5).

1. **CD-paketin vastaanotto:** ennen toteutusta korjataan aina nämä, ja poikkeamat kerrotaan
   Heikille lauseella kustakin.
   - CD:n oma jakolaatikko → hillitty "Jaa peli" -painike ja jaettu `JakoIkkuna`
     (`components/tn20/jako/JakoIkkuna.tsx`, Heikki 17.12.2026). Tulos vain, kun pelaaja valitsee
     "Lisää oma tulokseni". Visoissa sama ikkuna avautuu "Jaa visa" -painikkeesta (`tulos/JaaVisa.tsx`).
     Painike on aina jaettu `jako/JaaPainike.tsx`. Vanha `Jakoalue` on poistettu (Heikki 27.12.2026), ja
     `scripts/jako-tarkistus.cjs` hylkää kaiken muun jaon.
   - Aputekstit, vinkit, "Tiesitkö?"-faktat ja alaotsikot pois.
   - Fonttikoot kalibroidaan mittaamalla (KORTTISÄÄNTÖ). Lime vain ensisijaiseen CTA:han.
   - "Harjoittele" → "Arvo uusi …". Karttasiluetti aina pohjoinen ylöspäin, ei kiertoa.
2. **Ei toistoa:** pelin nimi ja yrityslaskuri ovat `Pelipalkki`ssa (`tila="Yritys 1/6"`), joten
   pelinäkymään ei tule otsikkoriviä eikä lokeroriviä (`<h1>` visuaalisesti piilotettuna).
   Lokerorivi on sallittu tulosnäkymässä.
3. **Kirjoitettava vastaus + ehdotukset:** mobiilissa (syöte sticky alareunassa) ehdotukset
   vaakasuuntaisena nappirivinä kentän yläpuolella syöteosan sisällä; desktopissa pudotuslista
   kentän alle. Tila päätellään asettelusta, ei näppäimistön mittauksesta (iOS `visualViewport`
   ei ole luotettava). Napit ≥ 44 px, enintään 5, `onPointerDown` preventDefault. Testaa myös
   375 × 400; oikea iPhone-testi on Heikillä. Malli: `components/tn20/vihjepeli/VihjepeliClient.tsx`.
4. **Uusin tieto lähimpänä syötettä:** vihjeet vanhimmasta uusimpaan, uusin vieritetään syötteen
   yläpuolelle jokaisen yrityksen jälkeen. Viimeisellä yrityksellä "Voit yrittää vielä uudelleen."
5. **Tulosnäkymän järjestys:** tulos ("Sait oikein 3. yrityksellä", aina "yrityksellä") →
   vastauskortti ja jako → pelaajan yritykset → tämän pelin omat linkit → vasta lopuksi muut
   visat ja pelit (`PelinJalkeen`: Kokeile visaa → kokoelmabanneri → Kokeile heti → Päivän visa → kokoelmat, Heikki 1.1.2027). Koskee kaikkia pelejä, myös Megavisaa (Heikki 16.12.2026; megan
   läpikäynti saa olla heti tuloksen alla). Järjestys ei ole hierarkia: omat linkit ovat toissijaisia
   tekstilinkkejä. **Pelin jatkaminen on ensisijainen, jakaminen toissijainen** (Heikki 17.12.2026):
   lime-nappi vie saman pelin seuraavaan kierrokseen (tietovisan 1.2:ssa seuraavan visan kysymys), jako on
   hillitty Jaa peli -painike. Tarkemmin `DESIGN_SYSTEM.md` → Pelikehys.
   **Tietovisan tulos** (Heikki 1.1.2027): tulos ja seuraavan visan kysymys → visan oman kokoelman banneri → Kokeile heti →
   Ajankohtaista nyt → Lisää pelattavaa. Sama visa tai peli näkyy vain kerran. `DESIGN_SYSTEM.md` → Visasivu 3, Tuloksen nostot.
   **Pelaamisen jatkuvuus** (Heikki 19.12.2026, Tähdet ja legendat): pelin lopussa yksi selkeä pääsuositus, jossa
   seuraavan pelin kiinnostavin kysymys, kuva tai tehtävä näkyy jo, ja johon pääsee yhdellä painalluksella. Muut
   suositukset ja navigaatio vasta sen jälkeen. Pääsuositus voi olla saman pelin uusi kierros tai toinen peli. Malli:
   `components/tn20/tahdet/Jatko.tsx`. Laajennetaan muihin peleihin niitä uudistettaessa.
6. **Etäisyydet** maiden välillä pääkaupungista pääkaupunkiin, ei keskipisteistä.
7. **Sudenkuopat:** `overflow: clip` eikä `hidden`, kun vain leikataan koriste (hidden puristaa
   flex/grid-lapsen). KORTTISÄÄNTÖ-mittaus tekstisolmuista (TreeWalker + Range).
