window.__B=(window.__B||'')+'7,';

// \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
// 8. BOOT
// \u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550\u2550
function hideOverlay() {
  const o = $('#loadingOverlay');
  if (window.__prog) window.__prog(100);   // bilah penuh dulu, lalu layar memudar
  if (o) setTimeout(() => { o.style.opacity = '0'; setTimeout(() => { o.style.display = 'none'; }, 300); }, 160);
}
async function boot() {
  try { S.theme = localStorage.getItem('ss_theme') || 'light'; } catch (e) { /* abaikan */ }
  applyTheme();
  loadSess();
  bootLoad();                       // data publik dari penyimpanan lokal: halaman bisa tampil seketika
  if (window.__prog) window.__prog(S.boot ? 78 : 58);
  if (S.boot) S.profil = S.boot.profil;
  langInit();                        // bahasa pilihan pengunjung (ID/EN) dipulihkan sebelum halaman digambar
  renderNav(); renderAuth(); renderFooter();
  if (S.boot) applyBoot();
  if (S.token) call('checkSession', S.token).then(s => { if (!s) clearSess(); else { S.role = s.role; S.email = s.email; saveSess(); renderAuth(); } }).catch(() => { /* abaikan */ });
  const I = window.__INIT || {};
  if (S.boot) bootRefresh().then(() => prefetchPosts()).catch(() => { /* tetap pakai cache */ });
  if (I.unggah) await navigateTo('unggah', { token: I.unggah });
  else if (I.status) await navigateTo('status', { kode: I.status });
  else if (I.page && I.page !== 'beranda' && ROUTES[I.page] && PUB_PAGES.indexOf(I.page) >= 0) await navigateTo(I.page);   // tautan dalam, mis. situs/#/publikasi
  else await navigateTo('beranda');
  hideOverlay();
  if (!S.boot) bootRefresh().catch(() => { /* abaikan */ });   // kegagalan pemuatan awal sudah tampil di halaman
  setTimeout(prefetchPosts, 2500);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
