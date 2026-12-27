#!/usr/bin/env python3
"""Pelipromojen pienet kuvat (brief 27.12.2026): Kumpi?-luontokysymysten lajit ja Kuvavisa-korttien kolme kuvaa (lajit, maalaukset ja rakennukset).

Kuvat ovat kuvavisojen (omat tiedostot ja oma Supabase-varasto) ja Luonto-sivun omia kuvia (lähteet /kuvien-lahteet), tästä vain 240 px:n kopiot kansioon
public/20/promo/lajit/ ja lista lib/promo/lajikuvat.json (lajin nimi -> tiedosto). Laji, jolla ei ole omaa kuvaa, jää
listalta pois, jolloin Kumpi?-kortti näyttää tekstilaatat.

Käyttö (apps/tietoniekka-kansiosta, .env.local paikallaan): python3 scripts/promo-kuvat.py
"""
import io
import json
import re
import unicodedata
import urllib.request
from pathlib import Path

from PIL import Image

JUURI = Path(__file__).resolve().parent.parent
PUBLIC = JUURI / "public"
ULOS = PUBLIC / "20" / "promo" / "lajit"
KOHDEULOS = PUBLIC / "20" / "promo" / "kuvavisat"
LISTA = JUURI / "lib" / "promo" / "lajikuvat.json"
LEVEYS = 240  # suurin näyttökoko 140 px (leveä promo)
# Kuvavisa-korttien lajit (lib/promo/data.ts KUVAVISAT), jos ne eivät ole Kumpi?-pelin lajeja.
LISAKSI = {"Mustikka", "Kielo", "Mänty"}
# Maalaukset- ja Rakennukset-korttien kohteet (kuvavisan oikea vastaus) kansioon public/20/promo/kuvavisat/.
KOHTEET = {"maalaukset": ["Mona Lisa", "Haavoittunut enkeli", "Huuto"], "rakennukset": ["Eiffel-torni", "Colosseum", "Big Ben"]}
# Kuvavisat-kortin vaakuna on sama kuva kuin kuvavisojen kokoelmassa, pienempänä.
VAAKUNA = ("20/kuvavisat/k/vaakunat.webp", "20/promo/vaakuna.webp")
# Lajit, joiden kuva on Luonto-sivulla eikä kuvavisoissa.
SIVULTA = {"Karhu": "/20/luonto/karhu-suomen-metsien-kuningas.webp", "Merikotka": "/20/luonto/merikotka-visa.webp"}

ENV = {k: v.strip('"') for k, v in (r.strip().split("=", 1) for r in (JUURI / ".env.local").read_text().splitlines() if "=" in r)}


def hae(kysely: str) -> list[dict]:
    avain = ENV["NEXT_PUBLIC_SUPABASE_ANON_KEY"]
    pyynto = urllib.request.Request(f"{ENV['NEXT_PUBLIC_SUPABASE_URL']}/rest/v1/{kysely}", headers={"apikey": avain, "Authorization": f"Bearer {avain}"})
    with urllib.request.urlopen(pyynto, timeout=60) as r:
        return json.load(r)


def lataa(lahde: str) -> Image.Image | None:
    """Oma kuva public-kansiosta tai omasta Supabase-varastosta. Muualla olevaa kuvaa ei kopioida."""
    if lahde.startswith("/"):
        tiedosto = PUBLIC / lahde.lstrip("/")
        return Image.open(tiedosto).convert("RGB") if tiedosto.is_file() else None
    if not lahde.startswith(ENV["NEXT_PUBLIC_SUPABASE_URL"]):
        return None
    with urllib.request.urlopen(lahde, timeout=60) as r:
        return Image.open(io.BytesIO(r.read())).convert("RGB")


def pienenna(im: Image.Image) -> Image.Image:
    return im.resize((LEVEYS, round(im.height * LEVEYS / im.width)), Image.LANCZOS) if im.width > LEVEYS else im


def slug(nimi: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFD", nimi.lower()).encode("ascii", "ignore").decode()).strip("-")


def main() -> None:
    lajit = {r["name"] for r in hae("fact_entities?kind=eq.species&select=name&limit=1000")}
    kuvat = {r["correct_option"]: r["image_url"] for r in hae("kuvavisas?active=eq.true&type=in.(linnut,elaimet,kasvit)&select=correct_option,image_url&order=id&limit=1000")}
    ULOS.mkdir(parents=True, exist_ok=True)
    KOHDEULOS.mkdir(parents=True, exist_ok=True)
    pienenna(Image.open(PUBLIC / VAAKUNA[0]).convert("RGB")).save(PUBLIC / VAAKUNA[1], "WEBP", quality=70, method=6)
    lista: dict[str, str] = {}
    for nimi in sorted(lajit | LISAKSI):
        lahde = SIVULTA.get(nimi) or kuvat.get(nimi)
        im = lataa(lahde) if lahde else None
        if not im:
            continue
        pienenna(im).save(ULOS / f"{slug(nimi)}.webp", "WEBP", quality=62, method=6)
        lista[nimi] = f"/20/promo/lajit/{slug(nimi)}.webp"
    for tyyppi, nimet in KOHTEET.items():
        rivit = {r["correct_option"]: r["image_url"] for r in hae(f"kuvavisas?active=eq.true&type=eq.{tyyppi}&select=correct_option,image_url&order=sort_order.desc&limit=1000")}
        for nimi in nimet:
            pienenna(lataa(rivit[nimi])).save(KOHDEULOS / f"{slug(nimi)}.webp", "WEBP", quality=70, method=6)
    LISTA.write_text(json.dumps(lista, ensure_ascii=False, indent=0) + "\n")
    print(f"{len(lista)} kuvaa, {sum(f.stat().st_size for f in ULOS.iterdir()) // 1024} kt. Ilman kuvaa: {', '.join(sorted(lajit - lista.keys()))}")


if __name__ == "__main__":
    main()
