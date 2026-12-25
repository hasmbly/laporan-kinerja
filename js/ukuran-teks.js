// Lebar huruf Times New Roman per 1000 em, dari spasi (32) sampai tilde (126).
const LEBAR_HURUF = [250, 333, 408, 500, 500, 833, 778, 180, 333, 333, 500, 564, 250, 333, 250, 278, 500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 278, 278, 564, 564, 564, 444, 921, 722, 667, 667, 722, 611, 556, 722, 722, 333, 389, 722, 611, 889, 722, 722, 556, 722, 667, 556, 611, 722, 722, 944, 722, 722, 611, 333, 278, 333, 469, 500, 333, 444, 500, 444, 500, 444, 333, 500, 500, 278, 278, 500, 278, 778, 500, 500, 500, 500, 333, 389, 278, 500, 500, 722, 500, 500, 444, 480, 200, 480, 541];
const LEBAR_HURUF_LAIN = 500;
const UKURAN_FONT_PT = 12;

const lebarTeks = (teks) => [...teks].reduce((jumlah, huruf) => jumlah + (LEBAR_HURUF[huruf.charCodeAt(0) - 32] ?? LEBAR_HURUF_LAIN), 0) * UKURAN_FONT_PT / 1000;

export function hitungBarisTeks(teks, lebarKolomPt) {
  let jumlah = 1;
  let isi = '';
  for (const kata of teks.trim().split(/\s+/)) {
    const calon = isi ? `${isi} ${kata}` : kata;
    if (isi && lebarTeks(calon) > lebarKolomPt) {
      jumlah += 1;
      isi = kata;
    } else {
      isi = calon;
    }
  }
  return jumlah;
}
