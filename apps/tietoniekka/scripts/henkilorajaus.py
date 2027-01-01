#!/usr/bin/env python3
"""Henkilökuvien kohdistus 16:10-korttiin (kokoelmabanneri, Heikki 1.1.2027).

Etsii kasvot jokaisesta kuvasta kansioissa public/20/henkilot/k ja public/20/henkilot/hero ja kirjoittaa object-positionin tiedostoon
lib/promo/henkilorajaus.json. Aja, kun henkilökuvia tulee lisää; kuva, jota listalla ei ole, käyttää kohdistusta "50% 22%".

  pip install mediapipe pillow
  curl -o /tmp/bf.tflite https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/latest/blaze_face_short_range.tflite
  python3 scripts/henkilorajaus.py /tmp/bf.tflite
"""
import json
import sys
from pathlib import Path

import mediapipe as mp
import numpy as np
from mediapipe.tasks import python as P
from mediapipe.tasks.python import vision as V
from PIL import Image

JUURI = Path(__file__).resolve().parent.parent
HENKILOT = JUURI / "public/20/henkilot"
SUHDE = 1.6
# Pään keskikohta kortin korkeudesta ja paljonko se on kasvojen laatikon keskikohdan yläpuolella.
PAAN_PAIKKA, PAAN_NOSTO = .46, .12

etsin = V.FaceDetector.create_from_options(V.FaceDetectorOptions(base_options=P.BaseOptions(model_asset_path=sys.argv[1]), min_detection_confidence=.4))


def kasvot_alueelta(im, x, y, koko, W, H):
    r = etsin.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.asarray(im.crop((x, y, x + koko[0], y + koko[1]))).copy()))
    for d in r.detections:
        b = d.bounding_box
        yield (b.origin_x + b.width / 2 + x) / W, (b.origin_y + b.height / 2 + y) / H, b.height / H, d.categories[0].score


def paakasvot(im):
    """Koko kuva, neliöt ja pienemmät neliöt: pienetkin kasvot löytyvät. Valitaan kasvot, jotka löytyvät useimmin ja suurimpina."""
    W, H = im.size
    a, b = min(W, H), int(min(W, H) * .6)
    c = list(kasvot_alueelta(im, 0, 0, (W, H), W, H))
    for y in np.linspace(0, H - a, 4 if H > a else 1):
        for x in np.linspace(0, W - a, 3 if W > a else 1):
            c += kasvot_alueelta(im, int(x), int(y), (a, a), W, H)
    for y in np.linspace(0, H - b, 6):
        for x in np.linspace(0, W - b, 3):
            c += [z for z in kasvot_alueelta(im, int(x), int(y), (b, b), W, H) if z[3] > .7]
    return max(c, key=lambda z: sum(w[3] * w[2] ** .5 for w in c if abs(w[0] - z[0]) < .1 and abs(w[1] - z[1]) < .07) + z[3] * .01, default=None)


tulos, ilman = {}, []
for p in sorted([*HENKILOT.glob("k/*.webp"), *HENKILOT.glob("hero/*.webp")]):
    im = Image.open(p).convert("RGB")
    h = im.width / SUHDE / im.height  # kortissa näkyvä osuus kuvan korkeudesta
    if h > .99:
        continue
    f = paakasvot(im)
    avain = p.relative_to(HENKILOT).with_suffix("").as_posix()
    if f is None:
        ilman.append(avain)
        continue
    tulos[avain] = round(min(1, max(0, (f[1] - PAAN_NOSTO * f[2] - PAAN_PAIKKA * h) / (1 - h))) * 100)
(JUURI / "lib/promo/henkilorajaus.json").write_text(json.dumps(tulos, ensure_ascii=False, indent=0, sort_keys=True) + "\n")
print(len(tulos), "kuvaa. Kasvoja ei löytynyt:", ", ".join(ilman) or "-")
