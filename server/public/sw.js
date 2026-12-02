/* LOOK GOOD – Service Worker: Benachrichtigungen, auch wenn die App geschlossen ist. */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
var IOS = /iPhone|iPad|iPod|Macintosh/.test(self.navigator.userAgent);
self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: "LOOK GOOD", body: e.data ? e.data.text() : "" }; }
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (wins) {
    var open = wins.some(function (w) { return w.visibilityState === "visible"; });
    wins.forEach(function (w) { w.postMessage({ lgPush: d }); });
    // Ist die App gerade offen, zeigt sie ihr eigenes Banner. Apple verlangt aber zu jeder Push-Nachricht eine Anzeige.
    if (open && !IOS) return;
    return self.registration.showNotification(d.title || "LOOK GOOD", {
      body: d.body || "", tag: d.tag || undefined, renotify: !!d.tag, icon: "/icon-192.png", badge: "/icon-192.png", data: { url: d.url || "/" }
    });
  }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "/";
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (wins) {
    for (var i = 0; i < wins.length; i++) {
      if ("focus" in wins[i]) { wins[i].postMessage({ lgOpen: url }); return wins[i].focus(); }
    }
    return self.clients.openWindow ? self.clients.openWindow(url) : null;
  }));
});
