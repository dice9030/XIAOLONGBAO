"""Fondos y texturas de The Wok: disco hero, bandeja de madera, papel de carta,
grano de película y brasas. Sin stock ni IA.
Uso: .venv-img/Scripts/python.exe -I backgrounds.py [nombre ...]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from PIL import Image, ImageDraw  # noqa: E402
from scipy import ndimage as ndi  # noqa: E402
from engine import (Scene, window, ellipse, rbox, pillow, rim_profile, fbm, fbm_tile,  # noqa: E402
                    L, render, save, smooth, hexc, to_srgb, to_lin, glow_point, bloom,
                    vignette, to_u8, OUT_DIR)


def disc_bg():
    """Disco beige #E5C8A6 del hero: cerámica sutil y aro grabado."""
    W = 1600
    c = 800.0
    R = 770.0
    S = Scene(W, W)
    x0, y0, X, Y = window(c, c, R, R)
    m, rho, u, v = ellipse(X, Y, c, c, R, R)
    r_px = rho * R
    H = rim_profile(rho, 0.03, 9.0)
    groove = np.exp(-((r_px - 0.66 * R) / 5.0) ** 2)
    groove2 = np.exp(-((r_px - 0.715 * R) / 2.0) ** 2) * 0.6
    H = H - 1.8 * groove - 1.0 * groove2 + 0.12 * fbm(m.shape[0], m.shape[1], 301, cells=(40, 40), octaves=2)
    mot = fbm(m.shape[0], m.shape[1], 302, cells=(4, 4), octaves=4)
    fine = fbm(m.shape[0], m.shape[1], 303, cells=(90, 90), octaves=2)
    A = L("#E5C8A6")[None, None, :] * (1 + 0.018 * mot + 0.012 * fine)[..., None]
    A = A * (1 - 0.05 * groove)[..., None]
    S.paint(x0, y0, m, H=H.astype(np.float32), A=A.astype(np.float32), G=0.22)
    return render(S, light=(-0.4, -0.5, 0.76), amb=0.42, spec_k=0.45, spec_pow=40,
                  sheen_k=0.06, ao_k=0.5, shadow_off=(16, 20), sh_sigma=16, sh_k=0.42,
                  contact=0.25, grain=0.004, seed=31)


def tray_wood():
    """Bandeja de madera oscura vista desde arriba (1400x900)."""
    hh, ww = 900, 1400
    S = Scene(hh, ww)
    cx, cy, hx, hy, rr = 700.0, 450.0, 646.0, 408.0, 80.0
    x0, y0, X, Y = window(cx, cy, hx, hy)
    m, depth, u, v = rbox(X, Y, cx, cy, hx, hy, 0.0, rr)
    H = (6 + pillow(depth, 18)).astype(np.float32)
    warp = fbm(m.shape[0], m.shape[1], 201, cells=(2, 3), octaves=4)
    ph = (Y - y0 + 60 * warp) / 70.0
    ring = (0.5 + 0.5 * np.sin(2 * np.pi * ph)) ** 3
    fiber = fbm(m.shape[0], m.shape[1], 202, cells=(1, 260), octaves=4)
    dark = L("#3A1F12")
    mid = L("#6C4126")
    A = dark[None, None, :] + (mid - dark)[None, None, :] * ring[..., None]
    A = A * (1 + 0.07 * fiber + 0.03 * fbm(m.shape[0], m.shape[1], 203, cells=(6, 2), octaves=3))[..., None]
    H = H + 0.4 * fiber
    S.paint(x0, y0, m, H=H, A=A.astype(np.float32), G=0.5)
    return render(S, amb=0.30, spec_k=0.55, spec_pow=50, sheen_k=0.08, shadow_off=(14, 16),
                  sh_k=0.55, contact=0.3, grain=0.005, seed=32)


