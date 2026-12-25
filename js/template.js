const baris = (waktu, kegiatan, keterangan = '') => ({ waktu, kegiatan, keterangan });

const SIANG = [
  baris('07:00', 'Absen masuk'),
  baris('', 'Melaksanakan tugas kebersihan sesuai dengan tupoksi'),
  baris('', 'Membersihkan area kamar, merapihkan tempat tidur dan lemari pakaian'),
  baris('', 'Melaksanakan pendampingan sholat dhuha di musholla dan mendampingi mengaji'),
  baris('11:00', 'Merapihkan kamar anak'),
  baris('12:00', 'Mendampingi anak-anak sholat dzuhur berjamaah di lanjutkan mengaji'),
  baris('13:30', 'Mendampingi anak-anak tidur siang'),
  baris('14:30', 'Mendampingi anak-anak mandi dan berganti pakaian'),
  baris('15:30', 'Mendampingi anak-anak sholat ashar berjamaah dan di lanjutkan mengaji di musholla'),
];

const SELESAI_PIKET = [
  baris('07:00', 'Serah terima tugas piket'),
  baris('', '', 'TURUN PIKET'),
];

const NORMAL = [...SIANG, baris('16:50', 'Absen pulang')];

export const NAMA_TEMPLATE = { biasa: 'Hari biasa', ramadan: 'Ramadan' };

// Kegiatan malam dan pagi untuk piket biasa sengaja kosong karena contohnya belum ada.
// Baris berjam tanpa kegiatan akan ditolak saat file dibuat, jadi tidak bisa terlewat.
export const TEMPLATE_AWAL = {
  biasa: {
    normal: NORMAL,
    piket: [...SIANG, baris('17:00', '')],
    lanjutan: [baris('05:00', ''), ...SELESAI_PIKET],
  },
  ramadan: {
    normal: NORMAL,
    piket: [
      ...SIANG,
      baris('17:00', 'Menyiapkan makan malam anak'),
      baris('18:00', 'Mendampingi anak-anak berbuka puasa'),
      baris('', 'Mendampingi anak-anak sholat maghrib berjamaah'),
      baris('', 'Membersihkan alat makan dan meja makan'),
      baris('19:15', 'Mendampingi anak-anak sholat isya dan sholat teraweh, mendampingi anak-anak mengikuti kegiatan kultum'),
      baris('20:00', 'Membagikan extra food'),
      baris('21:00', 'Mendampingi anak-anak sikat gigi, cuci tangan dan kaki'),
      baris('21:30', 'Mendampingi anak-anak istirahat tidur'),
    ],
    lanjutan: [
      baris('03:00', 'Membangunkan anak-anak untuk mengikuti sahur bersama di ruang makan'),
      baris('', 'Membersihkan alat makan dan meja makan'),
      baris('04:00', 'Mendampingi anak-anak mandi dan berganti pakaian'),
      baris('', 'Membersihkan dan merapihkan kamar anak'),
      baris('05:00', 'Mendampingi anak-anak sholat subuh berjamaah'),
      baris('', 'Mendampingi anak-anak mengikuti kegiatan mengaji'),
      baris('06:00', 'Membersihkan area tupoksi'),
      ...SELESAI_PIKET,
    ],
  },
};
