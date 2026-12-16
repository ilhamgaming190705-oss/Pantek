const SUPABASE_URL = 'https://iiyoxblzzdqmggzbxswh.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_gaGzwgq2gE6GhX_pvNgEuQ_ON18cSJH';
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

sb.auth.getSession().then(({ data }) => {
  if (!data.session) window.location.href = 'index.html';
});

const $ = id => document.getElementById(id);
const KATEGORI = {
  keluar: ['Makan', 'Transportasi', 'Belanja', 'Tagihan', 'Hiburan', 'Lainnya'],
  masuk: ['Gaji', 'Bonus', 'Usaha sampingan', 'Lainnya']
};
const KEY = 'appmoney';
const IKON = {"wallet": "<path d=\"M3 7a2 2 0 012-2h12v4M3 7v10a2 2 0 002 2h15V9H5a2 2 0 01-2-2zM16 14h.01\"/>", "bank": "<path d=\"M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18\"/>", "card": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"3\"/><path d=\"M3 10h18\"/>", "coin": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M15 9H11a1.5 1.5 0 000 3h2a1.5 1.5 0 010 3H9M12 7v10\"/>", "bag": "<path d=\"M5 8h14l-1 12H6zM9 8a3 3 0 016 0\"/>", "star": "<path d=\"M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z\"/>", "home": "<path d=\"M4 11l8-7 8 7v9h-5v-6H9v6H4z\"/>", "moon": "<path d=\"M20 14A8 8 0 1110 4a7 7 0 0010 10z\"/>", "food": "<path d=\"M7 3v18M4 3v5a3 3 0 006 0V3M17 21V3c-3 2-3 8 0 10\"/>", "car": "<path d=\"M5 17h14v-5l-2-5H7l-2 5zM5 12h14M7 17v2M17 17v2\"/>", "bill": "<path d=\"M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6\"/>", "gift": "<path d=\"M4 9h16v4H4zM6 13v8h12v-8M12 9v12M12 9C7 9 7 3 12 9c5-6 5 0 0 0\"/>", "dots": "<path d=\"M5 12h.01M12 12h.01M19 12h.01\"/>", "down": "<path d=\"M12 4v16M6 14l6 6 6-6\"/>", "up": "<path d=\"M12 20V4M6 10l6-6 6 6\"/>", "list": "<path d=\"M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01\"/>", "eye": "<path d=\"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>", "chart": "<path d=\"M4 20V10M10 20V4M16 20v-7M22 20H2\"/>", "trash": "<path d=\"M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13\"/>", "chev": "<path d=\"M6 9l6 6 6-6\"/>", "check": "<path d=\"M5 12l5 5 9-10\"/>", "export": "<path d=\"M12 15V3M7 8l5-5 5 5M4 15v6h16v-6\"/>"};
const svg = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${IKON[n] || IKON.wallet}</svg>`;
const IKON_KATEGORI = {Makan:'food', Transportasi:'car', Belanja:'bag', Tagihan:'bill', Hiburan:'star', Gaji:'coin', Bonus:'gift', 'Usaha sampingan':'bank', Lainnya:'dots', Transfer:'bank'};
const WKEY = 'appmoney-dompet';
const PILIHAN = ['wallet', 'coin', 'bank', 'card', 'bag', 'star', 'home', 'moon'];
let dompet, ikonPilih;
try { dompet = JSON.parse(localStorage.getItem(WKEY)); } catch (e) {}
dompet = dompet || {aktif: 1, list: [{id: 1, nama: 'Dompet Utama', ikon: 'wallet'}]};
const aktif = () => dompet.list.find(d => d.id === dompet.aktif);
const milik = () => data.filter(x => (x.w || 1) === dompet.aktif);
const simpanDompet = () => { try { localStorage.setItem(WKEY, JSON.stringify(dompet)); } catch (e) {} };
let data = [], tipe = 'keluar', sembunyi = false;
try { data = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}

const rp = n => new Intl.NumberFormat('id-ID', {style:'currency', currency:'IDR', maximumFractionDigits:0}).format(n);
const hariIni = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const simpan = () => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} };

function isiKategori() {
  $('kategori').replaceChildren(...KATEGORI[tipe].map(k => new Option(k)));
}

function render() {
  const semua = milik();
  $('ava').innerHTML = svg(aktif().ikon);
  $('nama').textContent = aktif().nama;
  const bulan = hariIni().slice(0, 7);
  const total = (t, list) => list.filter(x => x.tipe === t).reduce((a, x) => a + x.jumlah, 0);
  const bulanIni = semua.filter(x => x.tanggal.startsWith(bulan));
  const asli = bulanIni.filter(x => x.kategori !== 'Transfer');
  const tampil = n => sembunyi ? 'Rp ••••••' : rp(n);
  const net = total('masuk', bulanIni) - total('keluar', bulanIni);
  const awal = total('masuk', semua) - total('keluar', semua) - net;
  $('selisih').textContent = (net < 0 ? '−' : '+') + tampil(Math.abs(net));
  $('persen').textContent = awal > 0 ? (net / awal * 100).toFixed(2) + '%' : 'bulan ini';
  $('selisih').parentElement.className = net < 0 ? 'out' : 'in';
  $('saldo').textContent = tampil(total('masuk', semua) - total('keluar', semua));
  $('masuk').textContent = tampil(total('masuk', asli));
  $('keluar').textContent = tampil(total('keluar', asli));

  const urut = semua.filter(x => `${x.catatan} ${x.kategori}`.toLowerCase().includes($('cari').value.toLowerCase())).sort((a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id);
  $('list').replaceChildren(...urut.map(x => {
    const li = document.createElement('li');
    const info = document.createElement('span');
    const sub = document.createElement('small');
    info.textContent = x.catatan || x.kategori;
    sub.textContent = `${x.kategori}, ${x.tanggal}`;
    info.append(sub);
    const ikon = document.createElement('i');
    ikon.innerHTML = svg(IKON_KATEGORI[x.kategori]);
    const nilai = document.createElement('b');
    nilai.className = x.tipe === 'masuk' ? 'in' : '';
    nilai.textContent = (x.tipe === 'masuk' ? '+' : '−') + tampil(x.jumlah);
    const hapus = document.createElement('button');
    hapus.innerHTML = svg('trash');
    hapus.ariaLabel = 'Hapus transaksi';
    hapus.onclick = () => {
      if (hapus.textContent !== 'Hapus?') { hapus.textContent = 'Hapus?'; return; }
      data = data.filter(d => x.t ? d.t !== x.t : d.id !== x.id);
      simpan(); render();
    };
    li.append(ikon, info, nilai, hapus);
    return li;
  }));
  let tglAkhir = '';
  urut.forEach((x, i) => {
    if (x.tanggal === tglAkhir) return;
    tglAkhir = x.tanggal;
    const harian = semua.filter(y => y.tanggal === x.tanggal && y.kategori !== 'Transfer');
    const judul = document.createElement('li');
    judul.className = 'hari';
    const tgl = new Date(x.tanggal + 'T00:00').toLocaleDateString('id-ID', {weekday: 'long', day: 'numeric', month: 'short'});
    judul.textContent = `${x.tanggal === hariIni() ? 'Hari ini' : tgl} · Masuk ${tampil(total('masuk', harian))} · Keluar ${tampil(total('keluar', harian))}`;
    $('list').insertBefore(judul, $('list').children[i + $('list').querySelectorAll('.hari').length]);
  });
  if (!urut.length) $('list').innerHTML = semua.length ? '<li>Tidak ada yang cocok. Coba kata lain.</li>' : '<li>Belum ada transaksi. Ketuk Masuk atau Keluar untuk mencatat.</li>';
  gambar(semua);
}
document.querySelectorAll('[data-buka]').forEach(b => b.onclick = () => {
  tipe = b.dataset.buka;
  $('judul').textContent = tipe === 'masuk' ? 'Catat pemasukan' : 'Catat pengeluaran';
  isiKategori();
  $('tanggal').value = hariIni();
  $('sheet').showModal();
});
$('batal').onclick = () => $('sheet').close();
$('bukaTransfer').onclick = () => {
  const lain = dompet.list.filter(d => d.id !== dompet.aktif);
  $('tujuan').replaceChildren(...lain.map(d => new Option(d.nama, d.id)));
  $('dari').textContent = 'Dari: ' + aktif().nama;
  $('info').textContent = lain.length ? '' : 'Tambah dompet kedua dulu lewat nama dompet di kiri atas.';
  $('kirim').disabled = !lain.length;
  $('tglTransfer').value = hariIni();
  $('transfer').showModal();
};
$('batalTransfer').onclick = () => $('transfer').close();
$('formTransfer').onsubmit = e => {
  e.preventDefault();
  const id = Date.now(), ke = Number($('tujuan').value);
  const dasar = {t: id, jumlah: Number($('nominal').value), kategori: 'Transfer', tanggal: $('tglTransfer').value};
  data.push(
    {...dasar, id, tipe: 'keluar', w: dompet.aktif, catatan: 'Ke ' + $('tujuan').selectedOptions[0].text},
    {...dasar, id: id + 1, tipe: 'masuk', w: ke, catatan: 'Dari ' + aktif().nama}
  );
  simpan(); render();
  $('nominal').value = '';
  $('transfer').close();
};

$('eye').onclick = () => {
  sembunyi = !sembunyi;
  $('eyeText').textContent = sembunyi ? 'Tampilkan' : 'Sembunyi';
  render();
};

$('form').onsubmit = e => {
  e.preventDefault();
  data.push({
    id: Date.now(), tipe, w: dompet.aktif,
    jumlah: Number($('jumlah').value),
    kategori: $('kategori').value,
    catatan: $('catatan').value.trim(),
    tanggal: $('tanggal').value
  });
  simpan(); render();
  $('jumlah').value = $('catatan').value = '';
  $('sheet').close();
};

function isiDompet() {
  $('daftar').replaceChildren(...dompet.list.map(d => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = svg(d.ikon) + '<span></span>' + (d.id === dompet.aktif ? svg('check') : '');
    b.querySelector('span').textContent = d.nama;
    b.onclick = () => { dompet.aktif = d.id; simpanDompet(); isiDompet(); render(); };
    return b;
  }));
  $('namaBaru').value = aktif().nama;
  ikonPilih = PILIHAN.includes(aktif().ikon) ? aktif().ikon : 'wallet';
  $('ikonPilih').replaceChildren(...PILIHAN.map(n => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = svg(n);
    b.ariaLabel = 'Ikon ' + n;
    b.setAttribute('aria-pressed', n === ikonPilih);
    b.onclick = () => {
      ikonPilih = n;
      [...$('ikonPilih').children].forEach(o => o.setAttribute('aria-pressed', o === b));
    };
    return b;
  }));
  $('hapusDompet').hidden = dompet.list.length < 2;
  $('hapusDompet').textContent = 'Hapus dompet ini';
}
$('pilih').onclick = () => { isiDompet(); $('dompet').showModal(); };
$('tutup').onclick = () => $('dompet').close();
$('formDompet').onsubmit = e => {
  e.preventDefault();
  Object.assign(aktif(), {nama: $('namaBaru').value.trim() || aktif().nama, ikon: ikonPilih});
  simpanDompet(); render(); $('dompet').close();
};
$('tambah').onclick = () => {
  const id = Date.now();
  dompet.list.push({id, nama: `Dompet ${dompet.list.length + 1}`, ikon: 'coin'});
  dompet.aktif = id;
  simpanDompet(); isiDompet(); render();
};
$('hapusDompet').onclick = () => {
  const b = $('hapusDompet');
  if (b.textContent === 'Hapus dompet ini') { b.textContent = 'Yakin? Transaksinya ikut terhapus'; return; }
  data = data.filter(x => (x.w || 1) !== dompet.aktif);
  dompet.list = dompet.list.filter(d => d.id !== dompet.aktif);
  dompet.aktif = dompet.list[0].id;
  simpan(); simpanDompet(); isiDompet(); render();
};

let hari = 30;
function gambar(semua) {
  const titik = [];
  for (let i = hari - 1; i >= 0; i--) {
    const d = new Date(hariIni());
    d.setUTCDate(d.getUTCDate() - i);
    const t = d.toISOString().slice(0, 10);
    titik.push(semua.filter(x => x.tanggal <= t).reduce((a, x) => a + (x.tipe === 'masuk' ? x.jumlah : -x.jumlah), 0));
  }
  const min = Math.min(...titik), jarak = Math.max(...titik) - min;
  const garis = titik.map((v, i) => `${i / (hari - 1) * 320},${jarak ? 120 - (v - min) / jarak * 110 : 65}`).join(' ');
  const warna = titik.at(-1) < titik[0] ? 'var(--red)' : 'var(--mint)';
  $('grafik').innerHTML = `<polygon points="0,130 ${garis} 320,130" fill="${warna}" opacity=".12"/><polyline points="${garis}" fill="none" stroke="${warna}" stroke-width="2.5" stroke-linejoin="round"/>`;

  const keluar = semua.filter(x => x.tipe === 'keluar' && x.kategori !== 'Transfer' && x.tanggal >= hariIni().slice(0, 7));
  const total = keluar.reduce((a, x) => a + x.jumlah, 0);
  const per = {};
  keluar.forEach(x => per[x.kategori] = (per[x.kategori] || 0) + x.jumlah);
  $('porsi').innerHTML = Object.entries(per).sort((a, b) => b[1] - a[1]).map(([k, v]) =>
    `<div class="porsi"><span>${k}</span><b>${sembunyi ? '••' : Math.round(v / total * 100) + '%'}</b><i style="width:${v / total * 100}%"></i></div>`
  ).join('') || '<p class="row">Belum ada pengeluaran bulan ini.</p>';
}

function buka(tab) {
  document.querySelectorAll('[data-page]').forEach(s => s.hidden = !s.dataset.page.split(' ').includes(tab));
  document.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-current', b.dataset.tab === tab ? 'page' : 'false'));
  scrollTo(0, 0);
}
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => buka(b.dataset.tab));
document.querySelectorAll('[data-hari]').forEach(b => b.onclick = () => {
  hari = Number(b.dataset.hari);
  document.querySelectorAll('[data-hari]').forEach(o => o.setAttribute('aria-pressed', o === b));
  render();
});
$('cari').oninput = render;

const unduhan = window.claude?.use ? window.claude.use('downloads') : null;
$('ekspor').onclick = async () => {
  if (!data.length) { $('status').textContent = 'Belum ada transaksi untuk diekspor.'; return; }
  try {
    const wb = XLSX.utils.book_new();
    const baris = [...data].sort((a, b) => a.tanggal.localeCompare(b.tanggal)).map(x => ({
      Tanggal: x.tanggal,
      Dompet: dompet.list.find(d => d.id === (x.w || 1))?.nama || '',
      Jenis: x.tipe === 'masuk' ? 'Pemasukan' : 'Pengeluaran',
      Kategori: x.kategori, Catatan: x.catatan, 'Jumlah (Rp)': x.jumlah
    }));
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(baris), 'Transaksi');
    const harian = {};
    baris.filter(b => b.Kategori !== 'Transfer').forEach(b => {
      const h = harian[b.Tanggal + b.Dompet] ||= {Tanggal: b.Tanggal, Dompet: b.Dompet, Pemasukan: 0, Pengeluaran: 0};
      h[b.Jenis] += b['Jumlah (Rp)'];
    });
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(Object.values(harian)), 'Harian');
    const nama = `app-money-${hariIni()}.xlsx`;
    const unduh = await unduhan;
    if (unduh) await unduh.save({filename: nama, data: XLSX.write(wb, {bookType: 'xlsx', type: 'array'})});
    else XLSX.writeFile(wb, nama);
    $('status').textContent = 'File Excel sudah dibuat.';
  } catch (e) {
    $('status').textContent = e.code === 'declined' ? 'Ekspor dibatalkan.' : 'Ekspor gagal. Coba buka di browser lalu ulangi.';
  }
};

$('bukaBackup').onclick = () => {
  $('kode').value = '';
  $('infoBackup').textContent = '';
  $('pulih').textContent = 'Pulihkan dari kode';
  $('backup').showModal();
};
$('tutupBackup').onclick = () => $('backup').close();
$('formBackup').onsubmit = e => e.preventDefault();

$('kirimEmail').onclick = async () => {
  const kode = JSON.stringify({data, dompet});
  $('kode').value = kode;
  let tersalin = false;
  try { await navigator.clipboard.writeText(kode); tersalin = true; } catch (e) {}
  const isi = encodeURIComponent(kode).length < 1800 ? kode : 'Tempel kode backup di sini.';
  location.href = `mailto:${encodeURIComponent($('email').value)}?subject=${encodeURIComponent('Backup App Money ' + hariIni())}&body=${encodeURIComponent(isi)}`;
  $('infoBackup').textContent = (tersalin ? 'Kode sudah disalin. ' : 'Salin kode di kotak atas. ') + 'Kalau isi email belum berisi kode, tempel lalu kirim. Kalau aplikasi email tidak terbuka, kirim manual.';
};

$('pulih').onclick = () => {
  let b;
  try {
    b = JSON.parse($('kode').value.trim());
    const sah = x => Number.isFinite(x.id) && Number.isFinite(x.jumlah) && ['masuk', 'keluar'].includes(x.tipe)
      && /^\d{4}-\d{2}-\d{2}$/.test(x.tanggal) && typeof x.catatan === 'string' && Object.hasOwn(IKON_KATEGORI, x.kategori);
    if (!b.data.every(sah) || !b.dompet.list.length || !b.dompet.list.some(d => d.id === b.dompet.aktif)) throw 0;
  } catch (e) {
    $('infoBackup').textContent = 'Kode tidak lengkap atau salah. Salin ulang seluruh isinya dari email.';
    return;
  }
  if (!$('pulih').textContent.startsWith('Yakin')) { $('pulih').textContent = 'Yakin? Data sekarang akan diganti'; return; }
  data = b.data;
  dompet = b.dompet;
  simpan(); simpanDompet(); render();
  $('pulih').textContent = 'Pulihkan dari kode';
  $('infoBackup').textContent = 'Data berhasil dipulihkan.';
};

$('keluarAkun').onclick = async () => {
  const b = $('keluarAkun');
  if (b.textContent.trim() === 'Keluar') {
    b.textContent = 'Yakin keluar?';
    setTimeout(() => { if (b) b.textContent = 'Keluar'; }, 3000);
    return;
  }
  b.disabled = true;
  b.textContent = 'Keluar...';
  await sb.auth.signOut();
  window.location.href = 'index.html';
};

buka('beranda');
render();
