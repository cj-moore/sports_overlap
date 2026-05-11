#!/usr/bin/env python3
"""Generate placeholder icon files for electron-builder.
Run this before `npm run dist` if you don't have custom icons.
For production, replace assets/icon.png with your real 512x512 icon,
then run: npm install -g electron-icon-builder && electron-icon-builder --input=assets/icon.png --output=assets
"""
import struct, zlib, os

def png(w, h, pixels_fn):
    def chunk(name, data):
        c = zlib.crc32(name + data) & 0xffffffff
        return struct.pack('>I', len(data)) + name + data + struct.pack('>I', c)
    raw = b''
    for y in range(h):
        raw += b'\x00'
        for x in range(w):
            r, g, b, a = pixels_fn(x, y, w, h)
            raw += bytes([r, g, b, a])
    compressed = zlib.compress(raw, 9)
    sig = b'\x89PNG\r\n\x1a\n'
    ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
    # RGBA
    raw2 = b''
    for y in range(h):
        raw2 += b'\x00'
        for x in range(w):
            r, g, b2, a = pixels_fn(x, y, w, h)
            raw2 += bytes([r, g, b2])
    ihdr = chunk(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0))
    idat = chunk(b'IDAT', zlib.compress(raw2, 9))
    iend = chunk(b'IEND', b'')
    return sig + ihdr + idat + iend

def sports_pixel(x, y, w, h):
    cx, cy = w/2, h/2
    dx, dy = x - cx, y - cy
    dist = (dx*dx + dy*dy) ** 0.5
    r = min(cx, cy)
    if dist > r: return (0, 0, 0, 0)
    # Dark blue background
    bg = (15, 17, 35)
    # White circle ring
    if abs(dist - r*0.85) < r*0.05: return (255, 255, 255, 255)
    # Stadium lines
    if abs(dy) < r*0.08 and dist < r*0.8: return (62, 207, 142, 255)
    if abs(dx) < r*0.04 and dist < r*0.8: return (62, 207, 142, 255)
    # Accent dots
    if dist < r*0.15: return (79, 142, 247, 255)
    return bg + (255,)

os.makedirs('assets', exist_ok=True)

# Generate 512x512 PNG
data = png(512, 512, lambda x, y, w, h: sports_pixel(x, y, w, h))
with open('assets/icon.png', 'wb') as f:
    f.write(data)

# Simple 256x256 for Windows ICO (minimal ICO format)
img16 = png(16, 16, lambda x, y, w, h: sports_pixel(x, y, w, h))
img32 = png(32, 32, lambda x, y, w, h: sports_pixel(x, y, w, h))
img256 = png(256, 256, lambda x, y, w, h: sports_pixel(x, y, w, h))

images = [(16, img16), (32, img32), (256, img256)]
num = len(images)
header = struct.pack('<HHH', 0, 1, num)
offset = 6 + num * 16
entries = b''
data_parts = b''
for (sz, img) in images:
    w = sz if sz < 256 else 0
    h = sz if sz < 256 else 0
    entries += struct.pack('<BBBBHHII', w, h, 0, 0, 1, 32, len(img), offset)
    offset += len(img)
    data_parts += img

with open('assets/icon.ico', 'wb') as f:
    f.write(header + entries + data_parts)

# ICNS for macOS (minimal)
def make_icns():
    # icns is a container of icon types
    icons = {b'icp4': img16, b'icp5': img32, b'ic08': img256}
    body = b''
    for tp, dat in icons.items():
        body += tp + struct.pack('>I', len(dat) + 8) + dat
    total = 8 + len(body)
    return b'icns' + struct.pack('>I', total) + body

with open('assets/icon.icns', 'wb') as f:
    f.write(make_icns())

print("✓ Generated assets/icon.png, icon.ico, icon.icns")
