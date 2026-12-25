import { lengkapiSetting } from './setting.js';
import { TEMPLATE_AWAL } from './template.js';

const KUNCI = 'laporan-kinerja';

// Lewat JSON supaya daftar kegiatan yang dipakai bersama di TEMPLATE_AWAL menjadi salinan terpisah.
const templateBaru = () => JSON.parse(JSON.stringify(TEMPLATE_AWAL));

const dariJson = (teks) => {
  const isi = JSON.parse(teks);
  return { setting: lengkapiSetting(isi.setting), template: isi.template ?? templateBaru(), hari: isi.hari ?? {} };
};

export function muatData() {
  return dariJson(localStorage.getItem(KUNCI) ?? '{}');
}

export function simpanData(data) {
  localStorage.setItem(KUNCI, JSON.stringify(data));
}

export function buatBackup(data) {
  return new File([JSON.stringify({ aplikasi: KUNCI, ...data })], `backup-${KUNCI}.json`, { type: 'application/json' });
}

export function bacaBackup(teks) {
  if (JSON.parse(teks).aplikasi !== KUNCI) throw new Error('Bukan file backup aplikasi ini');
  return dariJson(teks);
}
