/* Offline support: keeps the app's own files on the phone. Nothing here talks to any other server. */
const CACHE = "nxc-v31";
/* Where the shared files live, and which stores belong to this copy of the app. The no-splitting copy in solo/ is built from this file. */
const ASSETS = "./", OWN = (key) => !key.startsWith("solo-"), OTHER_COPY = "solo/";
/* The reader's files are large, so they live in a store of their own that app updates leave alone. */
const READER_CACHE = "nxc-reader-1";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icons.html", "send-shortcut.html"].concat(["icon-180.png", "icon-512.png", "paddle-reader.js", "mail.html", "fonts/playfair-display-800-italic.woff2", "fonts/playfair-display-700.woff2", "fonts/dm-serif-display-400.woff2", "lang-fr.js", "lang-zh-hk.js"].map((f) => ASSETS + f));
/* the main reader is stored on install so it works offline; the backup reader is stored the first time it is used */
const READER = ["ort.wasm.min.js", "ort-wasm-simd-threaded.mjs", "ort-wasm-simd-threaded.wasm", "ppocr-det.onnx", "ppocr-rec.onnx", "ppocr-keys.txt"];
const BACKUP_READER = ["tesseract.min.js", "worker.min.js", "tesseract-core-simd-lstm.wasm.js", "tesseract-core-lstm.wasm.js", "eng.traineddata.gz"];
const KEEP = new Set([CACHE, READER_CACHE]);
const isReaderFile = (path) => READER.concat(BACKUP_READER).some((f) => path.endsWith("/" + f));

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    /* "reload" skips the phone's web cache, so an update stores the new files, not a copy saved minutes earlier */
    await cache.addAll(SHELL.map((f) => new Request(f, { cache: "reload" })));
    const readers = await caches.open(READER_CACHE);
    for (const f of READER) {
      try {
        const url = ASSETS + f;
        if (await readers.match(url)) continue;
        /* reuse a copy an earlier version of the app already downloaded */
        const old = await caches.match(url, { ignoreSearch: true });
        if (old) await readers.put(url, old);
        else await readers.add(url);
      } catch (err) { /* fetched on first use instead */ }
    }
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (KEEP.has(key) || !OWN(key)) continue;
      /* move any backup-reader files across before an old store is removed */
      try {
        const old = await caches.open(key), readers = await caches.open(READER_CACHE);
        for (const req of await old.keys()) {
          if (isReaderFile(new URL(req.url).pathname) && !(await readers.match(req))) await readers.put(req, await old.match(req));
        }
      } catch (err) { /* not essential */ }
      await caches.delete(key);
    }
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const scope = new URL(self.registration.scope).pathname;
  /* the other copy of the app has its own offline worker */
  if (OTHER_COPY && url.pathname.startsWith(scope + OTHER_COPY)) return;
  const isPage = url.pathname === scope || url.pathname === scope + "index.html";
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (isPage) {
      const stored = async () => (await cache.match("index.html")) || (await cache.match("./"));
      try {
        /* "no-cache" asks the site whether the page changed every time, so an update shows on the next open */
        const fresh = await fetch(req, { cache: "no-cache" });
        if (fresh && fresh.ok) { cache.put("index.html", fresh.clone()); return fresh; }
        /* the site answered with an error (for example while it is being moved): open the stored copy */
        return (await stored()) || fresh;
      } catch (err) {
        return (await stored()) || Response.error();
      }
    }
    const store = isReaderFile(url.pathname) ? await caches.open(READER_CACHE) : cache;
    const hit = await store.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res && res.ok) store.put(req, res.clone());
    return res;
  })());
});
