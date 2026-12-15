/* On-device receipt reader: PaddleOCR PP-OCRv4 (text detection + recognition) running on
   ONNX Runtime Web. Everything runs in the page; nothing is sent anywhere.
   Exposes window.NXPaddle = { load(base, onProgress), read(source, onProgress) }. */
(function () {
  "use strict";

  const FILES = {
    det: { path: "ppocr-det.onnx", bytes: 4745517 },
    rec: { path: "ppocr-rec.onnx", bytes: 10822323 },
    keys: { path: "ppocr-keys.txt", bytes: 26249 },
  };
  const DET_LIMIT = 1280;      // longest side fed to the text finder
  const DET_THRESH = 0.3;      // pixel probability that counts as text
  const BOX_THRESH = 0.55;     // average probability a box needs to be kept
  const UNCLIP = 1.6;          // how far each found box is grown before reading
  const REC_H = 48;            // recogniser input height
  const REC_MAX_W = 1600;
  const DROP_SCORE = 0.45;

  let ready = null;
  let det = null, rec = null, keys = null, ort = null;

  function loadScript(src) {
    return new Promise((res, rej) => {
      const s = document.createElement("script");
      s.src = src; s.onload = res;
      s.onerror = () => rej(new Error("Couldn't load " + src));
      document.head.append(s);
    });
  }

  async function fetchBytes(url, expected, onBytes) {
    const res = await fetch(url);
    if (!res.ok) throw new Error("Couldn't download " + url + " (" + res.status + ")");
    if (!res.body || !res.body.getReader) { const b = new Uint8Array(await res.arrayBuffer()); onBytes(b.length); return b; }
    const reader = res.body.getReader(), parts = [];
    let got = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      parts.push(value); got += value.length; onBytes(got);
    }
    const out = new Uint8Array(got);
    let at = 0;
    for (const p of parts) { out.set(p, at); at += p.length; }
    return out;
  }

  function load(base, onProgress) {
    if (ready) return ready;
    ready = (async () => {
      if (!window.ort) await loadScript(base + "/ort.wasm.min.js");
      ort = window.ort;
      ort.env.wasm.wasmPaths = base + "/";
      ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 2) - 1)) : 1;
      ort.env.wasm.proxy = false;
      const total = FILES.det.bytes + FILES.rec.bytes + FILES.keys.bytes;
      const got = { det: 0, rec: 0, keys: 0 };
      const tick = (k) => (n) => { got[k] = n; if (onProgress) onProgress(Math.min(1, (got.det + got.rec + got.keys) / total)); };
      const [detBytes, recBytes, keyBytes] = await Promise.all([
        fetchBytes(base + "/" + FILES.det.path, FILES.det.bytes, tick("det")),
        fetchBytes(base + "/" + FILES.rec.path, FILES.rec.bytes, tick("rec")),
        fetchBytes(base + "/" + FILES.keys.path, FILES.keys.bytes, tick("keys")),
      ]);
      const opts = { executionProviders: ["wasm"], graphOptimizationLevel: "all" };
      det = await ort.InferenceSession.create(detBytes, opts);
      rec = await ort.InferenceSession.create(recBytes, opts);
      keys = new TextDecoder("utf-8").decode(keyBytes).split(/\r?\n/);
      if (keys.length && keys[keys.length - 1] === "") keys.pop();
      keys.push(" ");
      return true;
    })();
    ready.catch(() => { ready = null; });
    return ready;
  }

  /* ---------- geometry ---------- */
  function cross(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
  function hull(pts) {
    pts.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (pts.length < 3) return pts;
    const lo = [], hi = [];
    for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    lo.pop(); hi.pop();
    return lo.concat(hi);
  }
  /* smallest rotated rectangle around a convex polygon: {cx, cy, w, h, angle} with angle the direction of w */
  function minAreaRect(poly) {
    if (poly.length === 1) return { cx: poly[0][0], cy: poly[0][1], w: 0, h: 0, angle: 0 };
    let best = null;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length];
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(ang), s = Math.sin(ang);
      let minU = Infinity, maxU = -Infinity, minV = Infinity, maxV = -Infinity;
      for (const p of poly) {
        const u = p[0] * c + p[1] * s, v = -p[0] * s + p[1] * c;
        if (u < minU) minU = u; if (u > maxU) maxU = u;
        if (v < minV) minV = v; if (v > maxV) maxV = v;
      }
      const area = (maxU - minU) * (maxV - minV);
      if (!best || area < best.area) {
        const mu = (minU + maxU) / 2, mv = (minV + maxV) / 2;
        best = { area, cx: mu * c - mv * s, cy: mu * s + mv * c, w: maxU - minU, h: maxV - minV, angle: ang };
      }
    }
    let { cx, cy, w, h, angle } = best;
    if (h > w) { const t = w; w = h; h = t; angle += Math.PI / 2; }
    while (angle > Math.PI / 2) angle -= Math.PI;
    while (angle <= -Math.PI / 2) angle += Math.PI;
    return { cx, cy, w, h, angle };
  }

  /* ---------- detection ---------- */
  function toCanvas(src) {
    const w = src.naturalWidth || src.videoWidth || src.width, h = src.naturalHeight || src.videoHeight || src.height;
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    c.getContext("2d").drawImage(src, 0, 0);
    return c;
  }

  async function detect(src) {
    const W = src.width, H = src.height;
    const scale = Math.min(1, DET_LIMIT / Math.max(W, H));
    const rw = Math.max(32, Math.round(W * scale / 32) * 32), rh = Math.max(32, Math.round(H * scale / 32) * 32);
    const c = document.createElement("canvas"); c.width = rw; c.height = rh;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(src, 0, 0, rw, rh);
    const px = ctx.getImageData(0, 0, rw, rh).data, n = rw * rh;
    const input = new Float32Array(3 * n);
    for (let i = 0, j = 0; i < n; i++, j += 4) {   // BGR, as the model was trained
      input[i] = (px[j + 2] / 255 - 0.485) / 0.229;
      input[n + i] = (px[j + 1] / 255 - 0.456) / 0.224;
      input[2 * n + i] = (px[j] / 255 - 0.406) / 0.225;
    }
    const feeds = {}; feeds[det.inputNames[0]] = new ort.Tensor("float32", input, [1, 3, rh, rw]);
    const out = await det.run(feeds);
    const prob = out[det.outputNames[0]].data;
    const sx = W / rw, sy = H / rh;

    /* connected regions of text pixels (8-way) */
    const label = new Int32Array(n), boxes = [], stack = new Int32Array(n);
    let next = 0;
    for (let start = 0; start < n; start++) {
      if (label[start] || prob[start] <= DET_THRESH) continue;
      next += 1; label[start] = next;
      let sp = 0; stack[sp++] = start;
      let count = 0, sum = 0;
      const rowMin = new Map(), rowMax = new Map();
      while (sp) {
        const p = stack[--sp], y = (p / rw) | 0, x = p - y * rw;
        count++; sum += prob[p];
        const mn = rowMin.get(y); if (mn === undefined || x < mn) rowMin.set(y, x);
        const mx = rowMax.get(y); if (mx === undefined || x > mx) rowMax.set(y, x);
        for (let dy = -1; dy <= 1; dy++) {
          const yy = y + dy; if (yy < 0 || yy >= rh) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const xx = x + dx; if (xx < 0 || xx >= rw || (dx === 0 && dy === 0)) continue;
            const q = yy * rw + xx;
            if (!label[q] && prob[q] > DET_THRESH) { label[q] = next; stack[sp++] = q; }
          }
        }
      }
      if (count < 6 || sum / count < BOX_THRESH) continue;
      const pts = [];
      for (const [y, x0] of rowMin) { const x1 = rowMax.get(y); pts.push([x0, y], [x1 + 1, y], [x0, y + 1], [x1 + 1, y + 1]); }
      const r = minAreaRect(hull(pts));
      if (Math.min(r.w, r.h) < 3) continue;
      const d = (r.w * r.h * UNCLIP) / (2 * (r.w + r.h));
      const w = (r.w + 2 * d), h = (r.h + 2 * d);
      if (h < 5) continue;
      /* back to the photo's own pixels (the two axes can scale differently) */
      const c0 = Math.cos(r.angle), s0 = Math.sin(r.angle);
      const ux = c0 * w / 2 * sx, uy = s0 * w / 2 * sy, vx = -s0 * h / 2 * sx, vy = c0 * h / 2 * sy;
      boxes.push({
        cx: r.cx * sx, cy: r.cy * sy,
        w: 2 * Math.hypot(ux, uy), h: 2 * Math.hypot(vx, vy), angle: Math.atan2(uy, ux),
        score: sum / count,
      });
    }
    return boxes;
  }

  /* ---------- recognition ---------- */
  async function recognise(src, box) {
    let { w, h } = box;
    const tw = Math.max(16, Math.min(REC_MAX_W, Math.round(REC_H * w / h)));
    const c = document.createElement("canvas"); c.width = tw; c.height = REC_H;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, tw, REC_H);
    ctx.translate(tw / 2, REC_H / 2);
    ctx.scale(tw / w, REC_H / h);
    ctx.rotate(-box.angle);
    ctx.translate(-box.cx, -box.cy);
    ctx.drawImage(src, 0, 0);
    const px = ctx.getImageData(0, 0, tw, REC_H).data, n = tw * REC_H;
    const input = new Float32Array(3 * n);
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      input[i] = (px[j + 2] / 255 - 0.5) / 0.5;
      input[n + i] = (px[j + 1] / 255 - 0.5) / 0.5;
      input[2 * n + i] = (px[j] / 255 - 0.5) / 0.5;
    }
    const feeds = {}; feeds[rec.inputNames[0]] = new ort.Tensor("float32", input, [1, 3, REC_H, tw]);
    const out = (await rec.run(feeds))[rec.outputNames[0]];
    const [, T, C] = out.dims, data = out.data;
    let text = "", prev = 0, conf = 0, kept = 0;
    for (let t = 0; t < T; t++) {
      let bi = 0, bv = -Infinity;
      for (let k = 0, o = t * C; k < C; k++, o++) if (data[o] > bv) { bv = data[o]; bi = k; }
      if (bi !== 0 && bi !== prev && bi - 1 < keys.length) { text += keys[bi - 1]; conf += bv; kept++; }
      prev = bi;
    }
    return { text: text.trim(), score: kept ? conf / kept : 0 };
  }

  /* ---------- reading order: put boxes on the same printed line together ---------- */
  function toLines(items) {
    if (!items.length) return [];
    const flat = items.filter((b) => b.w > b.h * 2).map((b) => b.angle).sort((a, b) => a - b);
    const skew = flat.length ? flat[flat.length >> 1] : 0, c = Math.cos(-skew), s = Math.sin(-skew);
    for (const b of items) { b.u = b.cx * c - b.cy * s; b.v = b.cx * s + b.cy * c; }
    items.sort((a, b) => a.v - b.v);
    const lines = [];
    for (const b of items) {
      let line = null;
      for (let i = lines.length - 1; i >= 0 && i >= lines.length - 3; i--) {
        const L = lines[i];
        if (Math.abs(b.v - L.v) <= 0.45 * Math.max(b.h, L.h)) { line = L; break; }
      }
      if (line) { line.items.push(b); line.v = (line.v * (line.items.length - 1) + b.v) / line.items.length; line.h = Math.max(line.h, b.h); }
      else lines.push({ v: b.v, h: b.h, items: [b] });
    }
    return lines.map((L) => {
      L.items.sort((a, b) => a.u - b.u);
      let out = "";
      L.items.forEach((b, i) => {
        if (i) {
          const p = L.items[i - 1], gap = (b.u - b.w / 2) - (p.u + p.w / 2);
          out += gap > b.h * 1.2 ? "     " : " ";
        }
        out += b.text;
      });
      return out;
    });
  }

  async function read(source, onProgress) {
    if (!det) throw new Error("Reader not loaded");
    const src = source instanceof HTMLCanvasElement ? source : toCanvas(source);
    if (onProgress) onProgress({ stage: "finding" });
    const boxes = await detect(src);
    const items = [];
    for (let i = 0; i < boxes.length; i++) {
      if (onProgress) onProgress({ stage: "reading", done: i, total: boxes.length });
      const r = await recognise(src, boxes[i]);
      if (r.text && r.score >= DROP_SCORE) items.push(Object.assign({}, boxes[i], r));
    }
    const lines = toLines(items);
    return { text: lines.join("\n"), lines, boxes: items.length };
  }

  window.NXPaddle = { load, read };
})();
