window.__B=(window.__B||'')+'1,';
/**
 * ============================================================
 * SISKA SPACE \u2014 Frontend (JavaScript.html) \u00b7 BAGIAN 1
 * Inti SPA, utilitas, router, dan halaman publik
 * Aturan iframe: tidak ada window.location / window.open untuk navigasi.
 * ============================================================
 */

// \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
// 1. UTILITAS
// \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmtRp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');   // rupiah tetap berformat Indonesia
const icon = n => `<span class="material-symbols-outlined">${n}</span>`;
const imgUrl = (id, w) => id ? `https:\/\/drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w${w || 900}` : '';
const safeUrl = u => /^https?:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '';
const fmtTgl = iso => {
  if (!iso) return '';
  const d = new Date(iso);
  return isNaN(d) ? String(iso) : d.toLocaleDateString(LANG === 'en' ? 'en-GB' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};
const uniq = a => Array.from(new Set(a.filter(x => x !== '' && x != null)));

let LANG = 'id';   // bahasa tampilan situs publik: 'id' | 'en' (diatur di 15-i18n.js)
const S = { token: null, role: null, email: null, page: null, params: {}, rid: 0, pubCache: {}, profil: null, theme: 'light', onLeave: null };

function saveSess() { try { sessionStorage.setItem('ss_sess', JSON.stringify({ t: S.token, r: S.role, e: S.email })); } catch (e) { /* abaikan */ } }
function loadSess() { try { const o = JSON.parse(sessionStorage.getItem('ss_sess') || 'null'); if (o) { S.token = o.t; S.role = o.r; S.email = o.e; } } catch (e) { /* abaikan */ } }
function clearSess() { S.token = S.role = S.email = null; S.admPre = 0; bustAdm(); try { sessionStorage.removeItem('ss_sess'); } catch (e) { /* abaikan */ } renderAuth(); }

/** Panggil fungsi backend (Google Apps Script API) sebagai Promise. Fungsi baca publik memakai GET, sisanya POST text/plain (tanpa preflight CORS). */
const GET_FN = { getBootData: 1, getBlogPost: 1, getPublicCert: 1, getCvPublik: 1, getUploadInfo: 1, getStatusSertifikat: 1 };
async function call(fn, ...args) {
  let r;
  try {
    let res;
    if (GET_FN[fn]) {
      res = await fetch(GAS_URL + '?fn=' + encodeURIComponent(fn) + (args.length ? '&args=' + encodeURIComponent(JSON.stringify(args)) : ''));
    } else {
      res = await fetch(GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ fn: fn, args: args }) });
    }
    r = await res.json();
  } catch (e) {
    throw new Error('Gagal terhubung ke server. Periksa koneksi internet lalu coba lagi.');
  }
  if (r && r.success === false) {
    if (r.message === 'SESI_HABIS') {
      clearSess();
      toast('Sesi berakhir', 'Silakan masuk kembali.', 'warn');
      navigateTo('login', { next: S.page, nextParams: S.params });
      throw new Error('Sesi berakhir. Silakan masuk kembali.');
    }
    throw new Error(r.message || 'Terjadi kesalahan.');
  }
  return r ? r.data : null;
}
/* \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
   LAPISAN DATA CEPAT (Instant UX)
   1) Data publik dimuat SEKALI lewat getBootData, disimpan di memori + localStorage.
      Halaman tampil seketika dari cache, lalu diperbarui diam-diam di latar belakang.
   2) Data admin: tampil dari cache dulu, diperbarui di latar belakang; hapus/ubah memakai pembaruan optimistik.
   \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550 */
const BOOT_KEY = 'ss_boot_v1';
const BOOT_MAP = { getProfil: 'profil', getHome: 'home', getPublikasi: 'publikasi', getTridharma: 'tridharma', getProduk: 'produk', getBlogList: 'blog', getWebSaya: 'websaya', getPengajaran: 'pengajaran', getPenghargaan: 'penghargaan', getGaleri: 'galeri', getTopik: 'topik' };
const PUB_PAGES = ['beranda', 'publikasi', 'tridharma', 'toko', 'blog', 'portofolio', 'tentang', 'pengajaran', 'penghargaan', 'pembicara'];
Object.assign(S, { boot: null, bootT: 0, bootStr: '', bootP: null, posts: {}, postIn: {}, admPre: 0 });

