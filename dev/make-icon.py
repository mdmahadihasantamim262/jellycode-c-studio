#!/usr/bin/env python3
"""Generate JellyCode launcher icons: glowing jellyfish on deep-sea gradient (PIL)."""
import math, pathlib
from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).parent.parent
RES = ROOT / 'app' / 'src' / 'main' / 'res'
S = 1024  # master size, downscaled per density


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def background(size, round_mask=False):
    img = Image.new('RGBA', (size, size))
    px = img.load()
    top, mid, bot = (7, 11, 32), (26, 16, 64), (10, 26, 58)
    for y in range(size):
        t = y / size
        c = lerp(top, mid, t * 2) if t < 0.5 else lerp(mid, bot, (t - 0.5) * 2)
        for x in range(size):
            # soft radial glow behind the jellyfish
            dx, dy = (x - size / 2) / size, (y - size * 0.42) / size
            glow = max(0.0, 1.0 - math.sqrt(dx * dx + dy * dy) * 2.2) ** 2
            px[x, y] = (min(255, c[0] + int(90 * glow)),
                        min(255, c[1] + int(30 * glow)),
                        min(255, c[2] + int(110 * glow)), 255)
    if round_mask:
        mask = Image.new('L', (size, size), 0)
        ImageDraw.Draw(mask).ellipse([0, 0, size, size], fill=255)
        img.putalpha(mask)
    return img


def jellyfish(size, with_bg=True, round_mask=False):
    img = background(size, round_mask) if with_bg else Image.new('RGBA', (size, size), (0, 0, 0, 0))
    glow = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(glow)
    cx, cy = size / 2, size * 0.40
    rx, ry = size * 0.30, size * 0.27
    # bell (dome)
    d.pieslice([cx - rx, cy - ry, cx + rx, cy + ry], 180, 360, fill=(255, 110, 199, 255))
    d.rectangle([cx - rx, cy - 2, cx + rx, cy + size * 0.015], fill=(255, 110, 199, 255))
    # tentacles (wavy lines)
    for k, off in enumerate([-0.20, -0.10, 0.0, 0.10, 0.20]):
        x0 = cx + off * size
        pts = []
        for i in range(41):
            t = i / 40
            x = x0 + math.sin(t * math.pi * 2.2 + k) * size * 0.028
            y = cy + size * 0.01 + t * size * 0.34
            pts.append((x, y))
        col = (77, 232, 255, 255) if k % 2 else (179, 136, 255, 255)
        d.line(pts, fill=col, width=max(3, int(size * 0.028)))
    # glow pass
    blurred = glow.filter(ImageFilter.GaussianBlur(size * 0.035))
    img.alpha_composite(blurred)
    img.alpha_composite(glow)
    # bell gradient overlay + face
    d = ImageDraw.Draw(img)
    for i in range(int(ry)):
        t = i / ry
        y = cy - ry + i
        half = rx * math.sqrt(max(0.0, 1 - ((y - cy) / ry) ** 2))
        col = lerp((255, 158, 226), (255, 80, 190), t)
        d.line([(cx - half, y), (cx + half, y)], fill=col + (235,))
    # scalloped bell bottom
    for k in range(5):
        x = cx - rx + (k + 0.5) * (2 * rx / 5)
        r = rx / 5
        d.ellipse([x - r, cy - r * 0.55, x + r, cy + r * 0.75], fill=(255, 80, 190, 235))
    # eyes + smile + blush
    er = size * 0.022
    for ex in (cx - size * 0.10, cx + size * 0.10):
        d.ellipse([ex - er, cy - size * 0.10 - er, ex + er, cy - size * 0.10 + er], fill=(30, 10, 50, 255))
        d.ellipse([ex - er * 0.35, cy - size * 0.115 - er * 0.35, ex + er * 0.35, cy - size * 0.115 + er * 0.35], fill=(255, 255, 255, 255))
    d.arc([cx - size * 0.055, cy - size * 0.085, cx + size * 0.055, cy - size * 0.01], 15, 165,
          fill=(30, 10, 50, 255), width=max(3, int(size * 0.012)))
    for bx in (cx - size * 0.175, cx + size * 0.175):
        d.ellipse([bx - size * 0.035, cy - size * 0.075, bx + size * 0.035, cy - size * 0.035],
                  fill=(255, 140, 200, 160))
    # bubbles
    for bx, by, br in [(0.16, 0.20, 0.020), (0.84, 0.16, 0.026), (0.78, 0.78, 0.018), (0.14, 0.68, 0.015)]:
        x, y, r = bx * size, by * size, br * size
        d.ellipse([x - r, y - r, x + r, y + r], outline=(140, 225, 255, 200), width=max(2, int(size * 0.006)))
    return img


def save(img, path):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path)
    print(path.relative_to(ROOT), img.size)


master = jellyfish(S)
master_round = jellyfish(S, round_mask=True)
# adaptive-icon foreground: jellyfish only, padded into safe zone
fg = Image.new('RGBA', (S, S), (0, 0, 0, 0))
inner = jellyfish(int(S * 0.72), with_bg=False)
fg.alpha_composite(inner, (int(S * 0.14), int(S * 0.14)))
save(fg.resize((432, 432), Image.LANCZOS), RES / 'drawable' / 'ic_launcher_foreground.png')

for folder, px in [('mipmap-mdpi', 48), ('mipmap-hdpi', 72), ('mipmap-xhdpi', 96),
                   ('mipmap-xxhdpi', 144), ('mipmap-xxxhdpi', 192)]:
    save(master.resize((px, px), Image.LANCZOS), RES / folder / 'ic_launcher.png')
    save(master_round.resize((px, px), Image.LANCZOS), RES / folder / 'ic_launcher_round.png')
