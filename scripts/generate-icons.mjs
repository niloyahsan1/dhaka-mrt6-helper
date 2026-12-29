import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function inRoundedRect(x, y, rx, ry, rw, rh, rad) {
  if (x < rx || x > rx + rw || y < ry || y > ry + rh) return false;
  const cx = Math.max(rx + rad, Math.min(x, rx + rw - rad));
  const cy = Math.max(ry + rad, Math.min(y, ry + rh - rad));
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= rad * rad;
}

function inCircle(x, y, cx, cy, r) {
  const dx = x - cx;
  const dy = y - cy;
  return dx * dx + dy * dy <= r * r;
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const vx = x2 - x1;
  const vy = y2 - y1;
  const wx = px - x1;
  const wy = py - y1;
  const c1 = vx * wx + vy * wy;
  if (c1 <= 0) return Math.hypot(px - x1, py - y1);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - x2, py - y2);
  const b = c1 / c2;
  return Math.hypot(px - (x1 + b * vx), py - (y1 + b * vy));
}

function blend(dst, src, a) {
  return [
    Math.round(dst[0] * (1 - a) + src[0] * a),
    Math.round(dst[1] * (1 - a) + src[1] * a),
    Math.round(dst[2] * (1 - a) + src[2] * a),
    Math.round(Math.min(255, dst[3] + a * (255 - dst[3]))),
  ];
}

function sampleColor(u, v) {
  // u, v in [0, 512]
  if (!inRoundedRect(u, v, 0, 0, 512, 512, 108)) {
    return [0, 0, 0, 0];
  }
  const t = (u + v) / 1024;
  let col = [
    Math.round(0 + t * 0),
    Math.round(148 - t * 53),
    Math.round(93 - t * 33),
    255,
  ];

  // Subtle vertical transit line
  if (Math.abs(u - 256) <= 13 && v >= 70 && v <= 442) {
    col = blend(col, [255, 255, 255], 0.22);
  }

  // White train body
  if (inRoundedRect(u, v, 136, 102, 240, 252, 50)) {
    col = [255, 255, 255, 255];
    // Windshield
    if (inRoundedRect(u, v, 166, 144, 180, 92, 22)) {
      col = [12, 31, 23, 255];
      if (inRoundedRect(u, v, 178, 156, 156, 68, 14)) {
        col = [23, 56, 43, 255];
      }
    }
    // Headlights
    if (inCircle(u, v, 190, 294, 18) || inCircle(u, v, 322, 294, 18)) {
      col = [0, 122, 77, 255];
    }
    // Red MRT bar
    if (inRoundedRect(u, v, 222, 284, 68, 20, 10)) {
      col = [217, 45, 32, 255];
    }
  }

  // Rails
  if (
    distToSegment(u, v, 192, 368, 154, 430) <= 12 ||
    distToSegment(u, v, 320, 368, 358, 430) <= 12 ||
    distToSegment(u, v, 174, 402, 338, 402) <= 9
  ) {
    col = [255, 255, 255, 255];
  }

  // Red badge accent top-right (solid stylized badge)
  if (inCircle(u, v, 392, 118, 48)) {
    col = [255, 255, 255, 255];
    if (inCircle(u, v, 392, 118, 38)) {
      col = [217, 45, 32, 255];
    }
  }

  return col;
}

function generatePng(size, outPath) {
  const raw = Buffer.alloc(size * (1 + size * 4));
  const samples = 2; // 2x2 SSAA for smooth edges
  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0; // filter: None
    for (let x = 0; x < size; x++) {
      let r = 0, g = 0, b = 0, a = 0;
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const u = ((x + (sx + 0.5) / samples) / size) * 512;
          const v = ((y + (sy + 0.5) / samples) / size) * 512;
          const c = sampleColor(u, v);
          r += c[0];
          g += c[1];
          b += c[2];
          a += c[3];
        }
      }
      const n = samples * samples;
      const idx = rowStart + 1 + x * 4;
      raw[idx] = Math.round(r / n);
      raw[idx + 1] = Math.round(g / n);
      raw[idx + 2] = Math.round(b / n);
      raw[idx + 3] = Math.round(a / n);
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // color type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    signature,
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);

  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, png);
  console.log(`Generated ${outPath} (${size}x${size}, ${png.length} bytes)`);
}

generatePng(192, 'public/icons/mrt-icon-192.png');
generatePng(512, 'public/icons/mrt-icon-512.png');
