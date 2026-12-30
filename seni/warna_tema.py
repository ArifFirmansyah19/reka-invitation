"""Membuat versi warna lain untuk hiasan bergambar, dipasangkan dengan lib/palet.js.

Yang diputar hanya rona yang dekat dengan warna utama temanya. Emas, krem, dan
bunga yang warnanya jauh dibiarkan, jadi hiasannya tetap terlihat asli.
Pakai: python3 seni/warna_tema.py public/tema public/tema pilihan.json
"""
import os, sys
import numpy as np
from PIL import Image

RONA = {"marun": 14, "terakota": 42, "zaitun": 112, "hijau": 152, "toska": 198, "biru": 258, "ungu": 305, "plum": 345}
M1 = np.array([[0.4122214708, 0.5363325363, 0.0514459929], [0.2119034982, 0.6806995451, 0.1073969566], [0.0883024619, 0.2817188376, 0.6299787005]])
M2 = np.array([[0.2104542553, 0.793617785, -0.0040720468], [1.9779984951, -2.428592205, 0.4505937099], [0.0259040371, 0.7827717662, -0.808675766]])


def ke_lab(rgb):
    v = np.where(rgb <= 0.04045, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    return np.cbrt(v @ M1.T) @ M2.T


def ke_rgb(lab):
    v = ((lab @ np.linalg.inv(M2).T) ** 3) @ np.linalg.inv(M1).T
    return np.where(v <= 0.0031308, v * 12.92, 1.055 * np.clip(v, 0, None) ** (1 / 2.4) - 0.055)


def halus(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def jarak(a, b):
    return np.abs((a - b + 180) % 360 - 180)


def putar(gambar, utama, rona):
    d = np.asarray(gambar.convert("RGBA")).astype(float) / 255
    lab = ke_lab(d[..., :3])
    L, C = lab[..., 0], np.hypot(lab[..., 1], lab[..., 2])
    H = np.degrees(np.arctan2(lab[..., 2], lab[..., 1])) % 360
    ikut = 1 - halus(jarak(H, utama), 45, 68)
    if jarak(83, utama) > 25:  # emas
        ikut *= 1 - (1 - halus(jarak(H, 83), 22, 34)) * halus(L, 0.52, 0.66)
    a = np.radians(H + ikut * ((rona - utama + 180) % 360 - 180))
    for _ in range(12):
        baru = ke_rgb(np.stack([L, C * np.cos(a), C * np.sin(a)], -1))
        luar = (baru.min(-1) < -0.002) | (baru.max(-1) > 1.002)
        if not luar.any():
            break
        C = np.where(luar, C * 0.92, C)
    d[..., :3] = np.clip(baru, 0, 1)
    return Image.fromarray((d * 255 + 0.5).astype("uint8"), "RGBA")


def rona_dari(hex_):
    lab = ke_lab(np.array([[int(hex_[i : i + 2], 16) / 255 for i in (1, 3, 5)]]))[0]
    return np.degrees(np.arctan2(lab[2], lab[1])) % 360


if __name__ == "__main__":
    import json
    asal, tujuan, daftar = sys.argv[1:4]
    # daftar: berkas JSON berisi hasil pilihanWarna() untuk tiap tema
    for tema, pilihan in json.load(open(daftar)).items():
        if tema not in ("regol", "tamansari", "seulanga"):
            continue
        utama = rona_dari(pilihan[0]["gelap"])
        for p in pilihan[1:]:
            os.makedirs(f"{tujuan}/{tema}/{p['id']}", exist_ok=True)
            for n in sorted(os.listdir(f"{asal}/{tema}")):
                if n.endswith(".webp") and n != "samar.webp":
                    hasil = putar(Image.open(f"{asal}/{tema}/{n}"), utama, RONA[p["id"]])
                    hasil.save(f"{tujuan}/{tema}/{p['id']}/{n}", quality=82, method=6)