function bootLoad() {
  try {
    const o = JSON.parse(localStorage.getItem(BOOT_KEY) || 'null');
    if (o && o.d && o.d.profil && o.d.home) { S.boot = o.d; S.bootT = o.t || 0; S.bootStr = JSON.stringify(o.d); }
  } catch (e) { /* cache rusak: abaikan */ }
}
function bootSave() { try { localStorage.setItem(BOOT_KEY, JSON.stringify({ t: Date.now(), d: S.boot })); } catch (e) { /* kuota penuh: abaikan */ } }
function applyBoot() {
  const b = S.boot; if (!b) return;
  S.profil = b.profil; renderFooter();
}
/** Ambil data publik terbaru (satu panggilan untuk semua halaman). Hanya satu yang berjalan pada satu waktu. */
function bootRefresh() {
  if (S.bootP) return S.bootP;
  S.bootP = call('getBootData').then(d => {
    const first = !S.boot, str = JSON.stringify(d), changed = str !== S.bootStr;
    S.boot = d; S.bootStr = str; S.bootT = Date.now(); S.bootP = null;
    if (changed) { bootSave(); applyBoot(); if (!first && PUB_PAGES.indexOf(S.page) >= 0) silentRefresh(); }
    return d;
  }, e => { S.bootP = null; throw e; });
  return S.bootP;
}
/** Muat ulang tampilan saat ini tanpa spinner dan tanpa menggeser posisi gulir, kecuali pengguna sedang mengisi sesuatu */
function silentRefresh() {
  const mr = $('#modalRoot'); if (mr && mr.innerHTML.trim()) return;
  const a = document.activeElement;
  if (a && (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) || a.isContentEditable)) return;
  if (S.page) navigateTo(S.page, S.params, { silent: true });
}
/** Data publik: instan dari cache; bila sudah >45 dtk, diperbarui di latar belakang */
function pub(fn, force) {
  const k = BOOT_MAP[fn];
  if (!k) return call(fn);
  if (force) S.bootT = 0;
  if (S.boot && S.boot[k] !== undefined) {   // cache lama dari versi sebelumnya bisa belum punya kunci baru \u2192 ambil dari server
    if (Date.now() - S.bootT > 45000 && !S.bootP) bootRefresh().catch(() => { /* tetap pakai cache */ });
    return Promise.resolve(S.boot[k]);
  }
  return bootRefresh().then(d => d[k]);
}
function bustPub() {
  S.bootT = 0; S.posts = {};
  (S.bootP || Promise.resolve()).catch(() => { /* abaikan */ }).then(() => bootRefresh()).catch(() => { /* abaikan */ });
}
/** Tulisan blog: cache memori + muat ulang di latar belakang; prefetch saat kursor/jari mendekati kartu */
function getPost(slug) {
  const hit = S.posts[slug];
  const go = () => call('getBlogPost', slug).then(d => { const s = JSON.stringify(d), ch = !S.posts[slug] || S.posts[slug].s !== s; S.posts[slug] = { s: s, d: d, t: Date.now() }; return { d: d, ch: ch }; });
  if (!hit) return go().then(r => r.d);
  if (Date.now() - hit.t > 30000) go().then(r => { if (r.ch && S.page === 'blog-post' && S.params.slug === slug) silentRefresh(); }).catch(() => { /* abaikan */ });
  return Promise.resolve(hit.d);
}
function prefetchPost(slug) {
  if (!slug || S.posts[slug] || S.postIn[slug]) return;
  S.postIn[slug] = 1;
  getPost(slug).catch(() => { /* abaikan */ }).then(() => { delete S.postIn[slug]; });
}
function prefetchPosts() {
  const list = (S.boot && S.boot.blog) || [];
  list.slice(0, 3).forEach((b, i) => setTimeout(() => prefetchPost(b.slug), 1200 + i * 700));
}

/* \u2500\u2500 Data admin: tampil dari cache, perbarui di latar belakang \u2500\u2500 */
const ADM_C = {};
let ADM_W = 0;   // penghitung perubahan lokal: hasil muat-ulang yang berangkat SEBELUM perubahan lokal dibuang agar tidak menimpa data terbaru
function admKey(fn, args) { return fn + '|' + JSON.stringify(args.slice(1)); }
function acall(fn, ...args) {
  const key = admKey(fn, args), hit = ADM_C[key];
  const go = () => {
    const w0 = ADM_W;
    return call(fn, ...args).then(d => {
      if (ADM_W !== w0) return { d: ADM_C[key] ? ADM_C[key].d : d, ch: false };   // ada perubahan lokal selama menunggu: pakai cache lokal
      const s = JSON.stringify(d), ch = !ADM_C[key] || ADM_C[key].s !== s;
      ADM_C[key] = { s: s, d: d, t: Date.now() };
      return { d: d, ch: ch };
    });
  };
  if (!hit) return go().then(r => r.d);
  if (Date.now() - hit.t > 4000) go().then(r => { if (r.ch) admSilent(); }).catch(() => { /* abaikan */ });
  return Promise.resolve(hit.d);
}
function admSilent() { if (S.page && S.page.indexOf('admin') === 0) silentRefresh(); }
function bustAdm() { ADM_W++; Object.keys(ADM_C).forEach(k => delete ADM_C[k]); }
/** Ubah daftar admin yang sudah di-cache (untuk pembaruan optimistik). Mengembalikan false bila belum ada cache. */
function admPatch(sheet, mut) {
  const hit = ADM_C[admKey('adminList', [null, sheet])];
  if (!hit) return false;
  ADM_W++; mut(hit.d); hit.s = JSON.stringify(hit.d); hit.t = Date.now();
  return true;
}
function admDrop(fn, ...rest) { ADM_W++; delete ADM_C[admKey(fn, [null, ...rest])]; }
/** Simpan salinan cache sebelum pembaruan optimistik; panggil fungsi yang dikembalikan untuk membatalkan bila server menolak */
function admSnap(fn, ...rest) {
  const key = admKey(fn, [null, ...rest]), hit = ADM_C[key];
  if (!hit) return () => { /* tidak ada cache */ };
  const copy = JSON.parse(JSON.stringify(hit.d));
  return () => { ADM_W++; ADM_C[key] = { s: JSON.stringify(copy), d: copy, t: Date.now() }; };
}
/** Setelah masuk sebagai admin: isi cache semua daftar admin saat browser senggang, sehingga setiap tab admin langsung tampil */
function admPrefetch() {
  if (S.role !== 'admin' || !S.token || S.admPre) return;
  S.admPre = 1;
  const jobs = [['getAdminDashboard'], ['adminList', 'Publikasi'], ['adminList', 'Tridharma_Kegiatan'], ['adminList', 'Blog'], ['adminList', 'Produk'], ['adminList', 'Web_Saya'], ['adminList', 'Link_Unggah'], ['adminBaseUrl'], ['adminListSertifikat'], ['adminListPesanan']];
  let i = 0;
  const next = () => {
    if (i >= jobs.length || S.role !== 'admin') return;
    const j = jobs[i++];
    acall(j[0], S.token, ...j.slice(1)).catch(() => { /* abaikan */ }).then(() => setTimeout(next, 250));
  };
  setTimeout(next, 1800);
}

