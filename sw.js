// Keeps the app working offline. Run `npm run stamp` after changing any file below: the new
// VERSION makes phones fetch the update, which takes over the next time the app is opened.
const VERSION = 'workout-ae789137f0';
const FILES = ['./', 'app.css', 'app.js', 'logic.js', 'figure.js', 'exercises.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
const FONT = 'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&display=swap';

async function saveFont(cache) {
  const css = await (await fetch(FONT)).text();
  await cache.addAll([FONT, ...[...css.matchAll(/url\((https:[^)]+)\)/g)].map((m) => m[1])]);
}

self.addEventListener('install', (event) => event.waitUntil((async () => {
  const cache = await caches.open(VERSION);
  await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })));
  await saveFont(cache).catch(() => {}); // without it the app falls back to the system font
})()));

self.addEventListener('activate', (event) => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key !== VERSION) await caches.delete(key);
})()));

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const page = event.request.mode === 'navigate';
  event.respondWith((async () => {
    const cache = await caches.open(VERSION);
    return (await cache.match(page ? './' : event.request, { ignoreVary: true })) ?? fetch(event.request);
  })());
});
