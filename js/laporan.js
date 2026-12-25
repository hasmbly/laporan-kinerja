import { geserHari, tanggalDalamBulan, tulisJudulTanggal } from './tanggal.js';
import { hitungBarisTeks } from './ukuran-teks.js';

export const JENIS = { normal: 'Normal', piket: 'Piket', lepas: 'Lepas piket', cuti: 'Cuti', libur: 'Libur' };
export const BARIS_MAKSIMAL = 38;
export const BELUM_DITANDAI = 'belum ditandai';

const LEBAR_KEGIATAN_PT = 239;
const LEBAR_KETERANGAN_PT = 102;

export const perluAlasan = (jenis) => jenis === 'cuti' || jenis === 'libur';
const perluDicek = (jenis) => jenis === 'normal' || jenis === 'piket';
const salin = (daftar) => daftar.map((baris) => ({ ...baris }));
export const terisi = (baris) => [baris.waktu, baris.kegiatan, baris.keterangan].some((teks) => teks.trim());
const rapikanAlasan = (alasan) => alasan.trim().replace(/\s+/g, ' ').toUpperCase();
const bernomor = (baris) => Boolean(baris.waktu.trim() || !baris.kegiatan.trim());

export function buatHari(jenis, { template, namaTemplate = 'biasa', alasan = '' }) {
  const hari = { jenis, namaTemplate, dicek: false };
  if (perluAlasan(jenis)) hari.alasan = alasan;
  if (perluDicek(jenis)) hari.baris = salin(template[namaTemplate][jenis]);
  if (jenis === 'piket') hari.lanjutan = salin(template[namaTemplate].lanjutan);
  return hari;
}

export function hapusTanda(semuaHari, iso) {
  const hasil = { ...semuaHari };
  const besok = geserHari(iso, 1);
  if (hasil[iso]?.jenis === 'piket' && hasil[besok]?.jenis === 'lepas') delete hasil[besok];
  delete hasil[iso];
  return hasil;
}

export function tandai(semuaHari, iso, jenis, pilihan) {
  const besok = geserHari(iso, 1);
  const hasil = jenis === 'piket' ? { ...semuaHari } : hapusTanda(semuaHari, iso);
  hasil[iso] = buatHari(jenis, pilihan);
  if (jenis === 'piket' && !hasil[besok]) hasil[besok] = buatHari('lepas', pilihan);
  return hasil;
}

const lanjutanKemarin = (semuaHari, iso) => semuaHari[geserHari(iso, -1)]?.lanjutan ?? [];

function barisSendiri(hari, adaLanjutan) {
  if (perluAlasan(hari.jenis)) return [{ waktu: '', kegiatan: '', keterangan: rapikanAlasan(hari.alasan) }];
  if (hari.jenis === 'lepas') return adaLanjutan ? [] : [{ waktu: '', kegiatan: '', keterangan: 'LEPAS PIKET' }];
  return hari.baris;
}

export function barisBernomor(semuaHari, iso) {
  const lanjutan = lanjutanKemarin(semuaHari, iso).filter(terisi);
  let nomor = lanjutan.length ? nomorTerakhir(semuaHari, geserHari(iso, -1)) : 0;
  const sendiri = barisSendiri(semuaHari[iso], lanjutan.length > 0).filter(terisi);
  return [...lanjutan, ...sendiri].map((baris) => ({ ...baris, nomor: bernomor(baris) ? String(++nomor) : '' }));
}

const nomorTerakhir = (semuaHari, iso) => Number(barisBernomor(semuaHari, iso).findLast((baris) => baris.nomor)?.nomor ?? 0);

export function tinggiBaris(baris) {
  return Math.max(hitungBarisTeks(baris.kegiatan, LEBAR_KEGIATAN_PT), hitungBarisTeks(baris.keterangan, LEBAR_KETERANGAN_PT));
}

export const tinggiHalaman = (daftarBaris) => 1 + daftarBaris.reduce((jumlah, baris) => jumlah + tinggiBaris(baris), 0);

function bisaDigabung(semuaHari, halaman, iso) {
  const hari = semuaHari[iso];
  return halaman && perluAlasan(hari.jenis) && halaman.jenis === hari.jenis
    && rapikanAlasan(halaman.alasan) === rapikanAlasan(hari.alasan)
    && !halaman.adaLanjutan;
}

export function susunHalaman(semuaHari, tahun, bulan) {
  const daftar = [];
  for (const iso of tanggalDalamBulan(tahun, bulan)) {
    const hari = semuaHari[iso];
    if (bisaDigabung(semuaHari, daftar.at(-1), iso)) {
      daftar.at(-1).sampai = iso;
      continue;
    }
    daftar.push({
      dari: iso,
      sampai: iso,
      jenis: hari.jenis,
      alasan: hari.alasan,
      adaLanjutan: lanjutanKemarin(semuaHari, iso).length > 0,
      baris: barisBernomor(semuaHari, iso),
    });
  }
  return daftar.map(({ dari, sampai, baris }) => ({ judul: tulisJudulTanggal(dari, sampai), baris }));
}

function masalahIsi(daftarBaris) {
  if (!daftarBaris.some(terisi)) return 'kegiatannya masih kosong';
  const kosong = daftarBaris.find((baris) => baris.waktu.trim() && !baris.kegiatan.trim());
  return kosong ? `jam ${kosong.waktu} belum ada kegiatannya` : null;
}

function masalahHari(semuaHari, iso) {
  const hari = semuaHari[iso];
  if (!hari) return BELUM_DITANDAI;
  if (perluAlasan(hari.jenis)) return hari.alasan.trim() ? null : 'keterangannya belum diisi';
  if (!perluDicek(hari.jenis)) return null;
  const masalah = masalahIsi(hari.baris) ?? (hari.lanjutan && masalahIsi(hari.lanjutan));
  return masalah ?? (hari.dicek ? null : 'belum dicek');
}

const terlaluPanjang = (semuaHari, iso) => tinggiHalaman(barisBernomor(semuaHari, iso)) > BARIS_MAKSIMAL;

// Dilaporkan di hari piketnya, karena tanggal besoknya tidak punya kegiatan yang bisa diedit.
function masalahLanjutan(semuaHari, iso) {
  const besok = geserHari(iso, 1);
  if (!semuaHari[iso].lanjutan || !semuaHari[besok] || semuaHari[besok].baris) return null;
  return terlaluPanjang(semuaHari, besok) ? 'lanjutan besok paginya terlalu panjang untuk satu halaman' : null;
}

const masalahPanjang = (semuaHari, iso) => (semuaHari[iso].baris && terlaluPanjang(semuaHari, iso) ? 'terlalu panjang untuk satu halaman' : null);

export function cariMasalah(semuaHari, tahun, bulan) {
  const tanggal = tanggalDalamBulan(tahun, bulan);
  const kemarin = geserHari(tanggal[0], -1);
  const diperiksa = semuaHari[kemarin]?.jenis === 'piket' ? [kemarin, ...tanggal] : tanggal;
  return diperiksa.flatMap((iso) => {
    const pesan = masalahHari(semuaHari, iso) ?? masalahLanjutan(semuaHari, iso) ?? (iso === kemarin ? null : masalahPanjang(semuaHari, iso));
    return pesan ? [{ iso, pesan }] : [];
  });
}
