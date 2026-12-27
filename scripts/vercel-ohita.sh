#!/usr/bin/env bash
# Vercelin "Ignored Build Step" kaikille monorepon projekteille.
#
#   exit 0 = Vercel OHITTAA julkaisun (ei muutoksia projektin poluissa)
#   exit 1 = Vercel RAKENTAA
#
# Vertailukohta on projektin ja haaran EDELLINEN ONNISTUNUT julkaisu (VERCEL_GIT_PREVIOUS_SHA),
# ei pelkkä edellinen commit (HEAD^). Näin useamman commitin push, jonka viimeinen commit on pelkkää
# dokumentaatiota, rakennetaan silti, jos aiemmissa commiteissa oli sovellusmuutoksia (16.12.2026:
# 73360ef + 980bbed → kaikki neljä tuotantojulkaisua ohitettiin).
#
# Epäselvässä tilanteessa rakennetaan aina: ei edellistä julkaisua (haaran ensimmäinen julkaisu),
# edellinen SHA puuttuu kloonista eikä sitä saada haettua, sama commit rakennetaan uudelleen,
# polku puuttuu tai git-komento epäonnistuu.
#
# Käyttö (Vercel ajaa komennon projektin juurikansiossa); polut annetaan repon juuresta:
#   tietoniekka   (apps/tietoniekka): bash ../../scripts/vercel-ohita.sh apps/tietoniekka packages
#   juntti        (apps/juntti):      bash ../../scripts/vercel-ohita.sh apps/juntti packages
#   juntti-admin  (admin):            bash ../scripts/vercel-ohita.sh admin packages
#   synttarit     (apps/synttarit):   bash ../../scripts/vercel-ohita.sh apps/synttarit
# Juuren package.json ja package-lock.json lisätään aina (npm workspaces asennetaan juuresta).
# synttarit ei käytä packages/-kansiota (16.12.2026); jos se alkaa käyttää, lisää polku packages.
#
# Paikallinen testi: VERCEL_GIT_PREVIOUS_SHA=<sha> bash scripts/vercel-ohita.sh apps/tietoniekka packages

set -u

rakenna() { echo "vercel-ohita: RAKENNETAAN – $1"; exit 1; }
ohita() { echo "vercel-ohita: OHITETAAN – $1"; exit 0; }

[ "$#" -ge 1 ] || rakenna "polkuja ei annettu"

juuri=$(git rev-parse --show-toplevel 2>/dev/null) || rakenna "ei git-repoa"
cd "$juuri" || rakenna "repon juureen ei päästy"

for polku in "$@"; do
  [ -e "$polku" ] || rakenna "polkua '$polku' ei ole repossa (kirjoitusvirhe?)"
done

nyt=$(git rev-parse --verify --quiet HEAD) || rakenna "HEAD puuttuu"

# Preview vain pyynnöstä (Heikki 20.12.2026, Vercelin build-kulut): näiden projektien Clauden
# haarojen (claude/*) preview-julkaisut ohitetaan, ellei commit-viestissä ole merkintää [preview].
# Tuotanto (main) ja muut haarat toimivat kuten ennen. Previewn saa tilattua esim. tyhjällä
# commitilla: git commit --allow-empty -m "[preview] esikatselutestiä varten"
PREVIEW_PYYNNOSTA_POLUT="apps/tietoniekka"
PREVIEW_PYYNNOSTA_HAARAT="claude/*"
if [ "${VERCEL_ENV:-}" = "preview" ]; then
  koskee=""
  for polku in $PREVIEW_PYYNNOSTA_POLUT; do [ "$1" = "$polku" ] && koskee=1; done
  haara=${VERCEL_GIT_COMMIT_REF:-}
  # shellcheck disable=SC2254
  case "$haara" in $PREVIEW_PYYNNOSTA_HAARAT) ;; *) koskee="" ;; esac
  if [ -n "$koskee" ]; then
    viesti=${VERCEL_GIT_COMMIT_MESSAGE:-$(git log -1 --format=%B "$nyt" 2>/dev/null)}
    case "$viesti" in
      *"[preview]"*) echo "vercel-ohita: [preview]-merkintä löytyi, jatketaan muutostarkistukseen" ;;
      *) ohita "preview haarasta $haara vain pyynnöstä (lisää commit-viestiin [preview])" ;;
    esac
  fi
