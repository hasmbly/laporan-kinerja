import { buatElemen, buatTombol } from './elemen.js';

const KUNCI = 'laporan-kinerja-tour';
const JARAK_SOROT = 6;

const LANGKAH = [
  { layar: 'kalender', judul: 'Selamat datang', isi: 'Aplikasi ini membantu membuat laporan kinerja bulanan. Yuk lihat caranya, hanya 1 menit.' },
  { layar: 'setting', sorot: '#form-setting details', judul: '1. Isi data dulu', isi: 'Isi nama panti, petugas, koordinator, dan pejabat. Cukup sekali, nanti terpakai terus.' },
  { layar: 'kalender', sorot: '#penanda', judul: '2. Tandai tanggal', isi: 'Pilih tandanya, misalnya Normal, lalu ketuk tanggal-tanggalnya di kalender. Setelah Piket, besoknya otomatis jadi Lepas piket.' },
  { layar: 'kalender', sorot: '#langkah', judul: '3. Cek kegiatan', isi: 'Kegiatan terisi otomatis, tetapi tetap perlu dicek. Kotak ini selalu memberi tahu apa yang harus dilakukan berikutnya.' },
  { layar: 'kalender', sorot: '#buat-laporan', judul: '4. Buat file Word', isi: 'Kalau semua tanggal sudah ada tanda ✓, ketuk tombol ini. Setelah itu file bisa disimpan atau dikirim lewat WhatsApp.' },
  { layar: 'panduan', judul: 'Selesai', isi: 'Kalau lupa caranya, buka menu Panduan ini kapan saja.' },
];

export const tourSudahDilihat = () => localStorage.getItem(KUNCI) !== null;

function letakkanSorot(sorot, target) {
  sorot.hidden = !target;
  if (!target) return;
  target.scrollIntoView({ block: 'center' });
  const kotak = target.getBoundingClientRect();
  Object.assign(sorot.style, {
    left: `${kotak.left - JARAK_SOROT}px`,
    top: `${kotak.top - JARAK_SOROT}px`,
    width: `${kotak.width + JARAK_SOROT * 2}px`,
    height: `${kotak.height + JARAK_SOROT * 2}px`,
  });
}

function posisiKartu(target) {
  if (!target) return 'tengah';
  const kotak = target.getBoundingClientRect();
  return kotak.top + kotak.height / 2 > window.innerHeight / 2 ? 'atas' : 'bawah';
}

export function mulaiTour(bukaLayar) {
  const sorot = buatElemen('div', { className: 'sorot' });
  const kartu = buatElemen('div');
  const tour = buatElemen('dialog', { className: 'tour' }, [sorot, kartu]);

  const tampilkan = (urutan) => {
    const { layar, sorot: pilihan, judul, isi } = LANGKAH[urutan];
    const terakhir = urutan === LANGKAH.length - 1;
    bukaLayar(layar);
    const target = pilihan ? document.querySelector(pilihan) : null;
    letakkanSorot(sorot, target);
    kartu.className = `kartu ${posisiKartu(target)}`;
    const lanjut = buatTombol(terakhir ? 'Mulai pakai' : 'Lanjut', () => (terakhir ? tour.close() : tampilkan(urutan + 1)), 'utama');
    kartu.replaceChildren(
      buatElemen('h2', { textContent: judul }),
      buatElemen('p', { textContent: isi }),
      buatElemen('div', { className: 'aksi-tour' }, [
        terakhir ? '' : buatTombol('Lewati', () => tour.close()),
        lanjut,
      ]),
    );
    lanjut.focus();
  };

  tour.addEventListener('close', () => {
    localStorage.setItem(KUNCI, 'selesai');
    tour.remove();
    bukaLayar('kalender');
  });
  document.body.append(tour);
  tour.showModal();
  tampilkan(0);
}
