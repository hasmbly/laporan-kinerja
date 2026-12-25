import { tampilkanDaftarKegiatan } from './daftar-kegiatan.js';
import { buatElemen, buatTombol } from './elemen.js';
import { tampilkanFormSetting } from './form-setting.js';
import { BELUM_DITANDAI, JENIS, buatHari, cariMasalah, hapusTanda, perluAlasan, susunHalaman, tandai } from './laporan.js';
import { settingCoverKosong, settingHarianKosong, ubahNilai } from './setting.js';
import { bacaBackup, buatBackup, muatData, simpanData } from './simpan.js';
import { NAMA_BULAN, tanggalDalamBulan, tulisJudulTanggal, urutanHari } from './tanggal.js';
import { NAMA_TEMPLATE } from './template.js';
import { mulaiTour, tourSudahDilihat } from './tour.js';
import { buatCoverWord, buatLaporanWord, keFileWord } from './word.js';

const cari = (id) => document.getElementById(id);
const PENANDA = { ...JENIS, hapus: 'Hapus tanda' };
const TANPA_PENANDA = '';

let data = muatData();
let penanda = TANPA_PENANDA;
const alasanTerakhir = { cuti: '', libur: '' };
let { tahun, bulan } = bulanLaporan();

// Laporan biasanya dibuat di akhir bulan atau awal bulan berikutnya.
function bulanLaporan() {
  const hariIni = new Date();
  const acuan = hariIni.getDate() <= 7 ? new Date(hariIni.getFullYear(), hariIni.getMonth() - 1) : hariIni;
  return { tahun: acuan.getFullYear(), bulan: acuan.getMonth() + 1 };
}

function simpan() {
  try {
    simpanData(data);
  } catch {
    tampilkanPesan(cari('hasil'), 'Perubahan terakhir gagal disimpan karena penyimpanan penuh. Simpan backup sekarang.', true);
  }
}

const pilihanTanda = () => ({
  template: data.template,
  namaTemplate: cari('ramadan').checked ? 'ramadan' : 'biasa',
  alasan: cari('alasan').value.trim(),
});

function tampilkanPesan(wadah, teks, gagal = false) {
  wadah.replaceChildren(buatElemen('p', { textContent: teks, className: gagal ? 'pesan gagal' : 'pesan' }));
}

function bukaLayar(nama) {
  for (const tombol of document.querySelectorAll('nav button')) {
    const aktif = tombol.dataset.layar === nama;
    tombol.toggleAttribute('aria-current', aktif);
    cari(`layar-${tombol.dataset.layar}`).hidden = !aktif;
  }
  if (nama === 'kalender') tampilkanLangkah();
  window.scrollTo(0, 0);
}

// Kalender

function pilihPenanda(jenis) {
  penanda = penanda === jenis ? TANPA_PENANDA : jenis;
  for (const tombol of cari('penanda').querySelectorAll('button')) tombol.setAttribute('aria-pressed', tombol.dataset.jenis === penanda);
  cari('kotak-alasan').hidden = !perluAlasan(penanda);
  cari('alasan').value = alasanTerakhir[penanda] ?? '';
  cari('kotak-ramadan').hidden = !['normal', 'piket'].includes(penanda);
  cari('petunjuk').textContent = penanda
    ? `Ketuk tanggal untuk ${penanda === 'hapus' ? 'menghapus tandanya' : `menandai ${PENANDA[penanda]}`}. Ketuk tombolnya lagi kalau sudah selesai.`
    : 'Ketuk tanggal untuk melihat, mengubah, dan mengecek kegiatannya.';
}

function bolehGantiTanda(iso) {
  const hari = data.hari[iso];
  if (!hari?.dicek && !hari?.diubah) return true;
  return confirm(`Kegiatan ${tulisJudulTanggal(iso)} sudah dicek atau diubah. Ganti tandanya? Kegiatan yang sudah diubah akan hilang.`);
}

function ketukTanggal(iso) {
  if (penanda === TANPA_PENANDA) {
    bukaEditor(iso);
    return;
  }
  if (perluAlasan(penanda) && !cari('alasan').value.trim()) {
    cari('alasan').focus();
    return;
  }
  if (penanda === data.hari[iso]?.jenis && !perluAlasan(penanda)) return;
  if (!bolehGantiTanda(iso)) return;
  data.hari = penanda === 'hapus' ? hapusTanda(data.hari, iso) : tandai(data.hari, iso, penanda, pilihanTanda());
  simpan();
  tampilkanKalender();
}

