self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => { let d = {}; try { d = e.data.json(); } catch (x) {} e.waitUntil(self.registration.showNotification(d.title || "LOOK GOOD Kontrolle", { body: d.body || "", icon: "/admin/icon.png", badge: "/admin/icon.png", tag: "lgadm-" + Date.now(), data: d.url || "/admin" })); });
self.addEventListener("notificationclick", e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => { const c = l.find(w => w.url.includes("/admin")); return c ? c.focus() : self.clients.openWindow("/admin"); })); });
