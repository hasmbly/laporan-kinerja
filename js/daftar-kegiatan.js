import { buatElemen, buatTombol } from './elemen.js';
import { terisi } from './laporan.js';

const ISIAN = [
  ['waktu', 'Jam', 'input'],
  ['kegiatan', 'Kegiatan', 'textarea'],
  ['keterangan', 'Keterangan', 'input'],
];

function buatIsian(baris, [kunci, nama, jenis], simpan) {
  const isian = buatElemen(jenis, { value: baris[kunci], placeholder: nama, className: kunci, autocomplete: 'off' });
  isian.setAttribute('aria-label', nama);
  if (jenis === 'textarea') isian.rows = 2;
  isian.addEventListener('input', () => {
    baris[kunci] = isian.value;
    simpan();
  });
  return isian;
}

export function tampilkanDaftarKegiatan(wadah, daftar, simpan) {
  const gambarUlang = () => {
    simpan();
    tampilkanDaftarKegiatan(wadah, daftar, simpan);
  };
  const sisipkan = (posisi) => {
    daftar.splice(posisi, 0, { waktu: '', kegiatan: '', keterangan: '' });
    gambarUlang();
    wadah.querySelectorAll('.kegiatan')[posisi].focus();
  };
  const isi = daftar.map((baris, i) => buatElemen('div', { className: 'baris' }, [
    ...ISIAN.map((isian) => buatIsian(baris, isian, simpan)),
    buatElemen('div', { className: 'aksi-baris' }, [
      buatTombol('Sisipkan di bawah', () => sisipkan(i + 1)),
      buatTombol('Hapus', () => {
        if (terisi(baris) && !confirm(`Hapus "${baris.kegiatan || baris.keterangan || baris.waktu}"?`)) return;
        daftar.splice(i, 1);
        gambarUlang();
      }, 'bahaya'),
    ]),
  ]));
  wadah.replaceChildren(...isi, buatTombol('Tambah kegiatan', () => sisipkan(daftar.length)));
}
