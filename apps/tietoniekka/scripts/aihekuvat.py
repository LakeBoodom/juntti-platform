#!/usr/bin/env python3
"""Etusivun Pelaa aiheittain -kuvat ryhmän värillä (Heikki 2.1.2027).

Alkuperäiset kuvat eivät muutu: kokoelmasivut, tulosnäkymät ja hubit käyttävät niitä. Kohteet public/20/etusivu/aiheet/:
  <slug>.webp      720 × 450, iso nosto. Ei aiheille, joita ei nosteta (ks. AIHEET).
  <slug>-240.webp  240 × 150, rivi.
Kuvasääntö: yksi selvä kohde, ei kollaaseja, kohde keskellä tai ylhäällä.

Uusi kokoelma: lisää rivi AIHEET-tauluun ja ryhmä tiedostoon lib/etusivunAiheet.ts, ja aja tämä (apps/tietoniekka-kansiosta):
  python3 scripts/aihekuvat.py
"""
from pathlib import Path

from PIL import Image, ImageOps

PUBLIC = Path(__file__).resolve().parent.parent / "public"
KOHDE = PUBLIC / "20" / "etusivu" / "aiheet"
NOSTO, RIVI = (720, 450), (240, 150)

SAVYT = {  # tumma, keski, vaalea
    "viihde": ("#1a0f2b", "#a65ce0", "#f6e9ff"),
    "urheilu": ("#071a26", "#2f93c4", "#e8f7ff"),
    "suomi": ("#1c1206", "#c98519", "#fff2d6"),
    "maailma": ("#240d08", "#cf5a3c", "#ffece4"),
}
E_ = "20/etusivu/aihe-"
# slug: (sävy tai None = omat värit, lähde, kohdistus x ja y, rajaus koko kuvasta, rivin oma rajaus, tehdäänkö nosto)
AIHEET = {
    "musiikki": ("viihde", E_ + "musiikki.webp", (.5, .5), None, None, True),
    # Kollaasin tilalla Vesa-Matti Loiri. Lähde on 320 px leveä, joten vain rivi.
    "tunnetut-henkilot": ("viihde", "20/henkilot/k/vesa-matti-loiri-2011-30eeaa.webp", (.5, .5), (0, 42, 320, 242), None, False),
    "elokuvat": ("viihde", E_ + "elokuvat.webp", (.5, .5), None, None, True),
    "tv": ("viihde", E_ + "tv.webp", (.5, .5), None, None, True),
    "euroviisut": ("viihde", E_ + "euroviisut.webp", (.5, .5), None, None, True),
    "urheilu": ("urheilu", E_ + "urheilu.webp", (.5, .5), None, None, True),
    # Rivillä tiukka rajaus pelaajaan, jotta kasvot erottuvat.
    "jaakiekko": ("urheilu", E_ + "jaakiekko.webp", (.5, .5), None, (300, 60, 588, 240), True),
    "jalkapallo": ("urheilu", E_ + "jalkapallo.webp", (.5, .5), None, None, True),
    "historia": ("suomi", E_ + "historia.webp", (.5, .5), None, None, True),
    # Kollaasista pelkkä televisio.
    "nostalgia": ("suomi", "20/nostalgia/kortti.webp", (.5, .5), (0, 40, 370, 271), None, False),
    "kaupungit": ("suomi", E_ + "kaupungit.webp", (.5, .5), None, None, True),
    "luonto": ("suomi", E_ + "luonto.webp", (.5, .5), None, None, True),
    "vaalit": ("suomi", "20/vaalit/hero-kortti.webp", (.5, .45), None, None, True),
    "matkakohteet": ("maailma", "20/maantieto/suomen-majakat-kortti.webp", (.56, .5), None, None, True),
    "juhlat": ("maailma", E_ + "juhlat.webp", (.5, .5), None, None, True),
    "kulttuuri": ("maailma", E_ + "kulttuuri.webp", (.5, .5), None, None, True),
    "tiede": ("maailma", E_ + "tiede.webp", (.5, .5), None, None, True),
    "lapset": (None, "20/lapset/aihe-elaimet.webp", (.72, .5), None, None, False),
}


def savyta(kuva: Image.Image, ryhma: str) -> Image.Image:
    tumma, keski, vaalea = SAVYT[ryhma]
    harmaa = ImageOps.autocontrast(kuva.convert("L"), cutoff=1)
    return ImageOps.colorize(harmaa, tumma, vaalea, keski, midpoint=120)


def tallenna(kuva: Image.Image, koko: tuple[int, int], kohdistus: tuple[float, float], nimi: str, laatu: int) -> None:
    ulos = KOHDE / f"{nimi}.webp"
    ImageOps.fit(kuva, koko, Image.LANCZOS, centering=kohdistus).save(ulos, "WEBP", quality=laatu, method=6)
    print(f"{ulos.name}  {ulos.stat().st_size / 1024:.1f} kB")


if __name__ == "__main__":
    KOHDE.mkdir(parents=True, exist_ok=True)
    for slug, (savy, lahde, kohdistus, rajaus, rivirajaus, nosto) in AIHEET.items():
        kuva = Image.open(PUBLIC / lahde).convert("RGB")
        if rajaus:
            kuva = kuva.crop(rajaus)
        if savy:
            kuva = savyta(kuva, savy)
        if nosto:
            tallenna(kuva, NOSTO, kohdistus, slug, 74)
        tallenna(kuva.crop(rivirajaus) if rivirajaus else kuva, RIVI, kohdistus, f"{slug}-240", 76)
