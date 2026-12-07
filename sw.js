// 室配丙精華網頁：離線小幫手（service worker）
// 這個檔案是範本，由 產生網頁.py 填入版本編號和檔案清單後存成 網頁/sw.js。
// 版本編號跟著內容變：內容一改，手機會在下次有網路時換成新版本。
const VERSION = "2026-12-07-145d7f2081";
const CACHE = "shipei-" + VERSION;
const FILES = ["./", "app.js", "common.html", "img/line-qr.svg", "img/q01.png", "img/q02.png", "img/q03.png", "img/q04.png", "img/q05.png", "img/q06.png", "img/q07.png", "img/q08.png", "img/q09.png", "img/q10.png", "index.html", "print-a4.html", "print.html", "q01.html", "q02.html", "q03.html", "q04.html", "q05.html", "q06.html", "q07.html", "q08.html", "q09.html", "q10.html", "style.css"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((k) => k.startsWith("shipei-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data === "version" && event.source) {
    caches.has(CACHE).then((ready) =>
      event.source.postMessage({ type: "version", version: VERSION, ready }));
  }
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET" || new URL(req.url).origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    // 網頁：有網路先拿最新的，沒網路才用收好的。
    // cache: "no-cache"：GitHub Pages 會叫瀏覽器把網頁留 10 分鐘（max-age=600），
    // 不加的話改版後 10 分鐘內手機還是看到舊網頁；加了就每次先問伺服器，沒變只回「沒變」（304），幾乎不花流量。
    event.respondWith(
      fetch(req, { cache: "no-cache" })
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then((r) => r || caches.match("index.html")))
    );
    return;
  }

  // 圖片、樣式：先用收好的，沒有才上網拿
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req))
  );
});