// \u2500\u2500 Toast, modal, konfirmasi \u2500\u2500
function toast(title, msg, type) {
  const el = document.createElement('div');
  el.className = 'toast ' + (type || '');
  el.innerHTML = `<div class="font-display font-bold text-sm">${esc(title)}</div><div class="text-sm text-soft mt-0.5">${esc(msg)}</div>`;
  $('#toastRoot').appendChild(el);
  setTimeout(() => el.remove(), 4800);
}
function modal(html, cls) {
  $('#modalRoot').innerHTML = `<div class="modal-back" onmousedown="if(event.target===this)closeModal()"><div class="modal-box ${cls || ''}">${html}</div></div>`;
  document.body.style.overflow = 'hidden';
}
function closeModal() { $('#modalRoot').innerHTML = ''; document.body.style.overflow = ''; }
function mHead(title, sub) {
  return `<div class="flex items-start justify-between gap-4 p-5 border-b border-line"><div><h3 class="font-display font-bold text-lg">${esc(title)}</h3>${sub ? `<p class="text-xs text-muted mt-0.5">${esc(sub)}</p>` : ''}</div><button class="icon-btn" onclick="closeModal()" aria-label="Tutup">${icon('close')}</button></div>`;
}
function confirmBox(msg, okLabel) {
  return new Promise(res => {
    modal(`<div class="p-6"><p class="font-display font-bold text-lg mb-2">Konfirmasi</p><p class="text-soft text-sm mb-6">${esc(msg)}</p><div class="flex justify-end gap-2"><button class="btn btn-ghost" id="cbNo">Batal</button><button class="btn btn-lime" id="cbYes">${esc(okLabel || 'Ya, lanjutkan')}</button></div></div>`);
    $('#cbNo').onclick = () => { closeModal(); res(false); };
    $('#cbYes').onclick = () => { closeModal(); res(true); };
  });
}
/** Tombol sibuk: tampilkan spinner dan nonaktifkan */
function busy(btn, on, label) {
  if (!btn) return;
  if (on) { btn.dataset.o = btn.innerHTML; btn.disabled = true; btn.innerHTML = `<span class="spinner-sm"></span> ${esc(label || 'Memproses\u2026')}`; }
  else { btn.disabled = false; if (btn.dataset.o) btn.innerHTML = btn.dataset.o; }
}

// \u2500\u2500 Berkas \u2500\u2500
function readB64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(String(r.result).split(',')[1]);
    r.onerror = () => rej(new Error('Gagal membaca berkas.'));
    r.readAsDataURL(file);
  });
}
function compressImage(file, maxPx, q) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, maxPx / Math.max(img.width, img.height));
      const w = Math.round(img.width * k), h = Math.round(img.height * k);
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const x = c.getContext('2d');
      x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', q).split(',')[1]);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('Gambar tidak dapat dibaca.')); };
    img.src = url;
  });
}
/** Siapkan berkas untuk diunggah: gambar dikompres, PDF dicek ukurannya */
async function prepFile(file, maxMb, maxPx) {
  if (/^image\//.test(file.type)) return { mime: 'image/jpeg', data: await compressImage(file, maxPx || 1600, 0.82), name: file.name };
  if (file.type === 'application/pdf') {
    if (file.size > maxMb * 1048576) throw new Error('Ukuran PDF maksimal ' + maxMb + ' MB.');
    return { mime: 'application/pdf', data: await readB64(file), name: file.name };
  }
  throw new Error('Format harus PDF, JPG, atau PNG.');
}
function b64Blob(b64, mime) {
  const bin = atob(b64), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Blob([u], { type: mime });
}
function downloadB64(name, mime, b64) {
  const url = URL.createObjectURL(b64Blob(b64, mime));
  const a = document.createElement('a');
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return url;
}
function fileViewHtml(d) {
  const url = URL.createObjectURL(b64Blob(d.data, d.mime));
  return /^image\//.test(d.mime)
    ? `<img src="${url}" alt="Berkas" class="max-w-full mx-auto rounded bg-white" style="max-height:70vh">`
    : `<iframe src="${url}" class="w-full rounded bg-white" style="height:70vh;border:0"></iframe>`;
}

// \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
// 2. TEMA, NAVIGASI & ROUTER SPA
// \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
function applyTheme() {
  document.documentElement.setAttribute('data-theme', S.theme);
  const i = $('#themeIcon');
  if (i) i.textContent = S.theme === 'dark' ? 'light_mode' : 'dark_mode';
}
function toggleTheme() {
  S.theme = S.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('ss_theme', S.theme); } catch (e) { /* abaikan */ }
  applyTheme();
}
function toggleMenu() { $('#mobileMenu').classList.toggle('hidden'); }
function closeMenu() { const m = $('#mobileMenu'); if (m) m.classList.add('hidden'); }

