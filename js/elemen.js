export function buatElemen(nama, sifat = {}, isi = []) {
  const elemen = Object.assign(document.createElement(nama), sifat);
  elemen.append(...isi);
  return elemen;
}

export function buatTombol(teks, saatDiketuk, className = '') {
  const tombol = buatElemen('button', { type: 'button', textContent: teks, className });
  tombol.addEventListener('click', saatDiketuk);
  return tombol;
}
