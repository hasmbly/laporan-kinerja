const CACHE = 'laporan-kinerja';
const FILE = [
  './', 'gaya.css', 'ikon.png', 'manifest.webmanifest', 'vendor/jszip.min.js',
  'js/aplikasi.js', 'js/daftar-kegiatan.js', 'js/elemen.js', 'js/form-setting.js', 'js/laporan.js', 'js/panti.js', 'js/setting.js',
  'js/simpan.js', 'js/tanggal.js', 'js/template.js', 'js/tour.js', 'js/ukuran-teks.js', 'js/word.js',
];

async function simpanSalinan() {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILE.map((file) => new Request(file, { cache: 'no-cache' })));
}

self.addEventListener('install', (event) => event.waitUntil(simpanSalinan()));

// Salinan di HP dipakai lebih dulu supaya aplikasi tetap terbuka saat sinyal jelek.
// Versi terbaru diambil di belakang layar dan dipakai saat aplikasi dibuka berikutnya.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((salinan) => salinan ?? fetch(request)));
  if (request.mode === 'navigate') event.waitUntil(simpanSalinan().catch(() => {}));
});
