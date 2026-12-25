const CACHE = 'laporan-kinerja';
const FILE = [
  './', 'gaya.css', 'ikon.png', 'manifest.webmanifest', 'vendor/jszip.min.js',
  'js/aplikasi.js', 'js/daftar-kegiatan.js', 'js/elemen.js', 'js/form-setting.js', 'js/laporan.js', 'js/setting.js',
  'js/simpan.js', 'js/tanggal.js', 'js/template.js', 'js/tour.js', 'js/ukuran-teks.js', 'js/word.js',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FILE)));
});

// Versi terbaru dari internet didahulukan. Salinan di HP dipakai saat tidak ada internet.
async function ambil(request) {
  try {
    const jawaban = await fetch(request);
    if (jawaban.ok) (await caches.open(CACHE)).put(request, jawaban.clone());
    return jawaban;
  } catch (error) {
    const salinan = await caches.match(request, { ignoreSearch: true });
    if (salinan) return salinan;
    throw error;
  }
}

self.addEventListener('fetch', (event) => {
  const milikSendiri = event.request.url.startsWith(self.registration.scope);
  if (event.request.method === 'GET' && milikSendiri) event.respondWith(ambil(event.request));
});
