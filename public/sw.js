const CACHE = "mybiblevoice-v4";
const PRECACHE = ["/", "/index.html", "/manifest.webmanifest"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;

  const url = new URL(request.url);

  // Skip cross-origin
  if (url.origin !== self.location.origin) return;

  // Network-first for API-ish routes (placeholder)
  if (url.pathname.startsWith("/api/")) {
    event.respondWith(
      fetch(request).catch(() => caches.match(request).then((r) => r ?? Response.error()))
    );
    return;
  }

  // Vite's build output has a content hash in every filename, so a cached copy
  // can never be stale.
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ??
          fetch(request).then((response) => {
            // A removed asset is rewritten to index.html by the host; don't cache that.
            const isHtml = response.headers.get("content-type")?.includes("text/html");
            if (response.ok && !isHtml) save(event, request, response);
            return response;
          })
      )
    );
    return;
  }

  // Network-first for pages and unhashed files, so a new deploy shows up on the
  // next load. The cache is only the offline fallback.
  const key = request.mode === "navigate" ? "/index.html" : request;
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) save(event, key, response);
        return response;
      })
      .catch(() => caches.match(key).then((r) => r ?? Response.error()))
  );
});

function save(event, key, response) {
  const copy = response.clone();
  event.waitUntil(caches.open(CACHE).then((c) => c.put(key, copy)));
}

// Handle incoming push notifications
self.addEventListener("push", (event) => {
  let data = { title: "MyBibleVoice", body: "Your verse is ready." };
  try {
    if (event.data) data = event.data.json();
  } catch {
    /* fallback to default */
  }
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icons/icon-192.svg",
      badge: "/icons/icon-192.svg",
      data: data.data || {},
      tag: data.tag || "mybiblevoice",
    })
  );
});

// Handle notification clicks
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const target = event.notification.data?.url || "/";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if (w.url.includes(self.location.origin) && "focus" in w) {
          w.navigate(target);
          return w.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(target);
    })
  );
});