const NAV = [['beranda', 'Beranda'], ['pengajaran', 'Pengajaran'], ['pembicara', 'Pembicara'], ['publikasi', 'Publikasi'], ['tridharma', 'Penelitian & PKM'], ['toko', 'Buku & Toko'], ['portofolio', 'Portofolio Digital'], ['blog', 'Blog']];
const NAV_MORE = [['penghargaan', 'Sertifikasi & Penghargaan'], ['tentang', 'Tentang']];
const NAV_LAST = [['kontak', 'Kontak']];
function navKey() {
  const p = S.page || '';
  if (p === 'blog-post') return 'blog';
  return p;
}
function renderNav() {
  const on = navKey();
  const lk = n => `<a class="nav-link ${n[0] === on ? 'active' : ''}" href="javascript:void(0)" onclick="navigateTo('${n[0]}')">${n[1]}</a>`;
  const moreOn = NAV_MORE.some(n => n[0] === on);
  $('#mainNav').innerHTML = NAV.map(lk).join('') +
    `<div class="nav-more"><button type="button" class="nav-link ${moreOn ? 'active' : ''}" onclick="toggleMore(event)" aria-haspopup="true">${LANG === 'en' ? 'More' : 'Lainnya'} ${icon('expand_more')}</button>
      <div class="nav-pop" id="navPop">${NAV_MORE.map(n => `<a class="nav-pop-i ${n[0] === on ? 'active' : ''}" href="javascript:void(0)" onclick="navigateTo('${n[0]}')">${n[1]}</a>`).join('')}</div></div>` +
    NAV_LAST.map(lk).join('');
  $('#mobileNav').innerHTML = NAV.concat(NAV_MORE, NAV_LAST).map(lk).join('') +
    `<div class="flex gap-2 pt-2">${authButtons()}</div>`;
}
function toggleMore(e) { e.stopPropagation(); const p = $('#navPop'); if (p) p.classList.toggle('open'); }
document.addEventListener('click', () => { const p = $('#navPop'); if (p) p.classList.remove('open'); });
function authButtons() {
  if (!S.token) return `<button class="btn btn-lime btn-sm" onclick="navigateTo('login')">${icon('login')} Masuk</button>`;
  const main = S.role === 'admin'
    ? `<button class="btn btn-lime btn-sm" onclick="navigateTo('admin')" title="Panel Admin" aria-label="Panel Admin">${icon('dashboard')}<span class="auth-lbl">Panel Admin</span></button>`
    : `<button class="btn btn-lime btn-sm" onclick="navigateTo('buku-saya')" title="Buku Saya" aria-label="Buku Saya">${icon('auto_stories')}<span class="auth-lbl">Buku Saya</span></button>`;
  return main + `<button class="btn btn-ghost btn-sm" onclick="doLogout()" title="Keluar" aria-label="Keluar">${icon('logout')}<span class="auth-lbl">Keluar</span></button>`;
}
function renderAuth() { const s = $('#authSlot'); if (s) s.innerHTML = authButtons(); renderNav(); if (S.role === 'admin') admPrefetch(); }

