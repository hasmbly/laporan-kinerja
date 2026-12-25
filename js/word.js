import { tinggiHalaman } from './laporan.js';
import { isiPenanda } from './setting.js';
import { NAMA_BULAN, tanggalDalamBulan, tulisTanggal } from './tanggal.js';

const BARIS_TARGET = 34;
const LEBAR_KOLOM = [563, 1513, 5007, 2268];
const LEBAR_LOGO_EMU = 1556385;
const TINGGI_LOGO_EMU = 1583055;
const EMU_PER_DXA = 635;
const TIPE_WORD = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

const KARAKTER_XML = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' };
const amankan = (teks) => teks.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, (huruf) => KARAKTER_XML[huruf]);

// Urutan elemen di dalam pPr dan rPr diatur oleh format Word, jadi jangan diubah.
function paragraf(teks, { font = 'Times New Roman', pt = 12, tebal, rata, spasi = '', halamanBaru, indenKanan } = {}) {
  const gaya = `<w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>${tebal ? '<w:b/>' : ''}<w:sz w:val="${pt * 2}"/><w:szCs w:val="${pt * 2}"/></w:rPr>`;
  const aturan = [
    halamanBaru ? '<w:pageBreakBefore/>' : '',
    spasi,
    indenKanan ? `<w:ind w:right="${indenKanan}"/>` : '',
    rata ? `<w:jc w:val="${rata}"/>` : '',
  ].join('');
  return `<w:p><w:pPr>${aturan}${gaya}</w:pPr>${teks ? `<w:r>${gaya}<w:t xml:space="preserve">${amankan(teks)}</w:t></w:r>` : ''}</w:p>`;
}

const jarak = (sesudah, baris = 240, sebelum = 0) => `<w:spacing w:before="${sebelum}" w:after="${sesudah}" w:line="${baris}" w:lineRule="auto"/>`;
const PARAGRAF_PENUTUP = '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/><w:rPr><w:sz w:val="2"/></w:rPr></w:pPr></w:p>';

const sel = (isi, lebar, gabung = 1) => `<w:tc><w:tcPr><w:tcW w:w="${lebar}" w:type="dxa"/>${gabung > 1 ? `<w:gridSpan w:val="${gabung}"/>` : ''}</w:tcPr>${isi}</w:tc>`;
const barisTabel = (daftarSel) => `<w:tr><w:trPr><w:cantSplit/></w:trPr>${daftarSel.join('')}</w:tr>`;

function tabel(lebarKolom, daftarBaris, { garis, inden = 0 } = {}) {
  const sisi = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'];
  const batas = garis ? `<w:tblBorders>${sisi.map((nama) => `<w:${nama} w:val="single" w:sz="4" w:space="0" w:color="auto"/>`).join('')}</w:tblBorders>` : '';
  const lebar = lebarKolom.reduce((jumlah, kolom) => jumlah + kolom, 0);
  return `<w:tbl><w:tblPr><w:tblW w:w="${lebar}" w:type="dxa"/><w:tblInd w:w="${inden}" w:type="dxa"/>${batas}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="108" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${lebarKolom.map((kolom) => `<w:gridCol w:w="${kolom}"/>`).join('')}</w:tblGrid>${daftarBaris.join('')}</w:tbl>`;
}

function barisKegiatan(isi, rata) {
  return barisTabel(isi.map((teks, i) => sel(paragraf(teks, { spasi: jarak(0), rata }), LEBAR_KOLOM[i])));
}

function halamanHarian({ judul, baris }, urutan, { harian }) {
  const jumlahKosong = Math.max(0, BARIS_TARGET - tinggiHalaman(baris));
  const kosong = Array.from({ length: jumlahKosong }, () => barisKegiatan(['', '', '', '']));
  return paragraf(judul, { tebal: true, spasi: jarak(0, 360), halamanBaru: urutan > 0 }) + tabel(LEBAR_KOLOM, [
    barisKegiatan([harian.kolomNo, harian.kolomWaktu, harian.kolomKegiatan, harian.kolomKeterangan], 'center'),
    ...baris.map((satu) => barisKegiatan([satu.nomor, satu.waktu, satu.kegiatan, satu.keterangan])),
    ...kosong,
  ], { garis: true });
}

