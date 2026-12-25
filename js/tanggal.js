const NAMA_HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
export const NAMA_BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const duaAngka = (n) => String(n).padStart(2, '0');
const keDate = (iso) => new Date(`${iso}T00:00:00Z`);

export const buatIso = (tahun, bulan, tanggal) => `${tahun}-${duaAngka(bulan)}-${duaAngka(tanggal)}`;

export function geserHari(iso, jumlah) {
  const date = keDate(iso);
  date.setUTCDate(date.getUTCDate() + jumlah);
  return date.toISOString().slice(0, 10);
}

export const urutanHari = (iso) => keDate(iso).getUTCDay();

export function tanggalDalamBulan(tahun, bulan) {
  const jumlah = new Date(Date.UTC(tahun, bulan, 0)).getUTCDate();
  return Array.from({ length: jumlah }, (_, i) => buatIso(tahun, bulan, i + 1));
}

export function tulisTanggal(iso) {
  const [tahun, bulan, tanggal] = iso.split('-').map(Number);
  return `${tanggal} ${NAMA_BULAN[bulan - 1]} ${tahun}`;
}

export function tulisJudulTanggal(dari, sampai = dari) {
  if (dari === sampai) return `${NAMA_HARI[urutanHari(dari)]}, ${tulisTanggal(dari)}`;
  const [tahun, bulan, awal] = dari.split('-');
  return `${awal} - ${sampai.slice(8)} ${NAMA_BULAN[bulan - 1]} ${tahun}`;
}