def paper(seed, name, stain=False):
    """Papel crema #F1E7DB: fibras, manchas leves y borde envejecido (1000x1400, opaco)."""
    h, w = 1400, 1000
    base = L("#F1E7DB")
    big = fbm(h, w, seed, cells=(2, 2), octaves=3)
    mid = fbm(h, w, seed + 1, cells=(9, 7), octaves=4)
    tooth = fbm(h, w, seed + 3, cells=(90, 70), octaves=2)
    tone = 1 + 0.010 * big + 0.005 * mid + 0.012 * tooth
    rgb = base[None, None, :] * tone[..., None]
    # fibras
    layer = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(layer)
    rng = np.random.default_rng(seed + 7)
    for _ in range(3000):
        x, y = rng.uniform(0, w), rng.uniform(0, h)
        a = rng.uniform(0, np.pi * 2)
        ln = rng.uniform(8, 34)
        bend = rng.normal(0, 0.25)
        pts = []
        for t in np.linspace(0, 1, 6):
            aa = a + bend * t
            pts.append((x + ln * t * np.cos(aa), y + ln * t * np.sin(aa)))
        d.line(pts, fill=int(rng.uniform(40, 150)), width=1)
    fib = np.asarray(layer, np.float32) / 255.0
    fib = ndi.gaussian_filter(fib, 0.5)
    rgb = rgb * (1 - 0.30 * np.clip(fib, 0, 1))[..., None]
    # borde envejecido: tono ocre irregular hacia los bordes
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    de = np.minimum(np.minimum(xx, w - xx), np.minimum(yy, h - yy))
    edge_noise = fbm(h, w, seed + 2, cells=(6, 6), octaves=4)
    age = 1 - smooth(0, 160, de + 12 * edge_noise)
    aged = L("#D2B68E")
    k_age = 0.22 * age ** 2.0
    rgb = rgb * (1 - k_age)[..., None] + aged[None, None, :] * k_age[..., None]
    if stain:
        # anillo de café muy suave y mancha tenue
        r = np.hypot(xx - 640, yy - 960)
        ring = ndi.gaussian_filter(np.exp(-((r - 170) / 9) ** 2), 4) * 0.07
        rgb = rgb * (1 - ring)[..., None]
        blot = np.exp(-(np.hypot(xx - 300, yy - 300) / 140) ** 2) * 0.03
        rgb = rgb * (1 - blot)[..., None]
    rgb = rgb + np.random.default_rng(seed + 9).normal(0, 0.005, rgb.shape).astype(np.float32)
    out = to_u8(to_srgb(rgb))
    return save(out, name)


def grain_png():
    """Grano de película tileable 512x512 (gris centrado en 128; usar con mix-blend-mode: overlay)."""
    n = fbm_tile(512, 512, 401, sigma=0.8)
    g = (np.clip(np.round((128 + 46 * n) / 8.0), 0, 31) * 8).astype(np.uint8)  # 32 niveles: PNG más ligero
    return save(g, "grain.png")  # 2D (modo L)


def embers():
    """Brasas sobre #1A0C0A para la pantalla de carga (1920x1080)."""
    h, w = 1080, 1920
    img = np.empty((h, w, 3), np.float32)
    img[:] = hexc("#1A0C0A")
    img = glow_point(img, 960, 700, 1000, "#46160C", 1.0)
    rng = np.random.default_rng(501)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    # bokeh lejano
    for _ in range(26):
        cx, cy = rng.uniform(0, w), rng.uniform(h * 0.3, h)
        rad = rng.uniform(30, 110)
        d = np.hypot(xx - cx, yy - cy)
        ring = smooth(rad * 0.85, rad, rad - 0.0 + 0 * d) * 0
        disc = np.clip((rad - d) / 10.0, 0, 1) * 0.03 * rng.uniform(0.5, 1.0)
        img = img + disc[..., None] * hexc("#FF5A1F")[None, None, :]
    # brasas
    for _ in range(300):
        cx, cy = rng.uniform(0, w), rng.uniform(h * 0.35, h)
        s = rng.uniform(0.9, 3.2)
        amp = rng.uniform(0.35, 1.0) * (0.5 + 0.5 * (cy / h))
        col = hexc("#FFC21A") if rng.uniform() < 0.3 else hexc("#FF5A1F")
        R = int(s * 6)
        x0, y0 = int(cx) - R, int(cy) - R
        xa, xb = max(0, x0), min(w, x0 + 2 * R + 1)
        ya, yb = max(0, y0), min(h, y0 + 2 * R + 1)
        ly, lx = np.mgrid[ya:yb, xa:xb].astype(np.float32)
        g = np.exp(-(((lx - cx) ** 2 + (ly - cy) ** 2) / (2 * s * s))) * amp
        core = np.exp(-(((lx - cx) ** 2 + (ly - cy) ** 2) / (2 * (s * 0.45) ** 2))) * amp * 0.6
        add = (g[..., None] * col * 0.85 + core[..., None] * np.array([1, 0.9, 0.6], np.float32))
        img[ya:yb, xa:xb] = 1 - (1 - img[ya:yb, xa:xb]) * (1 - np.clip(add, 0, 1))
    img = bloom(img, thresh=0.5, sigma=14, k=0.7)
    img = vignette(img, k=0.5)
    img = img + np.random.default_rng(502).normal(0, 0.012, img.shape).astype(np.float32)
    return save(to_u8(img), "embers.webp")


if __name__ == "__main__":
    names = sys.argv[1:] or ["disc-bg", "tray-wood", "paper-1", "paper-2", "grain", "embers"]
    for nm in names:
        if nm == "disc-bg":
            save(disc_bg(), "disc-bg.webp")
        elif nm == "tray-wood":
            save(tray_wood(), "tray-wood.webp")
        elif nm == "paper-1":
            paper(111, "paper-1.webp")
        elif nm == "paper-2":
            paper(222, "paper-2.webp", stain=True)
        elif nm == "grain":
            grain_png()
        elif nm == "embers":
            embers()
