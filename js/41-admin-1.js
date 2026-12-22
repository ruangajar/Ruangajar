window.__B=(window.__B||'')+'4,';

// ════════════════════════════════════════════════════════
// 7. PANEL ADMIN
// ════════════════════════════════════════════════════════
const ADM = [['admin', 'Ringkasan', 'dashboard'], ['admin-moderasi', 'Moderasi', 'verified'], ['admin-pesan', 'Pesan', 'inbox'], ['admin-link', 'Link Unggah', 'link'], ['admin-tridharma', 'Tridharma', 'school'], ['admin-publikasi', 'Publikasi', 'menu_book'], ['admin-pengajaran', 'Pengajaran', 'cast_for_education'], ['admin-topik', 'Topik Pembicara', 'record_voice_over'], ['admin-penghargaan', 'Penghargaan', 'workspace_premium'], ['admin-galeri', 'Galeri', 'photo_library'], ['admin-produk', 'Produk', 'storefront'], ['admin-pesanan', 'Pesanan', 'receipt_long'], ['admin-blog', 'Blog', 'edit_note'], ['admin-websaya', 'Portofolio Digital', 'devices'], ['admin-laporan', 'Laporan', 'bar_chart'], ['admin-cv', 'CV', 'badge'], ['admin-profil', 'Profil & Pengaturan', 'settings'], ['admin-akun', 'Akun Admin', 'manage_accounts']];
function adminShell(active, title, inner, actions) {
  return `<section class="py-8">${wrap(`<div class="admin-nav mb-5">${ADM.map(a => `<button class="chip ${a[0] === active ? 'on' : ''}" onclick="navigateTo('${a[0]}')">${icon(a[2])} ${a[1]}</button>`).join('')}</div>
    <div class="flex items-center justify-between gap-3 mb-6 flex-wrap"><h1 class="font-display font-extrabold text-h1-m">${esc(title)}</h1><div class="flex gap-2 flex-wrap">${actions || ''}</div></div>${inner}`)}</section>`;
}
function copyText(t) {
  const done = () => toast('Disalin', 'Tautan disalin ke papan klip.', 'ok');
  const fb = () => { const x = document.createElement('textarea'); x.value = t; document.body.appendChild(x); x.select(); try { document.execCommand('copy'); done(); } catch (e) { toast('Salin manual', t, 'warn'); } x.remove(); };
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fb); else fb();
}
async function previewAdminFile(id) {
  modal(`${mHead('Pratinjau berkas')}<div class="p-5 text-center" id="pvBody"><div class="spinner mx-auto"></div></div>`, 'wide');
  try { const d = await call('adminGetFile', S.token, id); $('#pvBody').innerHTML = fileViewHtml(d); }
  catch (e) { $('#pvBody').innerHTML = `<p class="text-sm text-muted">${esc(e.message)}</p>`; }
}

// ── Ringkasan ──
ROUTES.admin = async () => {
  const d = await acall('getAdminDashboard', S.token);
  const cards = [
    ['Sertifikat menunggu', d.sertMenunggu, 'verified', "navigateTo('admin-moderasi')", d.sertMenunggu > 0],
    ['Bukti bayar menunggu', d.pesananMenunggu, 'receipt_long', "navigateTo('admin-pesanan')", d.pesananMenunggu > 0],
    ['Pendapatan (lunas)', fmtRp(d.pendapatan), 'payments', "navigateTo('admin-laporan')", false],
    ['Publikasi', d.publikasi, 'menu_book', "navigateTo('admin-publikasi')", false],
    ['Kegiatan Tridharma', d.kegiatan, 'school', "navigateTo('admin-tridharma')", false],
    ['Blog terbit / draf', d.blogTerbit + ' / ' + d.blogDraf, 'edit_note', "navigateTo('admin-blog')", false],
    ['Pesan baru', d.pesanBaru || 0, 'inbox', "navigateTo('admin-pesan')", (d.pesanBaru || 0) > 0],
    ['Materi ajar', d.pengajaran || 0, 'cast_for_education', "navigateTo('admin-pengajaran')", false],
    ['Galeri / Penghargaan', (d.galeri || 0) + ' / ' + (d.penghargaan || 0), 'photo_library', "navigateTo('admin-galeri')", false]
  ];
  return {
    title: 'Panel Admin',
    html: adminShell('admin', 'Ringkasan', `<div class="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">${cards.map(c => `<div class="card card-hover stat cursor-pointer" onclick="${c[3]}"><div class="flex items-center justify-between mb-3"><span class="lbl" style="margin:0">${c[0]}</span><span class="${c[4] ? 'text-accent' : 'text-muted'}">${icon(c[2])}</span></div><div class="v ${c[4] ? 'text-accent' : ''}">${c[1]}</div></div>`).join('')}</div>
      <div class="rounded-lg p-6 bg-lime text-on-lime"><h3 class="font-display font-bold mb-3">${icon('lightbulb')} Catatan hari ini</h3><ul class="space-y-1.5 text-sm list-disc ml-5">${d.insight.map(i => `<li>${esc(i)}</li>`).join('')}</ul></div>`)
  };
};