function kepalaHalaman(setting) {
  const judul = isiPenanda(setting.harian.judul, setting).split('\n');
  return judul.map((teks) => paragraf(teks, { pt: 14, tebal: true, rata: 'center', spasi: jarak(0) })).join('')
    + paragraf('', { pt: 11, spasi: jarak(0) });
}

function kakiHalaman({ harian, koordinator, petugas }) {
  const lebar = [3440, 3080, 3440];
  const tandaTangan = (jabatan, nama) => [jabatan, '', nama].map((teks) => paragraf(teks, { pt: 14, rata: 'center', spasi: jarak(200, 276) })).join('');
  return tabel(lebar, [barisTabel([
    sel(tandaTangan(harian.jabatanKiri, koordinator.nama), lebar[0]),
    sel(paragraf(''), lebar[1]),
    sel(tandaTangan(harian.jabatanKanan, petugas.nama), lebar[2]),
  ])], { inden: -300 }) + PARAGRAF_PENUTUP;
}

// Lebar dan tinggi gambar tertulis di 24 byte pertama file PNG.
function ukuranPng(logo) {
  const byte = Uint8Array.from(atob(logo.split(',')[1].slice(0, 32)), (huruf) => huruf.charCodeAt(0));
  const isi = new DataView(byte.buffer);
  return { lebar: isi.getUint32(16), tinggi: isi.getUint32(20) };
}

