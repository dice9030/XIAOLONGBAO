"""Ilustraciones de ambiente sin personas: ambient-1..5 (900x1400) y mood-1..4 (900x900).
Uso: .venv-img/Scripts/python.exe -I scenes.py [nombre ...]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from PIL import Image, ImageDraw, ImageFont  # noqa: E402
from scipy import ndimage as ndi  # noqa: E402
from engine import (fbm, hexc, smooth, screen, bloom, vignette, glow_point, to_u8,  # noqa: E402
                    save, ellipse)


class Canvas:
    def __init__(self, w, h):
        self.w, self.h = w, h
        self.yy, self.xx = np.mgrid[0:h, 0:w].astype(np.float32)
        self.img = np.zeros((h, w, 3), np.float32)

    def grad(self, top, bot):
        t = np.clip(self.yy / (self.h - 1), 0, 1)[..., None]
        a, b = hexc(top), hexc(bot)
        self.img = a[None, None, :] + (b - a)[None, None, :] * t
        return self

    def add(self, layer, k=1.0):
        self.img = screen(self.img, np.clip(layer * k, 0, 1))

    def over(self, rgb, a):
        a = np.clip(a, 0, 1)[..., None]
        self.img = self.img * (1 - a) + np.asarray(rgb, np.float32) * a

    def glow(self, cx, cy, r, color, k=1.0):
        self.img = glow_point(self.img, cx, cy, r, color, k)

    def ellipse(self, cx, cy, ax, ay, rot, rgb, alpha=1.0):
        m, rho, u, v = ellipse(self.xx, self.yy, cx, cy, ax, ay, rot)
        self.over(rgb, m * alpha)
        return rho

    def bokeh(self, rng, n, color, rmin=14, rmax=60, amp=0.05, ymin=0, ymax=None):
        ymax = ymax or self.h
        for _ in range(n):
            cx, cy = rng.uniform(0, self.w), rng.uniform(ymin, ymax)
            r = rng.uniform(rmin, rmax)
            d = np.hypot(self.xx - cx, self.yy - cy)
            disc = np.clip((r - d) / 2.5, 0, 1) * rng.uniform(amp * 0.4, amp)
            edge = np.clip(1 - np.abs(d - r) / 3, 0, 1) * amp * 0.5
            self.over(hexc(color), disc + edge * 0.4)

    def finish(self, rng, bloom_k=0.6, vig=0.45, grain=0.02):
        self.img = bloom(self.img, thresh=0.62, sigma=18, k=bloom_k)
        self.img = vignette(self.img, k=vig)
        self.img = self.img + rng.normal(0, grain, self.img.shape).astype(np.float32)
        return to_u8(np.clip(self.img, 0, 1))


FIRE_T = np.array([0.0, 0.22, 0.45, 0.66, 0.82, 1.0], np.float32)
FIRE_C = np.array([
    [0.02, 0.00, 0.00],
    [0.38, 0.04, 0.00],
    [0.90, 0.20, 0.02],
    [1.00, 0.55, 0.08],
    [1.00, 0.86, 0.38],
    [1.00, 0.98, 0.90],
], np.float32)


def fire_color(I):
    out = np.empty(I.shape + (3,), np.float32)
    for c in range(3):
        out[..., c] = np.interp(I, FIRE_T, FIRE_C[:, c])
    return out


def wok_flames(cv, rng, cx, base_y, top_y, width, seed, strength=1.0):
    h = cv.h
    t = np.clip((base_y - cv.yy) / (base_y - top_y), 0, 1)
    wid = width * (0.35 + 0.65 * np.clip(np.sin(np.pi * np.clip(t * 0.9 + 0.1, 0, 1)), 0, 1) ** 0.7)
    lat = fbm(h, cv.w, seed, cells=(2, 6), octaves=4)
    turb = fbm(h, cv.w, seed + 1, cells=(5, 16), octaves=4)
    nx = (cv.xx - cx) + 60 * lat * t
    f = np.exp(-(nx / np.maximum(wid, 1)) ** 2) * (1 - t) ** 0.9 * np.clip(0.35 + 0.65 * turb, 0, 1.4)
    f = f * (t > 0) * (t < 1)
    I = np.clip(f * 1.6 * strength, 0, 1)
    col = fire_color(I)
    cv.img = screen(cv.img, np.clip(col * (0.25 + 0.75 * I[..., None]), 0, 1))
    return I


def sparks(cv, rng, n, ymin, ymax, xmin, xmax, color="#FFB347"):
    for _ in range(n):
        cx, cy = rng.uniform(xmin, xmax), rng.uniform(ymin, ymax)
        s = rng.uniform(0.8, 2.2)
        R = int(s * 6)
        x0, y0 = int(cx) - R, int(cy) - R
        xa, xb = max(0, x0), min(cv.w, x0 + 2 * R + 1)
        ya, yb = max(0, y0), min(cv.h, y0 + 2 * R + 1)
        ly, lx = np.mgrid[ya:yb, xa:xb].astype(np.float32)
        g = np.exp(-((lx - cx) ** 2 + (ly - cy) ** 2) / (2 * s * s)) * rng.uniform(0.5, 1.0)
        cv.img[ya:yb, xa:xb] = screen(cv.img[ya:yb, xa:xb], g[..., None] * hexc(color)[None, None, :])


def steam(cv, cx, y_base, height, width, seed, strength=0.22, color="#F5E3C8"):
    n = fbm(cv.h, cv.w, seed, cells=(4, 2), octaves=4)
    t = np.clip((y_base - cv.yy) / height, 0, 1)
    spread = width * (0.4 + 0.9 * t)
    mask = np.exp(-((cv.xx - cx) / spread) ** 2) * (t > 0) * (t < 1) * (1 - t) ** 0.8
    a = np.clip((n * 0.5 + 0.5) * mask, 0, 1) * strength
    a = ndi.gaussian_filter(a, 4)
    cv.over(hexc(color), a)


def lantern(cv, cx, cy, rx, ry, rng, glow_color="#FF3A22"):
    cv.glow(cx, cy, rx * 3.2, glow_color, 0.9)
    m, rho, u, v = ellipse(cv.xx, cv.yy, cx, cy, rx, ry, 0)
    ribs = 0.78 + 0.22 * np.abs(np.cos(u / rx * np.pi * 3.2))
    inner = np.clip(1 - rho, 0, 1)
    col = hexc("#FF6A3A")[None, None, :] * (0.25 + 0.75 * inner)[..., None] * ribs[..., None]
    col = col + hexc("#7A0A10")[None, None, :] * (1 - inner)[..., None] * 0.3
    cv.over(col, m)
    cv.over(hexc("#E7B55A"), (np.abs(u) < 1.6) * (cy + ry < cv.yy) * (cv.yy < cy + ry + 26) * 0.9)
    cv.over(hexc("#E7B55A"), (np.hypot(cv.xx - cx, cv.yy - (cy + ry + 30)) < 5) * 0.95)
    cv.over(hexc("#E7B55A"), (np.hypot(cv.xx - cx, cv.yy - (cy - ry - 12)) < 5) * 0.95)


def bottle(cv, x, y, w, h, color, glow_rgb, alpha=1.0):
    """Botella en silueta con contraluz de color."""
    body_top = y + h * 0.36
    neck = (np.abs(cv.xx - x) < w * 0.16) * (cv.yy >= y) * (cv.yy < body_top)
    shoulder = (cv.yy >= body_top) & (cv.yy < body_top + 0.14 * h)
    sh_w = w * (0.16 + 0.34 * np.clip((cv.yy - body_top) / (0.14 * h), 0, 1))
    shoulder = shoulder * (np.abs(cv.xx - x) < sh_w)
    body = (cv.yy >= body_top + 0.14 * h) & (cv.yy < y + h) & (np.abs(cv.xx - x) < w * 0.5)
    m = np.clip((neck | shoulder | body).astype(np.float32), 0, 1)
    m = ndi.gaussian_filter(m, 0.7)
    cv.glow(x, y + h * 0.6, w * 2.4, glow_rgb, 0.55 * alpha)
    rim = np.clip(1 - np.abs(cv.xx - x) / (w * 0.5), 0, 1)
    col = hexc("#160A08")[None, None, :] * (0.7 + 0.3 * rim)[..., None]
    col = col + hexc(glow_rgb)[None, None, :] * 0.18 * np.exp(-((cv.xx - (x + w * 0.22)) / (w * 0.07)) ** 2)[..., None]
    cv.over(col, m * alpha)


def candle(cv, x, y, h, w=12):
    cv.over(hexc("#EADBB8")[None, None, :], ((np.abs(cv.xx - x) < w) * (cv.yy > y) * (cv.yy < y + h)) * 0.95)
    cv.glow(x, y - 6, 120, "#FFA23A", 0.75)
    fl = ellipse(cv.xx, cv.yy, x, y - 14, 5, 11, 0)[0]
    cv.over(hexc("#FFE19A"), fl * 0.95)
    cv.glow(x, y - 14, 18, "#FFF0C0", 0.9)


def neon_text(cv, text, font_path, size, cx, cy, color, vertical=True, spacing=0.95):
    layer = Image.new("L", (cv.w, cv.h), 0)
    d = ImageDraw.Draw(layer)
    font = ImageFont.truetype(font_path, size, index=0)
    y = cy - (len(text) - 1) * size * spacing / 2
    for ch in text:
        bbox = d.textbbox((0, 0), ch, font=font)
        cw = bbox[2] - bbox[0]
        d.text((cx - cw / 2 - bbox[0], y - bbox[1]), ch, font=font, fill=255)
        y += size * spacing
    mask = np.asarray(layer, np.float32) / 255.0
    g1 = ndi.gaussian_filter(mask, 14)
    g2 = ndi.gaussian_filter(mask, 40)
    col = hexc(color)
    cv.img = screen(cv.img, np.clip(g2[..., None] * col * 0.9, 0, 1))
    cv.img = screen(cv.img, np.clip(g1[..., None] * col * 1.2, 0, 1))
    core = hexc("#FFD6DE")
    cv.img = cv.img * (1 - mask[..., None]) + core * mask[..., None] * 0.9


def wall(cv, rng, top, bot, brick=True):
    cv.grad(top, bot)
    if brick:
        rows = 60
        row = np.floor(cv.yy / rows)
        off = (row % 2) * 60
        cols = np.floor((cv.xx + off) / 120)
        mortar = (np.abs((cv.yy % rows)) < 2) | (np.abs(((cv.xx + off) % 120)) < 2)
        n = fbm(cv.h, cv.w, 811, cells=(12, 8), octaves=3)
        f = 1 + 0.08 * n
        cv.img = cv.img * f[..., None]
        cv.img = cv.img * (1 - 0.35 * mortar)[..., None]


def ambient1(rng):
    cv = Canvas(900, 1400).grad("#0C0706", "#1E0D07")
    cv.glow(450, 1040, 900, "#7A2A08", 0.55)
    wok_flames(cv, rng, 450, 1150, 380, 175, seed=901, strength=1.5)
    cv.glow(450, 1150, 520, "#FF7A1A", 0.9)
    m, rho, u, v = ellipse(cv.xx, cv.yy, 450, 1200, 300, 96, 0)
    shade = 0.18 + 0.82 * np.clip(1 - rho, 0, 1) ** 0.3
    cv.over(hexc("#0B0908")[None, None, :] * shade[..., None], m)
    rim = (np.abs(np.hypot((cv.xx - 450) / 300, (cv.yy - 1200) / 96) - 1) < 0.014) * (cv.yy < 1200)
    cv.over(hexc("#C27A4A"), rim * 0.45)
    sparks(cv, rng, 120, 300, 1100, 250, 650)
    cv.bokeh(rng, 14, "#FF8A3A", 20, 70, amp=0.07, ymin=200, ymax=1000)
    return cv.finish(rng, bloom_k=0.75, vig=0.5, grain=0.022)


def ambient2(rng):
    cv = Canvas(900, 1400).grad("#07060E", "#1B0B10")
    cv.glow(450, 700, 700, "#3A0C10", 0.6)
    for (x, y, rx, ry) in [(150, 360, 58, 84), (330, 260, 40, 60), (560, 410, 66, 96),
                           (770, 300, 44, 64), (450, 640, 92, 124), (210, 820, 52, 76),
                           (700, 860, 64, 92)]:
        lantern(cv, x, y, rx, ry, rng, "#FF3520" if x % 2 else "#FF6A22")
    cv.bokeh(rng, 26, "#FF4A2A", 14, 55, amp=0.09)
    cv.bokeh(rng, 8, "#FFC06A", 10, 26, amp=0.08, ymin=900)
    return cv.finish(rng, bloom_k=0.8, vig=0.5, grain=0.02)


def ambient3(rng):
    cv = Canvas(900, 1400).grad("#06080C", "#120A0A")
    wall(cv, rng, "#0A0C12", "#0E0A0A", brick=True)
    colors = ["#FFB040", "#2FB5A8", "#FF4F8B", "#FFD36A", "#7CE35A", "#FF7A2A"]
    for i in range(7):
        x0 = 60 + i * 125
        h = 230 + 40 * (i % 3)
        bottle(cv, x0 + rng.uniform(-10, 10), 470 + (i % 2) * 30, 58, h, colors[i % len(colors)],
               colors[i % len(colors)], alpha=1.0)
    for i in range(7):
        x0 = 120 + i * 120
        bottle(cv, x0, 640 + (i % 3) * 20, 70, 200, colors[(i + 2) % len(colors)],
               colors[(i + 2) % len(colors)], alpha=0.95)
    cv.over(hexc("#1A0E0A")[None, None, :], (cv.yy > 900) * 1.0)
    cv.over(hexc("#3B1D12")[None, None, :], ((cv.yy > 900) & (cv.yy < 912)) * 0.9)
    refl = np.exp(-((cv.yy - 905) / 6) ** 2) * (np.abs(cv.xx - 450) < 480)
    cv.over(hexc("#FFB870"), refl * 0.25)
    for x in (200, 450, 700):
        cv.over(hexc("#0B0606")[None, None, :], ((np.abs(cv.xx - x) < 3) * (cv.yy < 180)) * 1.0)
        cv.glow(x, 210, 220, "#FFB060", 0.9)
        cv.over(hexc("#FFE2B0"), ((np.hypot(cv.xx - x, cv.yy - 230) < 56)) * 0.9)
    cv.bokeh(rng, 16, "#FFB56A", 16, 50, amp=0.07, ymin=0, ymax=900)
    return cv.finish(rng, bloom_k=0.7, vig=0.45, grain=0.02)


def ambient4(rng):
    cv = Canvas(900, 1400).grad("#080508", "#1A0C08")
    cv.glow(450, 880, 800, "#5A2208", 0.6)
    cv.bokeh(rng, 18, "#FFB060", 14, 40, amp=0.09, ymin=100, ymax=800)
    cv.over(hexc("#2A1610")[None, None, :] * (0.7 + 0.3 * np.exp(-((cv.yy - 1000) / 300) ** 2))[..., None], (cv.yy > 960))
    for (x, y, rx, ry) in [(240, 1060, 120, 36), (640, 1080, 140, 40)]:
        m, rho, u, v = ellipse(cv.xx, cv.yy, x, y, rx, ry, 0)
        cv.over(hexc("#5C1A10")[None, None, :] * (0.5 + 0.5 * (1 - rho))[..., None], m)
        steam(cv, x, y - 20, 620, 90, seed=920 + int(x), strength=0.26)
    for (x, y) in [(170, 980), (330, 970), (520, 960), (720, 980)]:
        candle(cv, x, y, 90)
    steam(cv, 450, 700, 500, 40, seed=931, strength=0.10)
    return cv.finish(rng, bloom_k=0.65, vig=0.5, grain=0.022)


def ambient5(rng):
    cv = Canvas(900, 1400)
    wall(cv, rng, "#120806", "#0A0506", brick=True)
    cv.glow(450, 700, 900, "#2A0808", 0.7)
    cv.over(hexc("#050304")[None, None, :], ((np.abs(cv.xx - 450) < 330) & (np.abs(cv.yy - 700) < 460)) * 0.5)
    font = "C:/Windows/Fonts/msyhbd.ttc"
    neon_text(cv, "铁锅", font, 230, 450, 690, "#FF2A55", vertical=True, spacing=1.08)
    cv.glow(450, 680, 520, "#FF2A55", 0.35)
    cv.bokeh(rng, 10, "#FF3A66", 12, 30, amp=0.06)
    return cv.finish(rng, bloom_k=0.85, vig=0.5, grain=0.024)


def mood1(rng):
    cv = Canvas(900, 900).grad("#2A0C2E", "#C8462C")
    cv.glow(450, 560, 520, "#FF9A3A", 0.8)
    cv.ellipse(450, 560, 130, 130, 0, hexc("#FFC27A"), alpha=0.9)
    cv.over(hexc("#120609"), (cv.yy > 640) * 1.0)
    cv.over(hexc("#2A0F14"), (cv.yy > 640) * (cv.yy < 652) * 0.9)
    for (a0, a1, sag, col) in [(0, 900, 140, "#FFD27A"), (60, 840, 120, "#FFB04A")]:
        xs = np.linspace(a0, a1, 400)
        ys = 150 + 60 * (a0 / 900.0) + sag * 4 * (xs - a0) * (a1 - xs) / ((a1 - a0) ** 2)
        cv.over(hexc("#1A0A0C"), (np.abs(cv.yy - np.interp(cv.xx, xs, ys)) < 1.6) * (cv.xx >= a0) * (cv.xx <= a1) * 0.8)
        for x, y in zip(xs[::14], ys[::14]):
            cv.glow(x, y + 6, 16, col, 0.7)
            cv.ellipse(x, y + 6, 3.2, 4.2, 0, hexc("#FFF2C0"), alpha=1.0)
    cv.bokeh(rng, 20, "#FFC27A", 10, 40, amp=0.08, ymin=200, ymax=640)
    return cv.finish(rng, bloom_k=0.7, vig=0.4, grain=0.02)


def mood2(rng):
    cv = Canvas(900, 900).grad("#0B0608", "#2A1008")
    for x in (180, 450, 720):
        cv.over(hexc("#120806")[None, None, :], ((np.abs(cv.xx - x) < 2) * (cv.yy < 230)) * 1.0)
        cone = (cv.yy > 230) & (cv.yy < 330) & (np.abs(cv.xx - x) < 40 + (cv.yy - 230) * 0.5)
        cv.over(hexc("#1A0C08"), cone * 0.95)
        cv.glow(x, 340, 170, "#FFB055", 0.9)
        cv.over(hexc("#FFE4B2"), ((cv.yy > 325) & (cv.yy < 335) & (np.abs(cv.xx - x) < 40)) * 0.8)
    cv.over(hexc("#1E0C08"), (cv.yy > 640) * 1.0)
    cv.over(hexc("#FFC47A"), ((cv.yy >= 640) & (cv.yy < 648)) * 0.4)
    for i, x in enumerate(range(70, 900, 110)):
        bottle(cv, x, 470 + (i % 2) * 10, 44, 150, ["#FFB040", "#FF5A2A", "#E8C25A"][i % 3],
               ["#FFB040", "#FF5A2A", "#E8C25A"][i % 3], alpha=0.95)
    cv.bokeh(rng, 16, "#FFB56A", 14, 46, amp=0.07, ymin=0, ymax=620)
    return cv.finish(rng, bloom_k=0.7, vig=0.45, grain=0.02)


def mood3(rng):
    cv = Canvas(900, 900).grad("#120806", "#3A1A10")
    cv.glow(300, 300, 520, "#FFA050", 0.7)
    cv.ellipse(300, 210, 36, 36, 0, hexc("#FFE7B0"), alpha=0.95)
    cv.glow(300, 210, 160, "#FFD08A", 0.9)
    cv.over(hexc("#24100B"), (cv.yy > 600) * 1.0)
    for (x, y) in [(350, 560), (520, 590), (660, 560)]:
        cv.ellipse(x, y, 80, 34, 0, hexc("#7A2A14"), alpha=1.0)
        steam(cv, x, y - 20, 300, 26, seed=1000 + x, strength=0.28)
    cv.bokeh(rng, 14, "#FFB870", 12, 40, amp=0.08, ymin=0, ymax=560)
    return cv.finish(rng, bloom_k=0.65, vig=0.5, grain=0.02)


def mood4(rng):
    cv = Canvas(900, 900).grad("#05040A", "#14060C")
    for (cx, cy, r, col) in [(260, 260, 240, "#FF2A8A"), (700, 420, 260, "#2AD8E8")]:
        cv.glow(cx, cy, r, col, 0.8)
    for y, col in [(180, "#FF3A9A"), (250, "#2AD8E8")]:
        xs = np.linspace(80, 820, 300)
        ys = y + 60 * np.sin((xs - 80) / 740 * np.pi)
        for x, yy in zip(xs[::6], ys[::6]):
            cv.glow(x, yy, 26, col, 0.8)
            cv.ellipse(x, yy, 3, 3, 0, hexc("#FFFFFF"), alpha=0.9)
    cv.glow(160, 900, 360, "#FF6A1A", 0.9)
    cv.bokeh(rng, 20, "#FF5AAA", 14, 50, amp=0.07, ymin=0, ymax=900)
    return cv.finish(rng, bloom_k=0.8, vig=0.5, grain=0.025)


SCENES = {
    "ambient-1": (ambient1, 1), "ambient-2": (ambient2, 2), "ambient-3": (ambient3, 3),
    "ambient-4": (ambient4, 4), "ambient-5": (ambient5, 5),
    "mood-1": (mood1, 11), "mood-2": (mood2, 12), "mood-3": (mood3, 13), "mood-4": (mood4, 14),
}


if __name__ == "__main__":
    names = sys.argv[1:] or list(SCENES)
    for nm in names:
        fn, seed = SCENES[nm]
        rng = np.random.default_rng(seed * 101)
        arr = fn(rng)
        save(arr, nm + ".webp")