function renderFooter() {
  const p = S.profil || {};
  const idx = [['Google Scholar', p.scholar_url], ['SINTA', p.sinta_url], ['Scopus', p.scopus_url], ['ORCID', p.orcid_url]].filter(x => safeUrl(x[1]));
  $('#siteFooter').innerHTML = `<div class="max-w-7xl mx-auto px-5 lg:px-12 py-10">
    <div class="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
      <div class="md:col-span-2 space-y-3">
        <div class="flex items-center gap-2.5"><img src="assets/logo.png" alt="" class="brand-logo" width="39" height="34"><span class="font-display font-extrabold text-xl brand-txt">${brandHtml()}</span></div>
        <p class="text-sm text-muted max-w-md">Ruang portofolio akademik, arsip publikasi, rekam jejak Tridharma, dan etalase karya digital ${esc(p.nama || 'dosen')}.</p>
      </div>
      <div class="space-y-2"><h4 class="font-display font-bold text-sm">Indeks Akademik</h4>
        ${idx.length ? idx.map(x => `<a class="flex items-center justify-between text-sm text-muted hover:text-accent" href="${esc(safeUrl(x[1]))}" target="_blank" rel="noopener noreferrer">${x[0]} ${icon('north_east')}</a>`).join('') : '<p class="text-sm text-muted">Tautan diatur di Panel Admin.</p>'}
      </div>
      <div class="space-y-2"><h4 class="font-display font-bold text-sm">Halaman</h4>
        <a class="block text-sm text-muted hover:text-accent cursor-pointer" onclick="navigateTo('tentang')">Tentang</a>
        <a class="block text-sm text-muted hover:text-accent cursor-pointer" onclick="navigateTo('pengajaran')">Pengajaran</a>
        <a class="block text-sm text-muted hover:text-accent cursor-pointer" onclick="navigateTo('pembicara')">Pembicara</a>
        <a class="block text-sm text-muted hover:text-accent cursor-pointer" onclick="navigateTo('penghargaan')">Sertifikasi & Penghargaan</a>
        <a class="block text-sm text-muted hover:text-accent cursor-pointer" onclick="navigateTo('portofolio')">Portofolio Digital</a>
        <a class="block text-sm text-muted hover:text-accent cursor-pointer" onclick="navigateTo('kontak')">Kontak</a>
        <a class="block text-sm text-muted hover:text-accent cursor-pointer" onclick="navigateTo('privasi')">Kebijakan Privasi</a>
        <a class="block text-sm text-muted hover:text-accent cursor-pointer" onclick="openUploadCode()">Unggah Sertifikat</a>
      </div>
    </div>
    <div class="pt-5 border-t border-line text-xs text-muted">\u00a9 ${new Date().getFullYear()} ${brandText()}. Hak cipta dilindungi.</div>
  </div>`;
}

const ROUTES = {};
const skeleton = () => `<div class="max-w-7xl mx-auto px-5 lg:px-12 py-16"><div class="flex items-center gap-3 mb-6"><div class="spinner" style="border-color:var(--border);border-top-color:#BEF500"></div><span class="text-muted text-sm">Memuat halaman\u2026</span></div><div class="space-y-4"><div class="skel h-10 w-1/3"></div><div class="skel h-5 w-2/3"></div><div class="skel h-64"></div></div></div>`;
const errorBox = m => `<div class="max-w-xl mx-auto px-5 py-24 text-center"><div class="text-5xl mb-3 text-accent">${icon('error')}</div><h2 class="font-display font-bold text-xl mb-2">Halaman tidak dapat dimuat</h2><p class="text-muted text-sm mb-6">${esc(m)}</p><button class="btn btn-lime" onclick="navigateTo('beranda')">Kembali ke Beranda</button></div>`;
const wrap = inner => `<div class="max-w-7xl mx-auto px-5 lg:px-12">${inner}</div>`;
const kicker = t => `<span class="font-display font-bold text-[11px] uppercase tracking-[0.12em] text-accent">${esc(t)}</span>`;
function head(k, t, d, right) {
  return `<div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"><div>${kicker(k)}<h2 class="font-display font-bold text-h1-m md:text-h1 mt-1">${esc(t)}</h2></div>${d ? `<p class="text-soft text-sm max-w-md">${esc(d)}</p>` : ''}${right || ''}</div>`;
}
const empty = (t, d) => `<div class="card p-10 text-center"><div class="text-4xl text-muted mb-2">${icon('inbox')}</div><p class="font-display font-bold">${esc(t)}</p>${d ? `<p class="text-sm text-muted mt-1">${esc(d)}</p>` : ''}</div>`;