function buatTanggal(iso, masalah) {
  const hari = data.hari[iso];
  const tombol = buatTombol('', () => ketukTanggal(iso), `tanggal ${hari?.jenis ?? ''}`);
  const keterangan = hari ? JENIS[hari.jenis] : '';
  tombol.append(buatElemen('b', { textContent: Number(iso.slice(8)) }), buatElemen('span', { textContent: keterangan }));
  const beres = hari && !masalah;
  tombol.classList.toggle('beres', Boolean(beres));
  tombol.setAttribute('aria-label', `${tulisJudulTanggal(iso)}, ${beres ? `${keterangan}, siap` : [keterangan, masalah].filter(Boolean).join(', ')}`);
  return tombol;
}

function langkahBerikutnya() {
  if (settingHarianKosong(data.setting).length) {
    return ['Langkah 1: isi nama panti, petugas, dan koordinator dulu.', buatTombol('Isi data', () => bukaLayar('setting'))];
  }
  const masalah = cariMasalah(data.hari, tahun, bulan);
  const belumDitandai = masalah.filter(({ pesan }) => pesan === BELUM_DITANDAI).length;
  if (belumDitandai) return [`Langkah 2: tandai ${belumDitandai} tanggal lagi. Pilih tandanya di bawah, lalu ketuk tanggalnya.`];
  if (masalah.length) {
    return [`Langkah 3: cek kegiatan ${masalah.length} hari lagi.`, buatTombol('Mulai cek', () => bukaEditor(masalah[0].iso))];
  }
  return ['Langkah 4: semua tanggal sudah siap. Buat file Word dengan tombol di bawah kalender.'];
}

function tampilkanLangkah() {
  const [teks, ...tombol] = langkahBerikutnya();
  cari('langkah').replaceChildren(buatElemen('p', { textContent: teks }), ...tombol);
}

function tampilkanKalender() {
  const tanggal = tanggalDalamBulan(tahun, bulan);
  const masalah = new Map(cariMasalah(data.hari, tahun, bulan).map(({ iso, pesan }) => [iso, pesan]));
  cari('nama-bulan').textContent = `${NAMA_BULAN[bulan - 1]} ${tahun}`;
  const namaHari = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'].map((nama) => buatElemen('span', { textContent: nama, className: 'nama-hari' }));
  const daftar = tanggal.map((iso) => buatTanggal(iso, masalah.get(iso)));
  daftar[0].style.gridColumnStart = urutanHari(tanggal[0]) + 1;
  cari('kalender').replaceChildren(...namaHari, ...daftar);
  cari('hasil').replaceChildren();
  tampilkanLangkah();
}

function gantiBulan(arah) {
  const baru = new Date(tahun, bulan - 1 + arah);
  tahun = baru.getFullYear();
  bulan = baru.getMonth() + 1;
  tampilkanKalender();
}

// Editor satu hari

function hariBerikutnya(iso) {
  return cariMasalah(data.hari, tahun, bulan).find((masalah) => masalah.iso > iso && data.hari[masalah.iso])?.iso;
}

function buatPilihanJenis(iso) {
  const pilihan = Object.entries(JENIS).map(([jenis, nama]) => new Option(nama, jenis, false, data.hari[iso]?.jenis === jenis));
  if (!data.hari[iso]) pilihan.unshift(new Option('Belum ditandai', '', true, true));
  const select = buatElemen('select', { id: 'jenis-hari' }, pilihan);
  select.addEventListener('change', () => {
    if (!bolehGantiTanda(iso)) {
      select.value = data.hari[iso].jenis;
      return;
    }
    data.hari = tandai(data.hari, iso, select.value, { template: data.template, namaTemplate: data.hari[iso]?.namaTemplate });
    simpan();
    bukaEditor(iso);
  });
  return buatElemen('label', {}, ['Tanda', select]);
}

function buatPilihanTemplate(iso, hari) {
  const select = buatElemen('select', { id: 'template-hari' }, Object.entries(NAMA_TEMPLATE).map(([kunci, nama]) => new Option(nama, kunci, false, hari.namaTemplate === kunci)));
  select.addEventListener('change', () => {
    if (!confirm('Isi ulang kegiatan hari ini? Perubahan yang sudah ditulis akan hilang.')) {
      select.value = hari.namaTemplate;
      return;
    }
    data.hari[iso] = buatHari(hari.jenis, { template: data.template, namaTemplate: select.value });
    simpan();
    bukaEditor(iso);
  });
  return buatElemen('label', {}, ['Kegiatan awal', select]);
}

