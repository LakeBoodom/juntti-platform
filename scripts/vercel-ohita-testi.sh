#!/usr/bin/env bash
# Testit scripts/vercel-ohita.sh:lle synteettisessä repossa. Aja: bash scripts/vercel-ohita-testi.sh "$PWD/scripts/vercel-ohita.sh"
set -u
SKRIPTI="$1"
T=$(mktemp -d); cd "$T"
export VERCEL_OHITA_ETA="file://$T/repo"
git init -q -b main repo; cd repo
git config user.email t@t; git config user.name t
git config uploadpack.allowReachableSHA1InWant true
mkdir -p apps/tietoniekka apps/juntti apps/synttarit admin packages/db packages/ai docs scripts
for f in apps/tietoniekka/a apps/juntti/a apps/synttarit/a admin/a packages/db/a packages/ai/a docs/a.md package.json package-lock.json; do echo 1 > $f; done
cp "$SKRIPTI" scripts/vercel-ohita.sh
git add -A; git commit -qm alku
c() { echo "$RANDOM" >> "$1"; git add -A; git commit -qm "$1"; git rev-parse HEAD; }
ok=0; fail=0
tarkista() { # nimi odotettu(0/1) projektikansio prev [polut...]
  local nimi=$1 odot=$2 kansio=$3 prev=$4; shift 4
  local syv; syv=$(echo "$kansio" | awk -F/ '{print NF}'); local ylos=""; for _ in $(seq $syv); do ylos="../$ylos"; done
  out=$(cd "$kansio" && VERCEL_GIT_PREVIOUS_SHA="$prev" bash "${ylos}scripts/vercel-ohita.sh" "$@" 2>&1); koodi=$?
  if [ $koodi -eq $odot ]; then ok=$((ok+1)); tila=OK; else fail=$((fail+1)); tila=VIRHE; fi
  printf '%-5s %-62s odotettu=%s saatu=%s | %s\n' "$tila" "$nimi" "$odot" "$koodi" "$(echo "$out" | tail -1)"
}
P0=$(git rev-parse HEAD)
# 1. useita committeja, viimeinen docs
c apps/tietoniekka/a >/dev/null; c docs/a.md >/dev/null
tarkista "1 koodi+docs, viimeinen docs (tietoniekka)" 1 apps/tietoniekka $P0 apps/tietoniekka packages
tarkista "1b sama push synttareille (ei omia muutoksia)" 0 apps/synttarit $P0 apps/synttarit
P1=$(git rev-parse HEAD)
# 2. vain docs
c docs/a.md >/dev/null
for p in "apps/tietoniekka packages" "apps/juntti packages" "admin packages" "apps/synttarit"; do
  set -- $p; tarkista "2 vain docs → $1" 0 $1 $P1 $p; done