// ── Generic CRUD ──
const KAT = ['Penelitian', 'Pengabdian', 'Pelatihan', 'Penjurian', 'Narasumber-Seminar'];
const CRUD = {
  Publikasi: {
    nav: 'admin-publikasi', title: 'Publikasi', cols: [['tahun', 'Tahun'], ['judul', 'Judul'], ['jenis', 'Jenis'], ['indeksasi', 'Indeks'], ['sitasi', 'Sitasi'], ['status_tampil', 'Tampil', 'bool']],
    fields: [{ k: 'judul', l: 'Judul', req: 1 }, { k: 'penulis', l: 'Penulis (pisahkan koma)' }, { k: 'jenis', l: 'Jenis', t: 'select', o: ['Jurnal', 'Prosiding', 'Buku', 'HKI', 'Lainnya'] }, { k: 'nama_venue', l: 'Nama jurnal / konferensi' }, { k: 'tahun', l: 'Tahun', t: 'number', req: 1 }, { k: 'doi_atau_url', l: 'DOI / URL' }, { k: 'indeksasi', l: 'Indeksasi (mis. Scopus Q2, SINTA 2)' }, { k: 'sitasi', l: 'Jumlah sitasi', t: 'number' }, { k: 'status_tampil', l: 'Tampilkan di web', t: 'bool' }],
    extra: `<button class="btn btn-ghost" onclick="openImport()">${icon('cloud_download')} Impor Scholar / SINTA / CSV</button>`
  },
  Tridharma_Kegiatan: {
    nav: 'admin-tridharma', title: 'Tridharma & Kegiatan', cols: [['tahun', 'Tahun'], ['kategori', 'Kategori'], ['judul', 'Judul'], ['peran', 'Peran'], ['status_tampil', 'Tampil', 'bool']],
    fields: [{ k: 'kategori', l: 'Kategori', t: 'select', o: KAT }, { k: 'judul', l: 'Judul / nama kegiatan', req: 1 }, { k: 'tahun', l: 'Tahun', t: 'number', req: 1 }, { k: 'peran', l: 'Peran (mis. Ketua, Juri, Narasumber)' }, { k: 'penyelenggara_atau_pendana', l: 'Penyelenggara / pendana' }, { k: 'link', l: 'Link kegiatan' }, { k: 'bukti_url', l: 'Link bukti (opsional)' }, { k: 'status_tampil', l: 'Tampilkan di web', t: 'bool' }]
  },
  Produk: {
    nav: 'admin-produk', title: 'Produk (Toko Karya)', cols: [['urutan', '#'], ['judul', 'Judul'], ['jenis', 'Jenis'], ['harga', 'Harga', 'rp'], ['status_aktif', 'Aktif', 'bool']],
    fields: [{ k: 'judul', l: 'Judul', req: 1 }, { k: 'jenis', l: 'Jenis', t: 'select', o: ['Buku', 'Modul', 'Template', 'Karya lain'] }, { k: 'deskripsi', l: 'Deskripsi', t: 'textarea' }, { k: 'harga', l: 'Harga (Rp) — isi 0 untuk gratis', t: 'number' }, { k: 'sampul_file_id', l: 'Sampul', t: 'image' }, { k: 'file_produk_id', l: 'File ID PDF di Google Drive', help: 'Taruh PDF di folder "produk-privat" (Drive), buka Bagikan → salin ID dari tautan (bagian antara /d/ dan /view). Jangan dibagikan publik.' }, { k: 'tag', l: 'Tag (pisahkan koma)' }, { k: 'urutan', l: 'Urutan tampil', t: 'number' }, { k: 'status_aktif', l: 'Aktif di toko', t: 'bool' }],
    rowAct: id => `<button class="btn btn-ghost btn-sm" onclick="navigateTo('baca',{id:'${id}'})">${icon('auto_stories')}</button>`
  },
  Blog: {
    nav: 'admin-blog', title: 'Blog', extra: `<button class="btn btn-ghost" onclick="syncBlogSeo(this)" title="Buat ulang halaman artikel, sitemap, dan robots.txt di situs">${icon('travel_explore')} Sinkron ke Google</button> `, cols: [['tanggal_terbit', 'Terbit', 'tgl'], ['judul', 'Judul'], ['tag', 'Tag'], ['status', 'Status', 'st']],
    fields: [{ k: 'judul', l: 'Judul tulisan', req: 1 }, { k: 'ringkasan', l: 'Ringkasan / meta description (±150 karakter)', t: 'textarea', help: 'Dipakai sebagai deskripsi di mesin pencari dan kartu blog.' }, { k: 'gambar_sampul', l: 'Gambar sampul', t: 'image', folder: 'blog' }, { k: 'alt_gambar', l: 'Teks alternatif gambar (SEO & aksesibilitas)' }, { k: 'tag', l: 'Tag (pisahkan koma)' }, { k: 'meta_title', l: 'Judul SEO (opsional, ±60 karakter)' }, { k: 'status', l: 'Status', t: 'select', o: ['Draf', 'Terbit'] }, { k: 'isi_html', l: 'Isi tulisan', t: 'html' }]
  },
  Web_Saya: {
    nav: 'admin-websaya', title: 'Portofolio Digital (web & aplikasi Android)', cols: [['urutan', '#'], ['nama', 'Nama'], ['jenis', 'Jenis'], ['tahun', 'Tahun'], ['aktif', 'Aktif', 'bool']],
    fields: [{ k: 'nama', l: 'Nama karya', req: 1 }, { k: 'jenis', l: 'Jenis', t: 'select', o: ['Web', 'Android', 'Lainnya'] },
      { k: 'deskripsi', l: 'Deskripsi singkat (Indonesia)', t: 'textarea' }, { k: 'deskripsi_en', l: 'Short description (English)', t: 'textarea', help: 'Tampil saat pengunjung memilih bahasa Inggris. Kosong = memakai deskripsi Indonesia.' },
      { k: 'play_url', l: 'Link Google Play (untuk aplikasi Android)', help: 'Salin dari halaman aplikasi di Play Store, mis. https://play.google.com/store/apps/details?id=nama.paket.app' },
      { k: 'url', l: 'URL situs / demo (https://…)', help: 'Untuk aplikasi web. Aplikasi Android boleh mengisi keduanya (tombol Google Play + Situs web).' },
      { k: 'sampul_file_id', l: 'Ikon / gambar karya', t: 'image', help: 'Gambar persegi (ikon aplikasi atau tangkapan layar). Kosong = memakai ikon di bawah.' },
      { k: 'ikon', l: 'Ikon cadangan (nama Material Symbols, mis. school, hub, fact_check)' }, { k: 'tag', l: 'Teknologi / kata kunci (pisahkan koma)' },
      { k: 'tahun', l: 'Tahun', t: 'number' }, { k: 'urutan', l: 'Urutan', t: 'number' }, { k: 'aktif', l: 'Tampilkan', t: 'bool' }]
  }
};
const CRUDROWS = {};

