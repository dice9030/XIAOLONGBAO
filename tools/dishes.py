"""Platos cenitales 1000x1000 RGBA para The Wok (sin stock, sin IA).
Uso: .venv-img/Scripts/python.exe -I dishes.py [nombre ...]
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402
from engine import (Scene, window, ellipse, dome, rim_profile, smooth_path, tube_window,  # noqa: E402
                    fbm, L, render, save, smooth)

N = 1000
C = 500.0


def cmix(a, b, t):
    """Mezcla de dos colores lineales con máscara t (hh,ww)."""
    return a[None, None, :] + (b - a)[None, None, :] * np.clip(t, 0, 1)[..., None]


def rbox(X, Y, cx, cy, hx, hy, rot, rr):
    """Rectángulo redondeado: máscara AA, profundidad normalizada (0 borde, 1 interior), u, v."""
    c, s = np.cos(rot), np.sin(rot)
    dx, dy = X - cx, Y - cy
    u = dx * c + dy * s
    v = -dx * s + dy * c
    qx = np.abs(u) - (hx - rr)
    qy = np.abs(v) - (hy - rr)
    outside = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0))
    inside = np.minimum(np.maximum(qx, qy), 0)
    sdf = outside + inside - rr
    m = np.clip(0.5 - sdf, 0, 1).astype(np.float32)
    depth = np.clip(-sdf / rr, 0, 1).astype(np.float32)
    return m, depth, u, v


def pillow(depth, hmax):
    """Perfil de cojín: borde redondeado que sube hasta hmax en el interior."""
    return (hmax * np.sqrt(np.clip(1 - (1 - depth) ** 2, 0, 1))).astype(np.float32)


def scatter(rng, n, rmax, min_d, cx=C, cy=C, tries=6000):
    pts = []
    for _ in range(tries):
        if len(pts) >= n:
            break
        a = rng.uniform(0, 2 * np.pi)
        r = rmax * np.sqrt(rng.uniform())
        p = (cx + r * np.cos(a), cy + r * np.sin(a))
        if all(np.hypot(p[0] - q[0], p[1] - q[1]) >= min_d for q in pts):
            pts.append(p)
    return pts


def plate(S, R, color, rim=0.10, hrim=12.0, gloss=0.5, base=0.0, cx=C, cy=C, seed=0):
    x0, y0, X, Y = window(cx, cy, R, R)
    m, rho, u, v = ellipse(X, Y, cx, cy, R, R)
    H = base + rim_profile(rho, rim, hrim)
    tex = fbm(m.shape[0], m.shape[1], seed, cells=(6, 6), octaves=3)
    A = L(color)[None, None, :] * (1 + 0.025 * tex)[..., None]
    S.paint(x0, y0, m, H=H.astype(np.float32), A=A.astype(np.float32), G=gloss)
    return x0, y0, rho


def pool(S, NZ, rad, color_in, color_out, base, gloss, amp_h=1.5, wob=0.05, tint=None):
    """Salsa/aceite: borde irregular por ruido; color que cambia del centro al borde."""
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
    rho = np.hypot(xx - C, yy - C) / 430.0
    edge = rad + wob * NZ
    m = np.clip((edge - rho) * 430.0 + 0.5, 0, 1)
    t = np.clip(rho / max(rad, 1e-3), 0, 1)
    A = cmix(L(color_in), L(color_out), t)
    if tint is not None:
        A = A * (1 + 0.0 * NZ)[..., None]
        A = cmix(A, L(tint), np.clip(NZ - 0.6, 0, 1) * 0.6)
    H = base + amp_h * NZ
    S.paint(0, 0, m, H=H.astype(np.float32), A=A.astype(np.float32), G=gloss)


# ---------------------------------------------------------------- 1 dim sum
def dish_dimsum():
    S = Scene(N, N)
    R = 432
    x0, y0, X, Y = window(C, C, R, R)
    m, rho, u, v = ellipse(X, Y, C, C, R, R)
    th = np.arctan2(Y - C, X - C)
    ridge = np.sqrt(np.abs(np.cos(th * 24)))  # 48 tablillas de bambú
    groove = np.clip(1 - ridge, 0, 1)
    streak = fbm(m.shape[0], m.shape[1], 21, cells=(3, 90), octaves=4)
    floor = 12 + 2.6 * ridge
    H = (floor + rim_profile(rho, 0.14, 34.0)).astype(np.float32)
    A = cmix(L("#8E5D2A"), L("#D6AC70"), ridge)
    A = A * (1 + 0.07 * streak)[..., None] * (1 - 0.18 * groove)[..., None]
    A = np.where((rho > 0.86)[..., None], cmix(L("#B07A40"), L("#CC9A5C"), ridge * 0.4), A)
    S.paint(x0, y0, m, H=H, A=A.astype(np.float32), G=0.14)

    # cuatro har gow: bolsita translúcida con pliegues, camarón rosado dentro
    pos = [(C + 150 * np.cos(np.radians(a)), C + 150 * np.sin(np.radians(a)))
           for a in (40, 130, 220, 310)]
    rots = [0.5, 2.0, 3.1, 4.4]
    for k, (px, py) in enumerate(pos):
        x0, y0, X, Y = window(px, py, 124, 124)
        m, rho, u, v = ellipse(X, Y, px, py, 112, 92, rots[k])
        ang = np.arctan2(v, u)
        pleats = np.abs(np.cos(7.5 * ang))
        H = (16 + dome(rho, 40, 0.55) + 3.4 * pleats * smooth(0.45, 0.9, rho)).astype(np.float32)
        core = 1 - smooth(0.02, 0.55, rho)
        A = cmix(L("#F6EFEA"), L("#F2B2A4"), 0.85 * core)
        A = A * (1.0 + 0.12 * smooth(0.7, 1.0, rho))[..., None]
        S.paint(x0, y0, m, H=H, A=A.astype(np.float32), G=0.55)

    return render(S, amb=0.34, spec_k=1.0, spec_pow=80, shadow_off=(14, 12), sh_k=0.6,
                  grain=0.006, seed=3)


# ---------------------------------------------------------------- 2 wontons
def dish_wontons():
    S = Scene(N, N)
    rng = np.random.default_rng(5)
    NZ = fbm(N, N, 31, cells=(3, 3), octaves=4)
    plate(S, 436, "#F3EBDD", rim=0.16, hrim=26, gloss=0.62, base=12, seed=2)
    # aceite de chile: rojo intenso, más claro en el borde
    yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
    rho_all = np.hypot(xx - C, yy - C) / 430.0
    rad = 0.74 + 0.045 * NZ
    m = np.clip((rad - rho_all) * 430.0 + 0.5, 0, 1)
    A = cmix(L("#5E0604"), L("#B82612"), smooth(0.2, 0.9, rho_all))
    A = cmix(A, L("#F0683A"), np.clip(NZ - 0.9, 0, 1) * 0.8)
    H = 15.5 + 1.4 * NZ
    S.paint(0, 0, m, H=H.astype(np.float32), A=A.astype(np.float32), G=0.95)

    # cebollino (aro blanco con verde)
    for (px, py) in scatter(rng, 46, 300, 26):
        x0, y0, X, Y = window(px, py, 9, 9)
        m, rho2, u, v = ellipse(X, Y, px, py, 8, 8)
        A = cmix(L("#F5F4DA"), L("#4E8F2C"), smooth(0.55, 0.8, rho2))
        S.paint(x0, y0, m, H=(18.5 + dome(rho2, 2.0)).astype(np.float32), A=A, G=0.55)
    # gotas de aceite brillantes
    for (px, py) in scatter(rng, 40, 330, 30):
        x0, y0, X, Y = window(px, py, 6, 6)
        m, rho2, u, v = ellipse(X, Y, px, py, 5, 5)
        S.paint(x0, y0, m, H=(18.8 + dome(rho2, 1.5)).astype(np.float32),
                A=L("#F04A22"), G=1.0)
    # chile seco en hojuelas
    for (px, py) in scatter(rng, 38, 310, 20):
        ang = rng.uniform(0, np.pi)
        x0, y0, X, Y = window(px, py, 9, 9)
        m, rho2, u, v = ellipse(X, Y, px, py, 6, 3.2, ang)
        S.paint(x0, y0, m, H=(18.8 + dome(rho2, 1.6)).astype(np.float32),
                A=L("#4A0A04"), G=0.35)
    # sésamo
    for (px, py) in scatter(rng, 70, 330, 12):
        x0, y0, X, Y = window(px, py, 4, 4)
        m, rho2, u, v = ellipse(X, Y, px, py, 3, 2, rng.uniform(0, 3))
        S.paint(x0, y0, m, H=np.float32(18.7), A=L("#EFD9A0"), G=0.4)

    # wontons: gota con cola plegada, flotando en el aceite
    for (px, py) in scatter(rng, 7, 250, 118):
        rot = rng.uniform(0, np.pi * 2)
        x0, y0, X, Y = window(px, py, 130, 130)
        m1, r1, u1, v1 = ellipse(X, Y, px, py, 90, 68, rot)
        tx, ty = px + 74 * np.cos(rot), py + 74 * np.sin(rot)
        m2, r2, u2, v2 = ellipse(X, Y, tx, ty, 44, 34, rot)
        m = np.maximum(m1, m2)
        H = np.maximum(dome(r1, 24, 0.55), dome(r2, 18, 0.55) * 0.9) + 19.5
        ang = np.arctan2(v1, u1)
        H = H + 1.8 * np.abs(np.cos(9 * ang)) * smooth(0.6, 0.95, r1)
        A = cmix(L("#FBEBB8"), L("#E8B25E"), smooth(0.45, 1.0, np.clip(r1, 0, 1)))
        A = A * (1 + 0.035 * fbm(m.shape[0], m.shape[1], int(px * 7 + py), cells=(8, 8), octaves=3))[..., None]
        S.paint(x0, y0, m, H=H.astype(np.float32), A=A.astype(np.float32), G=0.85)

    return render(S, amb=0.30, spec_k=1.15, spec_pow=90, shadow_off=(14, 12), sh_k=0.6,
                  grain=0.006, seed=4)


# ---------------------------------------------------------------- 3 prawns
def prawn_paint(S, pts, radius, hmax, base_h, G=0.8):
    """Langostino en C con anillos de caparazón: naranja en el borde, rosado y blanco dentro."""
    x0, y0, rho, t, rr = tube_window(pts, radius)
    m = np.clip((1 - rho) * rr + 0.5, 0, 1).astype(np.float32)
    seg = t * 6.0
    frac = seg - np.floor(seg)
    mid = np.minimum(smooth(0.0, 0.10, frac), smooth(1.0, 0.90, frac))  # 0 en las uniones
    H = base_h + hmax * np.sqrt(np.clip(1 - rho * rho, 0, 1)) - 1.6 * (1 - mid)
    core = cmix(L("#FFF1E8"), L("#F39A84"), smooth(0.0, 0.5, rho))
    shell = smooth(0.5, 0.95, rho)
    A = core * (1 - shell[..., None]) + L("#E0502A")[None, None, :] * shell[..., None]
    A = A * (1 - 0.30 * (1 - mid))[..., None]
    S.paint(x0, y0, m, H=H.astype(np.float32), A=A.astype(np.float32), G=G)


def prawn_tail(S, tx, ty, tang, size=22.0):
    """Abanico de cola rojo-anaranjado, translúcido y con nervaduras."""
    x0, y0, X, Y = window(tx, ty, size + 4, size + 4)
    m, rho, u, v = ellipse(X, Y, tx, ty, size, size * 0.62, tang)
    ang = np.arctan2(v, u)
    ribs = 0.84 + 0.16 * np.cos(ang * 9)
    A = cmix(L("#E2502A"), L("#FF9C74"), smooth(0.2, 1.0, rho)) * ribs[..., None]
    S.paint(x0, y0, m, H=(19 + dome(rho, 6, 0.5)).astype(np.float32),
            A=A.astype(np.float32), G=0.95)


def peanut(S, cx, cy, rot):
    """Maní tostado partido: dos mitades con línea central oscura."""
    for side in (-1, 1):
        x0, y0, X, Y = window(cx, cy, 13, 10)
        m, rho, u, v = ellipse(X, Y, cx, cy, 11, 8, rot)
        keep = np.clip(side * u - 0.6 + 0.5, 0, 1)
        seam = smooth(2.5, 0.0, np.abs(u))
        A = cmix(L("#E2B070"), L("#7E4A20"), seam)
        S.paint(x0, y0, (m * keep).astype(np.float32),
                H=(19 + dome(rho, 6, 0.6)).astype(np.float32), A=A.astype(np.float32), G=0.4)


def dish_prawns():
    S = Scene(N, N)
    rng = np.random.default_rng(9)
    NZ = fbm(N, N, 41, cells=(3, 3), octaves=4)
    plate(S, 432, "#1F1412", rim=0.10, hrim=12, gloss=0.7, base=0, seed=4)
    pool(S, NZ, 0.80, "#A23E10", "#5A1A06", base=13, gloss=0.92, amp_h=2.0, wob=0.05)
    for (px, py) in scatter(rng, 40, 340, 24):
        peanut(S, px, py, rng.uniform(0, np.pi))
    for (px, py) in scatter(rng, 16, 320, 26):  # chiles secos rojos alargados
        a = rng.uniform(0, 2 * np.pi)
        p0 = (px - 26 * np.cos(a), py - 26 * np.sin(a))
        p1 = (px + 26 * np.cos(a), py + 26 * np.sin(a))
        pts = smooth_path(rng, p0, p1, n=10, amp=3)
        S.paint_tube(pts, 3.6, 5, 19.5, lambda t: cmix(L("#B01E10"), L("#7A0C06"), t), G=0.6)
    for (px, py) in scatter(rng, 22, 330, 22):  # cebollino
        a = rng.uniform(0, 2 * np.pi)
        pts = [(px - 16 * np.cos(a), py - 16 * np.sin(a)), (px + 16 * np.cos(a), py + 16 * np.sin(a))]
        S.paint_tube(pts, 2.8, 3, 19.5, lambda t: L("#6FA83A")[None, None, :], G=0.6)
    # siete langostinos en C superpuestos sobre la salsa
    prawns = [(430, 420, 200), (585, 500, 30), (360, 560, 110), (560, 340, 300),
              (460, 540, 250), (300, 400, 160), (640, 620, 70)]
    for cxp, cyp, a0 in prawns:
        ang = np.radians(np.linspace(a0, a0 + 230, 20))
        pts = np.stack([cxp + 84 * np.cos(ang), cyp + 84 * np.sin(ang)], 1)
        t_r = np.linspace(0, 1, len(pts))
        radius = 4 + 20 * np.power(1 - t_r, 0.55) + 3 * np.sin(np.pi * t_r)
        prawn_paint(S, pts, radius, 24, 18.5, G=0.85)
        tang = np.arctan2(pts[-1, 1] - pts[-2, 1], pts[-1, 0] - pts[-2, 0])
        prawn_tail(S, pts[-1, 0], pts[-1, 1], tang, size=30.0)
    return render(S, amb=0.30, spec_k=1.0, spec_pow=70, shadow_off=(13, 11), sh_k=0.6,
                  grain=0.006, seed=5)


# ---------------------------------------------------------------- 4 bok choy
def dish_bokchoy():
    S = Scene(N, N)
    rng = np.random.default_rng(13)
    plate(S, 432, "#F2EFE8", rim=0.09, hrim=10, gloss=0.5, base=0, seed=6)
    NZ = fbm(N, N, 75, cells=(3, 3), octaves=3)
    phis = np.linspace(0, 2 * np.pi, 9, endpoint=False) + rng.uniform(0, 0.35, 9)
    lens = rng.uniform(230, 270, 9)
    for i, (phi, ln) in enumerate(zip(phis, lens)):
        hbase = 12 + 2.5 * i
        cxx, cyy = C + 6 * np.cos(phi), C + 6 * np.sin(phi)
        x0, y0, X, Y = window(C, C, ln + 30, ln + 30)
        dx, dy = X - cxx, Y - cyy
        c, s = np.cos(phi), np.sin(phi)
        u = dx * c + dy * s
        v = -dx * s + dy * c
        t = u / ln
        inside = (t > 0) & (t < 1)
        tc = np.clip(t, 0, 1)
        w = 92 * np.power(np.clip(np.sin(np.pi * tc), 0, 1), 0.5) * (1 - 0.2 * tc)
        w = np.maximum(w, 1e-2)
        v = v + 9 * np.sin(tc * 3.1 + i)  # leve curvatura
        rv = np.abs(v) / w
        m = (np.clip((1 - rv) * w + 0.5, 0, 1) * inside).astype(np.float32)
        nz = fbm(m.shape[0], m.shape[1], 70 + i, cells=(10, 10), octaves=3)
        rib_w = 0.16 * w + 4
        rib = np.exp(-(v / rib_w) ** 2) * (tc < 0.6)
        H = (hbase + 15 * np.sqrt(np.clip(1 - rv * rv, 0, 1)) * (0.7 + 0.3 * np.sin(np.pi * tc))
             + 9 * rib + 1.8 * nz)
        blade = cmix(L("#2F7330"), L("#7CC24A"), smooth(0.1, 0.95, tc))
        ribc = cmix(L("#F0F6D2"), L("#C4E296"), smooth(0.05, 0.6, tc))
        A = np.where((rib > 0.45)[..., None], ribc, blade)
        A = A * (1 + 0.06 * nz)[..., None]
        S.paint(x0, y0, m, H=H.astype(np.float32), A=A.astype(np.float32), G=0.45)

    # ajo: láminas doradas y pálidas
    for (px, py) in scatter(rng, 24, 230, 24):
        x0, y0, X, Y = window(px, py, 12, 10)
        m, rho2, u, v = ellipse(X, Y, px, py, 11, 7, rng.uniform(0, 3))
        A = L("#CF9340") if rng.uniform() < 0.35 else L("#F4E6BC")
        S.paint(x0, y0, m, H=(26 + dome(rho2, 4, 0.5)).astype(np.float32), A=A, G=0.75)

    return render(S, amb=0.34, spec_k=0.9, spec_pow=60, shadow_off=(12, 10), sh_k=0.55,
                  grain=0.006, seed=6)


# ---------------------------------------------------------------- 5 duck
def small_bowl(S, cx, cy, R, inner_hex, rng=None, flakes=None):
    x0, y0, X, Y = window(cx, cy, R, R)
    m, rho, u, v = ellipse(X, Y, cx, cy, R, R)
    S.paint(x0, y0, m, H=rim_profile(rho, 0.22, 16).astype(np.float32),
            A=L("#EDE6DA"), G=0.5)
    m2, rho2, _, _ = ellipse(X, Y, cx, cy, R * 0.8, R * 0.8)
    A2 = cmix(L(inner_hex), L("#140402"), smooth(0.4, 1.0, rho2))
    S.paint(x0, y0, m2, H=np.float32(9.0), A=A2.astype(np.float32), G=0.95)
    if flakes is not None and rng is not None:
        for (px, py) in scatter(rng, flakes[0], R * 0.6, 9, cx=cx, cy=cy):
            x1, y1, X1, Y1 = window(px, py, 4, 4)
            mm, r3, _, _ = ellipse(X1, Y1, px, py, 3.5, 2.5, rng.uniform(0, 3))
            S.paint(x1, y1, mm, H=np.float32(10.5), A=L(flakes[1]), G=0.5)


def duck_slice(S, cx, cy, ang, seed):
    """Loncha fina: piel caoba brillante arriba, franja de grasa crema y carne rosada abajo."""
    x0, y0, X, Y = window(cx, cy, 118, 118)
    wob = fbm(X.shape[0], X.shape[1], seed, cells=(5, 8), octaves=2)
    Yw = Y + 4.0 * wob
    m, depth, u, v = rbox(X, Yw, cx, cy, 112, 32, ang, 15)
    vn = np.clip(v / 32.0, -1.2, 1.2)
    wS = 1 - smooth(-0.10, -0.02, vn)
    wM = smooth(0.10, 0.18, vn)
    wF = np.clip(1 - wS - wM, 0, 1)
    skin = cmix(L("#6E260A"), L("#BE5C2A"), smooth(-1.0, -0.55, vn))
    fat = L("#F4E5CE")
    meat = cmix(L("#E9A392"), L("#C4625A"), smooth(0.1, 1.0, vn))
    A = skin * wS[..., None] + fat[None, None, :] * wF[..., None] + meat * wM[..., None]
    G = 0.95 * wS + 0.45 * wF + 0.25 * wM
    H = 3 + pillow(depth, 6) + 0.5 * np.sin(u / 7.0)
    S.paint(x0, y0, m, H=H.astype(np.float32), A=A.astype(np.float32), G=G.astype(np.float32))


def pancake(S, cx, cy, ang):
    """Tortita doblada por la mitad."""
    x0, y0, X, Y = window(cx, cy, 66, 66)
    m, rho, u, v = ellipse(X, Y, cx, cy, 62, 62, ang)
    keep = np.clip(-u + 0.5, 0, 1)
    fold = smooth(2.0, 0.0, np.abs(u))
    n = fbm(X.shape[0], X.shape[1], int(cx * 3 + cy), cells=(6, 6), octaves=2)
    A = L("#F3E1B8")[None, None, :] * (1 + 0.05 * n)[..., None] * (1 - 0.12 * fold)[..., None]
    S.paint(x0, y0, (m * keep).astype(np.float32), H=(3 + dome(rho, 4, 0.5)).astype(np.float32),
            A=A.astype(np.float32), G=0.4)


def dish_duck():
    S = Scene(N, N)
    rng = np.random.default_rng(17)
    plate(S, 432, "#EFE9DE", rim=0.09, hrim=10, gloss=0.5, base=0, seed=7)
    # abanico en media luna: siete lonchas finas que salen de un mismo punto
    hub = (470.0, 620.0)
    for k, deg in enumerate(np.linspace(-165, -15, 7)):
        a = np.radians(deg)
        cx = hub[0] + 242 * np.cos(a)
        cy = hub[1] + 242 * np.sin(a)
        duck_slice(S, cx, cy, a, seed=300 + k)
    # pepino y cebollín en juliana
    for i in range(14):
        y = 300 + i * 4.2
        pts = [(230 + i * 1.5, y), (340 + i * 0.5, y + 6)]
        col = "#CFEBAE" if i < 9 else "#5C9A38"
        S.paint_tube(pts, 1.4, 2, 24, lambda t, c=col: L(c)[None, None, :], G=0.6)
    # tortitas dobladas
    for (px, py) in [(230, 760), (300, 840), (180, 840)]:
        pancake(S, px, py, rng.uniform(0, np.pi))
    # cuenco de hoisin oscuro
    small_bowl(S, 800, 300, 84, "#2E0E05")
    return render(S, amb=0.32, spec_k=1.1, spec_pow=80, shadow_off=(12, 10), sh_k=0.58,
                  grain=0.006, seed=7)


# ---------------------------------------------------------------- 6 noodles
def dish_noodles():
    S = Scene(N, N)
    rng = np.random.default_rng(23)
    plate(S, 434, "#262120", rim=0.13, hrim=22, gloss=0.55, base=0, seed=8)
    x0, y0, X, Y = window(C, C, 336, 336)
    m, rho, u, v = ellipse(X, Y, C, C, 336, 336)
    H = 16 + 10 * np.sqrt(np.clip(1 - rho * rho, 0, 1))
    S.paint(x0, y0, m, H=H.astype(np.float32), A=L("#7C3E14"), G=0.6)
    # fideos salteados
    for k in range(70):
        a = rng.uniform(0, 2 * np.pi)
        r = 300 * np.sqrt(rng.uniform())
        p0 = (C + r * np.cos(a), C + r * np.sin(a))
        b = rng.uniform(0, 2 * np.pi)
        r2 = 300 * np.sqrt(rng.uniform())
        p1 = (C + r2 * np.cos(b), C + r2 * np.sin(b))
        pts = smooth_path(rng, p0, p1, n=14, amp=34)
        rad = rng.uniform(4.6, 6.2)
        c0, c1 = L("#EDBC6A"), L("#9A4B1A")
        phase = rng.uniform(0, 6)

        def a_fn(t, c0=c0, c1=c1, phase=phase):
            k2 = 0.5 + 0.5 * np.sin(t * 19 + phase)
            return cmix(c0, c1, 0.3 + 0.5 * k2)

        S.paint_tube(pts, rad, 9.0, 24.0, a_fn, G=0.85, pad=8)
    # pimientos, zanahoria, brotes y cebolleta
    for (px, py) in scatter(rng, 14, 260, 50):
        a = rng.uniform(0, np.pi)
        pts = [(px - 34 * np.cos(a), py - 34 * np.sin(a)), (px + 34 * np.cos(a), py + 34 * np.sin(a))]
        S.paint_tube(pts, 5.0, 5, 33, lambda t: L("#C42C1E")[None, None, :], G=0.6)
    for (px, py) in scatter(rng, 14, 250, 46):
        x0, y0, X, Y = window(px, py, 14, 11)
        m, rho2, u, v = ellipse(X, Y, px, py, 13, 10, rng.uniform(0, 3))
        A = cmix(L("#FFB04A"), L("#EE7A1C"), smooth(0.55, 0.85, rho2))
        S.paint(x0, y0, m, H=(33 + dome(rho2, 4, 0.5)).astype(np.float32), A=A, G=0.6)
    for (px, py) in scatter(rng, 32, 250, 18):
        a = rng.uniform(0, 2 * np.pi)
        sp = smooth_path(rng, (px - 22 * np.cos(a), py - 22 * np.sin(a)),
                         (px + 22 * np.cos(a), py + 22 * np.sin(a)), n=6, amp=6)
        S.paint_tube(sp, 2.3, 2.4, 30, lambda t: L("#F2ECD8")[None, None, :], G=0.55)
    for (px, py) in scatter(rng, 20, 250, 28):
        a = rng.uniform(0, 2 * np.pi)
        pts = [(px - 20 * np.cos(a), py - 20 * np.sin(a)), (px + 20 * np.cos(a), py + 20 * np.sin(a))]
        S.paint_tube(pts, 2.8, 2.4, 30, lambda t: L("#5E9A34")[None, None, :], G=0.6)

    return render(S, amb=0.30, spec_k=1.0, spec_pow=70, shadow_off=(12, 10), sh_k=0.6,
                  grain=0.006, seed=8)


# ---------------------------------------------------------------- 7 fried rice
def dish_rice():
    S = Scene(N, N)
    rng = np.random.default_rng(29)
    plate(S, 434, "#F4F0E8", rim=0.08, hrim=10, gloss=0.5, base=0, seed=9)
    MR = 350.0

    def mound_h(x, y):
        d2 = ((x - C) ** 2 + (y - C) ** 2) / (MR * MR)
        return 12 + 88 * np.power(np.clip(1 - d2, 0, 1), 0.75)

    x0, y0, X, Y = window(C, C, MR, MR)
    m, rho, u, v = ellipse(X, Y, C, C, MR, MR)
    H = mound_h(X, Y) + 1.6 * fbm(m.shape[0], m.shape[1], 77, cells=(14, 14), octaves=3)
    A = L("#EFD79E") * (1 + 0.05 * fbm(m.shape[0], m.shape[1], 78, cells=(10, 10), octaves=3))[..., None]
    S.paint(x0, y0, m, H=H.astype(np.float32), A=A.astype(np.float32), G=0.3)

    # granos de arroz (sueltos y brillantes)
    palette = ["#F7EAC4", "#EED8A0", "#FBF6EA", "#E5C57C", "#C4873A"]
    probs = [0.36, 0.26, 0.14, 0.16, 0.08]
    for _ in range(3800):
        a = rng.uniform(0, 2 * np.pi)
        r = MR * 0.96 * np.sqrt(rng.uniform())
        px, py = C + r * np.cos(a), C + r * np.sin(a)
        x0, y0, X, Y = window(px, py, 6, 4)
        m, rho2, u, v = ellipse(X, Y, px, py, rng.uniform(4.2, 6.0), rng.uniform(2.3, 3.2), rng.uniform(0, np.pi))
        cidx = rng.choice(len(palette), p=probs)
        Hg = mound_h(px, py) + 2.0 + 2.0 * dome(rho2, 1, 0.5)
        S.paint(x0, y0, m, H=np.float32(Hg), A=L(palette[cidx]), G=0.5)

    # huevo revuelto: grumos pálidos con puntas doradas
    for (px, py) in scatter(rng, 9, 230, 70):
        for _ in range(4):
            ox, oy = rng.normal(0, 13), rng.normal(0, 10)
            ax, ay = rng.uniform(20, 30), rng.uniform(13, 19)
            x0, y0, X, Y = window(px + ox, py + oy, ax, ay)
            m, rho2, u, v = ellipse(X, Y, px + ox, py + oy, ax, ay, rng.uniform(0, 3))
            Hh = mound_h(px, py) + 5 + dome(rho2, 6, 0.5)
            A = cmix(L("#F4C23A"), L("#FFF0A6"), smooth(0.1, 0.9, 1 - rho2))
            A = cmix(A, L("#D39A2E"), smooth(0.85, 1.0, rho2) * 0.6)
            S.paint(x0, y0, m, H=Hh.astype(np.float32), A=A.astype(np.float32), G=0.75)
    # guisantes
    for (px, py) in scatter(rng, 58, 300, 17):
        x0, y0, X, Y = window(px, py, 9, 9)
        m, rho2, u, v = ellipse(X, Y, px, py, 7.0, 7.0)
        Hh = mound_h(px, py) + 6 + dome(rho2, 6, 0.5)
        A = cmix(L("#5E9E2A"), L("#A6D45A"), smooth(0.2, 0.9, 1 - rho2))
        S.paint(x0, y0, m, H=Hh.astype(np.float32), A=A.astype(np.float32), G=0.7)
    # cebolleta picada
    for (px, py) in scatter(rng, 26, 290, 22):
        a = rng.uniform(0, 2 * np.pi)
        pts = [(px - 10 * np.cos(a), py - 10 * np.sin(a)), (px + 10 * np.cos(a), py + 10 * np.sin(a))]
        S.paint_tube(pts, 2.2, 2, mound_h(px, py) + 2, lambda t: L("#6FAE3A")[None, None, :], G=0.5)
    # zanahoria en cubitos
    for (px, py) in scatter(rng, 12, 290, 30):
        x0, y0, X, Y = window(px, py, 6, 5)
        m, rho2, u, v = ellipse(X, Y, px, py, 5, 4, rng.uniform(0, 1.5))
        S.paint(x0, y0, m, H=np.float32(mound_h(px, py) + 3), A=L("#F08A24"), G=0.5)

    return render(S, amb=0.34, spec_k=0.85, spec_pow=46, shadow_off=(12, 10), sh_k=0.6,
                  grain=0.006, seed=9)


# ---------------------------------------------------------------- 8 gyoza
def gyoza(S, cx, cy, ang, golden, seed):
    """Media luna: lado plano sellado hacia el centro, pliegues en el borde curvo."""
    x0, y0, X, Y = window(cx, cy, 78, 78)
    mA, rA, uA, vA = ellipse(X, Y, cx, cy, 70, 42, ang)
    m = (mA * np.clip(uA + 4.0, 0, 1)).astype(np.float32)
    a2 = np.arctan2(vA, uA)
    edge = smooth(0.55, 0.95, rA)
    pleat = 4.2 * np.abs(np.cos(a2 * 9.0)) * edge * smooth(-3.5, 6.0, uA)
    H = (15 + dome(rA, 20, 0.6) + pleat).astype(np.float32)
    top = cmix(L("#F3DCA8"), L("#D9963F"), edge)
    if golden:
        crust = smooth(5.0, -1.0, uA)  # base plana dorada y tostada
        n = fbm(X.shape[0], X.shape[1], seed, cells=(8, 8), octaves=3)
        gold = cmix(L("#C98436"), L("#7E3F16"), np.clip(0.5 + 0.25 * n, 0, 1))
        A = top * (1 - crust[..., None]) + gold * crust[..., None]
    else:
        A = top
    S.paint(x0, y0, m, H=H, A=A.astype(np.float32), G=0.8)


def dish_dumplings():
    S = Scene(N, N)
    rng = np.random.default_rng(31)
    NZ = fbm(N, N, 91, cells=(3, 3), octaves=4)
    # sartén de hierro (más pequeña para dejar sitio al cuenco de salsa)
    x0, y0, X, Y = window(430, 470, 360, 360)
    m, rho, u, v = ellipse(X, Y, 430, 470, 360, 360)
    H = 6 + rim_profile(rho, 0.12, 22)
    A = L("#2A2624") * (1 + 0.05 * fbm(X.shape[0], X.shape[1], 92, cells=(4, 4), octaves=3))[..., None]
    S.paint(x0, y0, m, H=H.astype(np.float32), A=A.astype(np.float32), G=0.35)
    # brillo de aceite en la sartén
    for (px, py) in scatter(rng, 12, 280, 60, cx=430, cy=470):
        x1, y1, X1, Y1 = window(px, py, 8, 8)
        mm, r2, _, _ = ellipse(X1, Y1, px, py, 7, 5)
        S.paint(x1, y1, mm, H=np.float32(7), A=L("#B07A3A"), G=1.0)
    # seis gyozas en abanico, con el lado plano hacia el centro
    hub = (430.0, 520.0)
    for k, deg in enumerate(np.linspace(-165, -15, 6)):
        a = np.radians(deg)
        gyoza(S, hub[0] + 165 * np.cos(a), hub[1] + 165 * np.sin(a), a,
              golden=(k % 2 == 0), seed=400 + k)
    # cuenco de salsa de soja con chile
    small_bowl(S, 800, 790, 74, "#2A0E06", rng=rng, flakes=(16, "#C2200F"))
    return render(S, amb=0.30, spec_k=1.0, spec_pow=60, shadow_off=(14, 12), sh_k=0.62,
                  grain=0.006, seed=10)


# ---------------------------------------------------------------- 9 mapo tofu
def dish_mapo():
    S = Scene(N, N)
    rng = np.random.default_rng(61)
    NZ = fbm(N, N, 62, cells=(3, 3), octaves=4)
    # bowl de cerámica oscura
    x0, y0, X, Y = window(C, C, 436, 436)
    m, rho, u, v = ellipse(X, Y, C, C, 436, 436)
    S.paint(x0, y0, m, H=rim_profile(rho, 0.16, 30).astype(np.float32), A=L("#1E1714"), G=0.6)
    # aceite de chile rojo brillante
    pool(S, NZ, 0.82, "#E8381C", "#6A0A05", base=14, gloss=0.95, amp_h=2.2, wob=0.04)
    # carne picada dorada
    for (px, py) in scatter(rng, 120, 300, 10):
        x1, y1, X1, Y1 = window(px, py, 8, 6)
        mm, r2, _, _ = ellipse(X1, Y1, px, py, 6, 4, rng.uniform(0, 3))
        col = ["#C98A3A", "#A8602A", "#E0A550"][int(rng.integers(0, 3))]
        S.paint(x1, y1, mm, H=(19 + dome(r2, 4, 0.5)).astype(np.float32), A=L(col), G=0.5)
    # pimienta de Sichuan
    for (px, py) in scatter(rng, 50, 330, 12):
        x1, y1, X1, Y1 = window(px, py, 5, 5)
        mm, r2, _, _ = ellipse(X1, Y1, px, py, 3.5, 3.0, rng.uniform(0, 3))
        S.paint(x1, y1, mm, H=np.float32(19.5), A=L("#6B2A12"), G=0.7)
    # cebollín
    for (px, py) in scatter(rng, 40, 340, 16):
        a = rng.uniform(0, 2 * np.pi)
        pts = [(px - 7 * np.cos(a), py - 7 * np.sin(a)), (px + 7 * np.cos(a), py + 7 * np.sin(a))]
        S.paint_tube(pts, 2.6, 2, 20, lambda t: L("#5FA53A")[None, None, :], G=0.6)
    # cubos de tofu sedoso con aristas suaves
    for (px, py) in scatter(rng, 9, 270, 118):
        ang = rng.uniform(0, np.pi)
        x1, y1, X1, Y1 = window(px, py, 80, 80)
        mm, depth, u1, v1 = rbox(X1, Y1, px, py, 52, 52, ang, 16)
        H = 24 + pillow(depth, 22)
        A = L("#F6EEDC")[None, None, :] * (1 + 0.02 * fbm(mm.shape[0], mm.shape[1], int(px + py), cells=(6, 6), octaves=2))[..., None]
        S.paint(x1, y1, mm, H=H.astype(np.float32), A=A.astype(np.float32), G=0.6)
    return render(S, amb=0.30, spec_k=1.1, spec_pow=80, shadow_off=(14, 12), sh_k=0.6,
                  grain=0.006, seed=61)


# ---------------------------------------------------------------- 10 bao de panceta
def bao(S, cx, cy, seed):
    rng = np.random.default_rng(seed)
    rot = 0.3
    # pan blanco esponjoso
    x0, y0, X, Y = window(cx, cy, 124, 106)
    m, rho, u, v = ellipse(X, Y, cx, cy, 118, 100, rot)
    H = 14 + dome(rho, 36, 0.5)
    A = L("#F6F0E4")[None, None, :] * (1 + 0.02 * fbm(m.shape[0], m.shape[1], seed, cells=(6, 6), octaves=2))[..., None]
    S.paint(x0, y0, m, H=H.astype(np.float32), A=A.astype(np.float32), G=0.3)
    # relleno de panceta glaseada abierto arriba
    mi, ri, ui, vi = ellipse(X, Y, cx + 4, cy - 4, 76, 60, rot)
    st = 0.5 + 0.5 * np.cos(vi * 0.32 + 0.9 * np.sin(ui * 0.02))
    fat = smooth(0.78, 0.92, st)
    A2 = cmix(L("#5A2008"), L("#C0602A"), st) * (1 - 0.6 * fat)[..., None] + L("#E8B890")[None, None, :] * (0.6 * fat)[..., None]
    H2 = 30 + dome(ri, 24, 0.5) + 2.0 * st
    S.paint(x0, y0, mi, H=H2.astype(np.float32), A=A2.astype(np.float32), G=0.9)
    # maní picado y cilantro
    for (px, py) in scatter(rng, 14, 60, 10, cx=cx + 4, cy=cy - 4):
        x1, y1, X1, Y1 = window(px, py, 4, 4)
        mm, r2, _, _ = ellipse(X1, Y1, px, py, 2.5, 2.2, rng.uniform(0, 3))
        S.paint(x1, y1, mm, H=np.float32(33), A=L("#D9A05B"), G=0.3)
    for (px, py) in scatter(rng, 6, 60, 14, cx=cx + 4, cy=cy - 4):
        x1, y1, X1, Y1 = window(px, py, 7, 7)
        mm, r2, _, _ = ellipse(X1, Y1, px, py, 6, 3.5, rng.uniform(0, 3))
        S.paint(x1, y1, mm, H=np.float32(34), A=L("#3E8A2E"), G=0.5)


def dish_bao():
    S = Scene(N, N)
    rng = np.random.default_rng(71)
    plate(S, 432, "#F2EFE8", rim=0.09, hrim=10, gloss=0.5, base=0, seed=12)
    # pepino en rodajas
    for (px, py) in scatter(rng, 9, 330, 70):
        x1, y1, X1, Y1 = window(px, py, 24, 24)
        mm, rho, _, _ = ellipse(X1, Y1, px, py, 22, 22)
        A = cmix(L("#7DBB5A"), L("#E6F2C8"), smooth(0.45, 1.0, rho))
        S.paint(x1, y1, mm, H=(18 + dome(rho, 3, 0.5)).astype(np.float32), A=A.astype(np.float32), G=0.6)
    for k, (px, py) in enumerate([(320, 370), (650, 390), (480, 660)]):
        bao(S, px, py, seed=80 + k)
    return render(S, amb=0.34, spec_k=0.8, spec_pow=50, shadow_off=(12, 10), sh_k=0.55,
                  grain=0.006, seed=71)


DISHES = {
    "dish-dimsum": dish_dimsum,
    "dish-wontons": dish_wontons,
    "dish-prawns": dish_prawns,
    "dish-bokchoy": dish_bokchoy,
    "dish-duck": dish_duck,
    "dish-noodles": dish_noodles,
    "dish-rice": dish_rice,
    "dish-dumplings": dish_dumplings,
    "dish-mapo": dish_mapo,
    "dish-bao": dish_bao,
}


if __name__ == "__main__":
    names = sys.argv[1:] or list(DISHES)
    for nm in names:
        arr = DISHES[nm]()
        save(arr, nm + ".webp")