P2=$(git rev-parse HEAD)
# 3. toisen sovelluksen muutos
c apps/juntti/a >/dev/null
tarkista "3 juntin muutos → tietoniekka ohittaa" 0 apps/tietoniekka $P2 apps/tietoniekka packages
tarkista "3b juntin muutos → juntti rakentaa" 1 apps/juntti $P2 apps/juntti packages
tarkista "3c juntin muutos → admin ohittaa" 0 admin $P2 admin packages
P3=$(git rev-parse HEAD)
# 4. puuttuva edellinen SHA
tarkista "4 VERCEL_GIT_PREVIOUS_SHA tyhjä → rakentaa" 1 apps/tietoniekka "" apps/tietoniekka packages
tarkista "4b tuntematon SHA, ei originia → rakentaa" 1 apps/tietoniekka deadbeefdeadbeefdeadbeefdeadbeefdeadbeef apps/tietoniekka packages
# 5. packages ja lockfile
c packages/ai/a >/dev/null
tarkista "5 packages/ai → admin rakentaa" 1 admin $P3 admin packages
tarkista "5b packages/ai → synttarit ohittaa" 0 apps/synttarit $P3 apps/synttarit
P4=$(git rev-parse HEAD)
c package-lock.json >/dev/null
tarkista "5c package-lock.json → synttarit rakentaa" 1 apps/synttarit $P4 apps/synttarit
# 6. sama commit
tarkista "6 sama commit kuin edellinen → rakentaa" 1 apps/tietoniekka $(git rev-parse HEAD) apps/tietoniekka packages
# 7. väärä polku
tarkista "7 polkua ei ole → rakentaa" 1 apps/tietoniekka $P4 apps/tietoniekk packages
# 8. matala klooni: edellinen puuttuu, haetaan originista
P5=$(git rev-parse HEAD)
c docs/a.md >/dev/null; c docs/a.md >/dev/null; c docs/a.md >/dev/null
c apps/tietoniekka/a >/dev/null; c docs/a.md >/dev/null
cd "$T"; git clone -q --depth=2 "file://$T/repo" klooni; cd klooni
git cat-file -e "$P5^{commit}" 2>/dev/null && echo "HUOM: P5 jo kloonissa" || echo "(P5 puuttuu matalasta kloonista, kuten pitää)"
tarkista "8 matala klooni, haku onnistuu, koodimuutos → rakentaa" 1 apps/tietoniekka $P5 apps/tietoniekka packages
cd "$T"; rm -rf klooni2; git clone -q --depth=2 "file://$T/repo" klooni2; cd klooni2
tarkista "8b matala klooni, haku onnistuu, ei muutoksia → ohittaa" 0 apps/juntti $P5 apps/juntti packages
cd "$T"; git clone -q --depth=2 "file://$T/repo" klooni3; cd klooni3; git remote set-url origin "file://$T/eiole"
tarkista "8c matala klooni, haku epäonnistuu → rakentaa" 1 apps/juntti $P5 apps/juntti packages
# 9. preview vain pyynnöstä (claude/*-haarat, tietoniekka)
cd "$T/repo"; P6=$(git rev-parse HEAD); c apps/tietoniekka/a >/dev/null; c apps/juntti/a >/dev/null
pv() { VERCEL_ENV=$1 VERCEL_GIT_COMMIT_REF=$2 VERCEL_GIT_COMMIT_MESSAGE=$3 tarkista "${@:4}"; }
pv preview claude/abc "korjaus" "9 claude/* preview ilman merkintää → ohittaa" 0 apps/tietoniekka $P6 apps/tietoniekka packages
pv preview claude/abc "korjaus [preview]" "9b claude/* preview + [preview] → rakentaa" 1 apps/tietoniekka $P6 apps/tietoniekka packages
pv preview claude/abc "[preview] tyhjä" "9c [preview] ilman edellistä julkaisua → rakentaa" 1 apps/tietoniekka "" apps/tietoniekka packages
pv production main "korjaus" "9d tuotanto mainista → rakentaa" 1 apps/tietoniekka $P6 apps/tietoniekka packages
pv preview feat/x "korjaus" "9e feat/* preview → rakentaa kuten ennen" 1 apps/tietoniekka $P6 apps/tietoniekka packages
pv preview claude/abc "korjaus" "9f haara ei eroa mainista → juntti ohittaa (27.12.2026)" 0 apps/juntti $P6 apps/juntti packages
# 10. preview vain omista muutoksista (juntti, admin, synttarit): uusi haara, matala klooni kuten Vercelissä
cd "$T/repo"; git checkout -q -b claude/tn; for _ in 1 2 3 4; do c apps/tietoniekka/a >/dev/null; done
git checkout -q -b claude/jn main; c apps/juntti/a >/dev/null; c docs/a.md >/dev/null; JN=$(git rev-parse HEAD); c apps/tietoniekka/a >/dev/null
git checkout -q main; c admin/a >/dev/null
git checkout -q -b claude/pk main; c packages/db/a >/dev/null; git checkout -q claude/tn; git merge -q -m "main haaraan" main; git checkout -q main
kl() { cd "$T"; rm -rf "k_$2"; git clone -q --depth="$1" --branch "claude/$2" "file://$T/repo" "k_$2"; cd "k_$2"; git remote remove origin; }  # Vercelin kloonissa ei ole originia
kl 2 tn
pv preview claude/tn "x [preview]" "10 tietoniekan haara → juntti ohittaa" 0 apps/juntti "" apps/juntti packages
pv preview claude/tn "x [preview]" "10b tietoniekan haara → admin ohittaa (main muutti adminia)" 0 admin "" admin packages
pv preview claude/tn "x [preview]" "10c tietoniekan haara → synttarit ohittaa" 0 apps/synttarit "" apps/synttarit
pv preview claude/tn "x [preview]" "10d tietoniekan haara → tietoniekka rakentaa" 1 apps/tietoniekka "" apps/tietoniekka packages
pv production main "x" "10e tuotanto ilman edellistä → juntti rakentaa" 1 apps/juntti "" apps/juntti packages
kl 1 jn
pv preview claude/jn "x" "10f juntin oma muutos → juntti rakentaa" 1 apps/juntti "" apps/juntti packages
pv preview claude/jn "x" "10g juntin muutos jo julkaistu → juntti ohittaa" 0 apps/juntti "$JN" apps/juntti packages
kl 1 pk
pv preview claude/pk "x" "10h packages-muutos → admin rakentaa" 1 admin "" admin packages
VERCEL_OHITA_ETA="file://$T/eiole"; git update-ref -d refs/vercel-ohita/main
pv preview claude/pk "x" "10i mainia ei saada → rakentaa" 1 apps/synttarit "" apps/synttarit
echo "== $ok OK, $fail VIRHETTÄ"; rm -rf "$T"; [ $fail -eq 0 ]
