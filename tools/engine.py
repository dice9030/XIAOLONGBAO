"""Motor procedural compartido para los assets de The Wok.

Sin stock ni IA: todo sale de funciones matemáticas (SDF antialias, ruido
fractal, shading por altura). Ejecutar siempre con:
    .venv-img/Scripts/python.exe -I script.py
"""
import os
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

OUT_DIR = "D:/Users/ASUS/Documents/DESARROLLO/DOCKER/web/vibecoder/assets/img"
WEBP_Q = 88


# ---------- color ----------
def hexc(s):
    s = s.lstrip("#")
    return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], np.float32) / 255.0


def to_lin(c):
    c = np.asarray(c, np.float32)
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4).astype(np.float32)


def to_srgb(c):
    c = np.clip(c, 0.0, 1.0)
    return np.where(c <= 0.0031308, c * 12.92, 1.055 * np.power(c, 1 / 2.4) - 0.055).astype(np.float32)


def L(s):
    """Color hex -> lineal (para albedo)."""
    return to_lin(hexc(s))


def mix(a, b, t):
    return a + (b - a) * t


def smooth(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


# ---------- ruido ----------
def fbm(h, w, seed, cells=(4, 4), octaves=5, offset=(0, 0)):
    """Ruido fractal de valor con spline cúbico. Media 0, desviación 1.
    cells=(filas, cols) de celdas base; más columnas que filas = vetas horizontales."""
    rng = np.random.default_rng(seed)
    out = np.zeros((h, w), np.float32)
    amp = 1.0
    for o in range(octaves):
        cy = cells[0] * (2 ** o)
        cx = cells[1] * (2 ** o)
        g = rng.standard_normal((cy + 3, cx + 3)).astype(np.float32)
        yy = (np.arange(h, dtype=np.float32) + offset[0]) * (cy / h) + 1
        xx = (np.arange(w, dtype=np.float32) + offset[1]) * (cx / w) + 1
        Y, X = np.meshgrid(yy, xx, indexing="ij")
        out += amp * ndi.map_coordinates(g, [Y, X], order=3, mode="reflect")
        amp *= 0.5
    out -= out.mean()
    out /= (out.std() + 1e-9)
    return out


def fbm_tile(h, w, seed, sigma=3.0):
    """Ruido tileable (wrap) para texturas que se repiten."""
    rng = np.random.default_rng(seed)
    n = rng.standard_normal((h, w)).astype(np.float32)
    n = ndi.gaussian_filter(n, sigma, mode="wrap")
    n -= n.mean()
    return n / (n.std() + 1e-9)


# ---------- ventanas y máscaras ----------
def window(cx, cy, rx, ry, pad=4):
    x0 = int(np.floor(cx - rx - pad))
    x1 = int(np.ceil(cx + rx + pad))
    y0 = int(np.floor(cy - ry - pad))
    y1 = int(np.ceil(cy + ry + pad))
    X, Y = np.meshgrid(np.arange(x0, x1, dtype=np.float32),
                       np.arange(y0, y1, dtype=np.float32))
    return x0, y0, X, Y


def ellipse(X, Y, cx, cy, ax, ay, rot=0.0):
    """Devuelve (mask AA, rho normalizado, u, v) en el marco rotado."""
    c, s = np.cos(rot), np.sin(rot)
    dx = X - cx
    dy = Y - cy
    u = dx * c + dy * s
    v = -dx * s + dy * c
    rho = np.sqrt((u / ax) ** 2 + (v / ay) ** 2)
    m = np.clip((1 - rho) * min(ax, ay) + 0.5, 0, 1)
    return m.astype(np.float32), rho.astype(np.float32), u, v


def dome(rho, hmax, p=0.5):
    return (hmax * np.power(np.clip(1 - rho * rho, 0, 1), p)).astype(np.float32)


def rim_profile(rho, rim, hrim):
    """Borde redondeado: 0 en el interior, hrim en el borde (rho=1)."""
    e = np.clip((rho - (1 - rim)) / rim, 0, 1)
    return (hrim * np.sin(e * np.pi / 2)).astype(np.float32)


def tube_window(pts, r, pad=6):
    """Distancia normalizada a una polilínea con radio variable.
    Devuelve x0, y0, rho (distancia/radio), t (0..1 a lo largo), radio."""
    pts = np.asarray(pts, np.float32)
    n = len(pts)
    r = np.broadcast_to(np.asarray(r, np.float32), (n,)).copy()
    x0 = int(np.floor(pts[:, 0].min() - r.max() - pad))
    x1 = int(np.ceil(pts[:, 0].max() + r.max() + pad))
    y0 = int(np.floor(pts[:, 1].min() - r.max() - pad))
    y1 = int(np.ceil(pts[:, 1].max() + r.max() + pad))
    X, Y = np.meshgrid(np.arange(x0, x1, dtype=np.float32),
                       np.arange(y0, y1, dtype=np.float32))
    best = np.full(X.shape, np.inf, np.float32)
    bt = np.zeros(X.shape, np.float32)
    br = np.ones(X.shape, np.float32)
    for i in range(n - 1):
        a = pts[i]
        b = pts[i + 1]
        ab = b - a
        L2 = float(ab @ ab) + 1e-6
        t = np.clip(((X - a[0]) * ab[0] + (Y - a[1]) * ab[1]) / L2, 0, 1)
        px = a[0] + t * ab[0]
        py = a[1] + t * ab[1]
        d = np.hypot(X - px, Y - py)
        rr = r[i] + (r[i + 1] - r[i]) * t
        rho = d / np.maximum(rr, 1e-3)
        upd = rho < best
        best = np.where(upd, rho, best)
        bt = np.where(upd, (i + t) / max(n - 1, 1), bt)
        br = np.where(upd, rr, br)
    return x0, y0, best.astype(np.float32), bt.astype(np.float32), br.astype(np.float32)


def smooth_path(rng, p0, p1, n=12, amp=20.0):
    """Curva suave entre dos puntos con ondulación lateral aleatoria."""
    p0 = np.asarray(p0, np.float32)
    p1 = np.asarray(p1, np.float32)
    t = np.linspace(0, 1, n, dtype=np.float32)
    base = p0[None] + (p1 - p0)[None] * t[:, None]
    d = p1 - p0
    nrm = np.array([-d[1], d[0]], np.float32)
    nrm /= (np.linalg.norm(nrm) + 1e-6)
    k = rng.normal(0, 1, 4)
    off = sum(k[j] * np.sin(np.pi * (j + 1) * t) for j in range(4))
    off = off * amp / (np.abs(off).max() + 1e-6)
    return base + off[:, None] * nrm[None]


# ---------- escena de objetos (altura + albedo + brillo) ----------
class Scene:
    def __init__(self, h, w, base_h=0.0, base_a="#FFFFFF", base_g=0.0):
        self.h, self.w = h, w
        self.H = np.full((h, w), base_h, np.float32)
        self.A = np.empty((h, w, 3), np.float32)
        self.A[:] = L(base_a)
        self.G = np.full((h, w), base_g, np.float32)
        self.M = np.zeros((h, w), np.float32)

    def paint(self, x0, y0, m, H=None, A=None, G=None):
        hh, ww = m.shape
        xa, ya = max(0, x0), max(0, y0)
        xb, yb = min(self.w, x0 + ww), min(self.h, y0 + hh)
        if xa >= xb or ya >= yb:
            return
        sy = slice(ya - y0, yb - y0)
        sx = slice(xa - x0, xb - x0)
        dy = slice(ya, yb)
        dx = slice(xa, xb)
        mm = np.clip(m[sy, sx], 0, 1).astype(np.float32)
        if not mm.any():
            return
        m3 = mm[..., None]
        if H is not None:
            hv = H if np.ndim(H) == 0 else H[sy, sx]
            self.H[dy, dx] = self.H[dy, dx] * (1 - mm) + hv * mm
        if G is not None:
            gv = G if np.ndim(G) == 0 else G[sy, sx]
            self.G[dy, dx] = self.G[dy, dx] * (1 - mm) + gv * mm
        if A is not None:
            if np.ndim(A) == 1:
                av = np.asarray(A, np.float32)[None, None, :]
            else:
                av = A[sy, sx]
            self.A[dy, dx] = self.A[dy, dx] * (1 - m3) + av * m3
        self.M[dy, dx] = self.M[dy, dx] + mm * (1 - self.M[dy, dx])

    def paint_tube(self, pts, r, hmax, base_h, A_fn, G=0.3, pad=6):
        """Dibuja un tubo (fideo, gamba, chile). A_fn(t, x0, y0, shape) -> albedo lineal."""
        x0, y0, rho, t, rr = tube_window(pts, r, pad)
        m = np.clip((1 - rho) * rr + 0.5, 0, 1)
        H = base_h + hmax * np.sqrt(np.clip(1 - rho * rho, 0, 1))
        A = A_fn(t)
        self.paint(x0, y0, m, H=H.astype(np.float32), A=A, G=G)


# ---------- render ----------
def render(S, light=(-0.42, -0.55, 0.72), amb=0.30, spec_pow=60.0, spec_k=0.9,
           ao_k=0.85, ao_sigma=9.0, ao_scale=9.0, sheen_k=0.12, shadow_off=(12, 10),
           sh_sigma=11.0, sh_k=0.62, contact=0.35, grain=0.010, seed=1, bg=None):
    """Devuelve RGBA uint8. Luz cenital, AO por cavidad, especular por brillo,
    sombra proyectada y de contacto, grano. bg: None (transparente) o rgb hex."""
    H = ndi.gaussian_filter(S.H, 0.7)
    gy, gx = np.gradient(H)
    n = np.dstack([-gx, -gy, np.ones_like(H)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    Lv = np.array(light, np.float32)
    Lv /= np.linalg.norm(Lv)
    ndl = np.clip(n @ Lv, 0, 1)
    diff = (ndl + 0.25) / 1.25
    hv = Lv + np.array([0, 0, 1], np.float32)
    hv /= np.linalg.norm(hv)
    ndh = np.clip(n @ hv, 0, 1)
    spec = (ndh ** spec_pow) * S.G * spec_k
    sheen = (ndh ** 8.0) * S.G * sheen_k  # brillo amplio: superficies lisas y húmedas
    blur = ndi.gaussian_filter(H, ao_sigma)
    cav = np.clip((blur - H) / ao_scale, 0, 1)
    ao = 1 - ao_k * cav
    light_term = (amb + (1 - amb) * diff) * ao
    lin = S.A * light_term[..., None] + (spec + sheen)[..., None]
    rgb = to_srgb(lin)

    M = np.clip(S.M, 0, 1)
    Ms = ndi.shift(M, shadow_off, order=1, mode="constant")
    sh = sh_k * ndi.gaussian_filter(Ms, sh_sigma)
    con = contact * ndi.gaussian_filter(M, 2.5)
    Sh = np.clip(sh + con, 0, 1) * (1 - M)
    alpha = np.clip(np.maximum(M, Sh), 0, 1)
    safe = np.maximum(alpha, 1e-6)
    rgb = rgb * (M / safe)[..., None]

    if grain > 0:
        rng = np.random.default_rng(seed)
        rgb = rgb + rng.normal(0, grain, rgb.shape).astype(np.float32) * (alpha[..., None] > 0)
    if bg is not None:
        bgc = hexc(bg)
        rgb = rgb * alpha[..., None] + bgc * (1 - alpha[..., None])
        alpha = np.ones_like(alpha)
    out = np.dstack([np.clip(rgb, 0, 1), alpha])
    return (out * 255 + 0.5).astype(np.uint8)


def save(arr, name, quality=WEBP_Q):
    os.makedirs(OUT_DIR, exist_ok=True)
    path = os.path.join(OUT_DIR, name)
    if arr.ndim == 2:
        img = Image.fromarray(arr, "L")
    elif arr.shape[2] == 4:
        img = Image.fromarray(arr, "RGBA")
    else:
        img = Image.fromarray(arr, "RGB")
    if name.endswith(".png"):
        img.save(path, "PNG", optimize=True)
    else:
        img.save(path, "WEBP", quality=quality, method=6)
    kb = os.path.getsize(path) / 1024
    print(f"{name}: {img.size[0]}x{img.size[1]}  {kb:.0f} KB")
    return path


# ---------- utilidades de postproducción (float 0..1, sRGB) ----------
def screen(a, b):
    return 1 - (1 - a) * (1 - b)


def bloom(img, thresh=0.6, sigma=18, k=0.9):
    bright = np.clip(img - thresh, 0, None)
    glow = np.dstack([ndi.gaussian_filter(bright[..., c], sigma) for c in range(3)])
    return screen(img, np.clip(glow * k, 0, 1))


def glow_point(img, cx, cy, radius, color, strength=1.0):
    """Halo radial aditivo (screen) en la imagen float."""
    h, w = img.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.hypot(xx - cx, yy - cy) / radius
    g = np.exp(-d * d * 2.2) * strength
    col = hexc(color)
    return screen(img, np.clip(g[..., None] * col[None, None, :], 0, 1))


def vignette(img, k=0.45, power=2.0):
    h, w = img.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    nx = (xx - w / 2) / (w / 2)
    ny = (yy - h / 2) / (h / 2)
    r = np.sqrt(nx * nx + ny * ny) / np.sqrt(2)
    v = 1 - k * np.clip(r, 0, 1) ** power
    return img * v[..., None]


def grain_f(img, sigma=0.03, seed=7):
    rng = np.random.default_rng(seed)
    return np.clip(img + rng.normal(0, sigma, img.shape).astype(np.float32), 0, 1)


def to_u8(img):
    return (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)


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
