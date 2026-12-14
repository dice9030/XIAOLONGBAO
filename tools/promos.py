"""Carteles de promoción 1200x1500 (fondo carmesí #B31140, franja amarilla a 20 grados).
Compone los platos ya generados. El texto NO va en la imagen: se deja la zona libre.
Uso: .venv-img/Scripts/python.exe -I promos.py [promo-special promo-dimsum]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from PIL import Image  # noqa: E402
from engine import hexc, smooth, save, OUT_DIR, to_u8, vignette  # noqa: E402

W, H = 1200, 1500


def base_poster(theta_deg=20.0, band_y=1040):
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.hypot((xx - 600) / 1.0, (yy - 620) / 1.0) / 900.0
    t = smooth(0.0, 1.0, np.clip(d, 0, 1))[..., None]
    a = hexc("#C8215A")
    b = hexc("#7E0A2A")
    img = a[None, None, :] + (b - a)[None, None, :] * t
    th = np.radians(theta_deg)
    dist = (xx - 600) * np.sin(th) - (yy - band_y) * np.cos(th)
    band = np.clip((90 - np.abs(dist)) / 1.2, 0, 1)
    edge = np.clip((104 - np.abs(dist)) / 1.2, 0, 1) - band
    img = img * (1 - band[..., None]) + hexc("#FFC21A")[None, None, :] * band[..., None]
    img = img * (1 - edge[..., None] * 0.9) + hexc("#FF5A1F")[None, None, :] * (edge * 0.9)[..., None]
    img = vignette(img, k=0.32)
    img = img + np.random.default_rng(77).normal(0, 0.012, img.shape).astype(np.float32)
    return Image.fromarray(to_u8(np.clip(img, 0, 1)), "RGB").convert("RGBA")


def load_dish(name, size):
    im = Image.open(os.path.join(OUT_DIR, name)).convert("RGBA")
    return im.resize((size, size), Image.LANCZOS)


def promo_special():
    poster = base_poster(band_y=1040)
    dish = load_dish("dish-wontons.webp", 880)
    poster.alpha_composite(dish, (160, 470))
    return poster


def promo_dimsum():
    poster = base_poster(band_y=980)
    dish = load_dish("dish-dimsum.webp", 900)
    poster.alpha_composite(dish, (150, 480))
    # sello circular amarillo vacío (el número "22" lo pone el HTML)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    cx, cy, r = 980, 360, 120
    dist = np.hypot(xx - cx, yy - cy)
    disc = np.clip(r - dist + 0.5, 0, 1)
    ring = np.clip(1 - np.abs(dist - (r - 14)) / 1.5, 0, 1) * (np.sin(np.arctan2(yy - cy, xx - cx) * 28) > 0)
    seal = np.dstack([disc * 0 + 1] * 3 + [disc])
    arr = np.array(poster).astype(np.float32) / 255
    col = hexc("#FFC21A")[None, None, :] * np.ones((H, W, 1), np.float32)
    col = col * (1 - 0.35 * ring[..., None]) + hexc("#8A0A24")[None, None, :] * (0.35 * ring)[..., None]
    a = disc[..., None]
    arr[..., :3] = arr[..., :3] * (1 - a) + col * a
    arr[..., 3] = 1
    return Image.fromarray(to_u8(arr), "RGBA")


if __name__ == "__main__":
    names = sys.argv[1:] or ["promo-special", "promo-dimsum"]
    for nm in names:
        img = promo_special() if nm == "promo-special" else promo_dimsum()
        os.makedirs(OUT_DIR, exist_ok=True)
        path = os.path.join(OUT_DIR, nm + ".webp")
        img.convert("RGB").save(path, "WEBP", quality=88, method=6)
        print(nm, img.size, round(os.path.getsize(path) / 1024), "KB")