function fieldHtml(f, v) {
  v = v == null ? '' : v;
  const n = `name="${f.k}"`;
  const lbl = `<label class="lbl">${esc(f.l)}${f.req ? ' *' : ''}</label>`;
  const help = f.help ? `<p class="help">${esc(f.help)}</p>` : '';
  if (f.t === 'bool') return `<label class="flex items-center gap-2 text-sm cursor-pointer"><input type="checkbox" ${n} ${(v === 'ya' || v === true || v === 'TRUE') ? 'checked' : ''} style="accent-color:#BEF500;width:18px;height:18px"> ${esc(f.l)}</label>`;
  if (f.t === 'select') return `<div>${lbl}<select class="fld" ${n}>${f.o.map(o => `<option ${String(v) === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>${help}</div>`;
  if (f.t === 'textarea') return `<div>${lbl}<textarea class="fld" ${n} rows="${f.rows || 3}">${esc(v)}</textarea>${help}</div>`;
  if (f.t === 'number') return `<div>${lbl}<input class="fld" type="number" ${n} value="${esc(v)}" step="any">${help}</div>`;
  if (f.t === 'image') return `<div>${lbl}<input type="hidden" ${n} value="${esc(v)}"><div class="flex items-center gap-3"><img class="w-16 h-16 object-cover rounded border border-line bg-card2" data-prev="${f.k}" ${v ? `src="${imgUrl(v, 200)}"` : 'style="visibility:hidden"'} alt="" referrerpolicy="no-referrer"><label class="btn btn-ghost btn-sm cursor-pointer">${icon('upload')} Pilih gambar<input type="file" accept="image/*" class="hp" data-up="${f.k}" data-folder="${f.folder || 'cover'}"></label></div>${help}</div>`;
  if (f.t === 'html') return edField(f, v, lbl, n);
  return `<div>${lbl}<input class="fld" ${n} value="${esc(v)}">${help}</div>`;
}
// ───────── Editor tulisan: mode Visual + mode HTML ─────────
const ED = {};
function edStyle() {
  if (document.getElementById('edStyle')) return;
  const st = document.createElement('style'); st.id = 'edStyle';
  st.textContent = '.ed-tabs{display:flex;gap:6px;margin-bottom:8px}' +
    '.ed-vis{border:1px solid var(--border);border-radius:8px;min-height:340px;max-height:62vh;overflow:auto;padding:1rem 1.25rem;background:var(--field);color:var(--soft);outline:none}' +
    '.ed-vis:focus{border-color:#BEF500;box-shadow:0 0 0 2px rgba(190,245,0,.25)}' +
    '.ed-vis:empty::before{content:attr(data-ph);color:var(--muted)}' +
    '.ed-vis img{cursor:pointer;max-width:100%}' +
    '.ed-vis img.ed-sel{outline:3px solid #BEF500;outline-offset:2px}' +
    '.ed-note{display:none;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 8px;padding:8px 10px;border:1px solid var(--border);border-radius:8px;background:var(--card2)}' +
    '.ed-note.on{display:flex}.ed-note .fld{flex:1;min-width:200px;padding:.45rem .6rem}.ed-note label{font-size:.75rem;font-weight:700;color:var(--muted)}';
  document.head.appendChild(st);
}
const ED_TOOLS = [['h2', 'H2'], ['h3', 'H3'], ['p', 'Paragraf'], ['b', 'Tebal'], ['i', 'Miring'], ['ul', 'Daftar'], ['ol', 'Daftar angka'], ['q', 'Kutipan'], ['a', 'Tautan'], ['img', 'Gambar']];
function edField(f, v, lbl, n) {
  edStyle();
  const k = f.k;
  return `<div class="ed" id="ed_${k}" data-k="${k}">${lbl}
    <div class="ed-tabs"><button type="button" class="chip on" data-m="v" onclick="edMode('${k}','v')">Visual</button><button type="button" class="chip" data-m="h" onclick="edMode('${k}','h')">HTML</button></div>
    <div class="flex flex-wrap gap-1.5 mb-2">${ED_TOOLS.map(t => `<button type="button" class="chip" onmousedown="event.preventDefault()" onclick="edCmd('${k}','${t[0]}')">${t[1]}</button>`).join('')}</div>
    <div class="ed-note" id="ednote_${k}"></div>
    <div class="prose ed-vis" id="vis_${k}" contenteditable="true" spellcheck="true" data-ph="Mulai menulis di sini. Klik di tempat gambar ingin diletakkan, lalu klik tombol Gambar."></div>
    <textarea class="fld" ${n} id="ta_${k}" rows="18" style="display:none;font-family:monospace;font-size:.82rem">${esc(v)}</textarea>
    <p class="help">Mode Visual: tampilannya seperti di blog. Klik di tempat gambar ingin diletakkan, lalu klik <b>Gambar</b>. Anda juga bisa menempel teks dari dokumen atau menyeret gambar ke dalam tulisan. Mode HTML untuk mengedit kode.</p></div>`;
}
/** Bersihkan HTML: hanya tag aman yang dipertahankan (dipakai saat tempel, ganti mode, dan simpan) */
function edClean(html) {
  const doc = new DOMParser().parseFromString('<body>' + html + '</body>', 'text/html');
  const mk = (t, kids) => { const e = doc.createElement(t); kids.forEach(c => e.appendChild(c)); return e; };
  const KEEP = { h2: 1, h3: 1, h4: 1, p: 1, b: 1, strong: 1, i: 1, em: 1, u: 1, ul: 1, ol: 1, li: 1, a: 1, blockquote: 1, br: 1, code: 1, pre: 1, hr: 1 };
  const BLK = /^(P|H1|H2|H3|H4|UL|OL|LI|BLOCKQUOTE|PRE|DIV|TABLE|SECTION|ARTICLE|HR)$/;
  function conv(n) {
    if (n.nodeType === 3) return [doc.createTextNode(n.nodeValue)];
    if (n.nodeType !== 1) return [];
    const t = n.tagName.toLowerCase();
    if (/^(script|style|iframe|object|embed|meta|link|noscript|svg|canvas|form|input|button|select|textarea|head|title)$/.test(t)) return [];
    if (t === 'img') {
      const s = n.getAttribute('src') || '';
      if (!/^https?:\/\//i.test(s)) return [];
      const im = doc.createElement('img'); im.setAttribute('src', s); im.setAttribute('alt', n.getAttribute('alt') || ''); return [im];
    }
    let kids = [];
    n.childNodes.forEach(c => { kids = kids.concat(conv(c)); });
    const st = n.getAttribute('style') || '';
    if (t === 'span' || t === 'font') {
      let w = kids;
      if (/font-weight:\s*(bold|[6-9]00)/i.test(st)) w = [mk('b', w)];
      if (/font-style:\s*italic/i.test(st)) w = [mk('i', w)];
      return w;
    }
    if ((t === 'b' || t === 'strong') && /font-weight:\s*(normal|400)/i.test(st)) return kids;
    if (t === 'h1') return [mk('h2', kids)];
    if (t === 'div' || t === 'section' || t === 'article') return kids.some(c => c.nodeType === 1 && BLK.test(c.tagName)) ? kids : [mk('p', kids)];
    if (t === 'li' && kids.length === 1 && kids[0].nodeType === 1 && kids[0].tagName === 'P') kids = Array.from(kids[0].childNodes);
    if (t === 'a') {
      const h = n.getAttribute('href') || '';
      if (!/^(https?:|mailto:)/i.test(h)) return kids;
      const a = mk('a', kids); a.setAttribute('href', h); return [a];
    }
    if (KEEP[t]) return [mk(t, kids)];
    return kids;
  }
  let nodes = [];
  doc.body.childNodes.forEach(c => { nodes = nodes.concat(conv(c)); });
  const out = doc.createElement('div'); let cur = null;
  nodes.forEach(n => {
    if (n.nodeType === 1 && /^(P|H2|H3|H4|UL|OL|BLOCKQUOTE|PRE|HR)$/.test(n.tagName)) { cur = null; out.appendChild(n); }
    else if (n.nodeType === 3 && !n.nodeValue.trim() && !cur) { /* spasi antar blok */ }
    else { if (!cur) { cur = doc.createElement('p'); out.appendChild(cur); } cur.appendChild(n); }
  });
  Array.from(out.children).forEach(e => {
    if (e.tagName === 'P' && !e.querySelector('img') && !e.textContent.replace(/ /g, ' ').trim()) e.remove();
  });
  return Array.from(out.children).map(e => e.outerHTML).join('\n');
}
function edFlush(k) {
  const st = ED[k]; if (!st || st.mode !== 'v') return;
  const vis = $('#vis_' + k), ta = $('#ta_' + k);
  if (vis && ta) ta.value = edClean(vis.innerHTML);
}
function edSetVis(k, html) {
  const vis = $('#vis_' + k);
  vis.innerHTML = edClean(html);
  $$('img', vis).forEach(im => { im.referrerPolicy = 'no-referrer'; });
}
function edMode(k, m) {
  const st = ED[k]; if (!st || st.mode === m) return;
  const vis = $('#vis_' + k), ta = $('#ta_' + k), root = $('#ed_' + k);
  edNote(k, '');
  if (m === 'h') { ta.value = edClean(vis.innerHTML); vis.style.display = 'none'; ta.style.display = 'block'; }
  else { edSetVis(k, ta.value); ta.style.display = 'none'; vis.style.display = 'block'; }
  st.mode = m;
  $$('.ed-tabs [data-m]', root).forEach(b => b.classList.toggle('on', b.dataset.m === m));
}
function edSaveRange(k) {
  const vis = $('#vis_' + k), sel = window.getSelection();
  if (vis && sel && sel.rangeCount && vis.contains(sel.anchorNode)) ED[k].range = sel.getRangeAt(0).cloneRange();
}
function edRestore(k) {
  const vis = $('#vis_' + k), sel = window.getSelection();
  if (sel.rangeCount && vis.contains(sel.anchorNode) && document.activeElement === vis) return; // pilihan masih di editor
  vis.focus();
  const r = ED[k].range;
  if (r) { sel.removeAllRanges(); sel.addRange(r); }
}
function edNote(k, html) {
  const n = $('#ednote_' + k); if (!n) return;
  n.innerHTML = html; n.classList.toggle('on', !!html);
  const inp = $('input', n); if (inp) { inp.focus(); inp.select(); }
}
function edBind(root) {
  $$('.ed', root).forEach(el => {
    const k = el.dataset.k;
    ED[k] = { mode: 'v', range: null, timer: null };
    const vis = $('#vis_' + k), ta = $('#ta_' + k);
    edSetVis(k, ta.value);
    try { document.execCommand('defaultParagraphSeparator', false, 'p'); } catch (e) { /* abaikan */ }
    const sync = () => { clearTimeout(ED[k].timer); ED[k].timer = setTimeout(() => edFlush(k), 300); };
    vis.addEventListener('input', sync);
    ['keyup', 'mouseup', 'focusout'].forEach(ev => vis.addEventListener(ev, () => edSaveRange(k)));
    vis.addEventListener('focus', () => { if (!vis.innerHTML.trim()) { vis.innerHTML = '<p><br></p>'; const r = document.createRange(); r.selectNodeContents(vis.firstChild); r.collapse(true); const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } });
    vis.addEventListener('click', e => {
      $$('img.ed-sel', vis).forEach(i => i.classList.remove('ed-sel'));
      if (e.target.tagName === 'IMG') { e.target.classList.add('ed-sel'); edAltBar(k, e.target); }
      else if (!/^A$/.test(e.target.tagName)) edNote(k, '');
    });
    vis.addEventListener('paste', e => {
      const cd = e.clipboardData; if (!cd) return;
      const files = Array.from(cd.files || []).filter(f => /^image\//.test(f.type));
      e.preventDefault();
      if (files.length) { edSaveRange(k); return edUpload(k, files[0]); }
      const h = cd.getData('text/html'), t = cd.getData('text/plain');
      const ins = h ? edClean(h) : t.split(/\n{2,}/).map(x => '<p>' + esc(x).replace(/\n/g, '<br>') + '</p>').join('');
      document.execCommand('insertHTML', false, ins);
      sync();
    });
    vis.addEventListener('dragover', e => { if (e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files')) e.preventDefault(); });
    vis.addEventListener('drop', e => {
      const files = Array.from((e.dataTransfer && e.dataTransfer.files) || []).filter(f => /^image\//.test(f.type));
      if (!files.length) return;
      e.preventDefault();
      if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(e.clientX, e.clientY); if (r && vis.contains(r.startContainer)) ED[k].range = r; }
      edUpload(k, files[0]);
    });
  });
}
function edBlockOf(k) {
  const vis = $('#vis_' + k), r = ED[k].range;
  if (!r || !vis.contains(r.startContainer)) return null;
  let n = r.startContainer;
  while (n && n.parentNode !== vis) n = n.parentNode;
  return n && n.nodeType === 1 ? n : null;
}
function edInsertImage(k, src, alt) {
  const vis = $('#vis_' + k);
  const p = document.createElement('p'), im = document.createElement('img');
  const blk = edBlockOf(k);
  // Penanda [[GAMBAR n: berkas.png | teks alt]]: diganti gambar, teks alt terisi otomatis
  const mt = blk ? blk.textContent.trim() : '';
  const isMark = /^\[\[GAMBAR[^\]]*\]\]$/.test(mt);
  const mAlt = isMark ? ((mt.match(/\|\s*([^\]]+?)\s*\]\]$/) || [])[1] || '') : '';
  im.referrerPolicy = 'no-referrer'; im.src = src; im.alt = alt || mAlt; p.appendChild(im);
  if (blk) { if (isMark || (blk.tagName === 'P' && !mt && !blk.querySelector('img'))) blk.replaceWith(p); else blk.after(p); }
  else vis.appendChild(p);
  if (!p.nextSibling) { const e = document.createElement('p'); e.innerHTML = '<br>'; p.after(e); }
  $$('img.ed-sel', vis).forEach(i => i.classList.remove('ed-sel'));
  im.classList.add('ed-sel');
  edFlush(k);
  edAltBar(k, im);
  im.scrollIntoView({ block: 'nearest' });
}
async function edUpload(k, file) {
  try {
    toast('Mengunggah', 'Gambar sedang diunggah…');
    const pf = await prepFile(file, 3, 1400);
    const r = await call('adminUploadImage', S.token, { folder: 'blog', mime: pf.mime, name: file.name, data: pf.data });
    edInsertImage(k, imgUrl(r.id, 1200), '');
    toast('Siap', 'Gambar terpasang. Isi teks alternatifnya lalu klik Simpan alt.', 'ok');
  } catch (er) { toast('Gagal', er.message, 'bad'); }
}
function edAltBar(k, im) {
  ED[k].img = im;
  edNote(k, `<label>Teks alternatif gambar</label><input class="fld" id="edAlt_${k}" value="${esc(im.getAttribute('alt') || '')}" placeholder="Jelaskan isi gambar untuk SEO dan pembaca layar" onkeydown="if(event.key==='Enter'){event.preventDefault();edAltOk('${k}')}"><button type="button" class="btn btn-lime btn-sm" onclick="edAltOk('${k}')">Simpan alt</button><button type="button" class="btn btn-ghost btn-sm" onclick="edImgDel('${k}')">Hapus gambar</button>`);
}
function edAltOk(k) {
  const im = ED[k].img, v = $('#edAlt_' + k);
  if (im && v) { im.setAttribute('alt', v.value.trim()); edFlush(k); toast('Tersimpan', 'Teks alternatif diperbarui.', 'ok'); }
  edNote(k, '');
}
function edImgDel(k) {
  const im = ED[k].img; if (!im) return;
  const p = im.parentNode;
  im.remove();
  if (p && p !== $('#vis_' + k) && !p.textContent.trim() && !p.querySelector('img')) p.remove();
  edFlush(k); edNote(k, '');
}
function edLinkBar(k) {
  edNote(k, `<label>Alamat tautan</label><input class="fld" id="edUrl_${k}" value="https://" onkeydown="if(event.key==='Enter'){event.preventDefault();edLinkOk('${k}')}"><button type="button" class="btn btn-lime btn-sm" onclick="edLinkOk('${k}')">Pasang tautan</button><button type="button" class="btn btn-ghost btn-sm" onclick="edNote('${k}','')">Batal</button>`);
}
function edLinkOk(k) {
  const u = ($('#edUrl_' + k) || {}).value || '';
  if (!/^(https?:\/\/|mailto:)\S+/i.test(u.trim())) return toast('Alamat belum benar', 'Awali dengan https://', 'warn');
  edRestore(k);
  document.execCommand('createLink', false, u.trim());
  edFlush(k); edNote(k, '');
}
function edCmd(k, kind) {
  const st = ED[k]; if (!st) return;
  if (st.mode === 'h') return htmlTool(k, kind);
  const vis = $('#vis_' + k);
  if (kind === 'img') {
    edSaveRange(k);
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => { if (inp.files[0]) edUpload(k, inp.files[0]); };
    return inp.click();
  }
  if (kind === 'a') {
    edSaveRange(k);
    const r = st.range;
    if (!r || r.collapsed) return toast('Sorot teks dulu', 'Sorot kata atau kalimat yang akan dijadikan tautan.', 'warn');
    return edLinkBar(k);
  }
  edRestore(k);
  const blockCmd = t => { const cur = String(document.queryCommandValue('formatBlock') || '').toLowerCase().replace(/[<>]/g, ''); document.execCommand('formatBlock', false, cur === t ? 'p' : t); };
  if (kind === 'h2') blockCmd('h2');
  else if (kind === 'h3') blockCmd('h3');
  else if (kind === 'p') document.execCommand('formatBlock', false, 'p');
  else if (kind === 'q') blockCmd('blockquote');
  else if (kind === 'b') document.execCommand('bold');
  else if (kind === 'i') document.execCommand('italic');
  else if (kind === 'ul') document.execCommand('insertUnorderedList');
  else if (kind === 'ol') document.execCommand('insertOrderedList');
  edSaveRange(k); edFlush(k);
}
/** Mode HTML: sisipkan tag di posisi kursor pada kotak kode */
function htmlTool(k, kind) {
  const ta = $('#ta_' + k); if (!ta) return;
  const s = ta.selectionStart, e = ta.selectionEnd, sel = ta.value.substring(s, e);
  const put = txt => { ta.value = ta.value.substring(0, s) + txt + ta.value.substring(e); ta.focus(); };
  if (kind === 'img') {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = async () => {
      try {
        toast('Mengunggah', 'Gambar sedang diunggah…');
        const pf = await prepFile(inp.files[0], 3, 1400);
        const r = await call('adminUploadImage', S.token, { folder: 'blog', mime: pf.mime, name: inp.files[0].name, data: pf.data });
        put(`<img src="${imgUrl(r.id, 1200)}" alt="Deskripsikan gambar">`);
      } catch (er) { toast('Gagal', er.message, 'bad'); }
    };
    return inp.click();
  }
  const map = {
    h2: `<h2>${sel || 'Subjudul'}</h2>`, h3: `<h3>${sel || 'Subjudul kecil'}</h3>`, b: `<b>${sel || 'teks tebal'}</b>`, i: `<i>${sel || 'teks miring'}</i>`,
    ul: `<ul>\n  <li>${sel || 'Butir 1'}</li>\n  <li>Butir 2</li>\n</ul>`, ol: `<ol>\n  <li>${sel || 'Langkah 1'}</li>\n  <li>Langkah 2</li>\n</ol>`,
    a: `<a href="https://">${sel || 'teks tautan'}</a>`, p: `<p>${sel || 'Paragraf baru…'}</p>`, q: `<blockquote>${sel || 'Kutipan'}</blockquote>`
  };
  put(map[kind] || '');
}

function collectForm(fields, root) {
  const o = {};
  fields.forEach(f => {
    if (f.t === 'html') edFlush(f.k);
    const el = $(`[name="${f.k}"]`, root);
    if (!el) return;
    o[f.k] = f.t === 'bool' ? (el.checked ? 'ya' : 'tidak') : String(el.value).trim();
  });
  return o;
}
function bindImageUploads(root) {
  $$('input[data-up]', root).forEach(inp => inp.addEventListener('change', async () => {
    const file = inp.files[0]; if (!file) return;
    try {
      toast('Mengunggah', 'Gambar sedang diunggah…');
      const pf = await prepFile(file, 3, ({ blog: 1400, galeri: 1600 })[inp.dataset.folder] || 1000);
      const r = await call('adminUploadImage', S.token, { folder: inp.dataset.folder, mime: pf.mime, name: file.name, data: pf.data });
      $(`[name="${inp.dataset.up}"]`, root).value = r.id;
      const pv = $(`[data-prev="${inp.dataset.up}"]`, root);
      pv.src = imgUrl(r.id, 200); pv.style.visibility = 'visible';
      toast('Siap', 'Gambar terunggah. Klik Simpan untuk menerapkan.', 'ok');
    } catch (er) { toast('Gagal', er.message, 'bad'); }
  }));
}
function cell(v, type) {
  if (type === 'bool') return (v === 'ya' || v === true) ? '<span class="tag tag-ok">Ya</span>' : '<span class="tag tag-mute">Tidak</span>';
  if (type === 'st') return '<span class="tag ' + (v === 'Terbit' ? 'tag-ok' : 'tag-warn') + '">' + esc(v || 'Draf') + '</span>';
  if (type === 'rp') return Number(v) > 0 ? fmtRp(v) : 'Gratis';
  if (type === 'tgl') return fmtTgl(v);
  if (type === 'img') return v ? `<img src="${imgUrl(v, 120)}" alt="" class="w-12 h-12 object-cover rounded border border-line" loading="lazy" referrerpolicy="no-referrer">` : '';
  const s = String(v == null ? '' : v);
  return esc(s.length > 90 ? s.substring(0, 90) + '…' : s);
}
function sortRows(rows) {
  return rows.slice().sort((a, b) => {
    if (a.tahun != null || b.tahun != null) return (parseFloat(b.tahun) || 0) - (parseFloat(a.tahun) || 0);
    if (a.urutan != null) return (parseFloat(a.urutan) || 0) - (parseFloat(b.urutan) || 0);
    return String(b.dibuat || b.tanggal_terbit || '').localeCompare(String(a.dibuat || a.tanggal_terbit || ''));
  });
}
function crudRoute(sheet) {
  return async () => {
    const cfg = CRUD[sheet];
    const raw = await acall('adminList', S.token, sheet);
    const rows = cfg.sort ? raw.slice().sort(cfg.sort) : sortRows(raw);
    CRUDROWS[sheet] = rows;
    const body = rows.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr>${cfg.cols.map(c => `<th>${c[1]}</th>`).join('')}<th></th></tr></thead><tbody>${rows.map(r => `<tr>${cfg.cols.map(c => `<td>${cell(r[c[0]], c[2])}</td>`).join('')}<td class="whitespace-nowrap text-right">${cfg.rowAct ? cfg.rowAct(r.id) + ' ' : ''}<button class="btn btn-ghost btn-sm" onclick="crudOpen('${sheet}','${r.id}')">${icon('edit')}</button> <button class="btn btn-danger btn-sm" onclick="crudDel('${sheet}','${r.id}')">${icon('delete')}</button></td></tr>`).join('')}</tbody></table></div>` : empty('Belum ada data', 'Klik "Tambah" untuk memulai.');
    return { title: cfg.title, html: adminShell(cfg.nav, cfg.title, body, `${cfg.extra || ''}<button class="btn btn-lime" onclick="crudOpen('${sheet}')">${icon('add')} Tambah</button>`) };
  };
}
function crudOpen(sheet, id) {
  const cfg = CRUD[sheet];
  const rec = id ? (CRUDROWS[sheet] || []).find(r => r.id === id) : Object.assign({ status_tampil: 'ya', status_aktif: 'ya', aktif: 'ya', status: 'Draf', kategori: KAT[0] }, cfg.defaults || {});
  modal(`${mHead(id ? 'Ubah ' + cfg.title : 'Tambah ' + cfg.title)}<form id="crudForm" class="p-5 space-y-4">${cfg.fields.map(f => fieldHtml(f, rec[f.k])).join('')}<div class="flex justify-end gap-2 pt-2"><button type="button" class="btn btn-ghost" onclick="closeModal()">Batal</button><button class="btn btn-lime" type="submit">Simpan</button></div></form>`, cfg.fields.some(f => f.t === 'html') ? 'xl' : 'wide');
  const root = $('#crudForm');
  bindImageUploads(root);
  edBind(root);
  root.onsubmit = async e => {
    e.preventDefault();
    const v = collectForm(cfg.fields, root);
    const miss = cfg.fields.find(f => f.req && !v[f.k]);
    if (miss) return toast('Belum lengkap', miss.l + ' wajib diisi.', 'warn');
    if (id) v.id = id;
    const b = $('button[type=submit]', root); busy(b, true, 'Menyimpan…');
    try {
      const out = await call('adminSave', S.token, sheet, v);
      const sk = out && out._sinkron; if (out) delete out._sinkron;
      bustPub(); admDrop('getAdminDashboard');
      /* Tidak perlu mengambil ulang daftar: perbarui cache dengan hasil dari server, lalu tampilkan seketika */
      if (out && out.id) admPatch(sheet, list => { const i = list.findIndex(r => r.id === out.id); if (i >= 0) list[i] = Object.assign({}, list[i], out); else list.push(out); });
      else admDrop('adminList', sheet);
      closeModal(); toast('Tersimpan', sk || 'Data berhasil disimpan.', sk && /gagal/.test(sk) ? 'warn' : 'ok'); navigateTo(S.page, S.params, { silent: true });
    }
    catch (er) { busy(b, false); toast('Gagal', er.message, 'bad'); }
  };
}
/** Kirim halaman artikel statis (SEO) ke GitHub Pages: dijalankan otomatis saat artikel disimpan; tombol ini untuk sinkron manual */
async function syncBlogSeo(btn) {
  busy(btn, true, 'Menyinkronkan…');
  try {
    const r = await call('adminSyncBlog', S.token);
    busy(btn, false);
    if (r.dilewati) return modal(`${mHead('Sinkron SEO belum aktif')}<div class="p-5 space-y-3 text-sm"><p>Agar tiap artikel menjadi halaman yang bisa diindeks Google, backend perlu izin menulis ke repo GitHub situs. Isi dua <b>Script Properties</b> di Apps Script (Project Settings → Script properties):</p><p><code>GITHUB_TOKEN</code> = token GitHub (izin Contents: Read and write)<br><code>GITHUB_REPO</code> = pemilik/nama-repo, mis. <code>ruangajar/siska-space</code></p><p>Panduan langkah demi langkah ada di berkas PANDUAN-SEO-BLOG.md.</p><div class="flex justify-end"><button class="btn btn-lime" onclick="closeModal()">Mengerti</button></div></div>`);
    toast('Sinkron selesai', r.artikel + ' artikel terbit • ' + (r.baru + r.diperbarui) + ' berkas dikirim, ' + r.sama + ' sudah terbaru, ' + r.dihapus + ' dihapus. Sitemap: ' + r.alamat, 'ok');
  } catch (e) { busy(btn, false); toast('Gagal menyinkronkan', e.message, 'bad'); }
}
async function crudDel(sheet, id) {
  if (!await confirmBox('Hapus data ini secara permanen?', 'Hapus')) return;
  /* Optimistik: baris langsung hilang; server menyusul di latar belakang. Bila gagal, daftar dikembalikan. */
  const undo = admSnap('adminList', sheet);
  admPatch(sheet, list => { const i = list.findIndex(r => r.id === id); if (i >= 0) list.splice(i, 1); });
  navigateTo(S.page, S.params, { silent: true });
  try { await call('adminDelete', S.token, sheet, id); bustPub(); admDrop('getAdminDashboard'); toast('Dihapus', 'Data dihapus.', 'ok'); }
  catch (e) { undo(); toast('Gagal', e.message, 'bad'); navigateTo(S.page, S.params, { silent: true }); }
}
ROUTES['admin-publikasi'] = crudRoute('Publikasi');
ROUTES['admin-tridharma'] = crudRoute('Tridharma_Kegiatan');
ROUTES['admin-produk'] = crudRoute('Produk');
ROUTES['admin-blog'] = crudRoute('Blog');
ROUTES['admin-websaya'] = crudRoute('Web_Saya');



window.__ok0=1;
