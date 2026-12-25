// Sumber: Rencana Strategis Dinas Sosial Provinsi DKI Jakarta 2025-2029, tabel 2.2, 2.5, dan 2.6,
// dicocokkan dengan Lampiran XII Peraturan Gubernur Nomor 57 Tahun 2022.
export const KELOMPOK_PANTI = [
  { jenis: 'Panti Sosial Asuhan Anak', singkatan: 'PSAA', daftar: ['Balita Tunas Bangsa', 'Putra Utama 1', 'Putra Utama 2', 'Putra Utama 3'] },
  { jenis: 'Panti Sosial Bina Daksa', singkatan: 'PSBD', daftar: ['Budi Bhakti 1', 'Budi Bhakti 2'] },
  { jenis: 'Panti Sosial Bina Grahita', singkatan: 'PSBG', daftar: ['Belaian Kasih'] },
  { jenis: 'Panti Sosial Bina Insan', singkatan: 'PSBI', daftar: ['Bangun Daya 1', 'Bangun Daya 2'] },
  { jenis: 'Panti Sosial Bina Karya', singkatan: 'PSBK', daftar: ['Harapan Jaya'] },
  { jenis: 'Panti Sosial Bina Laras', singkatan: 'PSBL', daftar: ['Harapan Sentosa 1', 'Harapan Sentosa 2', 'Harapan Sentosa 3', 'Harapan Sentosa 4'] },
  { jenis: 'Panti Sosial Bina Netra dan Rungu Wicara', singkatan: 'PSBNRW', daftar: ['Cahaya Batin'] },
  { jenis: 'Panti Sosial Bina Remaja', singkatan: 'PSBR', daftar: ['Taruna Jaya 1', 'Taruna Jaya 2'] },
  { jenis: 'Panti Sosial Perlindungan Bina Karya', singkatan: 'PSPBK', daftar: ['Harapan Mulia'] },
  { jenis: 'Panti Sosial Tresna Werdha', singkatan: 'PSTW', daftar: ['Budi Mulia 1', 'Budi Mulia 2', 'Budi Mulia 3', 'Budi Mulia 4'] },
];

const DAFTAR_PANTI = KELOMPOK_PANTI.flatMap(({ jenis, singkatan, daftar }) => daftar.map((nama) => ({ nama: `${jenis} ${nama}`, singkatan: `${singkatan} ${nama}` })));
const rapikan = (nama) => nama.trim().replace(/\s+/g, ' ').toLowerCase();

export const cariPanti = (nama) => DAFTAR_PANTI.find((panti) => rapikan(panti.nama) === rapikan(nama));
