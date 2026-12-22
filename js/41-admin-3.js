window.__B=(window.__B||'')+'6,';
// ── Laporan penjualan ──
ROUTES['admin-laporan'] = async params => {
  const dari = params.dari || '', sampai = params.sampai || '';
  const r = await call('getLaporan', S.token, dari, sampai);
  const maxJ = Math.max(1, ...r.terlaris.map(t => t.jumlah));
  window.__lap = r;
  return {
    title: 'Laporan',
    html: adminShell('admin-laporan', 'Laporan Penjualan', `<form id="lpForm" class="flex flex-wrap gap-3 items-end mb-6"><div><label class="lbl">Dari</label><input class="fld" type="date" id="lpA" value="${esc(dari)}"></div><div><label class="lbl">Sampai</label><input class="fld" type="date" id="lpB" value="${esc(sampai)}"></div><button class="btn btn-lime" type="submit">Terapkan</button><button type="button" class="btn btn-ghost" onclick="exportLaporan()">${icon('download')} Ekspor CSV</button></form>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6"><div class="card stat"><div class="lbl">Total pendapatan</div><div class="v text-accent">${fmtRp(r.totalPendapatan)}</div></div><div class="card stat"><div class="lbl">Pesanan lunas</div><div class="v">${r.jumlahLunas}</div></div>${Object.keys(r.porStatus).slice(0, 2).map(k => `<div class="card stat"><div class="lbl">${esc(k)}</div><div class="v">${r.porStatus[k]}</div></div>`).join('')}</div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6"><div class="card p-5"><h3 class="font-display font-bold mb-4">Buku terlaris</h3>${r.terlaris.length ? r.terlaris.map(t => `<div class="mb-3"><div class="flex justify-between text-sm mb-1"><span>${esc(t.produk)}</span><span class="text-muted">${t.jumlah} terjual · ${fmtRp(t.pendapatan)}</span></div><div class="bar"><i style="width:${Math.round(t.jumlah / maxJ * 100)}%"></i></div></div>`).join('') : '<p class="text-sm text-muted">Belum ada penjualan.</p>'}</div>
      <div class="card p-5"><h3 class="font-display font-bold mb-4">Status pesanan</h3>${Object.keys(r.porStatus).length ? Object.keys(r.porStatus).map(k => `<div class="flex justify-between py-1.5 border-b border-line text-sm"><span>${stTag(k)}</span><b>${r.porStatus[k]}</b></div>`).join('') : '<p class="text-sm text-muted">Belum ada pesanan.</p>'}</div></div>
      <h3 class="font-display font-bold text-lg mt-8 mb-3">Daftar pembeli</h3>${r.pembeli.length ? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Tanggal</th><th>Nama</th><th>Email</th><th>Produk</th><th>Total</th><th>Status</th></tr></thead><tbody>${r.pembeli.map(p => `<tr><td>${esc(p.tanggal)}</td><td>${esc(p.nama)}</td><td>${esc(p.email)}</td><td>${esc(p.produk)}</td><td>${p.total ? fmtRp(p.total) : 'Gratis'}</td><td>${stTag(p.status)}</td></tr>`).join('')}</tbody></table></div>` : empty('Belum ada pembeli')}`),
    after() { $('#lpForm').onsubmit = e => { e.preventDefault(); navigateTo('admin-laporan', { dari: $('#lpA').value, sampai: $('#lpB').value }); }; }
  };
};
function exportLaporan() {
  const r = window.__lap; if (!r) return;
  const q = v => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
  const csv = ['Tanggal,Nama,Email,Produk,Total,Status'].concat(r.pembeli.map(p => [p.tanggal, p.nama, p.email, p.produk, p.total, p.status].map(q).join(','))).join('\r\n');
  downloadB64('laporan-penjualan.csv', 'text/csv', btoa(unescape(encodeURIComponent('﻿' + csv))));
  toast('Ekspor', 'Jika unduhan tidak mulai, izinkan unduhan untuk situs ini.', 'warn');
}

// ── CV otomatis ──
ROUTES['admin-cv'] = async () => {
  let st = {}; try { st = await call('adminGetKV', S.token, 'Pengaturan'); } catch (e) { /* tanpa bawaan */ }
  return ({
  title: 'CV Otomatis',
  html: adminShell('admin-cv', 'CV Otomatis', `<div class="card p-6 max-w-2xl"><p class="text-sm text-soft mb-5">CV dibuat dari data Siska Space saja: profil, pendidikan, bidang keahlian, publikasi, dan kegiatan Tridharma yang berstatus tampil. Bagian yang kosong tidak ditampilkan. Atur bagian, rentang tahun, jumlah item, atau pilih item satu per satu supaya CV tidak terlalu panjang.</p>
    <form id="cvForm" class="space-y-5">
      <div><div class="lbl">Gaya</div><div class="grid grid-cols-2 gap-3"><label class="card p-4 cursor-pointer"><input type="radio" name="gaya" value="modern" checked style="accent-color:#BEF500"> <b>CV Modern</b><p class="help">Sidebar kuning, foto, kontak dan keahlian di samping. Cocok untuk portofolio dan kolaborasi.</p></label><label class="card p-4 cursor-pointer"><input type="radio" name="gaya" value="ats" style="accent-color:#BEF500"> <b>CV ATS</b><p class="help">Hitam putih, satu kolom, teks murni. Aman dibaca sistem ATS dan cocok untuk lamaran, CPNS, atau kenaikan jabatan.</p></label></div></div>
      <div><label class="lbl">Bahasa CV</label><select class="fld" name="cvlang" style="max-width:16rem"><option value="id">Bahasa Indonesia</option><option value="en">English</option></select><p class="help">English memakai kolom (English) di Profil bila diisi, dan judul bagian berbahasa Inggris. Judul publikasi dan kegiatan tetap sesuai isian.</p></div>
      <div><div class="lbl">Format</div><div class="space-y-1 text-sm"><label class="block"><input type="radio" name="format" value="pdf" checked style="accent-color:#BEF500"> PDF, desain lengkap (dicetak dari browser)</label><label class="block"><input type="radio" name="format" value="docx" style="accent-color:#BEF500"> Word (.docx), tata letak sederhana yang bisa diedit</label></div></div>
      <div><label class="text-sm"><input type="checkbox" name="foto" checked style="accent-color:#BEF500"> Sertakan foto profil <span class="help">(PDF saja; untuk CV ATS biasanya dimatikan)</span></label></div>
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3"><div><label class="lbl">Dari tahun</label><input class="fld" type="number" name="dari" placeholder="mis. 2020"></div><div><label class="lbl">Sampai tahun</label><input class="fld" type="number" name="sampai" placeholder="mis. 2026"></div><div><label class="lbl">Maks. item per bagian</label><input class="fld" type="number" min="1" name="maks" placeholder="kosong = semua"></div></div>
      <p class="help -mt-3">Rentang tahun berlaku untuk publikasi dan kegiatan. Jika "maks. item" diisi, yang diambil adalah yang terbaru di tiap bagian.</p>
      <div><div class="lbl">Bagian yang disertakan</div><div class="grid grid-cols-2 gap-2 text-sm">${[['Profil', 'Profil singkat'], ['Pendidikan', 'Pendidikan'], ['Keahlian', 'Bidang keahlian'], ['Publikasi', 'Publikasi'], ['Penelitian', 'Penelitian'], ['Pengabdian', 'Pengabdian'], ['Pelatihan', 'Pelatihan'], ['Penjurian', 'Penjurian'], ['Narasumber-Seminar', 'Narasumber / Seminar']].map(s => `<label><input type="checkbox" name="sec" value="${s[0]}" checked style="accent-color:#BEF500"> ${s[1]}</label>`).join('')}</div></div>
      <div><button type="button" class="btn btn-ghost btn-sm" id="cvPick">${icon('checklist')} Pilih item satu per satu</button><div id="cvPickBox" class="hidden mt-3 card p-4" style="max-height:380px;overflow:auto"></div><p class="help mt-1">Hilangkan centang pada item yang tidak ingin masuk CV. Item yang disembunyikan di situs memang tidak pernah ikut.</p></div>
      <button class="btn btn-lime" type="submit">${icon('badge')} Buat CV</button><p class="help">PDF: pratinjau terbuka, lalu klik Cetak / Simpan PDF. Word: proses ±10–30 detik.</p><div id="cvOut"></div>
      <div class="card p-4" style="border-style:dashed"><div class="lbl">CV untuk pengunjung (tombol "Unduh CV")</div><p class="help mb-3" id="cvPreStat"></p><div class="flex flex-wrap gap-2"><button type="button" class="btn btn-ghost btn-sm" id="cvPreSave">Simpan pilihan ini sebagai bawaan CV publik</button><button type="button" class="btn btn-ghost btn-sm" id="cvPreDel">Kembalikan ke semua data</button></div></div></form></div>`),
  after() {
    const f = $('#cvForm');
    const SEC_ALL = ['Publikasi', 'Penelitian', 'Pengabdian', 'Pelatihan', 'Penjurian', 'Narasumber-Seminar'];
    const KAT = ['Penelitian', 'Pengabdian', 'Pelatihan', 'Penjurian', 'Narasumber-Seminar'];
    let list = null;      // daftar item (untuk pilihan manual), dimuat saat dibuka
    let pre = {}; try { pre = JSON.parse(st.cv_preset || '{}') || {}; } catch (e) { pre = {}; }
    let preEx = Array.isArray(pre.exclude) ? pre.exclude.slice() : [];
    let hasPre = !!(st.cv_preset && st.cv_preset !== '{}');
    $$('[name=gaya]', f).forEach(r => r.onchange = () => { f.foto.checked = r.value === 'modern'; });

    const collect = () => {
      const secs = $$('[name=sec]:checked', f).map(x => x.value);
      return {
        dari: f.dari.value, sampai: f.sampai.value, maks: f.maks.value,
        sections: secs.filter(x => SEC_ALL.indexOf(x) >= 0),
        profil: secs.indexOf('Profil') >= 0, pendidikan: secs.indexOf('Pendidikan') >= 0, keahlian: secs.indexOf('Keahlian') >= 0,
        exclude: list ? $$('[name=cvitem]', f).filter(x => !x.checked).map(x => x.value) : preEx
      };
    };
    const ringkas = p => {
      const x = [];
      if (p.dari || p.sampai) x.push('tahun ' + (p.dari || '...') + '-' + (p.sampai || '...'));
      if (p.maks) x.push('maks. ' + p.maks + ' item per bagian');
      const off = [p.profil === false ? 'profil' : '', p.pendidikan === false ? 'pendidikan' : '', p.keahlian === false ? 'keahlian' : ''].concat(SEC_ALL.filter(k => p.sections && p.sections.indexOf(k) < 0)).filter(Boolean);
      if (off.length) x.push('tanpa ' + off.join(', '));
      if (p.exclude && p.exclude.length) x.push(p.exclude.length + ' item dikecualikan');
      return x.length ? x.join('; ') : 'semua data';
    };
    const statPre = () => { $('#cvPreStat').textContent = hasPre ? 'Pengunjung mengunduh CV dengan bawaan Anda: ' + ringkas(pre) + '.' : 'Saat ini CV pengunjung memuat semua data yang tampil di situs.'; };
    const apply = p => {
      f.dari.value = p.dari || ''; f.sampai.value = p.sampai || ''; f.maks.value = p.maks || '';
      $$('[name=sec]', f).forEach(x => {
        if (x.value === 'Profil') x.checked = p.profil !== false;
        else if (x.value === 'Pendidikan') x.checked = p.pendidikan !== false;
        else if (x.value === 'Keahlian') x.checked = p.keahlian !== false;
        else x.checked = !p.sections || p.sections.indexOf(x.value) >= 0;
      });
    };
    if (hasPre) apply(pre);
    statPre();

    const box = $('#cvPickBox');
    const renderList = () => {
      const ex = {}; (list ? preEx : []).forEach(id => { ex[id] = 1; });
      const G = [['Publikasi', list.publikasi]].concat(KAT.map(k => [k.replace('-', ' / '), list.kegiatan.filter(x => x.kategori === k)])).filter(g => g[1].length);
      box.innerHTML = G.length ? G.map(g => `<div class="mb-4" data-grp><div class="flex items-center justify-between mb-1"><b class="text-sm">${esc(g[0])} <span class="text-muted font-normal">(${g[1].length})</span></b><span class="text-xs"><a href="javascript:void(0)" data-v="1" style="text-decoration:underline">Pilih semua</a> &middot; <a href="javascript:void(0)" data-v="0" style="text-decoration:underline">Kosongkan</a></span></div>${g[1].map(x => `<label class="flex gap-2 items-start text-sm py-1"><input type="checkbox" name="cvitem" value="${esc(x.id)}" ${ex[x.id] ? '' : 'checked'} style="accent-color:#BEF500;margin-top:3px"><span><b>${esc(x.tahun)}</b> ${esc(x.judul)}</span></label>`).join('')}</div>`).join('') : '<p class="text-sm text-muted">Belum ada data yang tampil.</p>';
    };
    box.onclick = e => {
      const a = e.target.closest('a[data-v]'); if (!a) return;
      $$('input[name=cvitem]', a.closest('[data-grp]')).forEach(c => { c.checked = a.dataset.v === '1'; });
    };
    const openPick = async () => {
      if (!box.classList.contains('hidden')) { box.classList.add('hidden'); return; }
      box.classList.remove('hidden');
      if (!list) {
        box.innerHTML = '<p class="text-sm text-muted">Memuat daftar&hellip;</p>';
        try { list = await call('adminCvData', S.token, { sections: SEC_ALL }); renderList(); }
        catch (er) { list = null; box.classList.add('hidden'); toast('Gagal', er.message, 'bad'); }
      }
    };
    $('#cvPick').onclick = openPick;
    if (preEx.length) openPick();

    $('#cvPreSave').onclick = async () => {
      const b = $('#cvPreSave'), o = collect(); busy(b, true, 'Menyimpan\u2026');
      try {
        await call('adminSaveKV', S.token, 'Pengaturan', { cv_preset: JSON.stringify(o) });
        pre = o; preEx = o.exclude.slice(); hasPre = true; st.cv_preset = JSON.stringify(o); statPre();
        toast('Tersimpan', 'CV yang diunduh pengunjung kini memakai pilihan ini.', 'ok');
      } catch (er) { toast('Gagal', er.message, 'bad'); } finally { busy(b, false); }
    };
    $('#cvPreDel').onclick = async () => {
      const b = $('#cvPreDel'); busy(b, true, 'Menyimpan\u2026');
      try {
        await call('adminSaveKV', S.token, 'Pengaturan', { cv_preset: '' });
        pre = {}; preEx = []; hasPre = false; st.cv_preset = ''; statPre();
        toast('Dikembalikan', 'CV pengunjung memuat semua data yang tampil.', 'ok');
      } catch (er) { toast('Gagal', er.message, 'bad'); } finally { busy(b, false); }
    };

    f.onsubmit = async e => {
      e.preventDefault();
      const g = n => ($(`[name=${n}]:checked`, f) || {}).value;
      const o = collect();
      const b = $('button[type=submit]', f); busy(b, true, 'Membuat CV\u2026');
      try {
        if (g('format') === 'pdf') {
          const d = await call('adminCvData', S.token, Object.assign({}, o, { foto: f.foto.checked }));
          cvOpen(d, g('gaya'), SEC_ALL, f.cvlang.value);
          toast('CV siap', d.publikasi.length + ' publikasi, ' + d.kegiatan.length + ' kegiatan', 'ok');
        } else {
          const r = await call('adminGenerateCv', S.token, Object.assign({}, o, { gaya: g('gaya') === 'ats' ? 'formal' : 'modern', format: 'docx', lang: f.cvlang.value }));
          const url = downloadB64(r.name, r.mime, r.data);
          $('#cvOut').innerHTML = `<div class="card p-4 mt-3 flex items-center justify-between gap-3"><span class="text-sm">${icon('check_circle')} ${esc(r.name)}</span><a class="btn btn-ghost btn-sm" href="${url}" download="${esc(r.name)}">Unduh manual</a></div>`;
          toast('CV siap', r.name, 'ok');
        }
      } catch (er) { toast('Gagal', er.message, 'bad'); } finally { busy(b, false); }
    };
  }
  });
};


// ── Profil & pengaturan ──
const PROFIL_F = [{ k: 'nama', l: 'Nama' }, { k: 'gelar', l: 'Gelar' }, { k: 'jabatan', l: 'Jabatan' }, { k: 'jabatan_en', l: 'Jabatan (English)', help: 'Contoh: Lecturer & Researcher. Kosong = memakai isian Indonesia saat situs berbahasa Inggris.' }, { k: 'hero_label', l: 'Tulisan di bar hijau pada beranda', help: 'Kosongkan untuk memakai "Jabatan · Afiliasi". Isi untuk mengganti seluruh tulisan, mis. "Dosen, Peneliti & Content Creator".' }, { k: 'afiliasi', l: 'Afiliasi' }, { k: 'nidn', l: 'NIDN' }, { k: 'sinta_id', l: 'SINTA ID' }, { k: 'hero_label_en', l: 'Tulisan di bar hijau (English)' }, { k: 'tagline', l: 'Tagline hero', t: 'textarea' }, { k: 'tagline_en', l: 'Tagline hero (English)', t: 'textarea' }, { k: 'bio', l: 'Bio singkat', t: 'textarea', rows: 5 }, { k: 'bio_en', l: 'Short bio (English)', t: 'textarea', rows: 5 }, { k: 'foto_file_id', l: 'Foto profil', t: 'image' }, { k: 'email', l: 'Email publik' }, { k: 'telepon', l: 'Telepon' }, { k: 'scholar_url', l: 'Link Google Scholar' }, { k: 'sinta_url', l: 'Link SINTA' }, { k: 'scopus_url', l: 'Link Scopus' }, { k: 'orcid_url', l: 'Link ORCID' }, { k: 'mulai_mengajar', l: 'Tahun mulai mengajar (untuk hitung masa dedikasi)' }, { k: 'pembicara_intro', l: 'Pengantar halaman Pembicara', t: 'textarea', help: 'Beberapa kalimat tentang pengalaman dan gaya Anda sebagai pembicara. Kosongkan untuk teks bawaan.' }, { k: 'bidang_keahlian', l: 'Bidang keahlian (pisahkan koma)' }, { k: 'bidang_keahlian_en', l: 'Areas of expertise (English, separate with commas)' }, { k: 'pembicara_intro_en', l: 'Pengantar halaman Pembicara (English)', t: 'textarea' }, { k: 'lab_nama', l: 'Lab / jabatan tambahan (tampil di kartu foto)' }, { k: 'pendidikan', l: 'Riwayat pendidikan (satu baris per jenjang)', t: 'textarea', rows: 4 }, { k: 'pendidikan_en', l: 'Education (English, one line per degree)', t: 'textarea', rows: 4 }];
const SET_F = [{ k: 'nama_situs', l: 'Nama situs' }, { k: 'cv_publik', l: 'Tampilkan tombol "Unduh CV" untuk pengunjung', t: 'bool' }, { k: 'situs_url', l: 'Alamat situs (dicantumkan di CV)', help: 'Contoh: https://siska.vercel.app. Kosongkan jika tidak ingin dicantumkan.' }, { k: 'admin_email', l: 'Email admin (untuk login Panel Admin)', help: 'Hati-hati: jika salah ketik, Anda tidak bisa masuk sebagai admin. Perbaiki lewat sheet "Pengaturan" bila perlu.' }, { k: 'email_kontak', l: 'Email kontak publik' }, { k: 'max_upload_mb', l: 'Batas ukuran unggah sertifikat (MB)', t: 'number' }, { k: 'pesanan_kedaluwarsa_jam', l: 'Pesanan kedaluwarsa setelah (jam)', t: 'number' }, { k: 'openalex_api_key', l: 'API key OpenAlex (gratis, untuk impor publikasi)', help: 'Daftar gratis di openalex.org, lalu salin kunci dari Settings > API key. Diperlukan jika impor OpenAlex ditolak (kode 429).' }, { k: 'adsense_pub', l: 'ID penayang Google AdSense (opsional)', help: 'Format: pub-1234567890123456. Setelah diisi, berkas ads.txt dibuat otomatis dan iklan otomatis hanya aktif di halaman artikel blog.' }, { k: 'bank_info', l: 'Info rekening pembayaran', t: 'textarea', rows: 3 }, { k: 'qris_file_id', l: 'Gambar QRIS (opsional)', t: 'image' }];
ROUTES['admin-profil'] = async () => {
  const [pr, st] = await Promise.all([call('adminGetKV', S.token, 'Profil'), call('adminGetKV', S.token, 'Pengaturan')]);
  if (!st.cv_publik) st.cv_publik = 'ya';   // bawaan: tombol Unduh CV tampil
  return {
    title: 'Profil & Pengaturan',
    html: adminShell('admin-profil', 'Profil & Pengaturan', `<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <form class="card p-6 space-y-4" id="prForm"><h3 class="font-display font-bold text-lg">Profil publik</h3>${PROFIL_F.map(f => fieldHtml(f, pr[f.k])).join('')}<button class="btn btn-lime" type="submit">Simpan profil</button></form>
      <form class="card p-6 space-y-4 self-start" id="stForm2"><h3 class="font-display font-bold text-lg">Pengaturan</h3>${SET_F.map(f => fieldHtml(f, st[f.k])).join('')}<button class="btn btn-lime" type="submit">Simpan pengaturan</button></form></div>`),
    after() {
      [['prForm', PROFIL_F, 'Profil'], ['stForm2', SET_F, 'Pengaturan']].forEach(x => {
        const root = $('#' + x[0]);
        bindImageUploads(root);
        root.onsubmit = async e => {
          e.preventDefault();
          const b = $('button[type=submit]', root); busy(b, true, 'Menyimpan…');
          try { await call('adminSaveKV', S.token, x[2], collectForm(x[1], root)); bustPub(); S.profil = null; toast('Tersimpan', x[2] + ' diperbarui.', 'ok'); pub('getProfil').then(p => { S.profil = p; renderFooter(); }); }
          catch (er) { toast('Gagal', er.message, 'bad'); } finally { busy(b, false); }
        };
      });
    }
  };
};


// ── Akun admin: ganti email & atur password ──
ROUTES['admin-akun'] = async () => {
  const a = await call('adminAccountInfo', S.token);
  return {
    title: 'Akun Admin',
    html: adminShell('admin-akun', 'Akun Admin', `<div class="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <form class="card p-6 space-y-4" id="emForm"><h3 class="font-display font-bold text-lg">Email admin</h3>
        <p class="text-sm text-soft">Email admin saat ini: <b>${esc(a.email)}</b></p>
        <div><label class="lbl">Email baru</label><input class="fld" type="email" id="emNew" required></div>
        <div id="emCodeBox" style="display:none"><label class="lbl">Kode 6 digit (dikirim ke email baru)</label><input class="fld" id="emCode" inputmode="numeric" maxlength="6"></div>
        <button class="btn btn-lime" type="submit" id="emBtn">Kirim Kode Verifikasi</button>
        <p class="help">Email baru harus diverifikasi dengan kode agar tidak salah ketik dan terkunci dari Panel Admin.</p></form>
      <form class="card p-6 space-y-4" id="pwForm"><h3 class="font-display font-bold text-lg">Password admin</h3>
        <p class="text-sm text-soft">${a.hasPassword ? 'Password sudah diatur. Anda bisa masuk dengan password atau kode email.' : 'Belum ada password. Masuk saat ini hanya dengan kode email. Atur password agar bisa masuk lebih cepat.'}</p>
        ${a.hasPassword ? '<div><label class="lbl">Password lama</label><input class="fld" type="password" id="pwOld" autocomplete="current-password"></div>' : ''}
        <div><label class="lbl">Password baru (min. 8 karakter)</label><input class="fld" type="password" id="pwNew" minlength="8" required autocomplete="new-password"></div>
        <div><label class="lbl">Ulangi password baru</label><input class="fld" type="password" id="pwNew2" minlength="8" required autocomplete="new-password"></div>
        <div class="flex gap-2 flex-wrap"><button class="btn btn-lime" type="submit">${a.hasPassword ? 'Ganti Password' : 'Atur Password'}</button>${a.hasPassword ? '<button type="button" class="btn btn-danger" id="pwDel">Hapus Password</button>' : ''}</div></form></div>`),
    after() {
      let step = 1;
      $('#emForm').onsubmit = async e => {
        e.preventDefault();
        const b = $('#emBtn'), em = $('#emNew').value.trim();
        busy(b, true, 'Memproses…');
        try {
          if (step === 1) {
            await call('requestOtp', em);
            $('#emCodeBox').style.display = 'block'; $('#emCode').focus();
            toast('Kode terkirim', 'Cek email ' + em, 'ok');
            step = 2; busy(b, false); b.textContent = 'Ganti Email';
          } else {
            const r = await call('adminChangeEmail', S.token, em, $('#emCode').value);
            S.email = r.email; saveSess(); renderAuth(); bustPub();
            toast('Email diganti', 'Email admin sekarang ' + r.email, 'ok');
            navigateTo('admin-akun');
          }
        } catch (er) { busy(b, false); if (step === 2) b.textContent = 'Ganti Email'; toast('Gagal', er.message, 'bad'); }
      };
      $('#pwForm').onsubmit = async e => {
        e.preventDefault();
        if ($('#pwNew').value !== $('#pwNew2').value) return toast('Tidak sama', 'Pengulangan password berbeda.', 'warn');
        const b = $('#pwForm button[type=submit]'); busy(b, true, 'Menyimpan…');
        try { await call('adminSetPassword', S.token, $('#pwNew').value, $('#pwOld') ? $('#pwOld').value : ''); toast('Tersimpan', 'Password admin diperbarui.', 'ok'); navigateTo('admin-akun'); }
        catch (er) { busy(b, false); toast('Gagal', er.message, 'bad'); }
      };
      const del = $('#pwDel');
      if (del) del.onclick = async () => {
        if (!await confirmBox('Hapus password admin? Anda tetap bisa masuk dengan kode email.', 'Hapus')) return;
        try { await call('adminRemovePassword', S.token, $('#pwOld').value); toast('Dihapus', 'Password dihapus.', 'ok'); navigateTo('admin-akun'); }
        catch (er) { toast('Gagal', er.message, 'bad'); }
      };
    }
  };
};




// ── CV: pratinjau + cetak PDF (Modern / ATS) ──
const CV_CSS = `
#cvOverlay{position:fixed;inset:0;z-index:9999;background:#2a2a2a;overflow:auto;font-family:Arial,Helvetica,sans-serif}
#cvOverlay .cvbar{position:sticky;top:0;z-index:5;display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:10px 16px;background:#141414;color:#fff}
#cvOverlay .cvbar small{color:#bbb;font-size:12px;max-width:560px}
#cvOverlay .cvbar button{font:700 13px Arial;border:0;border-radius:8px;padding:9px 16px;cursor:pointer}
#cvOverlay .cvb1{background:#BEF500;color:#141414}#cvOverlay .cvb2{background:#3a3a3a;color:#fff}
#cvOverlay .cvstage{padding:14px 0 40px}
.cvsheet{position:relative;width:210mm;min-height:297mm;margin:0 auto;background:#fff;box-shadow:0 6px 30px rgba(0,0,0,.5);overflow:hidden;color:#231F20;box-sizing:border-box}
.cvsheet *{box-sizing:border-box}
/* ===== MODERN ===== */
.cv-modern{font:9.6pt/1.45 Arial,Helvetica,sans-serif}
.cv-modern .bgside{position:absolute;left:0;top:0;bottom:0;width:68mm;background:linear-gradient(90deg,#FFD83A 0%,#FFC20E 55%,#F7A600 100%)}
.cv-modern .decob{position:absolute;left:0;bottom:0;width:22mm;height:40mm;background:#231F20;clip-path:polygon(0 0,100% 100%,0 100%)}
.cv-modern .decor1{position:absolute;right:0;top:78mm;width:16mm;height:42mm;background:#231F20;clip-path:polygon(100% 0,100% 100%,0 100%,0 62%)}
.cv-modern .decor2{position:absolute;right:0;bottom:0;width:46mm;height:62mm;background:#231F20;clip-path:polygon(100% 0,100% 100%,0 100%)}
.cv-modern .decor3{position:absolute;right:0;bottom:0;width:30mm;height:41mm;background:#FFC20E;clip-path:polygon(100% 0,100% 100%,0 100%)}
.cv-modern .topshape{position:absolute;left:0;top:0;width:68mm;height:74mm;background:#231F20;clip-path:polygon(0 0,100% 0,100% 34%,46% 100%,0 70%)}
.cv-modern .topline{position:absolute;left:0;top:0;width:68mm;height:80mm;background:#FFC20E;clip-path:polygon(0 0,34% 0,0 22%)}
.cv-modern .photo{position:absolute;left:4mm;top:2mm;width:60mm;height:60mm;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:#E9E9E9;display:flex;align-items:center;justify-content:center;overflow:hidden}
.cv-modern .photo img{width:100%;height:100%;object-fit:cover}
.cv-modern .photo b{font:800 30pt Arial;color:#231F20;letter-spacing:.04em}
.cv-modern .head{position:absolute;left:68mm;right:0;top:21mm;height:25mm;background:#231F20;color:#fff;padding:5mm 10mm 0 16mm;clip-path:polygon(7mm 0,100% 0,100% 100%,0 100%)}
.cv-modern .headline{position:absolute;left:68mm;right:0;top:46mm;height:1.6mm;background:#FFC20E;clip-path:polygon(0 0,100% 0,100% 100%,0 100%)}
.cv-modern .head .n{font:800 20pt/1.15 "Plus Jakarta Sans",Arial,sans-serif;letter-spacing:.01em}
.cv-modern .head .r{font:500 10pt Arial;margin-top:1.5mm;color:#F3F3F3}
.cv-modern .side{position:absolute;left:0;top:70mm;width:68mm;padding:0 7mm 0 8mm}
.cv-modern .side h3{font:800 14pt "Plus Jakarta Sans",Arial,sans-serif;margin:0 0 3.5mm;text-align:left;text-transform:uppercase}
.cv-modern .side .ct{display:flex;align-items:center;gap:2.5mm;margin:0 0 3mm -8mm;padding:1.4mm 2mm 1.4mm 8mm;background:#231F20;color:#fff;clip-path:polygon(0 0,calc(100% - 3mm) 0,100% 100%,0 100%);min-height:7mm}
.cv-modern .side .ct svg{flex:none;width:4.2mm;height:4.2mm;stroke:#fff;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.cv-modern .side .ct span{font-size:8pt;line-height:1.25;word-break:break-all;color:#fff}
.cv-modern .side .sk{margin:7mm 0 0}
.cv-modern .side ul{list-style:none;margin:0;padding:0}
.cv-modern .side li{position:relative;padding-left:5mm;margin:0 0 2.6mm;font-size:9.4pt;color:#231F20}
.cv-modern .side li:before{content:"";position:absolute;left:0;top:1.9mm;width:1.9mm;height:1.9mm;border-radius:50%;background:#231F20}
.cv-modern .main{position:relative;margin-left:68mm;padding:12mm 15mm 14mm 11mm}
.cv-modern .gap{height:36mm}
.cv-modern .main h2{font:800 15pt "Plus Jakarta Sans",Arial,sans-serif;margin:7mm 0 3mm;text-transform:uppercase;color:#231F20;letter-spacing:.01em;break-after:avoid}
.cv-modern .main h2:first-of-type{margin-top:0}
.cv-modern .bio{color:#6a6a6a;font-size:9.4pt;text-align:justify;margin:0}
.cv-modern .e{position:relative;padding-left:6mm;margin:0 0 3.4mm;break-inside:avoid}
.cv-modern .e:before{content:"";position:absolute;left:0;top:1.7mm;width:2mm;height:2mm;border-radius:50%;background:#231F20}
.cv-modern .e .t{font-weight:700;font-size:9pt;color:#231F20}
.cv-modern .e .m{font-size:9.6pt;color:#231F20}
.cv-modern .e .s{font-size:8.8pt;color:#6a6a6a}
/* ===== ATS ===== */
.cv-ats{font:10.2pt/1.45 Arial,Helvetica,sans-serif;color:#000;padding:15mm 16mm 14mm}
.cv-ats .hd{display:flex;gap:7mm;align-items:flex-start}
.cv-ats .hd img{width:32mm;height:40mm;object-fit:cover;flex:none}
.cv-ats .hd .t{flex:1;min-width:0}
.cv-ats .n{font:800 23pt/1.1 Arial,Helvetica,sans-serif;text-transform:uppercase;letter-spacing:.02em;padding-bottom:2.2mm;border-bottom:2.2pt solid #000;margin-bottom:2.6mm}
.cv-ats .r{font:700 12pt Arial;margin-bottom:2mm}
.cv-ats .k{font:400 9.6pt/1.5 Arial;margin:0}
.cv-ats h2{font:800 10.5pt Arial;letter-spacing:.26em;text-transform:uppercase;border-bottom:1.5pt solid #000;padding-bottom:1.4mm;margin:6.5mm 0 3mm;break-after:avoid}
.cv-ats p{margin:0;text-align:justify}
.cv-ats ul{margin:0;padding:0 0 0 5mm}
.cv-ats li{margin:0 0 2.4mm;break-inside:avoid;padding-left:1mm}
.cv-ats li .t{font-weight:700}
.cv-ats li .s{font-size:9.6pt}
.cv-ats .sk{columns:2;column-gap:8mm}
.cv-ats .sk li{margin-bottom:1.2mm}
@media print{
  html,body{background:#fff!important;height:auto!important;overflow:visible!important;margin:0!important}
  body.cv-open > *:not(#cvOverlay){display:none!important}
  #cvOverlay{position:static!important;background:none!important;overflow:visible!important;inset:auto!important}
  #cvOverlay .cvbar{display:none!important}
  #cvOverlay .cvstage{padding:0!important}
  .cvsheet{margin:0!important;box-shadow:none!important;width:auto!important;min-height:0!important;zoom:1!important;overflow:visible!important}
  *{-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
  .cv-modern .bgside{position:fixed!important;bottom:0}
  .cv-modern .decob,.cv-modern .decor2,.cv-modern .decor3{position:fixed!important}
  .cv-modern .decor1{position:absolute!important}
  .cv-modern .main table{width:100%;border-collapse:collapse}
  .cv-modern .main td{padding:0;border:0}
  .cv-ats{padding:0!important}
}
`;
const CV_ICONS = {
  mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M6.5 3.5h3l1.6 4.2-2 1.4a11 11 0 0 0 5.8 5.8l1.4-2 4.2 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.5 5.7a2 2 0 0 1 2-2.2z"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>',
  id: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="11" r="2"/><path d="M6 16c.6-1.6 1.8-2.2 3-2.2s2.4.6 3 2.2M14.5 10h4M14.5 13.5h4"/></svg>'
};
const cvShort = u => String(u || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/+$/, '');
const cvList = s => String(s || '').split(/[\n;,]+/).map(x => x.trim()).filter(Boolean);

const CV_TXT = {
  id: { kontak: 'Kontak', keahlian: 'Keahlian', profil: 'Profil', pend: 'Pendidikan', tentang: 'Tentang Saya', pub: 'Publikasi Ilmiah', foto: 'Foto profil',
    kat: { 'Penelitian': 'Penelitian', 'Pengabdian': 'Pengabdian kepada Masyarakat', 'Pelatihan': 'Pelatihan & Pengembangan Diri', 'Penjurian': 'Penjurian', 'Narasumber-Seminar': 'Narasumber & Seminar' } },
  en: { kontak: 'Contact', keahlian: 'Skills', profil: 'Profile', pend: 'Education', tentang: 'About Me', pub: 'Publications', foto: 'Profile photo',
    kat: { 'Penelitian': 'Research', 'Pengabdian': 'Community Service', 'Pelatihan': 'Training & Professional Development', 'Penjurian': 'Judging & Reviewing', 'Narasumber-Seminar': 'Invited Speaker & Seminars' } }
};
function cvModel(d, secs, lang) {
  const en = lang === 'en', X = CV_TXT[en ? 'en' : 'id'];
  const p0 = d.profil || {};
  const p = Object.assign({}, p0);
  if (en) ['jabatan', 'bio', 'bidang_keahlian', 'pendidikan'].forEach(k => { if (String(p0[k + '_en'] || '').trim()) p[k] = p0[k + '_en']; });
  const nama = (p.nama || '') + (p.gelar ? ', ' + p.gelar : '');
  const kontak = [];
  if (p.email) kontak.push(['mail', p.email]);
  if (p.telepon) kontak.push(['phone', p.telepon]);
  if (d.situs) kontak.push(['globe', cvShort(d.situs)]);
  if (p.nidn) kontak.push(['id', 'NIDN ' + p.nidn]);
  if (p.sinta_id) kontak.push(['id', 'SINTA ID ' + p.sinta_id]);
  [p.scholar_url, p.sinta_url, p.scopus_url, p.orcid_url].filter(Boolean).forEach(u => kontak.push(['globe', cvShort(u)]));
  const sections = [];
  if (secs.indexOf('Publikasi') >= 0 && (d.publikasi || []).length) {
    sections.push({ judul: X.pub, items: d.publikasi.map(r => ({ t: r.tahun, m: r.judul, s: [r.penulis, r.nama_venue, r.indeksasi, r.doi_atau_url].filter(Boolean).join(' · ') })) });
  }
  ['Penelitian', 'Pengabdian', 'Pelatihan', 'Penjurian', 'Narasumber-Seminar'].map(x => [x, X.kat[x]]).forEach(k => {
    if (secs.indexOf(k[0]) < 0) return;
    const rows = (d.kegiatan || []).filter(r => r.kategori === k[0]);
    if (rows.length) sections.push({ judul: k[1], items: rows.map(r => ({ t: r.tahun, m: r.judul, s: [r.peran, r.penyelenggara].filter(Boolean).join(' · ') })) });
  });
  const ini = String(p.nama || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  return { X, nama, role: [p.jabatan, p.afiliasi].filter(Boolean).join(' · '), kontak, skills: cvList(p.bidang_keahlian), pend: String(p.pendidikan || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean), bio: p.bio || '', sections, foto: d.foto || '', ini };
}

function cvBuildModern(m) {
  const ent = it => `<div class="e">${it.t ? `<div class="t">${esc(it.t)}</div>` : ''}<div class="m">${esc(it.m)}</div>${it.s ? `<div class="s">${esc(it.s)}</div>` : ''}</div>`;
  const body = [];
  if (m.bio) body.push(`<h2>${esc(m.X.profil)}</h2><p class="bio">${esc(m.bio)}</p>`);
  if (m.pend.length) body.push(`<h2>${esc(m.X.pend)}</h2>${m.pend.map(l => `<div class="e"><div class="m">${esc(l)}</div></div>`).join('')}`);
  m.sections.forEach(s => body.push(`<h2>${esc(s.judul)}</h2>${s.items.map(ent).join('')}`));
  return `<div class="bgside"></div><div class="decob"></div><div class="decor1"></div><div class="decor3"></div><div class="decor2"></div>
  <div class="topshape"></div><div class="topline"></div>
  <div class="photo">${m.foto ? `<img src="${m.foto}" alt="${esc(m.X.foto)}">` : `<b>${esc(m.ini)}</b>`}</div>
  <div class="head"><div class="n">${esc(m.nama)}</div>${m.role ? `<div class="r">${esc(m.role)}</div>` : ''}</div><div class="headline"></div>
  <div class="side">${m.kontak.length ? `<h3>${esc(m.X.kontak)}</h3>${m.kontak.map(k => `<div class="ct">${CV_ICONS[k[0]]}<span>${esc(k[1])}</span></div>`).join('')}` : ''}
    ${m.skills.length ? `<div class="sk"><h3>${esc(m.X.keahlian)}</h3><ul>${m.skills.map(s => `<li>${esc(s)}</li>`).join('')}</ul></div>` : ''}</div>
  <div class="main"><table><thead><tr><td><div style="height:12mm"></div></td></tr></thead><tfoot><tr><td><div style="height:12mm"></div></td></tr></tfoot><tbody><tr><td><div class="gap"></div>${body.join('')}</td></tr></tbody></table></div>`;
}

function cvBuildAts(m) {
  const ent = it => `<li>${it.t ? `<span class="t">${esc(it.t)}</span> — ` : ''}<span class="t">${esc(it.m)}</span>${it.s ? `<div class="s">${esc(it.s)}</div>` : ''}</li>`;
  const out = [`<div class="hd">${m.foto ? `<img src="${m.foto}" alt="${esc(m.X.foto)}">` : ''}<div class="t"><div class="n">${esc(m.nama)}</div>${m.role ? `<div class="r">${esc(m.role)}</div>` : ''}${m.kontak.length ? `<div class="k">${m.kontak.map(k => esc(k[1])).join(' &nbsp;|&nbsp; ')}</div>` : ''}</div></div>`];
  if (m.bio) out.push(`<h2>${esc(m.X.tentang)}</h2><p>${esc(m.bio)}</p>`);
  if (m.pend.length) out.push(`<h2>${esc(m.X.pend)}</h2><ul>${m.pend.map(l => `<li><span class="t">${esc(l)}</span></li>`).join('')}</ul>`);
  if (m.skills.length) out.push(`<h2>${esc(m.X.keahlian)}</h2><ul class="sk">${m.skills.map(s => `<li>${esc(s)}</li>`).join('')}</ul>`);
  m.sections.forEach(s => out.push(`<h2>${esc(s.judul)}</h2><ul>${s.items.map(ent).join('')}</ul>`));
  return out.join('');
}

function cvClose() {
  const o = document.getElementById('cvOverlay'); if (o) o.remove();
  document.body.classList.remove('cv-open');
}
function cvOpen(d, gaya, secs, lang) {
  const m = cvModel(d, secs, lang);
  cvClose();
  const modern = gaya !== 'ats';
  const ov = document.createElement('div'); ov.id = 'cvOverlay';
  ov.innerHTML = `<style>${CV_CSS}</style><style>@page{size:A4;margin:${modern ? '0' : '14mm 16mm'}}</style>
    <div class="cvbar"><small>Pratinjau tampil sebagai satu lembar panjang; pembagian halaman terlihat saat dicetak. Di jendela cetak pilih tujuan <b>Simpan sebagai PDF</b>, margin <b>Tidak ada</b>/Default, dan centang <b>Grafik latar belakang</b>.</small><span style="display:flex;gap:8px"><button class="cvb1" id="cvPrint" type="button">Cetak / Simpan PDF</button><button class="cvb2" id="cvX" type="button">Tutup</button></span></div>
    <div class="cvstage" data-nt><div class="cvsheet ${modern ? 'cv-modern' : 'cv-ats'}" id="cvSheet">${modern ? cvBuildModern(m) : cvBuildAts(m)}</div></div>`;
  document.body.appendChild(ov); document.body.classList.add('cv-open');
  const sh = document.getElementById('cvSheet');
  const fit = () => { const w = ov.clientWidth - 20; sh.style.zoom = w < 794 ? (w / 794).toFixed(3) : 1; };
  fit(); window.addEventListener('resize', fit);
  document.getElementById('cvX').onclick = () => { window.removeEventListener('resize', fit); cvClose(); };
  document.getElementById('cvPrint').onclick = () => { try { window.print(); } catch (e) { toast('Tidak bisa mencetak', 'Buka aplikasi di tab sendiri lalu coba lagi.', 'bad'); } };
}

window.__ok2=1;
