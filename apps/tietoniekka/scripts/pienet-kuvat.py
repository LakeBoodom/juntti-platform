#!/usr/bin/env python3
"""Pienet korttikuvat kokoelmasivuille (Heikki 25.12.2026: sivun paino noin 1 Mt).

Kokoelmasivun visakortti on puhelimessa puoli ruutua leveä (162 CSS-pikseliä), joten 720–1600 px:n kuva on siihen liian iso.
Skripti tekee kopiot kansioon public/20/pieni/<leveys>/ ja listaa ne tiedostoon lib/pienetKuvat.json. Sivu käyttää kopiota,
jos se on listassa, muuten alkuperäistä kuvaa (lib/pieniKuva.ts). Uuden visan kuva toimii siis heti, mutta kevenee vasta,
kun skripti on ajettu.

Käyttö (apps/tietoniekka-kansiosta, sivusto käynnissä: npx next start -p 3100):
  python3 scripts/pienet-kuvat.py http://localhost:3100
Visasivun kuvakaista (640) ja Pelaa myös nämä -kortit (360): visojen hero_image-kuvat luetaan kannasta, kun ympäristössä on
NEXT_PUBLIC_SUPABASE_URL ja NEXT_PUBLIC_SUPABASE_ANON_KEY. Ilman niitä entiset kopiot säilyvät listassa.
"""
import html
import json
import os
import re
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from PIL import Image

JUURI = Path(__file__).resolve().parent.parent
PUBLIC = JUURI / "public"
LISTA = JUURI / "lib" / "pienetKuvat.json"
KOKOELMAT = """musiikki kulttuuri nostalgia tiede tv elokuvat matkakohteet vaalit juhlat tunnetut-henkilot kaupungit historia
jaakiekko urheilu luonto euroviisut jalkapallo""".split()
KORTTI, ISO, LOGO = 360, 640, 240
# Isossa kortissa (Päivän visa) näkyvät kuvat, joista ei ole korttikokoa, juontajakuva sekä promojen ja megavisojen kuvat.
ISOT = ["20/juhlat/*.webp", "20/kesa/*.webp", "20/vaalit/visat/*.webp", "juontajat/molemmat-innostuneet-800.webp",
        "20/aikamatka/hero-900.webp", "20/kerrostalo/mikko-kurkkii-800.webp", "20/saaniekka/hero-800.webp",
        "20/megavisat/mega-*.webp"]
LOGOT = {"/20/tupla/logo.webp"}


def sivun_kuvat(osoite: str, slug: str) -> set[str]:
    with urllib.request.urlopen(f"{osoite}/kokoelma/{slug}", timeout=60) as r:
        sivu = r.read().decode()
    return {html.unescape(s) for s in re.findall(r'<img[^>]*?src="(/[^"]+)"', sivu)}


def visojen_kuvat() -> set[str]:
    osoite, avain = os.environ.get("NEXT_PUBLIC_SUPABASE_URL"), os.environ.get("NEXT_PUBLIC_SUPABASE_ANON_KEY")
    if not osoite or not avain:
        return set()
    haku = f"{osoite}/rest/v1/quizzes?select=hero_image&status=eq.published&hero_image=like./*&limit=1000"
    with urllib.request.urlopen(urllib.request.Request(haku, headers={"apikey": avain}), timeout=60) as r:
        return {x["hero_image"] for x in json.load(r)}


def tee(tyo: tuple[str, int]) -> tuple[int, str] | None:
    lahde, leveys = tyo
    tiedosto = PUBLIC / lahde.lstrip("/")
    if tiedosto.suffix not in (".webp", ".jpg", ".jpeg", ".png") or not tiedosto.is_file() or lahde.startswith("/20/pieni/"):
        return None
    im = Image.open(tiedosto)
    ulos = PUBLIC / "20" / "pieni" / str(leveys) / lahde.lstrip("/").removeprefix("20/")
    ulos = ulos.with_suffix(".webp")
    if im.width <= leveys * 1.2:
        return None
    if not ulos.exists() or ulos.stat().st_mtime < tiedosto.stat().st_mtime:
        ulos.parent.mkdir(parents=True, exist_ok=True)
        lapinakyva = im.mode in ("RGBA", "LA", "P")
        im = im.convert("RGBA" if lapinakyva else "RGB").resize((leveys, round(im.height * leveys / im.width)), Image.LANCZOS)
        im.save(ulos, "WEBP", quality=62, method=6)
    if ulos.stat().st_size > tiedosto.stat().st_size * 0.85:
        ulos.unlink()
        return None
    return leveys, lahde


def main() -> None:
    osoite = sys.argv[1].rstrip("/")
    with ThreadPoolExecutor(4) as t:
        kortit = set().union(*t.map(lambda s: sivun_kuvat(osoite, s), KOKOELMAT))
    vanhat = json.loads(LISTA.read_text()) if LISTA.exists() else {}
    kortit |= set(vanhat.get(str(KORTTI), []))
    isot = {"/" + str(p.relative_to(PUBLIC)) for malli in ISOT for p in PUBLIC.glob(malli)}
    visat = visojen_kuvat()
    isot |= visat | set(vanhat.get(str(ISO), []))
    # Visasivun aihetiilet (lib/kokoelmat/rekisteri.ts).
    kortit |= {"/" + str(p.relative_to(PUBLIC)) for p in PUBLIC.glob("20/etusivu/aihe-*.webp")}
    # Visojen korttirajaukset: kokoelmabanneri voi näyttää visan, jota ei ole minkään kokoelmasivun näkyvissä osioissa (1.1.2027).
    kortit |= {"/" + str(p.relative_to(PUBLIC)) for p in PUBLIC.glob("20/*/k/*.webp")}
    kortit = (kortit | isot) - LOGOT - {f for f in isot if f.startswith("/juontajat")}
    with ThreadPoolExecutor(4) as t:
        valmiit = [x for x in t.map(tee, [(k, KORTTI) for k in kortit] + [(k, ISO) for k in isot] + [(k, LOGO) for k in LOGOT]) if x]
    LISTA.write_text(json.dumps({str(l): sorted(k for lev, k in valmiit if lev == l) for l in (LOGO, KORTTI, ISO)}, indent=0) + "\n")
    for l in (KORTTI, ISO):
        kansio = list((PUBLIC / "20" / "pieni" / str(l)).rglob("*.webp"))
        koot = [p.stat().st_size for p in kansio]
        print(l, len(koot), "kuvaa, keskimäärin", sum(koot) // max(1, len(koot)) // 1024, "kt, yhteensä", sum(koot) // 2**20, "Mt")


if __name__ == "__main__":
    main()
