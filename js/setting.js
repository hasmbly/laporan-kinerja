export const SETTING_AWAL = {
  panti: '',
  singkatanPanti: '',
  kota: 'Jakarta',
  koordinator: { nama: '', nomor: 'NIP ' },
  petugas: { nama: '', namaCover: '', nomor: 'ID PJLP ' },
  pejabat: { nama: '', nomor: 'NIP ' },
  harian: {
    judul: 'LAPORAN KINERJA PETUGAS TENAGA PENANGANAN SOSIAL\n{PANTI}',
    kolomNo: 'No',
    kolomWaktu: 'Waktu',
    kolomKegiatan: 'Kegiatan',
    kolomKeterangan: 'Keterangan',
    jabatanKiri: 'Koordinator',
    jabatanKanan: 'Petugas',
  },
  cover: {
    logo: '',
    judul: 'LAPORAN KINERJA\nPENYEDIA JASA LAINNYA ORANG PERORANGAN (PJLP)\n{PANTI}\nBULAN {BULAN} TAHUN {TAHUN}',
    tempatTanggal: '{KOTA}, {TANGGAL}',
    jabatanKiri: 'KOORDINATOR,',
    jabatanKanan: 'PETUGAS PENANGANAN SOSIAL',
    jabatanBawah: 'MENGETAHUI,\nKEPALA SUB BAGIAN TATA USAHA\n{SINGKATAN}',
  },
};

const WAJIB_HARIAN = [
  ['panti', 'Nama panti'],
  ['koordinator.nama', 'Nama koordinator'],
  ['petugas.nama', 'Nama petugas'],
];
const WAJIB_COVER = [
  ...WAJIB_HARIAN,
  ['singkatanPanti', 'Singkatan panti'],
  ['kota', 'Kota'],
  ['pejabat.nama', 'Nama pejabat yang mengetahui'],
  ['cover.logo', 'Logo'],
];

export const ambilNilai = (objek, jalur) => jalur.split('.').reduce((nilai, kunci) => nilai?.[kunci], objek);

export function ubahNilai(objek, jalur, nilai) {
  const [kunci, ...sisa] = jalur.split('.');
  return { ...objek, [kunci]: sisa.length ? ubahNilai(objek[kunci], sisa.join('.'), nilai) : nilai };
}

export function lengkapiSetting(tersimpan = {}) {
  const gabung = (awal, isi) => Object.fromEntries(Object.entries(awal).map(([kunci, nilai]) => [
    kunci,
    typeof nilai === 'object' ? gabung(nilai, isi?.[kunci]) : isi?.[kunci] ?? nilai,
  ]));
  return gabung(SETTING_AWAL, tersimpan);
}

const yangKosong = (setting, daftar) => daftar.filter(([jalur]) => !ambilNilai(setting, jalur).trim()).map(([, nama]) => nama);
export const settingHarianKosong = (setting) => yangKosong(setting, WAJIB_HARIAN);
export const settingCoverKosong = (setting) => yangKosong(setting, WAJIB_COVER);

export function isiPenanda(teks, setting, penandaLain = {}) {
  const penanda = { PANTI: setting.panti, SINGKATAN: setting.singkatanPanti, KOTA: setting.kota, ...penandaLain };
  return teks.replace(/\{(\w+)\}/g, (asli, nama) => penanda[nama]?.toUpperCase() ?? asli);
}
