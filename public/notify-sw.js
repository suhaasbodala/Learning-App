/* Helper for Planner → Scheduler notifications.
   It only shows notifications and opens the app when one is tapped.
   It does NOT cache or change how the app loads. */

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      const open = list.find((client) => "focus" in client);
      if (open) return open.focus();
      return self.clients.openWindow ? self.clients.openWindow("/") : undefined;
    })
  );
});