fi

edellinen=${VERCEL_GIT_PREVIOUS_SHA:-}

# Preview vain omista muutoksista (Heikki 27.12.2026): Tietoniekan haarat rakensivat previewn myös näille projekteille,
# koska uudella haaralla ei ole edellistä julkaisua. Ohitetaan, kun haara ei ole muuttanut projektin polkuja sen jälkeen,
# kun se erosi mainista; [preview] ei muuta tätä. Jos eroamiskohtaa ei löydy, jatketaan tavalliseen tarkistukseen.
PREVIEW_OMISTA_POLUT="apps/juntti admin apps/synttarit"
if [ "${VERCEL_ENV:-}" = "preview" ] && [ "$edellinen" != "$nyt" ]; then
  for polku in $PREVIEW_OMISTA_POLUT; do
    [ "$1" = "$polku" ] || continue
    raja=""
    command -v timeout >/dev/null 2>&1 && raja="timeout 60"
    # Vercelin kloonissa ei ole origin-etärepoa (todettu 27.12.2026), joten haetaan julkisen repon osoitteesta.
    eta=${VERCEL_OHITA_ETA:-https://github.com/LakeBoodom/juntti-platform.git}
    GIT_TERMINAL_PROMPT=0 $raja git fetch --quiet --no-tags --depth=200 "$eta" \
      "+refs/heads/main:refs/vercel-ohita/main" "$nyt" 2>&1 | head -3
    kanta=$(git merge-base refs/vercel-ohita/main "$nyt" 2>/dev/null) || kanta=""
    if [ -n "$kanta" ] && git diff --quiet "$kanta" "$nyt" -- "$@" package.json package-lock.json; then
      ohita "haara ei ole muuttanut projektin polkuja mainiin verrattuna: $*"
    fi
    [ -n "$kanta" ] || echo "vercel-ohita: eroamiskohtaa mainista ei löytynyt, jatketaan tavalliseen tarkistukseen"
  done
fi

[ -n "$edellinen" ] || rakenna "ei edellistä onnistunutta julkaisua tällä haaralla"

lyhyt() { git rev-parse --short "$1" 2>/dev/null || printf '%.7s' "$1"; }

# Vercel kloonaa matalana; vanha julkaisu voi puuttua. Yritetään hakea se, muuten rakennetaan.
if ! git cat-file -e "${edellinen}^{commit}" 2>/dev/null; then
  aikaraja=""
  command -v timeout >/dev/null 2>&1 && aikaraja="timeout 60"
  GIT_TERMINAL_PROMPT=0 $aikaraja git fetch --quiet --no-tags --depth=1 origin "$edellinen" >/dev/null 2>&1
  git cat-file -e "${edellinen}^{commit}" 2>/dev/null \
    || rakenna "edellinen julkaisu $(lyhyt "$edellinen") puuttuu kloonista eikä hakeminen onnistunut"
fi

[ "$(git rev-parse "${edellinen}^{commit}")" != "$nyt" ] \
  || rakenna "sama commit kuin edellinen julkaisu (uudelleenjulkaisu)"

polut=("$@" package.json package-lock.json)
vali="$(lyhyt "$edellinen")..$(lyhyt "$nyt")"

git diff --quiet "$edellinen" "$nyt" -- "${polut[@]}"
tulos=$?

case $tulos in
  0) ohita "ei muutoksia väliltä $vali poluissa: ${polut[*]}" ;;
  1)
    echo "vercel-ohita: muuttuneet tiedostot ($vali):"
    git diff --name-only "$edellinen" "$nyt" -- "${polut[@]}" | head -20 | sed 's/^/  /'
    rakenna "muutoksia väliltä $vali"
    ;;
  *) rakenna "git diff epäonnistui (koodi $tulos)" ;;
esac
