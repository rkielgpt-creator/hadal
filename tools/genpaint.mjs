// a small canvas for pictures made in node: discs, lanes, lines, letters, png
import zlib from 'zlib'; import fs from 'fs';
const GL = '0:75557 1:26227 2:71747 3:71717 4:55711 5:74717 6:74757 7:71111 8:75757 9:75717 A:25755 B:65656 C:34443 D:65556 E:74647 F:74644 G:34553 H:55755 I:72227 J:11153 K:55655 L:44447 M:57755 N:65555 O:25552 P:65644 Q:25563 R:65655 S:34216 T:72222 U:55557 V:55552 W:55775 X:55255 Y:55222 Z:71247 .:00002 -:00700 /:11244 _:00007 *:52025 ::02020 (:24442 ):21112 +:02720 !:22202'.split(' ').reduce((o, p) => { const k = p[0], v = p.slice(2); o[k] = v; return o; }, {});
export class Paint {
  constructor(w, h, bg = [8, 14, 16]) { this.w = w; this.h = h; this.d = new Uint8Array(w * h * 3); for (let i = 0; i < w * h; i++) this.d.set(bg, i * 3); }
  dot(x, y, c, a = 1) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const o = (y * this.w + x) * 3; for (let k = 0; k < 3; k++) this.d[o + k] = this.d[o + k] * (1 - a) + c[k] * a; }
  disc(x, y, r, c, a = 1) { for (let j = Math.floor(y - r); j <= y + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if ((i + .5 - x) ** 2 + (j + .5 - y) ** 2 <= r * r) this.dot(i, j, c, a); }
  ring(x, y, r, c, a = 1, w = 1) { for (let j = Math.floor(y - r - 1); j <= y + r + 1; j++) for (let i = Math.floor(x - r - 1); i <= x + r + 1; i++) if (Math.abs(Math.hypot(i + .5 - x, j + .5 - y) - r) <= w / 2) this.dot(i, j, c, a); }
  line(x0, y0, x1, y1, c, a = 1, w = 1) { const l = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.ceil(l * 1.5)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; w <= 1 ? this.dot(x, y, c, a) : this.disc(x, y, w / 2, c, a); } }
  poly(p, c, a = 1) { let y0 = 1e9, y1 = -1e9; for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } for (let y = Math.max(0, Math.floor(y0)); y <= Math.min(this.h - 1, y1); y++) { const xs = []; for (let i = 0; i < p.length; i++) { const A = p[i], B = p[(i + 1) % p.length]; if ((A[1] <= y + .5) !== (B[1] <= y + .5)) xs.push(A[0] + (y + .5 - A[1]) / (B[1] - A[1]) * (B[0] - A[0])); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.ceil(xs[i] - .5); x <= xs[i + 1] - .5; x++) this.dot(x, y, c, a); } }
  text(s, x, y, c = [230, 240, 235], k = 1) { s = String(s).toUpperCase(); for (const ch of s) { const g = GL[ch]; if (g) for (let r = 0; r < 5; r++) for (let b = 0; b < 3; b++) if (+g[r] & (4 >> b)) for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) this.dot(x + b * k + i, y + r * k + j, c); x += 4 * k; } }
  blit(p, x, y) { for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) { const o = (j * p.w + i) * 3; this.dot(x + i, y + j, [p.d[o], p.d[o + 1], p.d[o + 2]]); } }
  save(f) {
    const { w, h, d } = this, raw = Buffer.alloc((w * 3 + 1) * h); for (let y = 0; y < h; y++) { raw[y * (w * 3 + 1)] = 0; Buffer.from(d.buffer, y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1); }
    const T = []; for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0; } const crc = b => { let c = ~0; for (const x of b) c = T[(c ^ x) & 255] ^ (c >>> 8); return (~c) >>> 0; };
    const ch = (t, b) => { const l = Buffer.alloc(4); l.writeUInt32BE(b.length); const q = Buffer.concat([Buffer.from(t), b]), e = Buffer.alloc(4); e.writeUInt32BE(crc(q)); return Buffer.concat([l, q, e]); }; const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 2;
    fs.writeFileSync(f, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', hd), ch('IDAT', zlib.deflateSync(raw, { level: 6 })), ch('IEND', Buffer.alloc(0))]));
  }
}