function buatBagianKegiatan(judul, daftar, hari) {
  const wadah = buatElemen('div');
  tampilkanDaftarKegiatan(wadah, daftar, () => {
    hari.diubah = true;
    simpan();
  });
  return [buatElemen('h3', { textContent: judul }), wadah];
}

function isiEditor(iso) {
  const hari = data.hari[iso];
  const isi = [buatPilihanJenis(iso)];
  if (!hari) return isi;
  if (perluAlasan(hari.jenis)) {
    const alasan = buatElemen('input', { value: hari.alasan, id: 'alasan-hari', autocomplete: 'off', placeholder: 'Contoh: LIBUR LEBARAN' });
    alasan.addEventListener('input', () => {
      hari.alasan = alasan.value;
      simpan();
    });
    isi.push(buatElemen('label', {}, ['Keterangan di laporan', alasan]));
  }
  if (hari.baris) {
    isi.push(buatPilihanTemplate(iso, hari));
    isi.push(buatElemen('p', { className: 'petunjuk', textContent: 'Cocokkan dengan yang benar-benar dikerjakan. Kalau jamnya sama dengan baris di atasnya, kosongkan jamnya.' }));
    isi.push(...buatBagianKegiatan(hari.lanjutan ? 'Hari pertama piket' : 'Kegiatan', hari.baris, hari));
  }
  if (hari.lanjutan) isi.push(...buatBagianKegiatan('Lanjutan besok pagi', hari.lanjutan, hari));
  return isi;
}

function selesaiCek(iso) {
  data.hari[iso].dicek = true;
  const masih = cariMasalah(data.hari, tahun, bulan).find((masalah) => masalah.iso === iso);
  if (masih) {
    data.hari[iso].dicek = false;
    alert(`Belum bisa disimpan sebagai sudah dicek: ${masih.pesan}.`);
    return;
  }
  simpan();
  const berikutnya = hariBerikutnya(iso);
  if (berikutnya) bukaEditor(berikutnya);
  else cari('editor').close();
}

function bukaEditor(iso) {
  const editor = cari('editor');
  cari('judul-editor').textContent = tulisJudulTanggal(iso);
  cari('isi-editor').replaceChildren(...isiEditor(iso));
  cari('aksi-editor').replaceChildren(...(data.hari[iso]?.baris ? [buatTombol('Sudah sesuai', () => selesaiCek(iso), 'utama')] : []));
  if (!editor.open) editor.showModal();
  cari('isi-editor').scrollTop = 0;
}

// File Word

const layarSentuh = () => matchMedia('(pointer: coarse)').matches;

function unduh(file) {
  const alamat = URL.createObjectURL(file);
  buatElemen('a', { href: alamat, download: file.name }).click();
  setTimeout(() => URL.revokeObjectURL(alamat), 60_000);
}

async function bagikan(file) {
  try {
    await navigator.share({ files: [file] });
  } catch (error) {
    if (error.name !== 'AbortError') unduh(file);
  }
}

// iPhone hanya mengizinkan menu Bagikan dibuka langsung dari ketukan, jadi file disiapkan dulu lalu tombolnya ditampilkan.
function tawarkanFile(wadah, file) {
  const bisaBagikan = layarSentuh() && navigator.canShare?.({ files: [file] });
  wadah.replaceChildren(
    buatElemen('p', { className: 'pesan', textContent: `${file.name} sudah siap.` }),
    bisaBagikan ? buatTombol('Simpan atau kirim', () => bagikan(file), 'utama') : buatTombol('Unduh', () => unduh(file), 'utama'),
  );
}

function tampilkanMasalah(masalah) {
  const daftar = masalah.map(({ iso, pesan }) => buatElemen('li', {}, [buatTombol(`${tulisJudulTanggal(iso)}: ${pesan}`, () => bukaEditor(iso))]));
  cari('hasil').replaceChildren(
    buatElemen('p', { className: 'pesan gagal', textContent: `Laporan belum bisa dibuat. Masih ada ${masalah.length} tanggal yang perlu dibereskan:` }),
    buatElemen('ul', {}, daftar),
  );
}