function gambarLogo(logo) {
  const asli = ukuranPng(logo);
  const skala = Math.min(LEBAR_LOGO_EMU / asli.lebar, TINGGI_LOGO_EMU / asli.tinggi);
  const tinggi = Math.round(asli.tinggi * skala);
  const ukuran = `cx="${Math.round(asli.lebar * skala)}" cy="${tinggi}"`;
  const sisaTinggi = Math.round((TINGGI_LOGO_EMU - tinggi) / EMU_PER_DXA);
  return `<w:p><w:pPr>${jarak(1170 + sisaTinggi)}<w:jc w:val="center"/></w:pPr><w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent ${ukuran}/><wp:docPr id="1" name="Logo"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="Logo"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext ${ukuran}/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}

function tandaTanganCover(jabatan, nama, nomor) {
  return [...jabatan.split('\n'), '', '', '', '', '', nama, nomor]
    .map((teks) => paragraf(teks, { font: 'Arial', rata: 'center', spasi: jarak(0) })).join('');
}

function isiCover(setting, tahun, bulan) {
  const { cover, koordinator, petugas, pejabat } = setting;
  const penanda = { BULAN: NAMA_BULAN[bulan - 1], TAHUN: String(tahun), TANGGAL: tulisTanggal(tanggalDalamBulan(tahun, bulan).at(-1)) };
  const isi = (teks) => isiPenanda(teks, setting, penanda);
  const lebar = [5070, 4819];
  const barisKosong = paragraf('', { font: 'Arial', spasi: jarak(0) }).repeat(4);
  return [
    gambarLogo(cover.logo),
    ...isi(cover.judul).split('\n').map((teks) => paragraf(teks, { font: 'Arial', pt: 16, tebal: true, rata: 'center', spasi: jarak(200) })),
    paragraf('', { font: 'Arial', pt: 16 }).repeat(2),
    paragraf(isi(cover.tempatTanggal), { font: 'Arial', rata: 'right', indenKanan: 430 }),
    tabel(lebar, [
      barisTabel([
        sel(tandaTanganCover(isi(cover.jabatanKiri), koordinator.nama, koordinator.nomor), lebar[0]),
        sel(tandaTanganCover(isi(cover.jabatanKanan), petugas.namaCover || petugas.nama, petugas.nomor), lebar[1]),
      ]),
      barisTabel([sel(barisKosong + tandaTanganCover(isi(cover.jabatanBawah), pejabat.nama, pejabat.nomor), lebar[0] + lebar[1], 2)]),
    ]),
    PARAGRAF_PENUTUP,
  ].join('');
}

const dokumen = (isi, aturanHalaman) => `${XML}<w:document ${NS}><w:body>${isi}<w:sectPr>${aturanHalaman}</w:sectPr></w:body></w:document>`;
const relasi = (daftar) => `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${daftar.map(([id, tipe, tujuan]) => `<Relationship Id="${id}" Type="${REL}/${tipe}" Target="${tujuan}"/>`).join('')}</Relationships>`;
const STYLES = `${XML}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="id-ID"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="200" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>`;

// Tanpa mode 15, Word menggeser tabel keluar dari margin kiri.
const SETTINGS = `${XML}<w:settings ${NS}><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`;

function tipeIsi(bagianTambahan) {
  const utama = 'application/vnd.openxmlformats-officedocument.wordprocessingml';
  const bagian = [['document', 'document.main'], ['styles', 'styles'], ['settings', 'settings'], ...bagianTambahan.map((nama) => [nama, nama])];
  return `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${bagian.map(([nama, tipe]) => `<Override PartName="/word/${nama}.xml" ContentType="${utama}.${tipe}+xml"/>`).join('')}</Types>`;
}

function bungkus({ isi, relasiDokumen, bagian = {}, logo }) {
  const zip = new globalThis.JSZip();
  zip.file('[Content_Types].xml', tipeIsi(Object.keys(bagian)));
  zip.file('_rels/.rels', relasi([['rId1', 'officeDocument', 'word/document.xml']]));
  zip.file('word/document.xml', isi);
  zip.file('word/styles.xml', STYLES);
  zip.file('word/settings.xml', SETTINGS);
  zip.file('word/_rels/document.xml.rels', relasi([['rIdStyles', 'styles', 'styles.xml'], ['rIdSettings', 'settings', 'settings.xml'], ...relasiDokumen]));
  for (const [nama, xml] of Object.entries(bagian)) zip.file(`word/${nama}.xml`, xml);
  if (logo) zip.file('word/media/logo.png', logo.split(',')[1], { base64: true });
  return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', mimeType: TIPE_WORD });
}

export function buatLaporanWord(setting, daftarHalaman) {
  const isi = daftarHalaman.map((halaman, i) => halamanHarian(halaman, i, setting)).join('') + PARAGRAF_PENUTUP;
  return bungkus({
    isi: dokumen(isi, '<w:headerReference w:type="default" r:id="rIdHeader"/><w:footerReference w:type="default" r:id="rIdFooter"/><w:pgSz w:w="12240" w:h="15840"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1418" w:left="1440" w:header="708" w:footer="770" w:gutter="0"/>'),
    relasiDokumen: [['rIdHeader', 'header', 'header.xml'], ['rIdFooter', 'footer', 'footer.xml']],
    bagian: {
      header: `${XML}<w:hdr ${NS}>${kepalaHalaman(setting)}</w:hdr>`,
      footer: `${XML}<w:ftr ${NS}>${kakiHalaman(setting)}</w:ftr>`,
    },
  });
}

export function buatCoverWord(setting, tahun, bulan) {
  return bungkus({
    isi: dokumen(isiCover(setting, tahun, bulan), '<w:pgSz w:w="11907" w:h="16839"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="708" w:footer="708" w:gutter="0"/>'),
    relasiDokumen: [['rIdLogo', 'image', 'media/logo.png']],
    logo: setting.cover.logo,
  });
}

export const keFileWord = (isi, nama) => new File([isi], nama, { type: TIPE_WORD });
