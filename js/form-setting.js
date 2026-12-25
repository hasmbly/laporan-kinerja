import { ambilNilai } from './setting.js';
import { buatElemen } from './elemen.js';
import { KELOMPOK_PANTI, cariPanti } from './panti.js';

const BAGIAN = [
  ['Data utama', [
    ['singkatanPanti', 'Singkatan panti'],
    ['kota', 'Kota'],
  ]],
  ['Petugas', [
    ['petugas.nama', 'Nama petugas'],
    ['petugas.namaCover', 'Nama di cover (kosongkan kalau sama)'],
    ['petugas.nomor', 'Nomor di bawah nama'],
  ]],
  ['Koordinator', [
    ['koordinator.nama', 'Nama koordinator'],
    ['koordinator.nomor', 'Nomor di bawah nama'],
  ]],
  ['Pejabat yang mengetahui', [
    ['pejabat.nama', 'Nama pejabat'],
    ['pejabat.nomor', 'Nomor di bawah nama'],
    ['cover.jabatanBawah', 'Jabatan', 3],
  ]],
  ['Tulisan di laporan harian', [
    ['harian.judul', 'Judul di atas halaman', 2],
    ['harian.kolomNo', 'Judul kolom 1'],
    ['harian.kolomWaktu', 'Judul kolom 2'],
    ['harian.kolomKegiatan', 'Judul kolom 3'],
    ['harian.kolomKeterangan', 'Judul kolom 4'],
    ['harian.jabatanKiri', 'Tanda tangan kiri'],
    ['harian.jabatanKanan', 'Tanda tangan kanan'],
  ]],
  ['Tulisan di cover', [
    ['cover.judul', 'Judul cover', 5],
    ['cover.tempatTanggal', 'Tempat dan tanggal'],
    ['cover.jabatanKiri', 'Tanda tangan kiri'],
    ['cover.jabatanKanan', 'Tanda tangan kanan'],
  ]],
];

const LEBAR_LOGO_MAKSIMAL = 600;
const PANTI_LAIN = 'lainnya';

async function kecilkanLogo(file) {
  const gambar = await createImageBitmap(file);
  const skala = Math.min(1, LEBAR_LOGO_MAKSIMAL / Math.max(gambar.width, gambar.height));
  const kanvas = buatElemen('canvas', { width: Math.round(gambar.width * skala), height: Math.round(gambar.height * skala) });
  kanvas.getContext('2d').drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  return kanvas.toDataURL('image/png');
}

function buatIsian(setting, [jalur, nama, baris], saatBerubah) {
  const isian = buatElemen(baris ? 'textarea' : 'input', { value: ambilNilai(setting, jalur), autocomplete: 'off' });
  if (baris) isian.rows = baris;
  isian.dataset.jalur = jalur;
  isian.addEventListener('input', () => saatBerubah(jalur, isian.value));
  return buatElemen('label', {}, [nama, isian]);
}

function buatPilihPanti(setting, isianSingkatan, saatBerubah) {
  const kelompok = KELOMPOK_PANTI.map(({ jenis, daftar }) => buatElemen('optgroup', { label: jenis }, daftar.map((nama) => new Option(nama, `${jenis} ${nama}`))));
  const pilihan = buatElemen('select', { id: 'pilih-panti' }, [new Option('Pilih panti', ''), ...kelompok, new Option('Lainnya, tulis sendiri', PANTI_LAIN)]);
  pilihan.value = cariPanti(setting.panti)?.nama ?? (setting.panti ? PANTI_LAIN : '');
  const tulisSendiri = buatIsian(setting, ['panti', 'Tulis nama panti'], saatBerubah);
  tulisSendiri.hidden = pilihan.value !== PANTI_LAIN;
  pilihan.addEventListener('change', () => {
    const panti = cariPanti(pilihan.value);
    tulisSendiri.hidden = pilihan.value !== PANTI_LAIN;
    tulisSendiri.querySelector('input').value = '';
    isianSingkatan.value = panti?.singkatan ?? '';
    saatBerubah('panti', panti?.nama ?? '');
    saatBerubah('singkatanPanti', isianSingkatan.value);
  });
  return [buatElemen('label', {}, ['Nama panti', pilihan]), tulisSendiri];
}

function buatPilihLogo(setting, saatBerubah) {
  const gambar = buatElemen('img', { src: setting.cover.logo, alt: 'Logo cover', hidden: !setting.cover.logo });
  const pesan = buatElemen('p', { className: 'petunjuk' });
  const isian = buatElemen('input', { type: 'file', accept: 'image/*', id: 'pilih-logo' });
  isian.addEventListener('change', async () => {
    try {
      gambar.src = await kecilkanLogo(isian.files[0]);
      gambar.hidden = false;
      pesan.textContent = '';
      saatBerubah('cover.logo', gambar.src);
    } catch {
      pesan.textContent = 'Gambar tidak bisa dibuka. Coba pakai file PNG atau JPG.';
    }
  });
  return buatElemen('div', { className: 'logo' }, [gambar, buatElemen('label', { className: 'tombol' }, ['Pilih logo', isian]), pesan]);
}

export function tampilkanFormSetting(wadah, setting, saatBerubah) {
  const bagian = BAGIAN.map(([judul, daftar], i) => buatElemen('details', { open: i < 4 }, [
    buatElemen('summary', { textContent: judul }),
    ...daftar.map((isian) => buatIsian(setting, isian, saatBerubah)),
  ]));
  const isianSingkatan = bagian[0].querySelector('[data-jalur="singkatanPanti"]');
  bagian[0].querySelector('summary').after(...buatPilihPanti(setting, isianSingkatan, saatBerubah));
  bagian.at(-1).append(buatPilihLogo(setting, saatBerubah));
  const bantuan = buatElemen('p', {
    className: 'petunjuk',
    textContent: 'Tulisan dalam kurung kurawal diganti otomatis: {PANTI}, {SINGKATAN}, {KOTA}, {BULAN}, {TAHUN}, dan {TANGGAL}.',
  });
  wadah.replaceChildren(...bagian, bantuan);
}