function settingKurang(kosong) {
  if (kosong.length) tampilkanPesan(cari('hasil'), `Lengkapi dulu di Setting: ${kosong.join(', ')}.`, true);
  return kosong.length > 0;
}

const namaFile = (awalan) => `${awalan} ${NAMA_BULAN[bulan - 1]} ${tahun}.docx`;

async function buatLaporan() {
  const masalah = cariMasalah(data.hari, tahun, bulan);
  if (masalah.length) {
    tampilkanMasalah(masalah);
    return;
  }
  if (settingKurang(settingHarianKosong(data.setting))) return;
  const isi = await buatLaporanWord(data.setting, susunHalaman(data.hari, tahun, bulan));
  tawarkanFile(cari('hasil'), keFileWord(isi, namaFile('Laporan Kinerja')));
}

async function buatCover() {
  if (settingKurang(settingCoverKosong(data.setting))) return;
  tawarkanFile(cari('hasil'), keFileWord(await buatCoverWord(data.setting, tahun, bulan), namaFile('Cover')));
}

// Kegiatan awal

function tampilkanTemplate() {
  const daftar = data.template[cari('pilih-template').value][cari('pilih-bagian').value];
  tampilkanDaftarKegiatan(cari('isi-template'), daftar, simpan);
}

// Setting dan backup

function tampilkanSetting() {
  tampilkanFormSetting(cari('form-setting'), data.setting, (jalur, nilai) => {
    data.setting = ubahNilai(data.setting, jalur, nilai);
    simpan();
  });
}

async function kembalikanBackup(event) {
  const [file] = event.target.files;
  event.target.value = '';
  if (!file) return;
  try {
    const isi = bacaBackup(await file.text());
    if (!confirm('Semua data di aplikasi ini akan diganti dengan isi backup. Lanjutkan?')) return;
    data = isi;
    simpan();
    tampilkanSemua();
    tampilkanPesan(cari('hasil-backup'), 'Data sudah dikembalikan dari backup.');
  } catch {
    tampilkanPesan(cari('hasil-backup'), 'File ini bukan backup dari aplikasi Laporan Kinerja.', true);
  }
}

function tampilkanSemua() {
  tampilkanKalender();
  tampilkanTemplate();
  tampilkanSetting();
}

function pasangTombol() {
  cari('penanda').append(...Object.entries(PENANDA).map(([jenis, nama]) => {
    const tombol = buatTombol(nama, () => pilihPenanda(jenis), jenis);
    tombol.dataset.jenis = jenis;
    return tombol;
  }));
  cari('pilih-template').append(...Object.entries(NAMA_TEMPLATE).map(([kunci, nama]) => new Option(nama, kunci)));
  cari('pilih-template').addEventListener('change', tampilkanTemplate);
  cari('pilih-bagian').addEventListener('change', tampilkanTemplate);
  cari('alasan').addEventListener('input', () => {
    alasanTerakhir[penanda] = cari('alasan').value;
  });
  cari('bulan-sebelumnya').addEventListener('click', () => gantiBulan(-1));
  cari('bulan-berikutnya').addEventListener('click', () => gantiBulan(1));
  cari('tutup-editor').addEventListener('click', () => cari('editor').close());
  cari('editor').addEventListener('close', tampilkanKalender);
  cari('buat-laporan').addEventListener('click', buatLaporan);
  cari('buat-cover').addEventListener('click', buatCover);
  cari('backup').addEventListener('click', () => tawarkanFile(cari('hasil-backup'), buatBackup(data)));
  cari('restore').addEventListener('change', kembalikanBackup);
  cari('ulangi-tour').addEventListener('click', () => mulaiTour(bukaLayar));
  for (const tombol of document.querySelectorAll('nav button')) tombol.addEventListener('click', () => bukaLayar(tombol.dataset.layar));
}

pasangTombol();
pilihPenanda(TANPA_PENANDA);
tampilkanSemua();
bukaLayar('kalender');
// navigator.standalone hanya ada di iPhone dan iPad. Nilainya false kalau dibuka di Safari, bukan dari ikon Layar Utama.
const belumDipasang = navigator.standalone === false;
cari('info-pasang').hidden = !belumDipasang;
if (!belumDipasang && !tourSudahDilihat()) mulaiTour(bukaLayar);
navigator.storage?.persist?.();
navigator.serviceWorker?.register('sw.js');