/** SATU-SATUNYA cara berpindah halaman. URL tidak pernah berubah. */
async function navigateTo(page, params, opts) {
  params = params || {};
  if (!ROUTES[page]) {
    const c0 = $('#app-container');
    c0.innerHTML = errorBox('Bagian "' + page + '" belum termuat. Blok skrip termuat: ' + (window.__B || '-') + ' (seharusnya 1,2,3,4,5,6,8,7,). Galat: ' + (window.__lastErr || 'tidak ada') + '. Muat ulang dengan Ctrl+Shift+R; jika tetap, kirim pesan ini ke pengembang.');
    return;
  }
  if (page.indexOf('admin') === 0 && S.role !== 'admin') { toast('Khusus admin', 'Masuk sebagai admin untuk membuka panel.', 'warn'); return navigateTo('login', { next: page }); }
  if (['buku-saya', 'pesanan', 'baca'].indexOf(page) >= 0 && !S.token) return navigateTo('login', { next: page, nextParams: params });
  const silent = !!(opts && opts.silent);
  if (!silent) {
    if (S.onLeave) { try { S.onLeave(); } catch (e) { /* abaikan */ } S.onLeave = null; }
    closeMenu(); closeModal();
  }
  const rid = ++S.rid;
  S.page = page; S.params = params;
  renderNav();
  const c = $('#app-container');
  /* Halaman lama tetap tampil; spinner baru muncul bila data belum siap dalam 140 ms (halaman ber-cache tidak pernah menampilkannya) */
  let skT = null;
  if (!silent) {
    skT = setTimeout(() => { if (rid === S.rid) c.innerHTML = skeleton(); }, 140);
    try { window.scrollTo(0, 0); } catch (e) { /* abaikan */ }
  }
  try {
    const r = await ROUTES[page](params);
    clearTimeout(skT);
    if (rid !== S.rid) return;
    c.innerHTML = typeof r === 'string' ? r : r.html;
    if (r && r.after) r.after();
    // ovfCheck();  (bilah diagnostik dimatikan)
    if (!(r && r.title)) document.title = brandText();
    else document.title = t(r.title) + ' \u2014 ' + brandText();
  } catch (e) {
    clearTimeout(skT);
    if (rid !== S.rid) return;
    c.innerHTML = errorBox(e.message);
  }
}
/* Khusus admin: bila halaman melebar melewati layar, tampilkan angka dan elemen penyebabnya (ketuk untuk menutup). */
function ovfCheck() {
  if (S.role !== 'admin') return;
  setTimeout(() => {
    try {
      const de = document.documentElement, vw = de.clientWidth;
      const vv = window.visualViewport ? Math.round(window.visualViewport.width) : vw;
      const bad = [];
      document.querySelectorAll('#app-container *, .site-header *, footer *').forEach(e => {
        const r = e.getBoundingClientRect();
        if (r.width && r.right > vw + 1 && getComputedStyle(e).position !== 'fixed') bad.push(e.tagName + '.' + String(e.className).split(' ').slice(0, 3).join('.') + ' kanan=' + Math.round(r.right));
      });
      const luar = Math.round(window.innerWidth) - vv;
      let old = document.getElementById('ovfBar'); if (old) old.remove();
      if (!(bad.length || de.scrollWidth > vw + 1 || luar > 2)) return;
      const b = document.createElement('div');
      b.id = 'ovfBar';
      b.setAttribute('style', 'position:fixed;left:8px;right:8px;bottom:8px;z-index:400;background:#7f1d1d;color:#fff;font:12px/1.4 sans-serif;padding:8px 10px;border-radius:8px;word-break:break-all');
      b.textContent = 'Cek lebar layar - isi halaman: ' + de.scrollWidth + ', lebar layar: ' + vw + ', tampak: ' + vv + '. ' + (bad.length ? 'Elemen: ' + bad.slice(0, 3).join(' ; ') : 'Tidak ada elemen situs yang melebar.') + ' (ketuk untuk tutup)';
      b.onclick = () => b.remove();
      document.body.appendChild(b);
    } catch (e) { /* abaikan */ }
  }, 900);
}
async function doLogout() {
  try { await call('logout', S.token); } catch (e) { /* abaikan */ }
  clearSess();
  toast('Sampai jumpa', 'Anda sudah keluar.', 'ok');
  navigateTo('beranda');
}

