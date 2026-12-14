"""Cócteles 800x1100 para The Wok: copa ilustrada sobre degradado neón.
Uso: .venv-img/Scripts/python.exe -I drinks.py [cocktail-1 ...]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from engine import ellipse, fbm, hexc, smooth, save, to_u8, vignette, bloom, glow_point  # noqa: E402

W, H = 800, 1100
YY, XX = np.mgrid[0:H, 0:W].astype(np.float32)
CX = 400.0


def compose(img, col, a):
    a = np.clip(a, 0, 1)[..., None]
    return img * (1 - a) + np.asarray(col, np.float32) * a


def neon_bg(c_in, c_out, cx=400, cy=520, r=760):
    d = np.hypot(XX - cx, YY - cy) / r
    t = smooth(0.0, 1.0, np.clip(d, 0, 1))
    a = hexc(c_in)[None, None, :]
    b = hexc(c_out)[None, None, :]
    img = a + (b - a) * t[..., None]
    return img.astype(np.float32)


def bokeh(img, color, rng, n=16):
    for _ in range(n):
        cx, cy = rng.uniform(0, W), rng.uniform(0, H)
        r = rng.uniform(18, 70)
        d = np.hypot(XX - cx, YY - cy)
        disc = np.clip((r - d) / 1.5, 0, 1) * rng.uniform(0.04, 0.09)
        img = compose(img, hexc(color), disc)
    return img


def shade_cyl(ys, ws, cx=CX):
    """Máscara de un cuerpo de revolución: perfil ancho(y), dx normalizado en [-1, 1]."""
    w = np.interp(YY, ys, ws, left=0, right=0).astype(np.float32)
    w = np.maximum(w, 1e-3)
    dx = np.clip((XX - cx) / w, -1.2, 1.2)
    m = np.clip((1 - np.abs(dx)) * w + 0.5, 0, 1) * (w > 0.6)
    return m.astype(np.float32), dx.astype(np.float32)


def glass(img, ys, ws, tint=0.14, liq_surface=1e9, liq_bottom=1e9, liq_fn=None, cx=CX, edge=1.0):
    m, dx = shade_cyl(ys, ws, cx)
    nz = np.sqrt(np.clip(1 - dx * dx, 0, 1))
    fres = smooth(0.72, 1.0, np.abs(dx)) * edge
    hl = np.exp(-((dx + 0.58) / 0.07) ** 2)
    hl2 = np.exp(-((dx + 0.25) / 0.05) ** 2) * 0.25
    img = compose(img, 1.0, m * (tint + 0.32 * fres + 0.22 * hl + hl2))
    if liq_fn is not None:
        inside_liq = m * (YY >= liq_surface) * (YY <= liq_bottom)
        col = liq_fn(dx, nz)
        col = col + (0.28 * hl + 0.06)[..., None]
        img = compose(img, col, inside_liq * 0.94)
        men = np.exp(-((YY - liq_surface) / 2.2) ** 2) * m * (np.abs(dx) < 0.95)
        img = compose(img, 1.0, men * 0.55)
    return img


def liquid_gradient(c_top, c_bot, y0, y1, light=0.8):
    a = hexc(c_top)
    b = hexc(c_bot)
    t = np.clip((YY - y0) / (y1 - y0), 0, 1)

    def fn(dx, nz):
        base = a[None, None, :] + (b - a)[None, None, :] * t[..., None]
        shade = (0.62 + 0.38 * nz)[..., None] * light
        return base * shade
    return fn


def solid_part(img, ys, ws, color, gloss=0.5, cx=CX):
    """Pie de copa, tallo o bloque sólido con cilindro sombreado."""
    m, dx = shade_cyl(ys, ws, cx)
    nz = np.sqrt(np.clip(1 - dx * dx, 0, 1))
    col = hexc(color)[None, None, :] * (0.45 + 0.55 * nz)[..., None]
    hl = np.exp(-((dx + 0.5) / 0.12) ** 2) * gloss
    col = col + (0.5 * hl)[..., None]
    return compose(img, col, m)


def ellipse_fill(img, cx, cy, ax, ay, rot, color, alpha=1.0, shade=0.3, light=(-0.5, -0.6)):
    m, rho, u, v = ellipse(XX, YY, cx, cy, ax, ay, rot)
    nx = np.clip(u / ax, -1, 1)
    ny = np.clip(v / ay, -1, 1)
    nz = np.sqrt(np.clip(1 - rho * rho, 0, 1))
    lam = np.clip(-(nx * light[0] + ny * light[1]) * 0.5 + 0.5, 0, 1)
    col = hexc(color)[None, None, :] * (1 - shade + shade * (0.4 + 0.6 * nz + 0.25 * lam))[..., None]
    return compose(img, col, m * alpha)


def lime_wheel(img, cx, cy, r, rot=0.3):
    img = ellipse_fill(img, cx, cy, r, r, rot, "#8FD14A", shade=0.35)
    img = ellipse_fill(img, cx, cy, r * 0.86, r * 0.86, rot, "#E9FFA6", shade=0.15)
    ang = np.arctan2(YY - cy, XX - cx) + rot
    seg = np.abs(np.cos(ang * 4)) > 0.92
    dist = np.hypot(XX - cx, YY - cy)
    lines = seg * (dist < r * 0.86) * (dist > r * 0.1)
    img = compose(img, hexc("#A8DC5A"), lines * 0.55)
    return img


def cherry(img, cx, cy, r):
    img = ellipse_fill(img, cx, cy, r, r, 0, "#A8062A", shade=0.55)
    m, rho, u, v = ellipse(XX, YY, cx - r * 0.3, cy - r * 0.3, r * 0.3, r * 0.22, 0)
    return compose(img, 1.0, m * 0.85)


def ice_cube(img, cx, cy, s, rot=0.2, alpha=0.32):
    c, sn = np.cos(rot), np.sin(rot)
    dx, dy = XX - cx, YY - cy
    u = dx * c + dy * sn
    v = -dx * sn + dy * c
    q = np.maximum(np.abs(u), np.abs(v)) / s
    m = np.clip((1 - q) * s + 0.5, 0, 1)
    edge = smooth(0.82, 1.0, q)
    img = compose(img, 1.0, m * (alpha * 0.7 + 0.25 * edge))
    hl = np.exp(-((u + s * 0.4) / 2.5) ** 2) * m * smooth(0.3, 0.9, np.clip(-v / s, -1, 1) * -1)
    img = compose(img, 1.0, hl * 0.55)
    return img


def smoke(img, cx, y_top, spread, rng_seed, color="#FFF6E8", strength=0.55):
    n = fbm(H, W, rng_seed, cells=(6, 4), octaves=5)
    dist = np.sqrt(((XX - cx) / spread) ** 2 + ((YY - y_top) / (spread * 1.3)) ** 2)
    mask = np.clip(1 - dist, 0, 1) ** 1.2 * (YY < 530)
    a = np.clip((n * 0.55 + 0.2) * mask * 1.25, 0, 1) * strength
    return compose(img, hexc(color), a)


def finish(img, rng):
    img = bloom(img, thresh=0.7, sigma=16, k=0.5)
    img = vignette(img, k=0.38)
    img = img + rng.normal(0, 0.012, img.shape).astype(np.float32)
    return np.clip(img, 0, 1)


# ---------------------------------------------------------------- formas de copa
COUPE_YS = np.array([300, 330, 360, 400, 440, 480, 515, 530, 560, 760, 785, 800, 812], np.float32)
COUPE_WS = np.array([190, 189, 185, 170, 146, 110, 56, 20, 8, 8, 110, 120, 0], np.float32)


def coupe_bowl_profile():
    ys = np.linspace(300, 530, 60).astype(np.float32)
    t = (ys - 300) / 230
    ws = (196 * np.sqrt(np.clip(1 - t ** 2.2, 0, 1))).astype(np.float32)
    return ys, ws


def make_coupe(img, liq_top, liq_bot, liq_surface, liq_color_top, liq_color_bot, rng):
    ys_b, ws_b = coupe_bowl_profile()
    img = glass(img, ys_b, ws_b, tint=0.12, liq_surface=liq_surface, liq_bottom=530,
                liq_fn=liquid_gradient(liq_color_top, liq_color_bot, liq_top, liq_bot))
    img = glass(img, ys_b, ws_b, tint=0.0, liq_surface=1e9)
    img = solid_part(img, [530, 760], [9, 9], "#E9F2F4", 0.8)
    img = solid_part(img, [758, 790, 806, 814], [118, 124, 124, 0], "#E9F2F4", 0.7)
    return img


def make_highball(img, liq_top, liq_bot, liq_surface, c_top, c_bot, rng):
    ys = np.array([240, 930, 945], np.float32)
    ws = np.array([150, 128, 128], np.float32)
    ys_fine = np.linspace(240, 930, 200).astype(np.float32)
    ws_fine = np.interp(ys_fine, ys[:2], ws[:2]).astype(np.float32)
    img = glass(img, ys_fine, ws_fine, tint=0.13, liq_surface=liq_surface, liq_bottom=930,
                liq_fn=liquid_gradient(c_top, c_bot, liq_top, liq_bot))
    img = solid_part(img, [928, 948], [128, 128], "#E9F2F4", 0.6)
    return img


def make_wine(img, liq_top, liq_bot, liq_surface, c_top, c_bot, rng):
    ys = np.linspace(330, 600, 80).astype(np.float32)
    t = (ys - 330) / 270
    ws = (172 * np.sqrt(np.clip(1 - t ** 2.1, 0, 1))).astype(np.float32)
    img = glass(img, ys, ws, tint=0.12, liq_surface=liq_surface, liq_bottom=600,
                liq_fn=liquid_gradient(c_top, c_bot, liq_top, liq_bot))
    img = glass(img, ys, ws, tint=0.0, liq_surface=1e9)
    img = solid_part(img, [598, 884], [8, 8], "#E9F2F4", 0.8)
    img = solid_part(img, [882, 898, 912], [126, 132, 0], "#E9F2F4", 0.7)
    return img


def make_rocks(img, liq_top, liq_bot, liq_surface, c_top, c_bot, rng):
    ys = np.linspace(540, 880, 90).astype(np.float32)
    ws = (192 - 20 * (ys - 540) / 340).astype(np.float32)
    img = glass(img, ys, ws, tint=0.14, liq_surface=liq_surface, liq_bottom=880,
                liq_fn=liquid_gradient(c_top, c_bot, liq_top, liq_bot))
    img = solid_part(img, [878, 898], [172, 172], "#E9F2F4", 0.6)
    return img


# ---------------------------------------------------------------- cócteles
def build(name):
    rng = np.random.default_rng(abs(hash(name)) % (2 ** 31))
    rng = np.random.default_rng(len(name) * 97 + sum(map(ord, name)))
    if name == "cocktail-1":  # Neon Sour: rojo, coupe, espuma y cereza
        img = neon_bg("#E8143E", "#4E0418")
        img = bokeh(img, "#FF6A8A", rng)
        img = glow_point(img, 400, 520, 430, "#FF2A55", 0.7)
        img = make_coupe(img, 336, 530, 360, "#FF3B5C", "#B0082E", rng)
        img = ellipse_fill(img, 400, 352, 170, 22, 0, "#FFF4EA", shade=0.1)
        img = cherry(img, 420, 300, 30)
        return img, rng
    if name == "cocktail-2":  # Sichuan Mule: ámbar, highball, hielo y lima
        img = neon_bg("#FF9A1F", "#5A2400")
        img = bokeh(img, "#FFD27A", rng)
        img = glow_point(img, 400, 560, 420, "#FFA02A", 0.6)
        img = make_highball(img, 320, 930, 300, "#FFB43A", "#B8560C", rng)
        img = ice_cube(img, 340, 470, 60, 0.3)
        img = ice_cube(img, 470, 640, 56, 0.9)
        img = lime_wheel(img, 560, 258, 60, 0.4)
        return img, rng
    if name == "cocktail-3":  # Lychee Spritz: rosa, copa de vino, lichi
        img = neon_bg("#FF5FA2", "#4E0A3A")
        img = bokeh(img, "#FFC2DC", rng)
        img = glow_point(img, 400, 560, 430, "#FF4F9A", 0.7)
        img = make_wine(img, 360, 600, 380, "#FFC4DA", "#F07AAE", rng)
        for (lx, ly) in [(452, 280), (500, 310)]:
            img = ellipse_fill(img, lx, ly, 30, 26, 0.6, "#FBEFF2", shade=0.45)
        return img, rng
    if name == "cocktail-4":  # Yuzu Sunset: verde, coupe, cáscara de yuzu
        img = neon_bg("#2BE58A", "#04321E")
        img = bokeh(img, "#B6FFD6", rng)
        img = glow_point(img, 400, 520, 430, "#38F09A", 0.6)
        img = make_coupe(img, 336, 530, 360, "#E4FF5A", "#7EB81C", rng)
        img = ellipse_fill(img, 400, 352, 170, 22, 0, "#F8FFD8", shade=0.1)
        img = lime_wheel(img, 520, 250, 46, 1.2)
        return img, rng
    if name == "cocktail-5":  # Golden Smoke: ámbar dorado, vaso bajo, humo y hielo
        img = neon_bg("#FFB020", "#5C2A00")
        img = bokeh(img, "#FFE08A", rng)
        img = glow_point(img, 400, 650, 430, "#FFB347", 0.6)
        img = smoke(img, 400, 470, 210, 611, strength=0.9)
        img = make_rocks(img, 580, 880, 600, "#E28A2A", "#8E4308", rng)
        img = ice_cube(img, 400, 720, 120, 0.18, alpha=0.36)
        img = ellipse_fill(img, 560, 560, 12, 40, 0.1, "#FFE9B0", alpha=0.0)
        return img, rng
    if name == "cocktail-6":  # Plum Old Fashioned: rojo vino, vaso bajo, ciruela
        img = neon_bg("#D2123F", "#3A0018")
        img = bokeh(img, "#FF7AA0", rng)
        img = glow_point(img, 400, 650, 430, "#E0205A", 0.6)
        img = make_rocks(img, 580, 880, 600, "#6A1234", "#2C0412", rng)
        img = ice_cube(img, 380, 700, 118, 0.25, alpha=0.30)
        img = ellipse_fill(img, 560, 560, 58, 46, 0.3, "#5E0C2E", shade=0.5)
        img = ellipse_fill(img, 560, 560, 22, 18, 0.3, "#B7405F", alpha=0.5, shade=0.2)
        return img, rng
    raise ValueError(name)


if __name__ == "__main__":
    names = sys.argv[1:] or [f"cocktail-{i}" for i in range(1, 7)]
    for nm in names:
        img, rng = build(nm)
        img = finish(img, rng)
        save(to_u8(img), nm + ".webp")