// \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
// 3. KOMPONEN PUBLIK
// \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
function pubRow(p) {
  const link = safeUrl(p.doi_atau_url);
  return `<article class="row-item row-c grid grid-cols-1 lg:grid-cols-12 gap-x-4 gap-y-1.5 items-center">
    <div class="lg:col-span-2 flex lg:flex-col items-center lg:items-start gap-1.5">
      ${p.indeksasi ? `<span class="tag tag-s">${esc(p.indeksasi)}</span>` : `<span class="tag tag-mute tag-s">${esc(p.jenis || 'Publikasi')}</span>`}
      <span class="text-xs text-muted font-medium">${p.tahun || ''}</span>
    </div>
    <div class="lg:col-span-9 space-y-0.5">
      <h3 class="pub-t">${link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer" class="hover:text-accent">${esc(p.judul)}</a>` : esc(p.judul)}</h3>
      ${p.penulis ? `<p class="text-[0.8125rem] text-muted">${esc(p.penulis)}</p>` : ''}
      ${p.nama_venue ? `<p class="text-xs text-muted italic">${esc(p.nama_venue)}${p.sitasi ? ' \u00b7 ' + p.sitasi + ' sitasi' : ''}</p>` : (p.sitasi ? `<p class="text-xs text-muted">${p.sitasi} sitasi</p>` : '')}
    </div>
    <div class="lg:col-span-1 flex lg:justify-end items-center">
      ${link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer" class="icon-btn icon-btn-s" title="Buka tautan" aria-label="Buka tautan">${icon('open_in_new')}</a>` : ''}
    </div></article>`;
}
function triRow(t) {
  const link = safeUrl(t.link), bukti = safeUrl(t.bukti_url);
  return `<article class="row-item grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
    <div class="lg:col-span-2 flex lg:flex-col items-center lg:items-start gap-2"><span class="tag tag-mute">${esc(t.kategori)}</span><span class="text-sm text-muted font-semibold">${t.tahun || ''}</span></div>
    <div class="lg:col-span-7 space-y-1"><h3 class="font-display font-semibold text-base">${link ? `<a href="${esc(link)}" target="_blank" rel="noopener noreferrer" class="hover:text-accent">${esc(t.judul)}</a>` : esc(t.judul)}</h3>
      ${t.peran ? `<p class="text-sm text-muted">${esc(t.peran)}</p>` : ''}${t.penyelenggara_atau_pendana ? `<p class="text-xs text-muted">${esc(t.penyelenggara_atau_pendana)}</p>` : ''}</div>
    <div class="lg:col-span-3 flex lg:justify-end items-center gap-2 flex-wrap">
      ${t.sertifikat && t.sertifikat.length ? `<button class="btn btn-ghost btn-sm" onclick='showCert(${JSON.stringify(t.sertifikat)},0)'>${icon('workspace_premium')} Sertifikat</button>` : ''}
      ${bukti ? `<a class="icon-btn" href="${esc(bukti)}" target="_blank" rel="noopener noreferrer" title="Buka bukti">${icon('open_in_new')}</a>` : ''}
    </div></article>`;
}
async function showCert(ids, i) {
  modal(`${mHead('Sertifikat', ids.length > 1 ? `Berkas ${i + 1} dari ${ids.length}` : '')}<div class="p-5 text-center" id="certBody"><div class="spinner mx-auto"></div></div>`, 'wide');
  try {
    const d = await call('getPublicCert', ids[i]);
    $('#certBody').innerHTML = fileViewHtml(d) +
      (ids.length > 1 ? `<div class="flex justify-between mt-3"><button class="btn btn-ghost btn-sm" ${i === 0 ? 'disabled' : ''} onclick='showCert(${JSON.stringify(ids)},${i - 1})'>Sebelumnya</button><button class="btn btn-ghost btn-sm" ${i === ids.length - 1 ? 'disabled' : ''} onclick='showCert(${JSON.stringify(ids)},${i + 1})'>Berikutnya</button></div>` : '');
  } catch (e) { $('#certBody').innerHTML = `<p class="text-sm text-muted">${esc(e.message)}</p>`; }
}
function produkCard(p) {
  const gratis = p.harga <= 0;
  const cover = p.sampul_file_id
    ? `<img src="${imgUrl(p.sampul_file_id, 500)}" alt="Sampul ${esc(p.judul)}" class="w-full h-full object-cover" loading="lazy" referrerpolicy="no-referrer">`
    : `<div class="w-full h-full p-3 flex flex-col justify-between bg-gradient-to-br from-card2 to-card"><span class="tag tag-s self-start">${esc(p.jenis || 'Karya')}</span><h4 class="font-display font-bold text-sm leading-snug">${esc(p.judul)}</h4></div>`;
  return `<div class="card card-hover overflow-hidden flex flex-col">
    <div class="aspect-[3/4] border-b border-line overflow-hidden cursor-pointer" onclick="detailProduk('${p.id}')">${cover}</div>
    <div class="p-3 flex-1 flex flex-col gap-1.5">
      <div class="flex items-center gap-1.5 flex-wrap"><span class="tag tag-mute tag-s">${esc(p.jenis || 'Karya')}</span>${gratis ? '<span class="tag tag-ok tag-s">Gratis</span>' : ''}</div>
      <h3 class="font-display font-semibold text-[0.8125rem] leading-snug line-clamp-2 cursor-pointer hover:text-accent" onclick="detailProduk('${p.id}')">${esc(p.judul)}</h3>
      <div class="mt-auto pt-2 flex items-center justify-between gap-2"><span class="font-display font-bold text-sm ${gratis ? 'text-accent' : ''}">${gratis ? 'Gratis' : fmtRp(p.harga)}</span>
      <button class="btn btn-lime btn-sm" onclick="beli('${p.id}')" aria-label="${gratis ? 'Akses' : 'Beli'} ${esc(p.judul)}">${gratis ? 'Akses' : 'Beli'}</button></div>
    </div></div>`;
}
async function detailProduk(id) {
  const list = await pub('getProduk');
  const p = list.find(x => x.id === id);
  if (!p) return;
  modal(`${mHead(p.judul, p.jenis)}<div class="p-5 space-y-4">${p.sampul_file_id ? `<img src="${imgUrl(p.sampul_file_id, 700)}" class="w-40 rounded border border-line" alt="Sampul" referrerpolicy="no-referrer">` : ''}
    <p class="text-soft text-sm whitespace-pre-line">${esc(p.deskripsi || '')}</p>
    ${p.tag ? `<div class="flex flex-wrap gap-1.5">${p.tag.split(',').map(t => `<span class="tag tag-mute">${esc(t.trim())}</span>`).join('')}</div>` : ''}
    <div class="flex items-center justify-between pt-2"><span class="font-display font-extrabold text-xl">${p.harga > 0 ? fmtRp(p.harga) : 'Gratis'}</span><button class="btn btn-lime" onclick="beli('${p.id}')">${icon('shopping_bag')} ${p.harga > 0 ? 'Dapatkan' : 'Akses Gratis'}</button></div>
    <p class="help">${icon('verified_user')} Buku dibaca langsung di web dengan tanda air; tidak tersedia unduhan.</p></div>`);
}
async function beli(id) {
  const list = await pub('getProduk');
  const p = list.find(x => x.id === id);
  if (!p) return;
  if (!S.token) { closeModal(); toast('Masuk dulu', 'Masuk dengan email untuk melanjutkan.', 'warn'); return navigateTo('login', { next: 'toko', buy: id }); }
  modal(`${mHead('Pesan: ' + p.judul, p.harga > 0 ? 'Harga ' + fmtRp(p.harga) + ' (ditambah kode unik saat bayar)' : 'Gratis')}
    <form class="p-5 space-y-4" id="buyForm"><div><label class="lbl">Nama pembeli</label><input class="fld" id="buyNama" required maxlength="80" placeholder="Nama lengkap"></div>
    <p class="help">Akses dikirim ke email ${esc(S.email)}.</p>
    <div class="flex justify-end gap-2"><button type="button" class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-lime" type="submit">Lanjut</button></div></form>`);
  $('#buyForm').onsubmit = async ev => {
    ev.preventDefault();
    const b = $('#buyForm button[type=submit]');
    busy(b, true);
    try {
      const o = await call('createOrder', S.token, id, $('#buyNama').value);
      closeModal();
      if (o.status === 'Lunas') { toast('Akses aktif', 'Produk ditambahkan ke Buku Saya.', 'ok'); navigateTo('buku-saya'); }
      else navigateTo('pesanan', { id: o.id });
    } catch (e) { busy(b, false); toast('Gagal', e.message, 'bad'); }
  };
}
function blogCard(b) {
  return `<article class="card card-hover overflow-hidden flex flex-col cursor-pointer" onpointerenter="prefetchPost('${esc(b.slug)}')" ontouchstart="prefetchPost('${esc(b.slug)}')" onclick="navigateTo('blog-post',{slug:'${esc(b.slug)}'})">
    ${b.gambar_sampul ? `<img src="${imgUrl(b.gambar_sampul, 800)}" alt="${esc(b.alt_gambar || b.judul)}" class="w-full h-40 object-cover" loading="lazy" referrerpolicy="no-referrer">` : ''}
    <div class="p-5 flex-1 flex flex-col gap-3">
      <div class="flex justify-between text-xs text-muted"><span class="text-accent font-display font-bold uppercase">${esc((b.tag || '').split(',')[0] || 'Tulisan')}</span><span>${fmtTgl(b.tanggal_terbit)} \u2022 ${b.menit} mnt baca</span></div>
      <h3 class="font-display font-bold text-lg leading-snug hover:text-accent"><a href="blog/${esc(b.slug)}/" onclick="event.preventDefault()">${esc(b.judul)}</a></h3>
      <p class="text-sm text-muted line-clamp-3">${esc(b.ringkasan || '')}</p>
    </div></article>`;
}
const PLAY_SVG = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M5 3.5v17a1 1 0 0 0 1.5.86l14-8.5a1 1 0 0 0 0-1.72l-14-8.5A1 1 0 0 0 5 3.5z"/></svg>';
/** Kartu Portofolio Digital: situs web, aplikasi Android (Google Play), atau karya lain */
function karyaCard(w) {
  const u = safeUrl(w.url), pu = safeUrl(w.play_url), jenis = w.jenis || 'Web', android = jenis === 'Android';
  const desk = L(w, 'deskripsi');
  const tags = String(w.tag || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 4);
  const cover = w.sampul_file_id
    ? `<img src="${imgUrl(w.sampul_file_id, 300)}" alt="" class="kr-ico" loading="lazy" referrerpolicy="no-referrer">`
    : `<div class="kr-ico kr-ph">${icon(esc(w.ikon || (android ? 'android' : 'language')))}</div>`;
  const acts = [];
  if (pu) acts.push(`<a class="btn btn-lime w-full justify-center" href="${esc(pu)}" target="_blank" rel="noopener noreferrer">${PLAY_SVG} Google Play</a>`);
  if (u) acts.push(`<a class="btn ${pu ? 'btn-ghost' : 'btn-ghost'} w-full justify-center" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${pu ? 'Situs web' : 'Buka'} ${icon('north_east')}</a>`);
  if (!acts.length) acts.push(`<span class="btn btn-ghost w-full justify-center" style="opacity:.55;cursor:default">Segera hadir</span>`);
  return `<article class="card card-hover p-5 flex flex-col justify-between gap-4">
    <div class="space-y-3">
      <div class="flex items-start justify-between gap-3">${cover}<div class="flex flex-col items-end gap-1"><span class="tag tag-mute tag-s">${esc(jenis)}</span>${w.tahun ? `<span class="text-xs text-muted font-semibold">${w.tahun}</span>` : ''}</div></div>
      <h3 class="font-display font-bold text-lg leading-snug">${esc(w.nama)}</h3>
      ${desk ? `<p class="text-sm text-muted">${esc(desk)}</p>` : ''}
      ${tags.length ? `<div class="flex flex-wrap gap-1.5">${tags.map(x => `<span class="tag tag-mute tag-s">${esc(x)}</span>`).join('')}</div>` : ''}
    </div>
    <div class="flex flex-col gap-2">${acts.join('')}</div></article>`;
}
