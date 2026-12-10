/* Sentara Akupunktur - Frontend PWA (Tahap 1 - 4) */
(function () {
  'use strict';

  var API = window.SENTARA_API_URL || '';

  /* ---------- util ---------- */
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  var rp = function (n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); };

  var ICONS = {
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    dots: '<circle class="f" cx="12" cy="5" r="1.8"/><circle class="f" cx="12" cy="12" r="1.8"/><circle class="f" cx="12" cy="19" r="1.8"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    eyeoff: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="m3 3 18 18"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.2 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
    userplus: '<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3.1-7 7-7s7 3 7 7M19 8v6M16 11h6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.5 2.9-6 6.5-6s6.5 2.5 6.5 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5c2 .7 3.5 2.6 3.5 5.5"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    down: '<path d="M3 7l6 6 4-4 8 8"/><path d="M15 17h6v-6"/>',
    up: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    pkg: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    pencil: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m14 6 4 4"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    power: '<path d="M12 3v9"/><path d="M6.3 6.3a8 8 0 1 0 11.4 0"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    logout: '<path d="M9 4H5v16h4M16 8l4 4-4 4M20 12H9"/>',
    home: '<path d="M3 11 12 4l9 7v9H3z"/><path d="M9 20v-6h6v6"/>',
    clip: '<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9zM9 12h6M9 16h4"/>',
    card: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 11h18"/>',
    book: '<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
    msg: '<path d="M4 5h16v11H9l-5 4z"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
    cam: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="14" r="3.5"/>',
    file: '<path d="M7 3h8l4 4v14H7z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>'
  };
  var ic = function (n, cls) {
    return '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[n] + '</svg>';
  };

  /* ---------- state ---------- */
  var state = {
    token: store.get('sentara_token') || '',
    user: null,
    page: store.get('sentara_page') || 'dashboard',
    patients: null,
    q: '',
    status: 'all',
    loginMsg: ''
  };
  try { state.user = JSON.parse(store.get('sentara_user') || 'null'); } catch (e) { state.user = null; }
  if (!state.token) state.user = null;

  function saveSession() {
    store.set('sentara_token', state.token);
    store.set('sentara_user', JSON.stringify(state.user));
  }

  /* ---------- API ---------- */
  async function api(action, data) {
    if (!API || API.indexOf('GANTI') === 0) throw new Error('URL Web App belum diisi pada file config.js.');
    var res;
    try {
      // tanpa header khusus -> "simple request", tidak memicu preflight CORS pada Apps Script
      res = await fetch(API, { method: 'POST', body: JSON.stringify({ action: action, token: state.token, data: data || {} }) });
    } catch (e) {
      throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet.');
    }
    var j;
    try { j = await res.json(); } catch (e) { throw new Error('Respons server tidak valid. Pastikan URL Web App benar dan akses "Siapa saja".'); }
    if (!j.ok) {
      if (/^Sesi/.test(j.error || '') || /Akun tidak aktif atau terkunci/.test(j.error || '')) doLogout(j.error);
      throw new Error(j.error || 'Terjadi kesalahan.');
    }
    return normDT(action, j.data);
  }
  /* Samakan format tanggal dari server (jaga-jaga bila Sheet mengembalikan format lain) */
  function normS(s) {
    if (typeof s !== 'string' || /^\d{4}-\d{2}-\d{2}/.test(s) || !s) return s;
    var d = new Date(s); if (isNaN(d)) return s;
    var z = function (n) { return ('0' + n).slice(-2); };
    return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()) + 'T' + z(d.getHours()) + ':' + z(d.getMinutes()) + ':' + z(d.getSeconds());
  }
  function normDT(action, data) {
    var F = { 'rm.list': ['tanggal'], 'pay.list': ['tanggal'], 'exp.list': ['tanggal'], 'paket.list': ['mulai', 'kedaluwarsa'], 'patients.list': ['dibuat'] }[action];
    if (F && Array.isArray(data)) data.forEach(function (o) { F.forEach(function (k) { if (o && o[k]) o[k] = normS(o[k]); }); });
    return data;
  }

  /* ---------- toast & modal ---------- */
  var toastT;
  function toast(msg, bad) {
    var old = $('.toast'); if (old) old.remove();
    var t = document.createElement('div');
    t.className = 'toast' + (bad ? ' bad' : '');
    t.textContent = msg;
    document.body.appendChild(t);
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.remove(); }, 3200);
  }

  function openModal(title, html, opts) {
    closeModal();
    var w = document.createElement('div');
    w.className = 'modal-wrap'; w.id = 'modalWrap';
    w.innerHTML = '<div class="modal ' + ((opts && opts.wide) ? 'wide' : '') + '" role="dialog" aria-modal="true">' +
      '<div class="mh"><h3>' + esc(title) + '</h3><button type="button" data-close aria-label="Tutup">' + ic('x') + '</button></div>' +
      '<div id="mBody">' + html + '</div></div>';
    w.addEventListener('click', function (e) {
      if (e.target === w || e.target.closest('[data-close]')) closeModal();
    });
    document.body.appendChild(w);
    return w;
  }
  function closeModal() { var w = $('#modalWrap'); if (w) w.remove(); }

  function busy(btn, on, label) {
    if (!btn) return;
    if (on) { btn.dataset.l = btn.innerHTML; btn.innerHTML = label || 'Memproses…'; btn.disabled = true; }
    else { btn.innerHTML = btn.dataset.l || btn.innerHTML; btn.disabled = false; }
  }
  function showErr(id, msg) {
    var el = $('#' + id); if (!el) return;
    el.textContent = msg; el.classList.toggle('hidden', !msg);
  }

  /* ---------- LOGIN ---------- */
  function renderLogin() {
    $('#app').innerHTML =
      '<div class="login-wrap"><div class="login-card">' +
      '<img class="logo" src="logo.png" alt="Logo Sentara Akupunktur">' +
      '<h1>SENTARA AKUPUNKTUR</h1>' +
      '<p class="sub">Sistem Manajemen Visit &amp; Rekam Medis TCM</p>' +
      '<form id="lf" novalidate>' +
      '<label class="lb" for="lu">Username</label>' +
      '<div class="field">' + ic('user') + '<input id="lu" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="Masukkan username"></div>' +
      '<label class="lb" for="lp">Password</label>' +
      '<div class="field">' + ic('lock') + '<input id="lp" type="password" autocomplete="current-password" placeholder="Masukkan password">' +
      '<button type="button" class="eye" id="eye" aria-label="Tampilkan password">' + ic('eye') + '</button></div>' +
      '<div class="err ' + (state.loginMsg ? '' : 'hidden') + '" id="lerr">' + esc(state.loginMsg) + '</div>' +
      '<button class="btn btn-grad btn-block" id="lbtn" type="submit">Masuk ke Sistem ' + ic('arrow') + '</button>' +
      '</form>' +
      '<div class="login-sep"></div>' +
      '<button class="link-green" id="lfb" type="button">' + ic('star') + ' Formulir Kritik &amp; Saran Pasien</button>' +
      '</div></div>';
    state.loginMsg = '';
    $('#eye').onclick = function () {
      var p = $('#lp'), show = p.type === 'password';
      p.type = show ? 'text' : 'password';
      this.innerHTML = ic(show ? 'eyeoff' : 'eye');
    };
    $('#lfb').onclick = feedbackForm;
    $('#lf').onsubmit = async function (ev) {
      ev.preventDefault();
      var u = $('#lu').value.trim(), p = $('#lp').value, b = $('#lbtn');
      if (!u || !p) { showErr('lerr', 'Isi username dan password.'); return; }
      showErr('lerr', ''); busy(b, true);
      try {
        var r = await api('login', { username: u, password: p });
        state.token = r.token; state.user = r.user; state.page = 'dashboard'; state.patients = null;
        saveSession(); render();
      } catch (e) { busy(b, false); showErr('lerr', e.message); }
    };
  }

  function doLogout(msg) {
    state.token = ''; state.user = null; state.patients = null;
    store.del('sentara_token'); store.del('sentara_user');
    state.loginMsg = typeof msg === 'string' ? msg : '';
    closeModal(); closeMenu(); render();
  }

  /* ---------- SHELL ---------- */
  var PAGES = {
    dashboard: ['Dashboard', 'Ringkasan aktivitas klinik'],
    pasien: ['Manajemen Data Pasien', 'Database identitas pasien, pencarian RM & riwayat lengkap'],
    rekam: ['Rekam Medis Elektronik', 'Anamnesis, pemeriksaan, diagnosa TCM & tindakan'],
    kasus: ['Kasus', '12 kategori kasus: pengertian medis, TCM, sindrom & titik'],
    jadwal: ['Jadwal Terapi', 'Kalender terapi, pengingat pasien'],
    layanan: ['Layanan & Paket', 'Harga layanan, paket, kuota sesi & masa berlaku'],
    bayar: ['Pembayaran', 'Transaksi, invoice, pengeluaran & rekap kas'],
    kritik: ['Kritik & Saran', 'Masukan dari pasien'],
    laporan: ['Laporan Bulanan', 'Ringkasan klinik, ekspor Excel & PDF'],
    backup: ['Backup & Pemulihan', 'Cadangan data dan pemulihan data terhapus']
  };
  var SOON = [];

  function renderShell() {
    var nav = [['dashboard', 'home', 'Dashboard'], ['pasien', 'users', 'Data Pasien'], ['rekam', 'clip', 'Rekam Medis'], ['kasus', 'book', 'Kasus'], ['jadwal', 'calendar', 'Jadwal Terapi'], ['layanan', 'pkg', 'Layanan & Paket'], ['bayar', 'card', 'Pembayaran'], ['kritik', 'msg', 'Kritik & Saran']].concat(state.user.role === 'admin' ? [['laporan', 'file', 'Laporan Bulanan'], ['backup', 'lock', 'Backup & Pemulihan']] : []).map(function (n) {
      return '<button class="nav" data-nav="' + n[0] + '">' + ic(n[1]) + n[2] + '</button>';
    }).join('') + SOON.map(function (n) {
      return '<button class="nav dis" data-soon>' + ic(n[0]) + n[1] + '<small>Segera</small></button>';
    }).join('');
    $('#app').innerHTML =
      '<div class="scrim" id="scrim"></div>' +
      '<aside class="drawer" id="drawer"><div class="brand"><img src="logo.png" alt=""><div><b>Sentara</b><span>Akupunktur</span></div></div>' + nav +
      '<div class="who"><b id="whoN"></b><span id="whoR"></span></div></aside>' +
      '<header class="top"><button class="icon-btn" id="btnMenu" aria-label="Menu">' + ic('menu') + '</button>' +
      '<div class="ttl"><h2 id="ttl"></h2><p id="sub"></p></div>' +
      '<button class="pill-btn act" id="btnForm">' + ic('star') + ' Tampilan Form Pasien</button>' +
      '<button class="icon-btn" id="btnDots" aria-label="Menu lainnya">' + ic('dots') + '</button></header>' +
      '<main id="view"></main>';
    $('#whoN').textContent = state.user.nama;
    $('#whoR').textContent = state.user.role === 'admin' ? 'Admin' : 'Petugas';

    var drawer = $('#drawer'), scrim = $('#scrim');
    var setDrawer = function (on) { drawer.classList.toggle('on', on); scrim.classList.toggle('on', on); };
    $('#btnMenu').onclick = function () { setDrawer(true); };
    scrim.onclick = function () { setDrawer(false); };
    drawer.addEventListener('click', function (e) {
      var n = e.target.closest('[data-nav]');
      if (n) { setDrawer(false); go(n.dataset.nav); }
      else if (e.target.closest('[data-soon]')) toast('Modul ini dibuat pada tahap berikutnya.');
    });
    $('#btnForm').onclick = feedbackForm;
    $('#btnDots').onclick = function (e) { e.stopPropagation(); toggleMenu(this); };
    loadPage();
  }

  function go(p) { staleCheck(); state.page = p; store.set('sentara_page', p); loadPage(); }

  function loadPage() {
    if (!PAGES[state.page] || (/^(laporan|backup)$/.test(state.page) && state.user.role !== 'admin')) state.page = 'dashboard';
    $('#ttl').textContent = PAGES[state.page][0];
    $('#sub').textContent = PAGES[state.page][1];
    $('#btnForm').classList.toggle('hidden', state.page !== 'pasien');
    document.querySelectorAll('.nav[data-nav]').forEach(function (b) { b.classList.toggle('on', b.dataset.nav === state.page); });
    window.scrollTo(0, 0);
    ({ pasien: pagePasien, rekam: pageRekam, kasus: pageKasus, jadwal: pageJadwal, layanan: pageLP, bayar: pageBayar, kritik: pageKritik, laporan: pageLaporan, backup: pageBackup }[state.page] || pageDashboard)();
  }

  /* ---------- menu titik tiga ---------- */
  function closeMenu() { var m = $('.menu'); if (m) m.remove(); }
  function toggleMenu(btn) {
    if ($('.menu')) { closeMenu(); return; }
    var admin = state.user.role === 'admin';
    var items = [
      ['form', 'star', 'Tampilan Form Pasien'],
      ['profil', 'user', 'Profil & Password'],
      ['refresh', 'activity', 'Muat Ulang Data']
    ];
    if (admin) items.push(['hr'], ['users', 'users', 'Pengguna & Hak Akses'], ['loglogin', 'clock', 'Riwayat Login'], ['logubah', 'file', 'Riwayat Perubahan Data']);
    items.push(['hr'], ['logout', 'logout', 'Keluar']);
    var m = document.createElement('div');
    m.className = 'menu';
    m.innerHTML = items.map(function (i) {
      return i[0] === 'hr' ? '<hr>' : '<button data-m="' + i[0] + '" class="' + (i[0] === 'logout' ? 'danger' : '') + '">' + ic(i[1]) + i[2] + '</button>';
    }).join('');
    var r = btn.getBoundingClientRect();
    m.style.top = (r.bottom + 8) + 'px';
    m.style.right = Math.max(12, window.innerWidth - r.right) + 'px';
    m.onclick = function (e) {
      var b = e.target.closest('[data-m]'); if (!b) return;
      closeMenu();
      ({ form: feedbackForm, profil: profileForm, refresh: refreshAll, users: usersModal, loglogin: function () { logsModal('login'); }, logubah: function () { logsModal('ubah'); }, logout: doLogout })[b.dataset.m]();
    };
    document.body.appendChild(m);
  }
  document.addEventListener('click', function (e) { if (!e.target.closest('.menu')) closeMenu(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeMenu(); closeModal(); } });

  /* ---------- DASHBOARD ---------- */
  function errBox(msg) {
    return '<div class="card empty">' + esc(msg) + '<br><br><button class="btn btn-soft btn-sm" data-retry>Coba lagi</button></div>';
  }

  async function pageDashboard() {
    var v = $('#view');
    v.innerHTML = '<div class="grid">' + new Array(9).join('<div class="skel"></div>') + '</div>';
    try {
      var d = await api('dashboard');
      if (state.page !== 'dashboard') return;
      v.innerHTML = dashHtml(d);
    } catch (e) {
      if (state.page !== 'dashboard') return;
      v.innerHTML = errBox(e.message);
      v.querySelector('[data-retry]').onclick = pageDashboard;
    }
  }

  function dashHtml(d) {
    var cards = [
      ['users', 'c-blue', d.totalPasien, 'Total Pasien Terdaftar'],
      ['userplus', 'c-green', d.pasienBaruBulan, 'Pasien Baru Bulan Ini'],
      ['calendar', 'c-amber', d.terjadwal, 'Pasien Terjadwal'],
      ['check', 'c-green', d.selesaiBulan, 'Selesai Terapi Bulan Ini'],
      ['down', 'c-red', rp(d.pengeluaranBulan), 'Pengeluaran Bulan Ini'],
      ['up', 'c-blue', rp(d.pendapatanBulan), 'Pendapatan Bulan Ini'],
      ['pkg', 'c-violet', d.paketAktif, 'Paket Terapi Aktif'],
      ['activity', 'c-amber', d.kasusTerbanyak, 'Kasus Terbanyak']
    ].map(function (c) {
      return '<div class="card stat"><div class="ic ' + c[1] + '">' + ic(c[0]) + '</div><div class="v">' + esc(c[2]) + '</div><div class="l">' + c[3] + '</div></div>';
    }).join('');

    var total = Math.max(1, d.totalPasien);
    var bar = function (name, n) {
      return '<div class="bar-row"><span class="n">' + name + '</span><div class="bar"><i style="width:' + Math.round(n / total * 100) + '%"></i></div><span class="c">' + n + '</span></div>';
    };
    var usia = Object.keys(d.demografi.usia).map(function (k) { return bar(k + ' th', d.demografi.usia[k]); }).join('');
    return '<div class="grid">' + cards + '</div>' +
      '<h3 class="sec">Demografi Pasien</h3><div class="two">' +
      '<div class="card panel"><h3>Jenis Kelamin</h3>' + bar('Laki-laki', d.demografi.L) + bar('Perempuan', d.demografi.P) + '</div>' +
      '<div class="card panel"><h3>Kelompok Usia</h3>' + usia + '</div></div>' +
      '<p style="color:var(--muted);font-size:13px;margin-top:18px">Pasien aktif: <b>' + d.pasienAktif + '</b> dari ' + d.totalPasien + ' pasien terdaftar.</p>';
  }

  /* ---------- PASIEN ---------- */
  /* Khusus perangkat Huawei/HarmonyOS: unduhan data-URL dan berbagi file sering tidak berjalan di browser/WebView-nya.
     Perangkat lain (Android biasa, iPhone) tetap memakai perilaku semula. */
  var IS_HUAWEI = /huawei|harmonyos|hmscore|hms\/|emui/i.test(navigator.userAgent);
  function openWA(url) { window.open(url, '_blank', 'noopener'); }
  /* Khusus Huawei: layar penuh gambar invoice agar bisa disimpan dengan tekan-lama, dibuka di tab baru, atau di-screenshot */
  function huaweiViewer(blob, url, name, waUrl) {
    var u = ''; try { u = URL.createObjectURL(blob); } catch (e) {}
    var w = openModal('Simpan gambar invoice',
      '<p class="hint" style="margin:0 0 8px;line-height:1.5">Tekan lama gambar di bawah, lalu pilih <b>Simpan gambar</b> atau <b>Bagikan</b>. Bisa juga <b>screenshot</b> layar ini, lalu lampirkan dari galeri.</p>' +
      '<img src="' + url + '" alt="' + esc(name) + '" style="width:100%;border-radius:10px;-webkit-touch-callout:default;-webkit-user-select:auto;user-select:auto">' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Tutup</button>' + (u ? '<button class="btn btn-soft" id="hvOpen">Buka di tab baru</button>' : '') + (waUrl ? '<button class="btn btn-grad" id="hvWa">Buka WhatsApp</button>' : '') + '</div>', { wide: true });
    var bo = $('#hvOpen', w); if (bo) bo.onclick = function () { window.open(u, '_blank'); };
    var bw = $('#hvWa', w); if (bw) bw.onclick = function () { openWA(waUrl); };
  }
  /* Salin gambar: coba Clipboard API, lalu cara cadangan (pilih gambar di elemen editable + execCommand) */
  function huaweiCopy(blob, url) {
    var viaEdit = function () {
      return new Promise(function (res) {
        try {
          var d = document.createElement('div'), im = document.createElement('img');
          d.contentEditable = 'true'; d.style.cssText = 'position:fixed;left:0;top:0;opacity:0.01;z-index:-1;width:300px';
          im.src = url; d.appendChild(im); document.body.appendChild(d);
          var go = function () {
            try { d.focus(); var r = document.createRange(); r.selectNode(im); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
              var ok = document.execCommand('copy'); s.removeAllRanges(); d.remove(); res(!!ok); } catch (e) { d.remove(); res(false); }
          };
          if (im.complete) go(); else im.onload = go;
        } catch (e) { res(false); }
      });
    };
    try { return navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]).then(function () { return true; }, viaEdit); } catch (e) { return viaEdit(); }
  }
  function huaweiSave(blob, name) { // unduh via blob (lebih andal daripada data-URL di WebView Huawei)
    try { var u = URL.createObjectURL(blob), b = document.createElement('a'); b.href = u; b.download = name + '.png'; document.body.appendChild(b); b.click(); b.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 5000); return true; } catch (e) { return false; }
  }
  function waLink(n) {
    var d = String(n || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.indexOf('0') === 0) d = '62' + d.slice(1); else if (d.indexOf('8') === 0) d = '62' + d;
    return 'https://wa.me/' + d;
  }

  function pagePasien() {
    var v = $('#view');
    v.innerHTML =
      '<div class="card toolbar">' +
      '<div class="search">' + ic('search') + '<input id="q" type="search" placeholder="Cari nama lengkap atau nomor RM..." autocomplete="off" value="' + esc(state.q) + '"></div>' +
      '<select id="st" aria-label="Filter status"><option value="all">Semua Status</option><option value="aktif">Aktif</option><option value="nonaktif">Tidak Aktif</option></select>' +
      '<button class="btn btn-grad" id="add">' + ic('userplus') + ' Tambah Pasien Baru</button></div>' +
      '<div class="card plist" id="plist"><div class="empty">Memuat data pasien…</div></div>';
    $('#st').value = state.status;
    $('#q').oninput = function () { state.q = this.value; renderRows(); };
    $('#st').onchange = function () { state.status = this.value; renderRows(); };
    $('#add').onclick = function () { patientForm(); };
    $('#plist').addEventListener('click', onListClick);
    if (state.patients) renderRows(); else loadPatients();
  }

  async function loadPatients() {
    try {
      state.patients = await api('patients.list');
      if (state.page === 'pasien') renderRows();
    } catch (e) {
      var l = $('#plist'); if (!l || state.page !== 'pasien') return;
      l.innerHTML = errBox(e.message);
      l.querySelector('[data-retry]').onclick = function () { l.innerHTML = '<div class="empty">Memuat data pasien…</div>'; loadPatients(); };
    }
  }

  function renderRows() {
    var l = $('#plist'); if (!l || !state.patients) return;
    var q = state.q.trim().toLowerCase(), isAdmin = state.user.role === 'admin';
    var rows = state.patients.filter(function (p) {
      if (state.status === 'aktif' && !p.aktif) return false;
      if (state.status === 'nonaktif' && p.aktif) return false;
      return !q || p.nama.toLowerCase().indexOf(q) > -1 || p.rm.toLowerCase().indexOf(q) > -1;
    }).sort(function (a, b) { return a.rm < b.rm ? 1 : -1; });

    if (!rows.length) {
      l.innerHTML = '<div class="empty">' + (state.patients.length ? 'Tidak ada pasien yang cocok dengan pencarian.' : 'Belum ada pasien. Klik "Tambah Pasien Baru" untuk memulai.') + '</div>';
      return;
    }
    l.innerHTML = '<div class="phead"><div>No. RM</div><div>Nama Lengkap</div><div>L/P &amp; Usia</div><div>No. WhatsApp</div><div>Pekerjaan &amp; Alamat</div><div>Status</div><div></div></div>' +
      rows.map(function (p) {
        var wl = waLink(p.wa);
        return '<div class="prow" data-rm="' + esc(p.rm) + '">' +
          '<div class="rm" data-act="detail">' + esc(p.rm) + '</div>' +
          '<div class="nm" data-act="detail">' + esc(p.nama) + '</div>' +
          '<div class="jk mut">' + (p.jk === 'L' ? 'Laki-laki' : 'Perempuan') + ' • ' + esc(p.usia) + ' thn</div>' +
          '<div class="wa-c">' + (wl ? '<a class="wa" target="_blank" rel="noopener" href="' + wl + '">' + ic('phone') + esc(p.wa) + '</a>' : '<span class="mut">-</span>') + '</div>' +
          '<div class="al mut">' + esc(p.pekerjaan || '-') + ' • ' + esc(p.alamat || '-') + '</div>' +
          '<div class="st"><span class="chip ' + (p.aktif ? 'on' : 'off') + '">' + (p.aktif ? 'Aktif' : 'Nonaktif') + '</span></div>' +
          '<div class="acts"><button data-act="edit" title="Edit" aria-label="Edit">' + ic('pencil') + '</button>' +
          '<button data-act="toggle" title="' + (p.aktif ? 'Nonaktifkan' : 'Aktifkan') + '" aria-label="Ubah status">' + ic('power') + '</button>' +
          (isAdmin ? '<button class="del" data-act="del" title="Hapus" aria-label="Hapus">' + ic('trash') + '</button>' : '') + '</div></div>';
      }).join('');
  }

  function findPatient(rm) { return (state.patients || []).filter(function (p) { return p.rm === rm; })[0]; }

  async function onListClick(e) {
    var b = e.target.closest('[data-act]'); if (!b) return;
    var row = b.closest('.prow'); if (!row) return;
    var p = findPatient(row.dataset.rm); if (!p) return;
    var act = b.dataset.act;
    if (act === 'detail') patientDetail(p);
    else if (act === 'edit') patientForm(p);
    else if (act === 'del') confirmDelete(p);
    else if (act === 'toggle') {
      b.disabled = true;
      try {
        var r = await api('patients.setActive', { rm: p.rm, aktif: !p.aktif });
        replacePatient(r); renderRows();
        toast(r.aktif ? 'Pasien diaktifkan.' : 'Pasien dinonaktifkan.');
      } catch (er) { b.disabled = false; toast(er.message, true); }
    }
  }

  function replacePatient(r) {
    var i = state.patients.findIndex(function (x) { return x.rm === r.rm; });
    if (i > -1) state.patients[i] = r; else state.patients.unshift(r);
  }

  function patientForm(p) {
    p = p || {};
    var edit = !!p.rm;
    var w = openModal(edit ? 'Edit Data Pasien' : 'Tambah Pasien Baru',
      '<form id="pf" novalidate>' +
      (edit ? '<div class="f-row"><label>Nomor RM</label><input class="inp" value="' + esc(p.rm) + '" readonly></div>' : '') +
      '<div class="f-row"><label>Nama Lengkap *</label><input class="inp" name="nama" autocomplete="off" value="' + esc(p.nama || '') + '"></div>' +
      '<div class="f-row"><label>Jenis Kelamin *</label><div class="seg">' +
      '<label><input type="radio" name="jk" value="L"' + (p.jk === 'L' ? ' checked' : '') + '><span>Laki-laki</span></label>' +
      '<label><input type="radio" name="jk" value="P"' + (p.jk === 'P' ? ' checked' : '') + '><span>Perempuan</span></label></div></div>' +
      '<div class="f-2"><div class="f-row"><label>Usia (tahun) *</label><input class="inp" name="usia" type="number" min="0" max="120" inputmode="numeric" value="' + esc(p.usia === undefined ? '' : p.usia) + '"></div>' +
      '<div class="f-row"><label>Nomor WhatsApp</label><input class="inp" name="wa" type="tel" inputmode="tel" placeholder="08xxxxxxxxxx" value="' + esc(p.wa || '') + '"></div></div>' +
      '<div class="f-row"><label>Alamat Lengkap</label><textarea name="alamat">' + esc(p.alamat || '') + '</textarea></div>' +
      '<div class="f-row"><label>Pekerjaan</label><input class="inp" name="pekerjaan" value="' + esc(p.pekerjaan || '') + '"></div>' +
      '<div class="err hidden" id="pfErr"></div>' +
      '<div class="m-actions"><button type="button" class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" type="submit">Simpan</button></div></form>');
    $('#pf', w).onsubmit = async function (ev) {
      ev.preventDefault();
      var fd = new FormData(this), btn = this.querySelector('[type=submit]');
      var data = { rm: p.rm || '', nama: fd.get('nama'), jk: fd.get('jk') || '', usia: fd.get('usia'), wa: fd.get('wa'), alamat: fd.get('alamat'), pekerjaan: fd.get('pekerjaan') };
      if (!String(data.nama).trim()) return showErr('pfErr', 'Nama lengkap wajib diisi.');
      if (!data.jk) return showErr('pfErr', 'Pilih jenis kelamin.');
      if (data.usia === '') return showErr('pfErr', 'Usia wajib diisi.');
      showErr('pfErr', ''); busy(btn, true, 'Menyimpan…');
      try {
        var r = await api('patients.save', data);
        replacePatient(r); closeModal(); if (state.page === 'pasien') renderRows();
        toast(edit ? 'Data pasien diperbarui.' : 'Pasien baru tersimpan: ' + r.rm);
      } catch (er) { busy(btn, false); showErr('pfErr', er.message); }
    };
    var f = $('[name=nama]', w); if (f && !edit) f.focus();
  }

  function patientDetail(p) {
    var wl = waLink(p.wa);
    var w = openModal('Detail Pasien',
      '<dl class="kv">' +
      '<dt>No. RM</dt><dd>' + esc(p.rm) + '</dd><dt>Nama</dt><dd>' + esc(p.nama) + '</dd>' +
      '<dt>Jenis kelamin</dt><dd>' + (p.jk === 'L' ? 'Laki-laki' : 'Perempuan') + '</dd><dt>Usia</dt><dd>' + esc(p.usia) + ' tahun</dd>' +
      '<dt>WhatsApp</dt><dd>' + (wl ? '<a class="wa" style="color:var(--green-d)" target="_blank" rel="noopener" href="' + wl + '">' + esc(p.wa) + '</a>' : '-') + '</dd>' +
      '<dt>Alamat</dt><dd>' + esc(p.alamat || '-') + '</dd><dt>Pekerjaan</dt><dd>' + esc(p.pekerjaan || '-') + '</dd>' +
      '<dt>Status</dt><dd>' + (p.aktif ? 'Aktif' : 'Tidak aktif') + '</dd></dl>' +
      '<div class="tabs"><button class="on" data-t="rm">Riwayat Rekam Medis</button><button data-t="pay">Riwayat Pembayaran</button></div>' +
      '<div id="tabBody" style="padding:6px 0"></div>' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Tutup</button><button class="btn btn-soft" id="dEdit">' + ic('pencil') + ' Edit</button></div>', { wide: true });
    var set = async function (t) {
      var tb = $('#tabBody', w); if (!tb) return;
      tb.innerHTML = '<div class="empty" style="padding:18px 8px">Memuat…</div>';
      try {
        await Promise.all([ensure('records', 'rm.list'), ensure('pay', 'pay.list'), ensure('patients', 'patients.list')]);
        if (!$('#tabBody', w)) return;
        if (t === 'pay') {
          var ps = state.pay.filter(function (x) { return x.rm === p.rm; }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : -1; });
          var ds = dpOutstanding().filter(function (x) { return x.rm === p.rm; });
          if (!ps.length) { tb.innerHTML = '<div class="empty" style="padding:18px 8px">Belum ada pembayaran untuk pasien ini.</div>'; return; }
          tb.innerHTML = (ds.length ? '<div class="note" style="margin:0 0 10px">DP belum lunas: <b>' + rp(ds.reduce(function (s, x) { return s + x.sisa; }, 0)) + '</b> (' + ds.length + ' tagihan)</div>' : '') +
            '<p class="hint" style="margin:0 0 8px">Ketuk baris untuk melihat invoice.</p>' + ps.map(function (x) {
              var ref = x.tipe === 'refund';
              return '<div class="lrow" data-pid="' + esc(x.id) + '" style="cursor:pointer"><div class="lm"><b>' + fmtD(x.tanggal) + ' • ' + esc(x.inv) + '</b><span class="mut">' + (ref ? 'Refund' : x.jenis === 'dp' ? 'DP' : 'Lunas') + ' • ' + (x.metode === 'transfer' ? 'Transfer' : 'Tunai') + (!ref && x.tagihan ? ' • Tagihan ' + rp(x.tagihan) : '') + '</span></div><div class="lp ' + (ref ? 'neg' : '') + '">' + (ref ? '− ' : '') + rp(x.jumlah) + '</div></div>';
            }).join('');
          return;
        }
        var rs = state.records.filter(function (r) { return r.rm === p.rm; }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : -1; });
        if (!rs.length) { tb.innerHTML = '<div class="empty" style="padding:18px 8px">Belum ada rekam medis untuk pasien ini.</div>'; return; }
        tb.innerHTML = '<p class="hint" style="margin:0 0 8px">' + rs.length + ' tindakan. Ketuk untuk melihat detail.</p>' + rs.map(function (r) {
          return '<div class="card jitem" data-rid="' + esc(r.id) + '" style="cursor:pointer;margin-bottom:8px"><div class="jt"><b>' + fmtTgl(r.tanggal) + '</b>' + stChip(r.status) + '</div>' +
            '<div class="mut" style="margin-top:4px"><b>' + esc(r.kasus || '-') + '</b>' + (layNames(r) ? ' • ' + esc(layNames(r)) : '') + '</div>' + (r.titik ? '<div class="mut" style="font-size:12.5px">Titik: ' + esc(r.titik) + '</div>' : '') + '</div>';
        }).join('');
      } catch (e) { if ($('#tabBody', w)) tb.innerHTML = '<div class="empty" style="padding:18px 8px">' + esc(e.message) + '</div>'; }
    };
    set('rm');
    w.querySelector('.tabs').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      set(b.dataset.t);
    };
    $('#tabBody', w).addEventListener('click', function (e) {
      var r = e.target.closest('[data-rid]'), y = e.target.closest('[data-pid]');
      if (r) { var rec = state.records.filter(function (x) { return x.id === r.dataset.rid; })[0]; if (rec) recDetail(rec); }
      else if (y) { var pay = state.pay.filter(function (x) { return x.id === y.dataset.pid; })[0]; if (pay) invoiceModal(pay); }
    });
    $('#dEdit', w).onclick = function () { patientForm(p); };
  }

  function confirmDelete(p) {
    var w = openModal('Hapus Data Pasien',
      '<p style="margin:0 0 6px;line-height:1.5">Hapus <b>' + esc(p.nama) + '</b> (' + esc(p.rm) + ')?</p>' +
      '<p style="margin:0;color:var(--muted);font-size:13.5px;line-height:1.5">Pasien akan disembunyikan dari aplikasi. Datanya tetap tersimpan di Google Sheet sehingga masih bisa dipulihkan oleh admin.</p>' +
      '<div class="err hidden" id="dErr"></div>' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Batal</button><button class="btn btn-red" id="dOk">Ya, hapus</button></div>');
    $('#dOk', w).onclick = async function () {
      busy(this, true, 'Menghapus…');
      try {
        await api('patients.delete', { rm: p.rm });
        state.patients = state.patients.filter(function (x) { return x.rm !== p.rm; });
        closeModal(); renderRows(); toast('Data pasien dihapus.');
      } catch (e) { busy(this, false); showErr('dErr', e.message); }
    };
  }

  /* ---------- KRITIK & SARAN (form pasien) ---------- */
  function feedbackForm() {
    var rating = 0;
    var w = openModal('Kritik & Saran',
      '<p style="margin:0 0 14px;color:var(--muted);text-align:center">Bagaimana pengalaman Anda di Sentara Akupunktur?</p>' +
      '<form id="ff" novalidate><div class="stars" id="stars">' +
      [1, 2, 3, 4, 5].map(function (n) { return '<button type="button" data-n="' + n + '" aria-label="' + n + ' bintang">' + ic('star') + '</button>'; }).join('') + '</div>' +
      '<div class="f-row"><label>Nama (boleh dikosongkan)</label><input class="inp" name="nama" autocomplete="off"></div>' +
      '<div class="f-row"><label>Kritik / Saran *</label><textarea name="pesan" maxlength="1000"></textarea></div>' +
      '<div class="err hidden" id="fErr"></div>' +
      '<div class="m-actions"><button type="button" class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" type="submit">Kirim</button></div></form>');
    $('#stars', w).onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      rating = Number(b.dataset.n);
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', Number(x.dataset.n) <= rating); });
    };
    $('#ff', w).onsubmit = async function (ev) {
      ev.preventDefault();
      var fd = new FormData(this), btn = this.querySelector('[type=submit]');
      if (!rating) return showErr('fErr', 'Pilih jumlah bintang.');
      if (!String(fd.get('pesan')).trim()) return showErr('fErr', 'Tuliskan kritik atau saran Anda.');
      showErr('fErr', ''); busy(btn, true, 'Mengirim…');
      try {
        await api('feedback.submit', { bintang: rating, nama: fd.get('nama'), pesan: fd.get('pesan') });
        $('#mBody').innerHTML = '<div class="empty"><div style="font-size:42px">🙏</div><b style="color:var(--ink);font-size:18px">Terima kasih!</b><p>Masukan Anda sudah kami terima.</p><button class="btn btn-grad btn-sm" data-close>Tutup</button></div>';
      } catch (er) { busy(btn, false); showErr('fErr', er.message); }
    };
  }

  /* ---------- PROFIL ---------- */
  function profileForm() {
    var u = state.user;
    var w = openModal('Profil & Password',
      '<form id="prf" novalidate>' +
      '<div class="f-row"><label>Nama</label><input class="inp" name="nama" value="' + esc(u.nama) + '"></div>' +
      '<div class="f-row"><label>Username</label><input class="inp" name="username" autocapitalize="off" value="' + esc(u.username) + '"></div>' +
      '<p style="margin:18px 0 10px;font-weight:800">Ganti password <span style="font-weight:500;color:var(--muted)">(kosongkan jika tidak diganti)</span></p>' +
      '<div class="f-row"><label>Password lama</label><input class="inp" type="password" name="lama" autocomplete="current-password"></div>' +
      '<div class="f-row"><label>Password baru (min. 6 karakter)</label><input class="inp" type="password" name="baru" autocomplete="new-password"></div>' +
      '<div class="err hidden" id="prErr"></div>' +
      '<div class="m-actions"><button type="button" class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" type="submit">Simpan</button></div></form>');
    $('#prf', w).onsubmit = async function (ev) {
      ev.preventDefault();
      var fd = new FormData(this), btn = this.querySelector('[type=submit]');
      showErr('prErr', ''); busy(btn, true, 'Menyimpan…');
      try {
        var r = await api('account.update', { nama: fd.get('nama'), username: fd.get('username'), passwordLama: fd.get('lama'), passwordBaru: fd.get('baru') });
        state.token = r.token; state.user = r.user; saveSession();
        closeModal(); $('#whoN').textContent = state.user.nama; toast('Profil diperbarui.');
      } catch (er) { busy(btn, false); showErr('prErr', er.message); }
    };
  }

  /* ---------- PENGGUNA (admin) ---------- */
  async function usersModal() {
    var w = openModal('Pengguna & Hak Akses', '<div class="empty">Memuat…</div>', { wide: true });
    try {
      var list = await api('users.list');
      var body = $('#mBody', w); if (!body) return;
      body.innerHTML = '<div class="m-actions" style="margin:0 0 12px"><button class="btn btn-grad btn-sm" id="uAdd" style="flex:none">' + ic('userplus') + ' Tambah Pengguna</button></div>' +
        '<div class="tbl-wrap"><table class="tbl"><thead><tr><th>Nama</th><th>Username</th><th>Peran</th><th>Status</th><th></th></tr></thead><tbody>' +
        list.map(function (u) {
          return '<tr><td><b>' + esc(u.nama) + '</b></td><td>' + esc(u.username) + '</td><td>' + (u.role === 'admin' ? 'Admin' : 'Petugas') + '</td><td>' +
            (u.terkunci ? '<span class="chip off">Terkunci</span>' : u.aktif ? '<span class="chip on">Aktif</span>' : '<span class="chip off">Nonaktif</span>') +
            '</td><td><button class="btn btn-gray btn-sm" data-uid="' + esc(u.id) + '">Edit</button></td></tr>';
        }).join('') + '</tbody></table></div>';
      $('#uAdd', w).onclick = function () { userForm(null); };
      body.onclick = function (e) {
        var b = e.target.closest('[data-uid]'); if (!b) return;
        userForm(list.filter(function (x) { return x.id === b.dataset.uid; })[0]);
      };
    } catch (e) { var bd = $('#mBody'); if (bd) bd.innerHTML = errBox(e.message); }
  }

  function userForm(u) {
    var edit = !!u; u = u || { role: 'petugas', aktif: true, terkunci: false };
    var w = openModal(edit ? 'Edit Pengguna' : 'Tambah Pengguna',
      '<form id="uf" novalidate>' +
      '<div class="f-row"><label>Nama</label><input class="inp" name="nama" value="' + esc(u.nama || '') + '"></div>' +
      '<div class="f-row"><label>Username</label><input class="inp" name="username" autocapitalize="off" value="' + esc(u.username || '') + '"' + (edit ? ' readonly' : '') + '></div>' +
      '<div class="f-row"><label>Peran</label><select name="role"><option value="petugas"' + (u.role === 'petugas' ? ' selected' : '') + '>Petugas</option><option value="admin"' + (u.role === 'admin' ? ' selected' : '') + '>Admin (seluruh pengaturan dan data)</option></select></div>' +
      '<div class="f-row"><label>' + (edit ? 'Reset password (kosongkan jika tidak diubah)' : 'Password (min. 6 karakter)') + '</label><input class="inp" name="password" type="text" autocomplete="off"></div>' +
      (edit ? '<div class="f-2"><label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" name="aktif"' + (u.aktif ? ' checked' : '') + '> Akun aktif</label>' +
        '<label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" name="terkunci"' + (u.terkunci ? ' checked' : '') + '> Akun terkunci</label></div>' : '') +
      '<div class="err hidden" id="uErr"></div>' +
      '<div class="m-actions"><button type="button" class="btn btn-gray" id="uBack">Kembali</button><button class="btn btn-grad" type="submit">Simpan</button></div></form>');
    $('#uBack', w).onclick = usersModal;
    $('#uf', w).onsubmit = async function (ev) {
      ev.preventDefault();
      var fd = new FormData(this), btn = this.querySelector('[type=submit]');
      var data = { nama: fd.get('nama'), role: fd.get('role'), password: fd.get('password') };
      if (edit) { data.id = u.id; data.aktif = fd.get('aktif') === 'on'; data.terkunci = fd.get('terkunci') === 'on'; if (!data.password) delete data.password; }
      else data.username = fd.get('username');
      showErr('uErr', ''); busy(btn, true, 'Menyimpan…');
      try { await api('users.save', data); toast('Pengguna tersimpan.'); usersModal(); }
      catch (er) { busy(btn, false); showErr('uErr', er.message); }
    };
  }

  /* ---------- RIWAYAT LOGIN / PERUBAHAN (admin) ---------- */
  async function logsModal(kind) {
    var w = openModal(kind === 'login' ? 'Riwayat Login' : 'Riwayat Perubahan Data', '<div class="empty">Memuat…</div>', { wide: true });
    try {
      var rows = await api(kind === 'login' ? 'logs.login' : 'logs.ubah');
      var body = $('#mBody', w); if (!body) return;
      if (!rows.length) { body.innerHTML = '<div class="empty">Belum ada riwayat.</div>'; return; }
      body.innerHTML = '<div class="tbl-wrap"><table class="tbl"><thead><tr>' +
        (kind === 'login' ? '<th>Waktu</th><th>Username</th><th>Status</th>' : '<th>Waktu</th><th>User</th><th>Aksi</th><th>Data</th>') +
        '</tr></thead><tbody>' + rows.map(function (r) {
          return kind === 'login'
            ? '<tr><td>' + esc(r.waktu) + '</td><td>' + esc(r.username) + '</td><td>' + esc(r.status) + '</td></tr>'
            : '<tr><td>' + esc(r.waktu) + '</td><td>' + esc(r.user) + '</td><td>' + esc(r.aksi) + ' ' + esc(r.entitas) + '</td><td>' + esc(r.id) + (r.detail ? ' • ' + esc(r.detail) : '') + '</td></tr>';
        }).join('') + '</tbody></table></div>';
    } catch (e) { var bd = $('#mBody'); if (bd) bd.innerHTML = errBox(e.message); }
  }

  /* ================= TAHAP 2: REKAM MEDIS & KASUS ================= */
  state.records = null; state.kasus = null; state.layanan = null;
  state.rq = ''; state.rst = 'all'; state.rs = 'tanggal:-1'; state.kq = '';

  var KAT = ['Musculoskeletal (Otot, Tulang, dan Sendi)', 'Neuromuskular (Saraf dan Fungsi Otot)', 'Pain Management (Manajemen Nyeri)', 'Gastrointestinal (Pencernaan)', 'Respiratory dan ENT (Pernapasan dan THT)', 'Mental Health dan Sleep Disorders', "Gynecology dan Women's Health", 'Endocrine dan Metabolic Disorders', 'Cardiovascular (Jantung dan Pembuluh Darah)', 'Urology (Saluran Kemih)', 'Dermatology (Kulit)', 'Supportive dan Rehabilitation Care'];
  var KAT_NOTE = { 8: 'Diteliti sebagai terapi pendamping.', 9: 'Kasus yang diteliti. Bukan pengganti obat jantung, penanganan hipertensi, atau terapi emergensi.', 10: 'Kasus yang diteliti.', 11: 'Kasus yang diteliti.' };
  var STATUS = { terjadwal: ['Terjadwal', 'amber'], selesai: ['Selesai', 'on'], berhasil: ['Selesai', 'on'] };
  var ALAT = [['Elektrostimulator', 'Elektrostimulator'], ['Moksibusi', 'Moksibusi'], ['Kerik', 'Kerik'], ['Kop', 'Kop']];
  var OPT = {
    warna: ['Pucat', 'Merah muda (normal)', 'Merah', 'Merah tua', 'Ungu', 'Ungu kebiruan'],
    bentuk: ['Normal', 'Tipis', 'Gemuk', 'Bengkak', 'Pendek', 'Panjang'],
    lapisan: ['Tidak berlapis', 'Putih tipis', 'Putih tebal', 'Kuning', 'Kuning tebal', 'Abu-abu', 'Hitam', 'Mengelupas (peta lidah)'],
    tebal: ['Tipis', 'Sedang', 'Tebal'],
    lembap: ['Normal', 'Kering', 'Basah', 'Sangat basah'],
    retak: ['Tidak ada', 'Retakan halus', 'Retakan dalam', 'Retakan di tengah', 'Retakan banyak'],
    gigi: ['Tidak ada', 'Ada (sedikit)', 'Ada (jelas)'],
    tremor: ['Tidak ada', 'Tremor', 'Kaku', 'Menyimpang'],
    kedalaman: ['Normal', 'Dangkal (Fu)', 'Dalam (Chen)'],
    kecepatan: ['Normal', 'Lambat (Chi)', 'Cepat (Shuo)'],
    kekuatan: ['Normal', 'Kuat', 'Lemah'],
    kualitas: ['Normal', 'Tegang (Xian)', 'Licin (Hua)', 'Kasar (Se)', 'Halus (Xi)', 'Kosong (Xu)', 'Lainnya'],
    pos: ['Normal', 'Lemah', 'Kuat', 'Tegang', 'Licin', 'Kasar', 'Dangkal', 'Dalam', 'Cepat', 'Lambat'],
    nafsu: ['Baik', 'Menurun', 'Meningkat', 'Hilang nafsu makan'],
    bab: ['Normal', 'Konstipasi', 'Diare', 'Lembek', 'Tidak teratur'],
    bak: ['Normal', 'Sering', 'Sedikit', 'Nyeri / anyang-anyangan', 'Sering malam hari'],
    tidur: ['Baik', 'Sulit tidur', 'Sering terbangun', 'Banyak mimpi', 'Terlalu banyak tidur'],
    emosi: ['Stabil', 'Mudah marah', 'Cemas', 'Sedih', 'Khawatir berlebih', 'Takut', 'Stres / tertekan']
  };
  var MANIF = [
    ['Hati / Kandung Empedu', ['Pusing / Tekanan Darah Tinggi', 'Kaku Leher', 'Mata Merah', 'Pandangan Mata Kabur', 'Lidah Pahit', 'Nyeri Di Sepanjang Tubuh Bagian Lateral']],
    ['Jantung / Usus Halus', ['Insomnia', 'Palpitasi', 'Keringat Dingin', 'Jantung Berdebar-Debar', 'Nyeri Dada']],
    ['Limpa / Lambung', ['Lemah / Lesu', 'Kurang Nafsu Makan', 'Kelemahan Otot', 'Nyeri Epigastrik', 'Mual Muntah']],
    ['Paru-paru / Usus Besar', ['Sesak Nafas', 'Kulit Kering', 'Alergi', 'Batuk', 'Diare', 'Konstipasi']],
    ['Ginjal / Kandung Kemih', ['Nyeri Pinggang', 'Nyeri Lutut', 'Tinitus', 'Rambut Rontok', 'Rambut Beruban', 'Kelemahan Ekstremitas Bawah', 'Gangguan Perkemihan']],
    ['Sindroma Lainnya (meridian, Wei-Qi-Jing-Xue, faktor patogen, substansi vital, dsb.)', ['Stagnasi Qi Xue', 'Gangguan Meridian Lainnya']]
  ];

  function fmtTgl(s) {
    if (!s) return '-';
    var d = new Date(s); if (isNaN(d)) return esc(s);
    return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) + ' • ' + d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace('.', ':');
  }
  function nowLocal() { var d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); }
  async function ensure(key, action) { if (!state[key]) state[key] = await api(action); return state[key]; }
  function patName(rm) { var p = findPatient(rm); return p ? p.nama : '(pasien dihapus)'; }
  function layNames(r) { return (r.layanan || []).map(function (l) { return l.nama; }).join(', '); }
  function stChip(s) { var x = STATUS[s] || STATUS.terjadwal; return '<span class="chip ' + x[1] + '">' + x[0] + '</span>'; }
  function upsert(list, r, key) { var i = list.findIndex(function (x) { return x[key] === r[key]; }); if (i > -1) list[i] = r; else list.unshift(r); }
  function loadErr(el, msg, retry) { el.innerHTML = errBox(msg); el.querySelector('[data-retry]').onclick = retry; }

  /* ---- builder form ---- */
  function fT(n, l, v, ph, type) { return '<div class="f-row"><label>' + l + '</label><input class="inp" name="' + n + '"' + (type ? ' type="' + type + '"' : '') + ' value="' + esc(v || '') + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + ' autocomplete="off"></div>'; }
  function fA(n, l, v) { return '<div class="f-row"><label>' + l + '</label><textarea name="' + n + '">' + esc(v || '') + '</textarea></div>'; }
  function fS(n, l, o, v) { return '<div class="f-row"><label>' + l + '</label><select name="' + n + '"><option value="">— pilih —</option>' + o.map(function (x) { return '<option' + (x === v ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select></div>'; }
  function chips(n, items, sel) { return '<div class="chips">' + items.map(function (i) { return '<label><input type="checkbox" name="' + n + '" value="' + esc(i[0]) + '"' + (sel.indexOf(i[0]) > -1 ? ' checked' : '') + '><span>' + esc(i[1]) + '</span></label>'; }).join('') + '</div>'; }
  function det(t, b, open) { return '<details class="sect"' + (open ? ' open' : '') + '><summary>' + t + '</summary><div class="sb">' + b + '</div></details>'; }
  function grid(cls, arr) { return '<div class="' + cls + '">' + arr.join('') + '</div>'; }
  function collect(form) {
    var o = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.type === 'file' || el.type === 'button' || el.type === 'submit') return;
      if (el.type === 'checkbox') { o[el.name] = o[el.name] || []; if (el.checked) o[el.name].push(el.value); }
      else o[el.name] = el.value;
    });
    return o;
  }
  function readImg(file) {
    return new Promise(function (res, rej) {
      var fr = new FileReader();
      fr.onload = function () {
        var im = new Image();
        im.onload = function () {
          var s = Math.min(1, 900 / Math.max(im.width, im.height)), c = document.createElement('canvas');
          c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
          c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', 0.72));
        };
        im.onerror = rej; im.src = fr.result;
      };
      fr.onerror = rej; fr.readAsDataURL(file);
    });
  }

  /* ---- bantuan (gambar referensi) ---- */
  function helpModal(kind) {
    var H = kind === 'lidah' ? [['Diagnosis Lidah TCM', 'tcm-lidah.jpg']] : [['Wu Xing', 'tcm-wuxing.jpg'], ['Food Therapy', 'tcm-food.jpg']];
    var w = document.createElement('div'); w.className = 'modal-wrap'; w.style.zIndex = 80;
    w.innerHTML = '<div class="modal wide"><div class="mh"><h3>Bantuan</h3><button type="button" data-x aria-label="Tutup">' + ic('x') + '</button></div>' +
      (H.length > 1 ? '<div class="tabs">' + H.map(function (h, i) { return '<button type="button" class="' + (i ? '' : 'on') + '" data-i="' + i + '">' + h[0] + '</button>'; }).join('') + '</div>' : '') +
      '<div class="helpimg"><img id="hImg" src="' + H[0][1] + '" alt="' + H[0][0] + '"></div><p class="hint">Ketuk gambar untuk membuka ukuran penuh.</p></div>';
    w.addEventListener('click', function (e) {
      if (e.target === w || e.target.closest('[data-x]')) { w.remove(); return; }
      if (e.target.id === 'hImg') { window.open(e.target.src, '_blank'); return; }
      var b = e.target.closest('[data-i]'); if (!b) return;
      w.querySelectorAll('.tabs button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('#hImg', w).src = H[b.dataset.i][1];
    });
    document.body.appendChild(w);
  }

  /* ---- halaman daftar rekam medis ---- */
  var RCOL = [['tanggal', 'Tanggal'], ['rm', 'No. RM'], ['nama', 'Pasien'], ['kasus', 'Kasus'], ['layanan', 'Layanan'], ['status', 'Status']];
  function pageRekam() {
    var v = $('#view'), sortOpts = [['tanggal:-1', 'Tanggal terbaru'], ['tanggal:1', 'Tanggal terlama'], ['nama:1', 'Nama A–Z'], ['nama:-1', 'Nama Z–A'], ['kasus:1', 'Kasus A–Z'], ['status:1', 'Status']];
    v.innerHTML = '<div class="card toolbar"><div class="search">' + ic('search') + '<input id="rq" type="search" placeholder="Cari nama, nomor RM, atau kasus..." autocomplete="off" value="' + esc(state.rq) + '"></div>' +
      '<select id="rst" aria-label="Filter status"><option value="all">Semua Status</option><option value="terjadwal">Terjadwal</option><option value="selesai">Selesai</option></select>' +
      '<select id="rso" aria-label="Urutkan">' + sortOpts.map(function (o) { return '<option value="' + o[0] + '">Urutkan: ' + o[1] + '</option>'; }).join('') + '</select>' +
      '<button class="btn btn-grad" id="radd">' + ic('plus') + ' Tambah Tindakan</button></div><div class="card plist rlist" id="rlist"><div class="empty">Memuat rekam medis…</div></div>';
    $('#rst').value = state.rst; $('#rso').value = state.rs;
    $('#rq').oninput = function () { state.rq = this.value; renderRecs(); };
    $('#rst').onchange = function () { state.rst = this.value; renderRecs(); };
    $('#rso').onchange = function () { state.rs = this.value; renderRecs(); };
    $('#radd').onclick = function () { recForm(); };
    $('#rlist').addEventListener('click', onRecClick);
    var l = $('#rlist');
    Promise.all([ensure('patients', 'patients.list'), ensure('records', 'rm.list')]).then(function () { if (state.page === 'rekam' && $('#rlist')) renderRecs(); })
      .catch(function (e) { if (state.page === 'rekam' && $('#rlist')) loadErr(l, e.message, pageRekam); });
  }
  function sortVal(r, k) { return String(k === 'nama' ? patName(r.rm) : k === 'layanan' ? layNames(r) : (r[k] || '')).toLowerCase(); }
  function renderRecs() {
    var l = $('#rlist'); if (!l || !state.records) return;
    var q = state.rq.trim().toLowerCase(), admin = state.user.role === 'admin', s = state.rs.split(':'), k = s[0], d = +s[1];
    var rows = state.records.filter(function (r) {
      if (state.rst !== 'all' && (r.status || 'terjadwal') !== state.rst) return false;
      return !q || (r.rm || '').toLowerCase().indexOf(q) > -1 || patName(r.rm).toLowerCase().indexOf(q) > -1 || (r.kasus || '').toLowerCase().indexOf(q) > -1;
    }).sort(function (a, b) { var x = sortVal(a, k), y = sortVal(b, k); return x < y ? -d : x > y ? d : 0; });
    if (!rows.length) { l.innerHTML = '<div class="empty">' + (state.records.length ? 'Tidak ada rekam medis yang cocok.' : 'Belum ada rekam medis. Klik "Tambah Tindakan" untuk memulai.') + '</div>'; return; }
    l.innerHTML = '<div class="phead">' + RCOL.map(function (c) { return '<div class="sortable" data-k="' + c[0] + '">' + c[1] + (c[0] === k ? (d > 0 ? ' ▲' : ' ▼') : '') + '</div>'; }).join('') + '<div></div></div>' +
      rows.map(function (r) {
        return '<div class="prow" data-id="' + esc(r.id) + '"><div class="rm" data-act="detail">' + fmtTgl(r.tanggal) + '</div><div class="jk mut">' + esc(r.rm) + '</div>' +
          '<div class="nm" data-act="detail">' + esc(patName(r.rm)) + '</div><div class="wa-c mut">' + esc(r.kasus || '-') + '</div><div class="al mut">' + esc(layNames(r) || '-') + '</div>' +
          '<div class="st">' + stChip(r.status) + '</div><div class="acts"><button data-act="edit" aria-label="Edit">' + ic('pencil') + '</button>' +
          (admin ? '<button class="del" data-act="del" aria-label="Hapus">' + ic('trash') + '</button>' : '') + '</div></div>';
      }).join('');
  }
  function onRecClick(e) {
    var h = e.target.closest('[data-k]');
    if (h) { var s = state.rs.split(':'); state.rs = h.dataset.k + ':' + (s[0] === h.dataset.k ? -s[1] : 1); $('#rso').value = state.rs; if (!$('#rso').value) $('#rso').selectedIndex = -1; renderRecs(); return; }
    var b = e.target.closest('[data-act]'); if (!b) return;
    var row = b.closest('.prow'), r = state.records.filter(function (x) { return x.id === row.dataset.id; })[0]; if (!r) return;
    if (b.dataset.act === 'detail') recDetail(r); else if (b.dataset.act === 'edit') recForm(r); else recDelete(r);
  }

  /* ---- form rekam medis (halaman penuh) ---- */
  async function recForm(r) {
    r = r || {};
    var edit = !!r.id, v = $('#view');
    v.innerHTML = '<div class="empty">Memuat formulir…</div>';
    try { await Promise.all([ensure('patients', 'patients.list'), ensure('kasus', 'kasus.list'), ensure('layanan', 'layanan.list')]); }
    catch (e) { return loadErr(v, e.message, function () { recForm(r); }); }
    var pat = r.rm ? findPatient(r.rm) : null;
    var layOn = (r.layanan || []).map(function (l) { return l.id; });
    var kasusList = '<datalist id="dlKasus">' + state.kasus.map(function (k) { return '<option value="' + esc(k.nama) + '">'; }).join('') + '</datalist>';
    var patList = '<datalist id="dlPas">' + state.patients.filter(function (p) { return p.aktif || p.rm === r.rm; }).map(function (p) { return '<option value="' + esc(p.rm + ' | ' + p.nama) + '">'; }).join('') + '</datalist>';
    var help = function (k, t) { return '<button type="button" class="btn btn-soft btn-sm help" data-help="' + k + '">' + ic('help') + ' ' + t + '</button>'; };
    var man = MANIF.map(function (g) { return '<h5 class="mg">' + esc(g[0]) + '</h5>' + chips('manifest', g[1].map(function (x) { return [x, x]; }), r.manifest || []); }).join('');
    var nd = function (side, lbl) { return '<b>' + lbl + '</b>' + ['cun', 'quan', 'chi'].map(function (p) { var n = 'nd' + side + '_' + p; return '<select name="' + n + '" aria-label="' + lbl + ' ' + p + '"><option value="">—</option>' + OPT.pos.map(function (x) { return '<option' + (x === r[n] ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>'; }).join(''); };

    v.innerHTML = '<form id="rf" novalidate><div class="rf-top"><button type="button" class="btn btn-gray btn-sm" id="rBack">← Kembali</button><h3>' + (edit ? 'Edit Tindakan' : 'Tindakan Baru') + '</h3></div>' + kasusList + patList +
      det('1. Data Tindakan', fT('tanggal', 'Tanggal & waktu tindakan *', r.tanggal || nowLocal(), '', 'datetime-local') +
        '<div class="f-row"><label>Pasien (nomor RM / nama) *</label><input class="inp" name="pas" list="dlPas" placeholder="Ketik RM atau nama lalu pilih" autocomplete="off" value="' + esc(pat ? pat.rm + ' | ' + pat.nama : (r.rm || '')) + '"></div>' +
        '<div class="f-row"><label>Kasus</label><input class="inp" name="kasus" list="dlKasus" placeholder="Pilih dari daftar kasus atau tulis sendiri" autocomplete="off" value="' + esc(r.kasus || '') + '"></div>' +
        '<div class="f-row"><label>Layanan terapi / paket</label>' + chips('layanan', state.layanan.filter(function (x) { return x.aktif !== false || layOn.indexOf(x.id) > -1; }).map(function (x) { return [x.id, x.nama + ' (' + rp(x.harga) + ')']; }), layOn) + '</div>' +
        '<div class="f-row"><label>Alat / teknik yang digunakan</label>' + chips('alat', ALAT, r.alat || []) + '</div>' +
        fA('saran', 'Saran / anjuran / pantangan', r.saran) + fA('rencana', 'Rencana terapi berikutnya', r.rencana), true) +
      det('2. Anamnesis', fA('keluhan', 'Keluhan utama', r.keluhan) + fA('operasi', 'Riwayat operasi / ring jantung', r.operasi) + fA('obat', 'Riwayat konsumsi obat', r.obat) + fA('alergi', 'Riwayat alergi', r.alergi) +
        fA('terapiSbl', 'Riwayat terapi sebelumnya', r.terapiSbl) + fA('berat', 'Faktor yang memperberat keluhan', r.berat) + fA('ringan', 'Faktor yang mengurangi keluhan', r.ringan)) +
      det('3. Pemeriksaan Fisik', grid('f-3', [fT('td', 'Tekanan darah', r.td, '120/80'), fT('nadiHr', 'Denyut nadi', r.nadiHr, 'x/menit'), fT('suhu', 'Suhu (°C)', r.suhu, '36.5')])) +
      det('4. Diagnosis Medis / Kerja', fA('dxDokter', 'Diagnosis dari dokter (jika tersedia)', r.dxDokter) + fA('penunjang', 'Hasil pemeriksaan penunjang', r.penunjang)) +
      det('5. Diagnosa TCM – Lidah', '<div class="helprow">' + help('lidah', 'Bantuan foto lidah TCM') + '</div>' +
        grid('f-2', [fS('warna', 'Warna badan lidah', OPT.warna, r.warna), fS('bentuk', 'Bentuk lidah', OPT.bentuk, r.bentuk), fS('lapisan', 'Lapisan lidah', OPT.lapisan, r.lapisan), fS('tebal', 'Ketebalan lapisan', OPT.tebal, r.tebal),
          fS('lembap', 'Kelembapan', OPT.lembap, r.lembap), fS('retak', 'Retakan', OPT.retak, r.retak), fS('gigi', 'Tapak gigi', OPT.gigi, r.gigi), fS('tremor', 'Tremor / gerakan', OPT.tremor, r.tremor)]) +
        '<div class="f-row"><label>Foto lidah pasien (opsional)</label><div class="foto"><img id="fPrev" class="hidden" alt="Foto lidah"><div class="foto-b"><label class="btn btn-soft btn-sm" for="fFile">' + ic('cam') + ' Ambil / pilih foto</label><input type="file" id="fFile" accept="image/*" class="hidden">' +
        (r.foto ? '<button type="button" class="btn btn-gray btn-sm" id="fLoad">Lihat foto tersimpan</button>' : '') + '<button type="button" class="btn btn-gray btn-sm hidden" id="fDel">Hapus foto</button></div></div></div>') +
      det('6. Nadi', '<div class="helprow">' + help('nadi', 'Bantuan Wu Xing & Food Therapy') + '</div>' + fA('nadiCatatan', 'Pemeriksaan nadi', r.nadiCatatan) +
        grid('f-2', [fS('kedalaman', 'Kedalaman nadi', OPT.kedalaman, r.kedalaman), fS('kecepatan', 'Kecepatan nadi', OPT.kecepatan, r.kecepatan), fS('kekuatan', 'Kekuatan nadi', OPT.kekuatan, r.kekuatan), fS('kualitas', 'Kualitas nadi', OPT.kualitas, r.kualitas)]) +
        '<div class="f-row"><label>Bagan nadi</label><div class="nd"><span></span><em>Cun</em><em>Quan</em><em>Chi</em>' + nd('R', 'Kanan') + nd('L', 'Kiri') + '</div></div>') +
      det('7. Anamnesis TCM', grid('f-2', [fS('nafsu', 'Nafsu makan', OPT.nafsu, r.nafsu), fS('bab', 'Kondisi BAB', OPT.bab, r.bab), fS('bak', 'Kondisi BAK', OPT.bak, r.bak), fS('tidur', 'Kualitas tidur', OPT.tidur, r.tidur), fS('emosi', 'Kondisi emosi', OPT.emosi, r.emosi)]) +
        '<div id="haidBox"' + (pat && pat.jk === 'L' ? ' class="hidden"' : '') + '>' + fA('haid', 'Siklus menstruasi (jika relevan)', r.haid) + '</div>' + fA('nyeri', 'Lokasi dan karakter nyeri', r.nyeri)) +
      det('8. Manifestasi Klinis (centang bila ADA)', man) +
      det('9. Kesimpulan TCM', '<div class="helprow"><button type="button" class="btn btn-soft btn-sm" id="fillK">Isi sindrom, titik & saran dari data kasus</button></div>' + fA('sindrom', 'Sindrom', r.sindrom) + fA('prinsip', 'Prinsip terapi', r.prinsip) + fA('titik', 'Titik', r.titik), true) +
      '<div class="err hidden" id="rfErr"></div><div class="savebar"><button type="button" class="btn btn-gray" id="rCancel">Batal</button><button class="btn btn-grad" type="submit">Simpan Tindakan</button></div></form>';

    var form = $('#rf'), newFoto = null, delFoto = false;
    var back = function () { pageRekam(); window.scrollTo(0, 0); };
    $('#rBack').onclick = back; $('#rCancel').onclick = back;
    form.addEventListener('click', function (e) { var h = e.target.closest('[data-help]'); if (h) helpModal(h.dataset.help); });
    form.elements.pas.addEventListener('change', function () {
      var p = findPatient(String(this.value).split(' | ')[0].trim()); $('#haidBox').classList.toggle('hidden', !!p && p.jk === 'L');
    });
    $('#fillK').onclick = function () {
      var k = state.kasus.filter(function (x) { return x.nama.toLowerCase() === String(form.elements.kasus.value).trim().toLowerCase(); })[0];
      if (!k || !(k.sindrom || k.titik)) return toast('Data sindrom/titik untuk kasus ini belum diisi di menu Kasus.', true);
      if (k.saran && form.elements.saran && !form.elements.saran.value) form.elements.saran.value = k.saran;
      if (k.sindrom && !form.elements.sindrom.value) form.elements.sindrom.value = k.sindrom;
      if (k.titik && !form.elements.titik.value) form.elements.titik.value = k.titik;
      toast('Terisi dari data kasus.');
    };
    var prev = $('#fPrev'), showPrev = function (src) { prev.src = src; prev.classList.remove('hidden'); $('#fDel').classList.remove('hidden'); };
    $('#fFile').onchange = async function () {
      if (!this.files[0]) return;
      try { newFoto = await readImg(this.files[0]); delFoto = false; showPrev(newFoto); } catch (e) { toast('Foto tidak dapat dibaca.', true); }
    };
    $('#fDel').onclick = function () { newFoto = null; delFoto = true; prev.classList.add('hidden'); this.classList.add('hidden'); };
    var fl = $('#fLoad');
    if (fl) fl.onclick = async function () { busy(this, true, 'Memuat…'); try { var f = await api('rm.foto.get', { id: r.foto }); showPrev(f.dataUrl); this.remove(); } catch (e) { busy(this, false); toast(e.message, true); } };

    form.onsubmit = async function (ev) {
      ev.preventDefault();
      var o = collect(form), btn = form.querySelector('[type=submit]');
      var rm = String(o.pas || '').split(' | ')[0].trim(), pp = findPatient(rm);
      if (!o.tanggal) return showErr('rfErr', 'Tanggal & waktu tindakan wajib diisi.');
      if (!pp) return showErr('rfErr', 'Pilih pasien dari daftar (ketik nomor RM atau nama).');
      delete o.pas;
      o.id = r.id || ''; o.rm = pp.rm; o.status = r.status || 'terjadwal';
      o.layanan = state.layanan.filter(function (x) { return (o.layanan || []).indexOf(x.id) > -1; }).map(function (x) { return { id: x.id, nama: x.nama, harga: x.harga, sesi: x.sesi }; });
      o.foto = delFoto ? '' : (r.foto || '');
      showErr('rfErr', ''); busy(btn, true, 'Menyimpan…');
      try {
        if (newFoto) { var u = await api('rm.foto.upload', { dataUrl: newFoto }); o.foto = u.id; }
        var saved = await api('rm.save', o);
        upsert(state.records, saved, 'id'); toast(edit ? 'Rekam medis diperbarui.' : 'Rekam medis tersimpan.'); back();
      } catch (er) { busy(btn, false); showErr('rfErr', er.message); }
    };
    window.scrollTo(0, 0);
  }

  /* ---- detail & hapus ---- */
  function kvs(rows) {
    var h = rows.filter(function (x) { return x[1] !== undefined && x[1] !== null && String(x[1]).trim() !== ''; }).map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + esc(x[1]).replace(/\n/g, '<br>') + '</dd>'; }).join('');
    return h ? '<dl class="kv">' + h + '</dl>' : '<p class="hint">Tidak diisi.</p>';
  }
  function recDetail(r) {
    var pp = findPatient(r.rm) || {};
    var sec = function (t, rows) { return '<h4 class="dh">' + t + '</h4>' + kvs(rows); };
    var ndTxt = function (s) { var a = ['cun', 'quan', 'chi'].map(function (p) { return r['nd' + s + '_' + p] ? p.charAt(0).toUpperCase() + p.slice(1) + ': ' + r['nd' + s + '_' + p] : ''; }).filter(Boolean); return a.join(' • '); };
    var w = openModal('Detail Rekam Medis',
      '<div class="stbox"><div>' + stChip(r.status) + (r.manual ? ' <small class="mut">diatur manual</small>' : ' <small class="mut">otomatis</small>') + '</div>' +
      '<div class="stsel"><select id="stSel" aria-label="Ubah status"><option value="auto">Otomatis (ikuti pembayaran / paket)</option><option value="terjadwal">Terjadwal</option><option value="selesai">Selesai</option></select><button class="btn btn-soft btn-sm" id="stSave">Simpan status</button></div>' +
      '<p class="hint" style="margin:6px 0 0">Otomatis: menjadi Selesai saat pembayaran lunas atau memakai paket.</p></div>' +
      sec('Tindakan', [['Tanggal', fmtTgl(r.tanggal)], ['Pasien', (pp.nama || '-') + ' • ' + r.rm], ['Kasus', r.kasus], ['Layanan', layNames(r)], ['Alat', (r.alat || []).join(', ')], ['Saran/pantangan', r.saran], ['Rencana berikutnya', r.rencana]]) +
      sec('Anamnesis', [['Keluhan utama', r.keluhan], ['Operasi/ring jantung', r.operasi], ['Konsumsi obat', r.obat], ['Alergi', r.alergi], ['Terapi sebelumnya', r.terapiSbl], ['Memperberat', r.berat], ['Mengurangi', r.ringan]]) +
      sec('Pemeriksaan fisik', [['Tekanan darah', r.td], ['Denyut nadi', r.nadiHr], ['Suhu', r.suhu]]) +
      sec('Diagnosis medis', [['Dari dokter', r.dxDokter], ['Penunjang', r.penunjang]]) +
      sec('Lidah', [['Warna', r.warna], ['Bentuk', r.bentuk], ['Lapisan', r.lapisan], ['Ketebalan', r.tebal], ['Kelembapan', r.lembap], ['Retakan', r.retak], ['Tapak gigi', r.gigi], ['Tremor', r.tremor]]) +
      (r.foto ? '<div id="dFoto" style="margin:8px 0"><button class="btn btn-soft btn-sm" id="dFotoB">' + ic('cam') + ' Lihat foto lidah</button></div>' : '') +
      sec('Nadi', [['Pemeriksaan', r.nadiCatatan], ['Kedalaman', r.kedalaman], ['Kecepatan', r.kecepatan], ['Kekuatan', r.kekuatan], ['Kualitas', r.kualitas], ['Kanan', ndTxt('R')], ['Kiri', ndTxt('L')]]) +
      sec('Anamnesis TCM', [['Nafsu makan', r.nafsu], ['BAB', r.bab], ['BAK', r.bak], ['Tidur', r.tidur], ['Emosi', r.emosi], ['Menstruasi', r.haid], ['Nyeri', r.nyeri]]) +
      sec('Manifestasi klinis (ada)', [['Gejala', (r.manifest || []).join(', ')]]) +
      sec('Kesimpulan TCM', [['Sindrom', r.sindrom], ['Prinsip terapi', r.prinsip], ['Titik', r.titik]]) +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Tutup</button><button class="btn btn-soft" id="dE">' + ic('pencil') + ' Edit</button>' + (state.user.role === 'admin' ? '<button class="btn btn-red" id="dD">' + ic('trash') + '</button>' : '') + '</div>', { wide: true });
    $('#dE', w).onclick = function () { closeModal(); recForm(r); };
    $('#stSel', w).value = r.manual ? r.status : 'auto';
    $('#stSave', w).onclick = async function () {
      busy(this, true, 'Menyimpan…');
      try {
        var s = await api('rm.status', { id: r.id, status: $('#stSel', w).value });
        r.status = s.status; r.manual = s.manual; closeModal(); toast('Status diubah.');
        if (state.page === 'rekam') renderRecs(); else if (state.page === 'jadwal') renderJadwal();
      } catch (er) { busy(this, false); toast(er.message, true); }
    };
    var dd = $('#dD', w); if (dd) dd.onclick = function () { recDelete(r); };
    var fb = $('#dFotoB', w);
    if (fb) fb.onclick = async function () { busy(this, true, 'Memuat…'); try { var f = await api('rm.foto.get', { id: r.foto }); $('#dFoto', w).innerHTML = '<img src="' + f.dataUrl + '" alt="Foto lidah" style="width:100%;max-width:420px;border-radius:14px">'; } catch (e) { busy(this, false); toast(e.message, true); } };
  }
  function recDelete(r) {
    var w = openModal('Hapus Tindakan', '<p style="margin:0 0 6px;line-height:1.5">Hapus tindakan <b>' + esc(patName(r.rm)) + '</b> tanggal ' + fmtTgl(r.tanggal) + '?</p><p style="margin:0;color:var(--muted);font-size:13.5px;line-height:1.5">Data disembunyikan dari aplikasi dan tetap tersimpan di Google Sheet.</p><div class="err hidden" id="dErr"></div>' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Batal</button><button class="btn btn-red" id="dOk">Ya, hapus</button></div>');
    $('#dOk', w).onclick = async function () {
      busy(this, true, 'Menghapus…');
      try { await api('rm.delete', { id: r.id }); state.records = state.records.filter(function (x) { return x.id !== r.id; }); closeModal(); if (state.page === 'rekam') renderRecs(); toast('Tindakan dihapus.'); }
      catch (e) { busy(this, false); showErr('dErr', e.message); }
    };
  }

  /* ---- halaman kasus ---- */
  /* Data bawaan kasus: referensi edukatif, sesuaikan dengan hasil diagnosis pasien */
  var KASUS_DATA = [{"nama": "Nyeri leher (cervical pain)", "medis": "Nyeri di area leher akibat ketegangan otot, postur buruk, atau perubahan degeneratif sendi leher.", "tcm": "Jing Jian Tong (Bi syndrome): aliran Qi dan Xue di meridian leher-bahu terhambat oleh angin-dingin-lembap atau stagnasi.", "sindrom": "Invasi angin-dingin; stagnasi Qi-Xue; defisiensi Hati-Ginjal (kronis).", "titik": "GB20, GB21, BL10, SI3, LI4, Jiaji C4-C7 (Ex-B2), BL60.", "saran": "Perbaiki postur duduk, atur tinggi layar, hindari angin/AC langsung ke leher, peregangan ringan, kompres hangat."}, {"nama": "Nyeri bahu (frozen shoulder)", "medis": "Kekakuan dan nyeri sendi bahu akibat peradangan kapsul sendi (adhesive capsulitis) dengan gerak yang terbatas.", "tcm": "Lou Jian Feng / Jian Zhou Yan (Bi syndrome): angin-dingin-lembap dengan defisiensi Qi-Xue.", "sindrom": "Angin-dingin-lembap; stagnasi Xue; defisiensi Qi-Xue.", "titik": "LI15, TE14, SI9, LI4, ST38, GB34, LU2.", "saran": "Latihan gerak bahu bertahap (pendulum, merayap di dinding), hindari angkat beban berat, jaga bahu tetap hangat."}, {"nama": "Nyeri pinggang (low back pain)", "medis": "Nyeri punggung bawah akibat otot, ligamen, diskus, atau sendi; sering terkait postur dan aktivitas.", "tcm": "Yao Tong: stagnasi Qi-Xue, dingin-lembap, atau defisiensi Ginjal.", "sindrom": "Dingin-lembap; stagnasi Qi-Xue; defisiensi Yang atau Yin Ginjal.", "titik": "BL23, BL25, BL40, BL60, GV3, Yaoyan (Ex-B7), GV26 (akut).", "saran": "Hindari duduk atau angkat beban terlalu lama, latihan penguat otot inti, kompres hangat, kasur tidak terlalu empuk."}, {"nama": "HNP / saraf kejepit", "medis": "Penonjolan atau pergeseran diskus yang menekan akar saraf sehingga timbul nyeri menjalar, kebas, atau lemah.", "tcm": "Yao Tui Tong (Bi syndrome): stagnasi Xue dan defisiensi Ginjal pada meridian Kandung Kemih dan Kandung Empedu.", "sindrom": "Stagnasi Qi-Xue; dingin-lembap; defisiensi Ginjal.", "titik": "Jiaji (Ex-B2) setinggi lesi, BL25, BL40, GB30, GB34, BL57, BL60.", "saran": "Hindari membungkuk dan angkat berat. Segera ke dokter bila tungkai lemah, kebas berat, atau gangguan BAK/BAB."}, {"nama": "Osteoarthritis", "medis": "Degenerasi tulang rawan sendi yang menimbulkan nyeri, kaku, dan gerak terbatas, umum di lutut, pinggul, dan tangan.", "tcm": "Gu Bi (Bi syndrome): defisiensi Hati-Ginjal dengan invasi angin-dingin-lembap.", "sindrom": "Defisiensi Hati-Ginjal; dingin-lembap; stagnasi Xue.", "titik": "Titik lokal sendi, ST36, SP9, GB34, GB39, KI3, BL23.", "saran": "Jaga berat badan ideal, olahraga rendah beban (jalan, renang), hindari jongkok dan tangga berlebihan, kompres hangat."}, {"nama": "Tendinitis dan bursitis", "medis": "Peradangan tendon atau kantong bursa akibat penggunaan berlebih atau cedera, dengan nyeri lokal dan bengkak.", "tcm": "Jin Bi: stagnasi Qi-Xue di tendon dan meridian lokal, kadang lembap-panas.", "sindrom": "Stagnasi Qi-Xue lokal; lembap-panas (akut); defisiensi Xue Hati (kronis).", "titik": "Titik Ashi dan titik lokal di sekitar tendon, LI11, GB34, SP6, LI4.", "saran": "Istirahatkan area yang meradang, hindari gerakan berulang, kompres dingin saat akut dan hangat saat kronis."}, {"nama": "Tennis elbow", "medis": "Nyeri sisi luar siku (epikondilitis lateral) akibat cedera tendon ekstensor lengan bawah.", "tcm": "Zhou Lao: stagnasi Qi-Xue di meridian Usus Besar dan San Jiao pada siku.", "sindrom": "Stagnasi Qi-Xue; defisiensi Qi-Xue.", "titik": "LI11, LI10, LI4, TE5, LU5, titik Ashi di epikondilus lateral.", "saran": "Kurangi gerakan menggenggam atau memutar berulang, gunakan penyangga siku bila perlu, peregangan bertahap."}, {"nama": "Nyeri lutut", "medis": "Nyeri sendi lutut akibat degenerasi, cedera meniskus atau ligamen, atau peradangan.", "tcm": "Xi Tong (Bi syndrome): dingin-lembap, stagnasi Xue, atau defisiensi Hati-Ginjal.", "sindrom": "Dingin-lembap; lembap-panas; defisiensi Hati-Ginjal.", "titik": "ST35, Neixiyan (Ex-LE4), GB34, SP9, ST36, BL40, SP10.", "saran": "Kurangi beban lutut, turunkan berat badan, latihan penguat paha, hindari jongkok lama."}, {"nama": "Plantar fasciitis", "medis": "Peradangan fascia telapak kaki dengan nyeri tumit, terutama saat langkah pertama di pagi hari.", "tcm": "Zu Gen Tong: defisiensi Ginjal dengan stagnasi Qi-Xue di meridian Ginjal dan Kandung Kemih.", "sindrom": "Defisiensi Ginjal; stagnasi Qi-Xue; dingin-lembap.", "titik": "KI3, KI6, BL60, BL57, KI1, titik Ashi tumit, SP6.", "saran": "Gunakan alas kaki berbantalan, peregangan betis dan telapak, hindari jalan tanpa alas, turunkan berat badan bila perlu."}, {"nama": "Bell's palsy", "medis": "Kelumpuhan otot wajah satu sisi akibat gangguan saraf fasialis; wajah tidak simetris dan mata sulit menutup.", "tcm": "Kou Yan Wai Xie: angin-dingin atau angin-panas menyerang meridian wajah saat Wei Qi lemah.", "sindrom": "Invasi angin-dingin; angin-panas; defisiensi Qi-Xue.", "titik": "ST4, ST6, ST7, GB14, TE17, LI20, LI4, GB20, ST36.", "saran": "Lindungi mata (tetes pelumas, tutup saat tidur), kompres hangat wajah, hindari angin langsung, periksa dokter secepatnya."}, {"nama": "Neuropati perifer", "medis": "Kerusakan saraf tepi dengan kebas, kesemutan, nyeri terbakar, atau lemah, sering di kaki dan tangan.", "tcm": "Wei Zheng / Bi Zheng: defisiensi Qi-Xue dan stagnasi Xue sehingga meridian tidak ternutrisi.", "sindrom": "Defisiensi Qi-Xue; stagnasi Xue; defisiensi Yin Hati-Ginjal.", "titik": "LI4, LR3, ST36, SP6, Ba Feng (Ex-LE10), Ba Xie (Ex-UE9), LI11, GB34.", "saran": "Periksa kaki setiap hari, pakai alas kaki yang pas, kontrol gula darah bila diabetes, hindari rokok dan alkohol."}, {"nama": "Kesemutan dan kebas", "medis": "Sensasi tusuk atau mati rasa akibat gangguan saraf atau pembuluh darah, sering karena tekanan atau posisi lama.", "tcm": "Ma Mu: Qi-Xue tidak mengalir (defisiensi atau stagnasi) sehingga meridian tidak ternutrisi.", "sindrom": "Defisiensi Xue; stagnasi Qi-Xue; angin-lembap.", "titik": "LI4, LR3, ST36, SP6, LI11, Ba Feng, Ba Xie, titik pada area kebas.", "saran": "Ubah posisi berkala, hindari tekanan lama pada lengan atau kaki, peregangan ringan. Periksa dokter bila menetap atau disertai lemah."}, {"nama": "Sciatica", "medis": "Nyeri menjalar dari pinggang atau bokong ke tungkai sepanjang saraf iskiadikus, sering akibat HNP atau penjepitan saraf.", "tcm": "Zuo Gu Shen Jing Tong (Bi syndrome): hambatan meridian Kandung Empedu dan Kandung Kemih.", "sindrom": "Stagnasi Qi-Xue; dingin-lembap; defisiensi Ginjal.", "titik": "BL25, BL54, GB30, GB34, BL40, BL57, BL60, Jiaji L4-S1.", "saran": "Hindari duduk lama dan membungkuk, peregangan piriformis dan hamstring ringan, kompres hangat. Ke dokter bila tungkai lemah atau gangguan BAK/BAB."}, {"nama": "Neuralgia trigeminal", "medis": "Nyeri wajah menyengat seperti tersetrum pada area saraf trigeminus, sering dipicu sentuhan, mengunyah, atau angin.", "tcm": "Mian Tong: angin dan api Lambung atau Hati yang naik menyumbat meridian wajah.", "sindrom": "Api Hati-Lambung naik; invasi angin; stagnasi Xue.", "titik": "GB20, LI4, ST2, ST7, GB14, TE17, LR3, ST44, Taiyang (Ex-HN5).", "saran": "Hindari pemicu (angin, dingin, mengunyah keras), jaga wajah hangat, makan lunak saat serangan, konsultasi dokter untuk diagnosis."}, {"nama": "Spasme otot", "medis": "Kontraksi otot tak sadar yang berkepanjangan dan menyakitkan akibat kelelahan, dehidrasi, atau iritasi saraf.", "tcm": "Jin Luan: defisiensi Xue-Yin tidak melembapkan tendon, atau invasi angin-dingin.", "sindrom": "Defisiensi Xue-Yin Hati; angin-dingin; stagnasi Qi.", "titik": "GB34, BL57, BL40, LR3, LI4, titik Ashi atau titik pemicu.", "saran": "Peregangan lembut, cukup minum dan mineral, hangatkan otot sebelum aktivitas, istirahat cukup."}, {"nama": "Stroke rehabilitation", "medis": "Pemulihan fungsi gerak, bicara, dan sensorik setelah stroke sebagai pendamping rehabilitasi medis.", "tcm": "Zhong Feng Hou Yi Zheng: sisa angin-dahak-stasis menyumbat kolateral dengan defisiensi Qi-Xue.", "sindrom": "Defisiensi Qi dengan stasis Xue; dahak-lembap menyumbat; defisiensi Yin Hati-Ginjal.", "titik": "LI15, LI11, LI4, ST36, GB34, GB30, LR3, GV20, Sishencong (Ex-HN1).", "saran": "Tetap lanjutkan fisioterapi dan obat dokter, latihan gerak rutin, kontrol tekanan darah dan gula darah, cegah jatuh."}, {"nama": "Spastisitas pascastroke", "medis": "Otot kaku dan tegang (tonus meningkat) setelah kerusakan saraf pusat sehingga gerak sendi terbatas.", "tcm": "Jin Ji Yi Zhi: Xue-Yin kurang melembapkan tendon, angin Hati bergerak disertai stasis.", "sindrom": "Defisiensi Yin-Xue Hati-Ginjal; angin Hati; dahak-stasis.", "titik": "LI11, PC6, LI4, GB34, ST36, LR3, SP6, KI3, GB20.", "saran": "Peregangan pasif harian, posisi duduk dan tidur yang benar, lanjutkan rehabilitasi dan obat dokter."}, {"nama": "Migrain", "medis": "Sakit kepala berdenyut, sering satu sisi, disertai mual dan peka cahaya atau suara, berlangsung berjam-jam sampai hari.", "tcm": "Pian Tou Tong: Yang Hati naik, stagnasi Qi Hati, dahak-lembap, atau defisiensi Qi-Xue.", "sindrom": "Yang Hati naik; stagnasi Qi Hati; dahak-lembap; defisiensi Xue.", "titik": "GB20, GB8, Taiyang (Ex-HN5), LI4, LR3, GB34, GV20, PC6.", "saran": "Catat pemicu (kurang tidur, stres, makanan tertentu), tidur teratur, cukup minum, hindari lapar, istirahat di ruang tenang saat serangan."}, {"nama": "Tension headache", "medis": "Sakit kepala tegang seperti diikat atau ditekan di kedua sisi, terkait ketegangan otot leher-bahu dan stres.", "tcm": "Tou Tong: stagnasi Qi Hati, invasi angin, atau defisiensi Xue.", "sindrom": "Stagnasi Qi Hati; invasi angin; defisiensi Qi-Xue.", "titik": "GB20, Taiyang (Ex-HN5), Yintang (Ex-HN3), GV20, LI4, LR3, BL10, GB21.", "saran": "Peregangan leher-bahu, atur postur kerja, istirahatkan mata dari layar, kelola stres, tidur cukup."}, {"nama": "Nyeri kronis", "medis": "Nyeri yang berlangsung lebih dari 3 bulan, sering disertai perubahan pemrosesan nyeri pada sistem saraf.", "tcm": "Jiu Tong: stagnasi Qi-Xue yang lama (bu tong ze tong) dengan defisiensi Qi atau Yang.", "sindrom": "Stagnasi Qi-Xue; defisiensi Qi-Xue; dingin-lembap.", "titik": "LI4, LR3, ST36, SP6, GV20, titik lokal dan titik Ashi.", "saran": "Aktivitas fisik ringan teratur, kelola stres dan tidur, catat pola nyeri, kombinasikan dengan penanganan dokter."}, {"nama": "Nyeri pascaoperasi", "medis": "Nyeri di sekitar luka atau area operasi selama pemulihan, akibat jaringan dan saraf yang terpotong atau teriritasi.", "tcm": "Stasis Xue dan stagnasi Qi akibat trauma operasi, sering disertai defisiensi Qi-Xue.", "sindrom": "Stasis Xue; stagnasi Qi; defisiensi Qi-Xue.", "titik": "LI4, ST36, SP6, PC6, LR3, titik distal pada meridian area operasi (hindari jarum langsung di luka).", "saran": "Ikuti anjuran dokter bedah, jaga luka bersih, bergerak bertahap, lapor bila nyeri memburuk, demam, atau luka bernanah."}, {"nama": "Nyeri neuropatik", "medis": "Nyeri akibat kerusakan atau gangguan saraf: rasa terbakar, tersetrum, atau tusuk, kadang disertai kebas.", "tcm": "Stasis Xue di kolateral, angin-lembap, atau defisiensi Yin-Xue yang tidak menutrisi saraf.", "sindrom": "Stasis Xue; defisiensi Yin-Xue; angin-lembap.", "titik": "LI4, LR3, ST36, SP6, GB34, Jiaji sesuai dermatom, titik lokal sekitar area nyeri.", "saran": "Hindari pemicu (suhu ekstrem, tekanan), kontrol penyakit dasar seperti gula darah, tidur cukup, lanjutkan obat dokter."}, {"nama": "Nyeri akibat kanker sebagai terapi pendamping", "medis": "Nyeri terkait tumor atau terapi kanker; akupunktur hanya pendamping, bukan pengganti terapi onkologi.", "tcm": "Stasis Xue dan toksin dengan defisiensi Qi-Yin; terapi bertujuan meredakan gejala.", "sindrom": "Stasis Xue; defisiensi Qi-Yin; stagnasi Qi.", "titik": "LI4, LR3, PC6, ST36, SP6, titik distal. Hindari area tumor, kulit pasca-radiasi, dan bila trombosit rendah.", "saran": "Koordinasi dengan dokter onkologi, cek hitung darah sebelum terapi, jangan hentikan obat atau terapi dokter."}, {"nama": "Nyeri sendi dan otot", "medis": "Nyeri sendi dan otot akibat aktivitas berlebih, peradangan, atau penyakit sendi umum.", "tcm": "Bi Zheng: angin-dingin-lembap dan stagnasi Qi-Xue.", "sindrom": "Angin-dingin-lembap; stagnasi Qi-Xue; defisiensi Qi-Xue.", "titik": "Titik lokal dan Ashi, LI4, LI11, GB34, ST36, SP6, BL40.", "saran": "Istirahat cukup, hangatkan area nyeri, peregangan ringan, hindari aktivitas berat saat nyeri hebat."}, {"nama": "Mual dan muntah", "medis": "Perasaan ingin muntah dan keluarnya isi lambung dengan beragam sebab: infeksi, obat, kehamilan, gangguan lambung.", "tcm": "Ou Tu: Qi Lambung naik melawan arah.", "sindrom": "Qi Lambung berlawanan arah; dingin atau panas Lambung; retensi makanan; Qi Hati menyerang Lambung.", "titik": "PC6, CV12, ST36, SP4, LR3.", "saran": "Makan sedikit tapi sering, hindari berminyak dan pedas, minum air hangat sedikit-sedikit. Ke dokter bila muntah terus, dehidrasi, atau nyeri hebat."}, {"nama": "Dispepsia fungsional", "medis": "Nyeri atau rasa tidak nyaman di ulu hati, cepat kenyang, atau begah tanpa kelainan struktural.", "tcm": "Wei Wan Tong / Pi Man: disharmoni Hati-Lambung-Limpa.", "sindrom": "Qi Hati menyerang Lambung; defisiensi Qi Limpa; retensi makanan.", "titik": "CV12, ST36, PC6, SP4, LR3, BL20, BL21.", "saran": "Makan teratur porsi kecil, hindari kopi, pedas, asam, dan makan larut malam, kelola stres, jangan langsung berbaring setelah makan."}, {"nama": "IBS (Irritable Bowel Syndrome)", "medis": "Gangguan usus fungsional dengan nyeri perut, kembung, dan perubahan pola BAB (diare atau sembelit) tanpa kelainan struktural.", "tcm": "Fu Tong / Xie Xie / Bian Mi: Hati menyerang Limpa, defisiensi Qi Limpa.", "sindrom": "Qi Hati menyerang Limpa; defisiensi Qi Limpa; lembap-panas usus.", "titik": "ST25, ST36, ST37, SP6, LR3, CV12, LI4.", "saran": "Catat makanan pemicu, kurangi susu, kafein, dan pedas bila memicu, makan teratur, olahraga ringan, kelola stres."}, {"nama": "Kembung", "medis": "Penumpukan gas di saluran cerna dengan rasa penuh dan perut membesar.", "tcm": "Fu Zhang: stagnasi Qi di Lambung dan usus, Limpa lemah.", "sindrom": "Stagnasi Qi; defisiensi Qi Limpa; retensi makanan.", "titik": "CV12, ST25, ST36, PC6, SP4, LR3.", "saran": "Makan pelan dan kunyah baik, kurangi makanan penghasil gas dan minuman bersoda, jalan ringan setelah makan."}, {"nama": "Konstipasi", "medis": "Buang air besar jarang atau sulit dengan feses keras.", "tcm": "Bian Mi: panas usus, stagnasi Qi, defisiensi Qi/Xue/Yin, atau dingin menumpuk.", "sindrom": "Panas usus; stagnasi Qi; defisiensi Qi-Xue; defisiensi Yang.", "titik": "ST25, TE6, LI4, LI11, ST37, BL25, SP15, KI6.", "saran": "Perbanyak serat, air putih, dan buah, rutin bergerak, biasakan BAB teratur. Ke dokter bila ada darah, berat badan turun, atau berlangsung lama."}, {"nama": "Gangguan motilitas pencernaan tertentu", "medis": "Gerak saluran cerna melambat atau tidak terkoordinasi (misalnya gastroparesis ringan) dengan begah, mual, dan cepat kenyang.", "tcm": "Pi Wei Xu Ruo dengan Qi Lambung tidak turun.", "sindrom": "Defisiensi Qi Limpa-Lambung; stagnasi Qi; retensi makanan.", "titik": "ST36, CV12, PC6, ST25, SP4, BL20, BL21.", "saran": "Makan porsi kecil sering, kurangi lemak dan serat berat, hindari berbaring setelah makan, kontrol penyakit dasar seperti diabetes."}, {"nama": "Rhinitis alergi", "medis": "Peradangan mukosa hidung akibat alergen: bersin, hidung gatal, meler, dan tersumbat.", "tcm": "Bi Yuan: defisiensi Wei Qi Paru-Limpa-Ginjal dengan angin-dingin.", "sindrom": "Defisiensi Qi Paru; defisiensi Qi Limpa; defisiensi Yang Ginjal; angin-dingin.", "titik": "LI20, Yintang (Ex-HN3), LI4, GV23, BL13, ST36, LU7, GB20.", "saran": "Hindari alergen (debu, tungau, bulu hewan), bersihkan kamar rutin, jaga kebugaran dan tidur, hindari udara dingin mendadak."}, {"nama": "Hidung tersumbat", "medis": "Aliran udara lewat hidung terhambat akibat pembengkakan mukosa, lendir, atau kelainan struktural.", "tcm": "Bi Sai: angin-dingin atau angin-panas menyerang Paru, atau defisiensi Paru.", "sindrom": "Angin-dingin; angin-panas; defisiensi Qi Paru.", "titik": "LI20, Bitong (Ex-HN8), Yintang, LI4, LU7, GB20.", "saran": "Uap hangat dan irigasi saline, banyak minum, jaga kelembapan udara. Ke dokter bila lama atau disertai demam."}, {"nama": "Sinusitis (keluhan tertentu)", "medis": "Peradangan rongga sinus dengan nyeri atau tekanan wajah, hidung tersumbat, dan lendir.", "tcm": "Bi Yuan: panas-lembap atau dahak menyumbat jalur Paru, Lambung, dan Kandung Empedu.", "sindrom": "Panas-lembap Kandung Empedu; angin-panas Paru; defisiensi Qi Limpa dengan dahak.", "titik": "LI20, Bitong (Ex-HN8), Yintang, LI4, GB20, ST44.", "saran": "Banyak minum, uap hangat, irigasi saline, hindari asap rokok. Ke dokter bila demam tinggi atau gejala lebih dari 10 hari."}, {"nama": "Gejala alergi", "medis": "Reaksi imun terhadap alergen: bersin, gatal, mata berair, ruam; derajat bervariasi.", "tcm": "Wei Qi lemah (defisiensi Paru-Limpa-Ginjal) dengan angin sebagai pemicu.", "sindrom": "Defisiensi Wei Qi; angin-panas; lembap-panas.", "titik": "LI11, LI4, SP10, ST36, BL13, GV14, SP6.", "saran": "Kenali dan hindari pemicu, jaga kebersihan lingkungan, siapkan obat alergi dari dokter. Segera ke IGD bila sesak atau bibir/wajah bengkak."}, {"nama": "Tinitus", "medis": "Persepsi bunyi berdenging di telinga tanpa sumber bunyi dari luar.", "tcm": "Er Ming: api Hati-Kandung Empedu naik (akut) atau defisiensi Ginjal (kronis).", "sindrom": "Api Hati naik; dahak-api; defisiensi Ginjal.", "titik": "TE21, SI19, GB2, TE17, GB20, TE3, GB43, KI3.", "saran": "Hindari bising keras, kurangi kafein dan garam, atur tidur dan stres, periksa pendengaran ke dokter THT."}, {"nama": "Keluhan pusing tertentu", "medis": "Rasa pusing berputar atau melayang akibat gangguan keseimbangan, tekanan darah, anemia, atau sebab lain.", "tcm": "Xuan Yun: Yang Hati naik, dahak-lembap, defisiensi Qi-Xue, atau defisiensi Ginjal.", "sindrom": "Yang Hati naik; dahak-lembap; defisiensi Qi-Xue; defisiensi Ginjal.", "titik": "GV20, GB20, LR3, PC6, ST40, ST36, SP6, KI3.", "saran": "Bangun perlahan dari berbaring, cukup minum dan tidur, hindari gerakan kepala mendadak. Ke dokter bila pusing hebat, mendadak, atau disertai lemah dan bicara pelo."}, {"nama": "Insomnia", "medis": "Sulit memulai atau mempertahankan tidur, atau bangun terlalu dini, sehingga mengganggu aktivitas siang hari.", "tcm": "Bu Mei: Shen (jiwa) tidak tenang; sering terkait Hati, Jantung, Limpa, atau Ginjal.", "sindrom": "Defisiensi Xue Jantung-Limpa; api Hati; Jantung-Ginjal tidak berinteraksi; disharmoni Lambung.", "titik": "HT7, Anmian (Ex-HN22), GV20, Sishencong (Ex-HN1), SP6, PC6, KI3, LR3.", "saran": "Jam tidur-bangun teratur, hindari kafein sore dan layar sebelum tidur, kamar gelap dan sejuk, latihan napas atau relaksasi."}, {"nama": "Stres", "medis": "Respons tubuh terhadap tekanan: tegang, mudah lelah, sulit konsentrasi, dan gangguan tidur.", "tcm": "Yu Zheng: stagnasi Qi Hati.", "sindrom": "Stagnasi Qi Hati; Qi Hati menyerang Limpa; api Hati.", "titik": "LR3, LI4, PC6, GV20, Yintang, HT7, GB34.", "saran": "Olahraga teratur, teknik napas dan relaksasi, batasi kafein, sisihkan waktu istirahat, berbagi cerita dengan orang tepercaya."}, {"nama": "Kecemasan", "medis": "Rasa khawatir berlebihan disertai gejala fisik seperti jantung berdebar, gemetar, atau sesak.", "tcm": "Jing Ji / Zheng Chong: Shen tidak tenang akibat defisiensi Jantung-Limpa atau api Hati.", "sindrom": "Defisiensi Xue Jantung; stagnasi Qi Hati; defisiensi Yin Ginjal dengan api.", "titik": "HT7, PC6, Yintang, GV20, LR3, SP6, KI3.", "saran": "Latihan napas dalam, olahraga ringan, batasi kafein, tidur cukup. Konsultasi psikolog atau psikiater bila mengganggu fungsi harian."}, {"nama": "Gejala fisik akibat ketegangan psikologis", "medis": "Keluhan tubuh (sakit kepala, nyeri leher, gangguan lambung, jantung berdebar) yang dipicu ketegangan emosional.", "tcm": "Stagnasi Qi Hati yang mengganggu Limpa, Lambung, dan Shen.", "sindrom": "Stagnasi Qi Hati; Qi Hati menyerang Lambung; defisiensi Qi Limpa.", "titik": "LR3, LI4, PC6, GB34, ST36, GV20, HT7.", "saran": "Kenali pemicu stres, relaksasi rutin, aktivitas fisik, tidur cukup, jaga pola makan."}, {"nama": "Gangguan kualitas tidur", "medis": "Tidur tidak nyenyak, sering terbangun, atau tidak segar saat bangun walau durasi cukup.", "tcm": "Shen tidak tenang karena defisiensi Xue atau Yin, atau panas pengganggu.", "sindrom": "Defisiensi Xue Jantung-Limpa; defisiensi Yin; disharmoni Lambung.", "titik": "HT7, Anmian (Ex-HN22), SP6, PC6, KI3, GV20, ST36.", "saran": "Rutinitas tidur konsisten, hindari makan berat di malam hari, batasi alkohol dan kafein, olahraga sore (bukan menjelang tidur)."}, {"nama": "Dismenore (nyeri haid)", "medis": "Nyeri perut bawah saat menstruasi, primer (tanpa kelainan) atau sekunder (misalnya endometriosis).", "tcm": "Tong Jing: stagnasi Qi-Xue, dingin menyumbat Bao Gong, atau defisiensi Qi-Xue.", "sindrom": "Stagnasi Qi-Xue; dingin-lembap; defisiensi Qi-Xue.", "titik": "SP6, CV4, ST29, LR3, LI4, SP8, BL32.", "saran": "Kompres hangat perut bawah, hindari minuman dingin dan makanan mentah saat haid, olahraga ringan. Periksa bila nyeri sangat hebat atau memburuk."}, {"nama": "Keluhan PMS", "medis": "Keluhan fisik dan emosi (mudah marah, nyeri payudara, kembung, lelah) beberapa hari sebelum menstruasi.", "tcm": "Jing Qian Zheng Hou Qun: stagnasi Qi Hati dengan defisiensi Limpa-Ginjal.", "sindrom": "Stagnasi Qi Hati; defisiensi Qi Limpa; defisiensi Yin Hati-Ginjal.", "titik": "LR3, SP6, PC6, GV20, GB34, CV6, ST36.", "saran": "Olahraga teratur, kurangi garam dan kafein, tidur cukup, catat siklus dan gejala."}, {"nama": "Gejala menopause", "medis": "Keluhan akibat turunnya estrogen: hot flash, keringat malam, sulit tidur, dan perubahan suasana hati.", "tcm": "Jue Yin Qian Hou Zhu Zheng: defisiensi Yin Ginjal dengan api kosong naik.", "sindrom": "Defisiensi Yin Ginjal; defisiensi Yin-Yang Ginjal; stagnasi Qi Hati.", "titik": "KI3, SP6, HT6, LR3, CV4, BL23, PC6, GV20.", "saran": "Pakaian berlapis, kurangi kafein dan pedas, olahraga beban ringan, cukup kalsium dan vitamin D, konsultasi dokter terkait terapi hormon."}, {"nama": "Keluhan nyeri panggul tertentu", "medis": "Nyeri panggul bawah akibat gangguan organ reproduksi, otot dasar panggul, atau saraf.", "tcm": "Stagnasi Qi-Xue di Chong-Ren dan Bao Gong, dingin-lembap.", "sindrom": "Stagnasi Qi-Xue; dingin-lembap; lembap-panas Jiao bawah.", "titik": "CV3, CV4, ST29, SP6, SP8, LR3, BL32.", "saran": "Periksa ke dokter obgin untuk menyingkirkan sebab serius, kompres hangat, hindari duduk lama, peregangan panggul ringan."}, {"nama": "Pendampingan program fertilitas tertentu", "medis": "Terapi pendamping untuk kebugaran dan mengurangi stres selama program hamil; tidak menggantikan penanganan dokter fertilitas.", "tcm": "Bu Yun: gangguan Chong-Ren, defisiensi Ginjal, stagnasi Qi Hati, atau dingin Bao Gong.", "sindrom": "Defisiensi Yang atau Yin Ginjal; stagnasi Qi Hati; defisiensi Xue.", "titik": "CV4, CV6, ST29, SP6, KI3, LR3, ST36, GV20.", "saran": "Ikuti protokol dokter fertilitas, beri tahu terapis tentang jadwal program dan transfer embrio, jaga gizi dan tidur, kelola stres."}, {"nama": "Keluhan terkait metabolisme", "medis": "Keluhan yang berkaitan dengan gangguan metabolisme (gula darah, lemak darah, tiroid) seperti lemas, haus, atau berat badan berubah.", "tcm": "Terkait Limpa dan Ginjal: dahak-lembap, defisiensi Limpa-Ginjal.", "sindrom": "Defisiensi Qi Limpa; dahak-lembap; defisiensi Yin Ginjal.", "titik": "ST36, SP6, SP9, CV12, BL20, BL23, ST40.", "saran": "Terapi pendamping. Lanjutkan obat dan pemeriksaan laboratorium dari dokter, atur pola makan, aktivitas fisik rutin."}, {"nama": "Gejala neuropati diabetik", "medis": "Kerusakan saraf akibat gula darah tinggi lama: kebas, nyeri terbakar, atau lemah pada kaki dan tangan.", "tcm": "Xiao Ke dengan Bi atau Wei: defisiensi Qi-Yin dan stasis Xue di kolateral.", "sindrom": "Defisiensi Qi-Yin; stasis Xue; defisiensi Yang Ginjal.", "titik": "ST36, SP6, KI3, LR3, GB34, Ba Feng (Ex-LE10), Ba Xie (Ex-UE9), LI4, LI11.", "saran": "Kontrol gula darah ketat, periksa kaki tiap hari, pakai alas kaki tepat, hati-hati panas atau dingin pada kaki yang kebas. Jarum di kaki dengan sangat hati-hati dan steril."}, {"nama": "Keluhan tertentu pada obesitas", "medis": "Keluhan yang menyertai kelebihan berat badan seperti nyeri sendi, mudah lelah, sulit tidur, dan nafsu makan berlebih.", "tcm": "Fei Pang: defisiensi Limpa dengan dahak-lembap, atau panas Lambung.", "sindrom": "Defisiensi Qi Limpa dengan dahak-lembap; panas Lambung; stagnasi Qi Hati.", "titik": "ST36, ST40, SP9, CV12, ST25, LI4, LI11, SP6.", "saran": "Pola makan terkontrol dan olahraga bertahap adalah dasar utama, tidur cukup, akupunktur sebagai pendamping, pantau berat badan mingguan."}, {"nama": "Keluhan angina stabil sebagai terapi tambahan", "medis": "Nyeri atau tekanan dada akibat suplai oksigen jantung kurang saat aktivitas; kondisi ini perlu pengawasan dokter.", "tcm": "Xiong Bi: stasis Xue Jantung, dahak menyumbat, defisiensi Qi-Yang Jantung.", "sindrom": "Stasis Xue Jantung; dahak menyumbat dada; defisiensi Qi Jantung.", "titik": "PC6, HT7, CV17, BL15, BL14, ST36, LI4, LR3.", "saran": "Hanya terapi tambahan. Tetap minum obat jantung dan kontrol rutin. Segera cari bantuan medis bila nyeri dada tidak mereda, menjalar, atau disertai sesak dan keringat dingin."}, {"nama": "Pengelolaan stres terkait penyakit kardiovaskular", "medis": "Stres dan kecemasan dapat memicu kenaikan tekanan darah dan debar jantung pada orang dengan penyakit jantung.", "tcm": "Stagnasi Qi Hati dan Shen tidak tenang.", "sindrom": "Stagnasi Qi Hati; defisiensi Xue Jantung; api Hati.", "titik": "HT7, PC6, LR3, LI4, GV20, Yintang, SP6.", "saran": "Teknik relaksasi dan napas, olahraga sesuai izin dokter, kurangi garam dan rokok, tidur cukup."}, {"nama": "Keluhan tertentu terkait tekanan darah", "medis": "Keluhan seperti pusing, tengkuk berat, atau debar yang menyertai tekanan darah tinggi; terapi ini hanya pendamping.", "tcm": "Xuan Yun / Tou Tong: Yang Hati naik, defisiensi Yin Ginjal, dahak-lembap.", "sindrom": "Yang Hati naik; defisiensi Yin Hati-Ginjal; dahak-lembap.", "titik": "LR3, LI11, GB20, ST36, KI3, PC6, ST40.", "saran": "Ukur tekanan darah rutin, minum obat sesuai dokter, batasi garam, turunkan berat badan, hindari rokok dan alkohol. Jangan hentikan obat tanpa dokter."}, {"nama": "Overactive bladder", "medis": "Dorongan kuat dan mendadak untuk BAK, sering BAK siang dan malam, kadang disertai ngompol.", "tcm": "Niao Pin / Niao Ji: defisiensi Ginjal tidak mengikat, panas-lembap kandung kemih, atau defisiensi Qi Limpa.", "sindrom": "Defisiensi Qi Ginjal; panas-lembap Kandung Kemih; defisiensi Qi Limpa.", "titik": "CV3, CV4, SP6, SP9, BL23, BL28, BL32, KI3.", "saran": "Latihan otot dasar panggul (Kegel), kurangi kafein dan alkohol, atur jadwal BAK, kurangi minum menjelang tidur."}, {"nama": "Keluhan retensi urine tertentu", "medis": "Kesulitan mengosongkan kandung kemih dengan pancaran lemah atau rasa tidak tuntas.", "tcm": "Long Bi: defisiensi Yang Ginjal, stagnasi Qi, panas-lembap, atau stasis menyumbat saluran.", "sindrom": "Defisiensi Yang Ginjal; panas-lembap Kandung Kemih; stagnasi Qi Hati.", "titik": "CV3, CV4, SP6, SP9, BL28, BL32, KI3.", "saran": "Periksa ke dokter atau urolog untuk mencari sebab, jangan menahan BAK, cukup minum. Segera ke dokter bila sama sekali tidak bisa BAK."}, {"nama": "Prostatitis kronis", "medis": "Peradangan prostat berulang dengan nyeri panggul atau perineum, gangguan BAK, atau ketidaknyamanan seksual.", "tcm": "Jing Zhuo / Bai Zhuo: panas-lembap Jiao bawah, stasis Xue, atau defisiensi Ginjal.", "sindrom": "Panas-lembap Jiao bawah; stasis Xue; defisiensi Yang Ginjal.", "titik": "CV3, CV4, SP6, SP9, BL23, BL32, BL35, KI3.", "saran": "Hindari duduk lama dan bersepeda berlebihan, kurangi alkohol dan pedas, cukup minum, rendam duduk air hangat, ikuti terapi dokter."}, {"nama": "Nyeri panggul kronis", "medis": "Nyeri panggul yang berlangsung lebih dari 6 bulan dengan penyebab beragam (otot, saraf, organ panggul).", "tcm": "Stagnasi Qi-Xue Jiao bawah, dingin-lembap, defisiensi Ginjal.", "sindrom": "Stagnasi Qi-Xue; dingin-lembap; defisiensi Ginjal.", "titik": "CV3, CV4, SP6, SP8, ST29, LR3, BL32, BL23.", "saran": "Periksa ke dokter, kompres hangat, latihan dasar panggul dan peregangan, kelola stres."}, {"nama": "Pruritus (gatal)", "medis": "Rasa gatal kulit akibat kulit kering, alergi, penyakit sistemik, atau iritasi.", "tcm": "Yang Zheng: angin-panas, lembap-panas, atau defisiensi Xue dengan angin kering.", "sindrom": "Angin-panas; lembap-panas; defisiensi Xue dengan angin kering.", "titik": "LI11, SP10, BL17, LI4, ST36, SP6, GB31, BL40.", "saran": "Jaga kulit lembap, mandi tidak terlalu panas, hindari menggaruk, pakaian katun, hindari pemicu alergi."}, {"nama": "Urtikaria sebagai keluhan pendamping", "medis": "Bentol merah gatal yang muncul dan hilang, sering akibat alergi atau pemicu fisik.", "tcm": "Yin Zhen: angin-panas atau angin-dingin dengan defisiensi Wei Qi.", "sindrom": "Angin-panas; angin-dingin; defisiensi Qi-Xue; lembap-panas Lambung-Usus.", "titik": "LI11, SP10, BL17, LI4, ST36, SP6, GB31, GV14.", "saran": "Kenali pemicu (makanan, obat, suhu), hindari menggaruk. Ke IGD bila bibir atau wajah bengkak, atau sesak."}, {"nama": "Gejala tertentu pada herpes zoster", "medis": "Nyeri, rasa terbakar, dan lepuh sepanjang satu dermatom akibat reaktivasi virus varisela-zoster; nyeri dapat menetap (neuralgia pascaherpes).", "tcm": "Chan Yao Huo Dan: panas-lembap Hati-Kandung Empedu (akut); stasis Xue dan defisiensi Qi (fase lanjut).", "sindrom": "Panas-lembap Hati-Empedu; stasis Xue; defisiensi Qi-Yin.", "titik": "Jiaji (Ex-B2) setingkat dermatom, LI4, LI11, LR3, GB34, SP6, SP10. Jarum tidak ditusukkan pada lesi.", "saran": "Mulai antivirus dari dokter sedini mungkin, jaga lesi bersih dan kering, hindari kontak dengan ibu hamil, bayi, atau orang berimun lemah."}, {"nama": "Keluhan gatal pada kondisi tertentu", "medis": "Gatal yang menyertai kondisi seperti eksim, kulit kering usia lanjut, atau penyakit hati dan ginjal.", "tcm": "Defisiensi Xue-Yin dengan angin kering, atau lembap-panas.", "sindrom": "Defisiensi Xue dengan angin kering; lembap-panas; defisiensi Yin.", "titik": "LI11, SP10, BL17, SP6, ST36, LI4, BL40.", "saran": "Pelembap rutin, mandi singkat air suam, hindari sabun keras, periksa penyebab dasar ke dokter."}, {"nama": "Kelelahan terkait kanker", "medis": "Kelelahan berat yang tidak membaik dengan istirahat pada pasien kanker atau selama terapinya.", "tcm": "Xu Lao: defisiensi Qi-Xue dan defisiensi Qi-Yin Limpa-Ginjal.", "sindrom": "Defisiensi Qi Limpa; defisiensi Qi-Yin; defisiensi Xue.", "titik": "ST36, SP6, CV6, CV4, LI4, GV20, BL20, BL23, KI3.", "saran": "Terapi pendamping. Koordinasi dengan dokter onkologi, aktivitas ringan bertahap, istirahat terjadwal, gizi cukup, cek hitung darah sebelum terapi."}, {"nama": "Keluhan selama pemulihan pascastroke", "medis": "Kelelahan, nyeri bahu, kekakuan, gangguan tidur, atau perubahan suasana hati selama fase pemulihan setelah stroke.", "tcm": "Defisiensi Qi-Xue dengan stasis sisa.", "sindrom": "Defisiensi Qi-Xue; stasis Xue; defisiensi Yin Hati-Ginjal.", "titik": "LI15, LI11, LI4, ST36, GB34, SP6, GV20, HT7.", "saran": "Lanjutkan fisioterapi dan obat, jangan menarik lengan/bahu yang lemah, tidur dan nutrisi cukup, kontrol tekanan darah."}, {"nama": "Pemulihan fungsi setelah cedera tertentu", "medis": "Pemulihan gerak dan kekuatan setelah cedera otot, sendi, atau patah tulang yang sudah ditangani dokter.", "tcm": "Stasis Xue dan stagnasi Qi lokal yang berkembang menjadi defisiensi Qi-Xue Hati-Ginjal.", "sindrom": "Stasis Xue; defisiensi Qi-Xue; defisiensi Hati-Ginjal.", "titik": "Titik lokal sekitar cedera, titik distal, ST36, SP6, GB34, GB39, LI4.", "saran": "Ikuti program rehabilitasi bertahap, hindari beban berlebih terlalu dini, cukup protein dan kalsium."}, {"nama": "Mual akibat kemoterapi", "medis": "Mual dan muntah akibat obat kemoterapi, bisa akut atau tertunda.", "tcm": "Ou Tu: Qi Lambung naik melawan arah akibat efek toksin obat dan defisiensi Limpa-Lambung.", "sindrom": "Qi Lambung berlawanan arah; defisiensi Qi Lambung; defisiensi Yin Lambung.", "titik": "PC6, ST36, CV12, SP4, LR3.", "saran": "Pendamping obat anti-mual dari dokter. Makan sedikit tapi sering, hindari bau menyengat dan berminyak, minum teratur, koordinasi dengan tim onkologi, cek hitung darah."}, {"nama": "Pendampingan pemulihan pascaoperasi", "medis": "Dukungan pemulihan setelah operasi: nyeri, kembung, mual, lelah, dan gangguan tidur.", "tcm": "Defisiensi Qi-Xue pasca operasi dengan stasis dan gangguan fungsi Lambung-Usus.", "sindrom": "Defisiensi Qi-Xue; stasis Xue; Qi Lambung tidak turun.", "titik": "ST36, PC6, SP6, LI4, CV12, ST25, HT7. Hindari area luka.", "saran": "Ikuti anjuran dokter bedah, bergerak bertahap, makan bergizi, jaga luka. Terapi dimulai setelah dokter mengizinkan."}];

  function pageKasus() {
    var v = $('#view');
    v.innerHTML = '<div class="card toolbar"><div class="search">' + ic('search') + '<input id="kq" type="search" placeholder="Cari kasus, sindrom, atau titik..." autocomplete="off" value="' + esc(state.kq) + '"></div><button class="btn btn-grad" id="kadd">' + ic('plus') + ' Tambah Kasus</button>' + (state.user.role === 'admin' ? '<button class="btn btn-soft" id="kseed">Isi data bawaan</button>' : '') + '</div><div id="klist"><div class="card empty" style="margin-top:16px">Memuat kasus…</div></div>';
    $('#kq').oninput = function () { state.kq = this.value; renderKasus(); };
    $('#kadd').onclick = function () { kasusForm(); };
    var ks = $('#kseed');
    if (ks) ks.onclick = async function () {
      if (!confirm('Isi pengertian medis, TCM, sindrom, titik, dan saran pada 65 kasus bawaan? Hanya kolom yang masih kosong yang diisi; data yang sudah Anda tulis tidak diubah.')) return;
      busy(this, true, 'Mengisi…');
      try { var r = await api('kasus.seed', { items: KASUS_DATA }); state.kasus = null; await ensure('kasus', 'kasus.list'); renderKasus(); toast(r.diperbarui + ' kasus diisi.'); }
      catch (e) { toast(e.message, true); }
      busy(this, false);
    };
    $('#klist').addEventListener('click', function (e) {
      var b = e.target.closest('[data-id]'); if (!b) return;
      var k = state.kasus.filter(function (x) { return x.id === b.dataset.id; })[0]; if (k) kasusDetail(k);
    });
    ensure('kasus', 'kasus.list').then(function () { if (state.page === 'kasus' && $('#klist')) renderKasus(); })
      .catch(function (e) { if (state.page === 'kasus' && $('#klist')) loadErr($('#klist'), e.message, pageKasus); });
  }
  function renderKasus() {
    var l = $('#klist'); if (!l || !state.kasus) return;
    var q = state.kq.trim().toLowerCase(), out = '';
    KAT.forEach(function (nm, i) {
      var items = state.kasus.filter(function (k) { return +k.kategori === i + 1 && (!q || (k.nama + ' ' + (k.sindrom || '') + ' ' + (k.titik || '')).toLowerCase().indexOf(q) > -1); });
      if (q && !items.length) return;
      out += '<details class="sect kat"' + (q ? ' open' : '') + '><summary>' + (i + 1) + '. ' + esc(nm) + '<small>' + items.length + ' kasus</small></summary><div class="sb">' +
        (KAT_NOTE[i + 1] ? '<p class="note">' + esc(KAT_NOTE[i + 1]) + '</p>' : '') +
        (items.length ? items.map(function (k) { return '<div class="krow" data-id="' + esc(k.id) + '"><span>' + esc(k.nama) + '</span>' + ((k.sindrom || k.titik || k.medis || k.saran) ? '<em>terisi</em>' : '') + '</div>'; }).join('') : '<p class="hint">Belum ada kasus.</p>') + '</div></details>';
    });
    l.innerHTML = out || '<div class="card empty" style="margin-top:16px">Tidak ada kasus yang cocok.</div>';
    l.style.marginTop = '16px';
  }
  function kasusDetail(k) {
    var w = openModal(k.nama,
      '<p class="hint" style="margin:0 0 8px">' + (+k.kategori) + '. ' + esc(KAT[k.kategori - 1] || '') + '</p>' + (KAT_NOTE[k.kategori] ? '<p class="note">' + esc(KAT_NOTE[k.kategori]) + '</p>' : '') +
      kvs([['Pengertian medis', k.medis], ['TCM', k.tcm], ['Sindrom', k.sindrom], ['Titik', k.titik], ['Saran / anjuran', k.saran]]) +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Tutup</button><button class="btn btn-soft" id="kE">' + ic('pencil') + ' Edit</button>' + (state.user.role === 'admin' ? '<button class="btn btn-red" id="kD">' + ic('trash') + '</button>' : '') + '</div>');
    $('#kE', w).onclick = function () { kasusForm(k); };
    var kd = $('#kD', w);
    if (kd) kd.onclick = async function () {
      if (!confirm('Hapus kasus "' + k.nama + '"?')) return;
      busy(this, true, '…');
      try { await api('kasus.delete', { id: k.id }); state.kasus = state.kasus.filter(function (x) { return x.id !== k.id; }); closeModal(); renderKasus(); toast('Kasus dihapus.'); } catch (e) { busy(this, false); toast(e.message, true); }
    };
  }
  function kasusForm(k) {
    k = k || {};
    var w = openModal(k.id ? 'Edit Kasus' : 'Tambah Kasus',
      '<form id="kf" novalidate><div class="f-row"><label>Kategori *</label><select name="kategori">' + KAT.map(function (n, i) { return '<option value="' + (i + 1) + '"' + (+k.kategori === i + 1 ? ' selected' : '') + '>' + (i + 1) + '. ' + esc(n) + '</option>'; }).join('') + '</select></div>' +
      fT('nama', 'Nama kasus *', k.nama) + fA('medis', 'Pengertian medis', k.medis) + fA('tcm', 'Pengertian TCM', k.tcm) + fA('sindrom', 'Sindrom', k.sindrom) + fA('titik', 'Titik', k.titik) + fA('saran', 'Saran / anjuran', k.saran) +
      '<div class="err hidden" id="kErr"></div><div class="m-actions"><button type="button" class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" type="submit">Simpan</button></div></form>', { wide: true });
    $('#kf', w).onsubmit = async function (ev) {
      ev.preventDefault();
      var o = collect(this), btn = this.querySelector('[type=submit]'); o.id = k.id || '';
      if (!String(o.nama).trim()) return showErr('kErr', 'Nama kasus wajib diisi.');
      showErr('kErr', ''); busy(btn, true, 'Menyimpan…');
      try { var s = await api('kasus.save', o); upsert(state.kasus, s, 'id'); closeModal(); if (state.page === 'kasus') renderKasus(); toast('Kasus tersimpan.'); }
      catch (er) { busy(btn, false); showErr('kErr', er.message); }
    };
  }

  /* ================= TAHAP 3: JADWAL, LAYANAN & PAKET, PEMBAYARAN, KRITIK ================= */
  state.paket = null; state.pay = null; state.exp = null; state.kritik = null;
  state.jm = nowLocal().slice(0, 7); state.jd = nowLocal().slice(0, 10);
  state.lp = 'layanan'; state.pks = 'all'; state.pkq = '';
  state.bt = 'trx'; state.bm = nowLocal().slice(0, 7); state.bday = nowLocal().slice(0, 10); state.bq = '';

  var BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  var KAT_EXP = ['Bahan habis pakai', 'Sewa', 'Gaji', 'Listrik & air', 'Transport', 'Peralatan', 'Lainnya'];
  var PST = { aktif: ['Aktif', 'on'], selesai: ['Selesai', 'blue'], kedaluwarsa: ['Kedaluwarsa', 'red'] };
  var dayOf = function (s) { return String(normS(String(s || ''))).slice(0, 10); };
  var timeOf = function (s) { return String(normS(String(s || ''))).slice(11, 16); };
  function fmtD(s) { var d = new Date(dayOf(s) + 'T00:00:00'); return isNaN(d) ? esc(s) : d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }); }
  function fmtHari(s) { var d = new Date(dayOf(s) + 'T00:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); }
  function invalidate() { state.records = null; state.paket = null; state.pay = null; }
  function patOpts(onlyActive, keep) {
    return '<datalist id="dlPas">' + (state.patients || []).filter(function (p) { return !onlyActive || p.aktif || p.rm === keep; }).map(function (p) { return '<option value="' + esc(p.rm + ' | ' + p.nama) + '">'; }).join('') + '</datalist>';
  }
  function rmOf(txt) { var rm = String(txt || '').split(' | ')[0].trim(); return findPatient(rm) ? rm : ''; }
  function seg(name, opts, val) {
    return '<div class="seg">' + opts.map(function (o) { return '<label><input type="radio" name="' + name + '" value="' + o[0] + '"' + (o[0] === val ? ' checked' : '') + '><span>' + o[1] + '</span></label>'; }).join('') + '</div>';
  }
  async function copyText(txt) {
    try { await navigator.clipboard.writeText(txt); return true; } catch (e) {}
    try { var t = document.createElement('textarea'); t.value = txt; t.style.position = 'fixed'; t.style.opacity = '0'; document.body.appendChild(t); t.select(); var ok = document.execCommand('copy'); t.remove(); return ok; } catch (e2) { return false; }
  }
  function stats(items) { return '<div class="sumrow">' + items.map(function (i) { return '<div class="card sum"><span>' + i[0] + '</span><b class="' + (i[2] || '') + '">' + i[1] + '</b></div>'; }).join('') + '</div>'; }
  /* DP yang belum dilunasi: dikelompokkan per tindakan/paket/invoice, hanya yang memiliki pembayaran DP */
  function dpOutstanding() {
    var g = {};
    (state.pay || []).forEach(function (p) { var k = p.rmdId || p.paketId || p.id; (g[k] = g[k] || []).push(p); });
    var out = [];
    Object.keys(g).forEach(function (k) {
      var l = g[k].slice().sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; });
      var by = l.filter(function (x) { return x.tipe !== 'refund'; });
      if (!by.some(function (x) { return x.jenis === 'dp'; })) return;
      var last = by[by.length - 1], paid = l.reduce(function (s, x) { return s + (x.tipe === 'refund' ? -x.jumlah : x.jumlah); }, 0), tag = Number(last.tagihan) || 0, sisa = Math.max(0, tag - paid);
      if (sisa > 0) out.push({ key: k, rm: last.rm, inv: last.inv, tanggal: l[0].tanggal, tagihan: tag, paid: paid, sisa: sisa, pay: last });
    });
    return out.sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : -1; });
  }
  function activePaket(rm) { return (state.paket || []).filter(function (p) { return p.rm === rm && p.status === 'aktif'; }); }

  /* ---------- JADWAL TERAPI ---------- */
  function pageJadwal() {
    var v = $('#view');
    v.innerHTML = '<div id="jroot"><div class="card toolbar jbar"><button class="btn btn-gray btn-sm" data-mv="-1" aria-label="Bulan sebelumnya">‹</button><b class="mtitle" id="jt"></b><button class="btn btn-gray btn-sm" data-mv="1" aria-label="Bulan berikutnya">›</button>' +
      '<button class="btn btn-soft btn-sm" data-today>Hari ini</button><button class="btn btn-grad" id="jadd">' + ic('plus') + ' Tambah Jadwal</button></div>' +
      '<div class="card cal" id="cal"><div class="empty">Memuat jadwal…</div></div><div id="jday"></div></div>';
    var root = $('#jroot');
    root.addEventListener('click', function (e) {
      var mv = e.target.closest('[data-mv]'), td = e.target.closest('[data-today]'), d = e.target.closest('[data-d]'), a = e.target.closest('[data-ja]');
      if (mv) { var p = state.jm.split('-'), dt = new Date(+p[0], +p[1] - 1 + +mv.dataset.mv, 1); state.jm = dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2); renderJadwal(); }
      else if (td) { state.jd = nowLocal().slice(0, 10); state.jm = state.jd.slice(0, 7); renderJadwal(); }
      else if (d) { state.jd = d.dataset.d; renderJadwal(); }
      else if (a) {
        var r = state.records.filter(function (x) { return x.id === a.dataset.id; })[0]; if (!r) return;
        if (a.dataset.ja === 'ingat') reminderModal(r); else if (a.dataset.ja === 'bayar') payForm({ rmd: r }); else if (a.dataset.ja === 'paket') usePaketModal(r); else if (a.dataset.ja === 'detail') recDetail(r);
      }
    });
    $('#jadd').onclick = function () { state.page = 'rekam'; store.set('sentara_page', 'rekam'); loadPage(); setTimeout(function () { var b = $('#radd'); if (b) b.click(); }, 50); };
    Promise.all([ensure('patients', 'patients.list'), ensure('records', 'rm.list'), ensure('paket', 'paket.list')]).then(function () { if (state.page === 'jadwal' && $('#cal')) renderJadwal(); })
      .catch(function (e) { if (state.page === 'jadwal' && $('#cal')) loadErr($('#cal'), e.message, pageJadwal); });
  }
  function renderJadwal() {
    var cal = $('#cal'); if (!cal || !state.records) return;
    var p = state.jm.split('-'), y = +p[0], m = +p[1] - 1;
    $('#jt').textContent = BLN[m] + ' ' + y;
    var first = (new Date(y, m, 1).getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), by = {};
    state.records.forEach(function (r) { var d = dayOf(r.tanggal); (by[d] = by[d] || []).push(r); });
    var today = nowLocal().slice(0, 10), h = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(function (x) { return '<i class="dh">' + x + '</i>'; }).join('');
    for (var i = 0; i < first; i++) h += '<i></i>';
    for (var d = 1; d <= n; d++) {
      var key = y + '-' + ('0' + (m + 1)).slice(-2) + '-' + ('0' + d).slice(-2), L = by[key] || [];
      var red = L.some(function (r) { return (r.status || 'terjadwal') === 'terjadwal'; }), grn = L.some(function (r) { return r.status === 'berhasil' || r.status === 'selesai'; });
      h += '<button class="day' + (key === today ? ' today' : '') + (key === state.jd ? ' sel' : '') + '" data-d="' + key + '"><span>' + d + '</span><em>' + (red ? '<u class="dot r"></u>' : '') + (grn ? '<u class="dot g"></u>' : '') + '</em>' + (L.length ? '<small>' + L.length + '</small>' : '') + '</button>';
    }
    cal.innerHTML = '<div class="calg">' + h + '</div><div class="legend"><span><u class="dot r"></u> Terjadwal</span><span><u class="dot g"></u> Selesai</span></div>';
    var L2 = (by[state.jd] || []).slice().sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; });
    $('#jday').innerHTML = '<h3 class="sec">' + esc(fmtHari(state.jd)) + '</h3>' + (L2.length ? L2.map(function (r) {
      var st = r.status || 'terjadwal', pk = activePaket(r.rm).length && st === 'terjadwal';
      return '<div class="card jitem" data-id="' + esc(r.id) + '"><div class="jt"><b>' + esc(timeOf(r.tanggal) || '--:--') + '</b>' + stChip(st) + '</div>' +
        '<div class="jb" data-ja="detail" data-id="' + esc(r.id) + '"><b>' + esc(patName(r.rm)) + '</b><span class="mut">' + esc(r.rm) + ' • ' + esc(r.kasus || 'Tanpa kasus') + '</span><span class="mut">' + esc(layNames(r) || 'Layanan belum dipilih') + '</span></div>' +
        '<div class="ja"><button class="btn btn-soft btn-sm" data-ja="ingat" data-id="' + esc(r.id) + '">' + ic('phone') + ' Pengingat</button>' +
        (st === 'terjadwal' ? '<button class="btn btn-grad btn-sm" data-ja="bayar" data-id="' + esc(r.id) + '">' + ic('card') + ' Bayar</button>' : '') +
        (pk ? '<button class="btn btn-gray btn-sm" data-ja="paket" data-id="' + esc(r.id) + '">' + ic('pkg') + ' Pakai paket</button>' : '') + '</div></div>';
    }).join('') : '<div class="card empty">Tidak ada jadwal pada hari ini.</div>');
  }
  function reminderModal(r) {
    var p = findPatient(r.rm) || {}, lay = layNames(r);
    var txt = 'Halo ' + (p.nama || 'Bapak/Ibu') + ', kami dari Sentara Akupunktur mengingatkan jadwal terapi Anda pada ' + fmtHari(r.tanggal) + (timeOf(r.tanggal) ? ' pukul ' + timeOf(r.tanggal) + ' WIB' : '') + (lay ? ' (' + lay + ')' : '') + '. Mohon hadir tepat waktu dan konfirmasi kehadiran Anda. Terima kasih 🙏';
    var wl = waLink(p.wa);
    var w = openModal('Pengingat Jadwal', '<div class="f-row"><label>Teks pengingat (boleh diubah)</label><textarea id="remTxt" rows="7">' + esc(txt) + '</textarea></div>' +
      (wl ? '' : '<p class="hint">Pasien ini belum memiliki nomor WhatsApp. Isi di menu Data Pasien.</p>') +
      '<div class="m-actions"><button class="btn btn-gray" id="remCopy">Salin teks</button><button class="btn btn-grad" id="remWa"' + (wl ? '' : ' disabled') + '>' + ic('phone') + ' WhatsApp</button></div>');
    $('#remCopy', w).onclick = async function () { toast((await copyText($('#remTxt', w).value)) ? 'Teks pengingat disalin.' : 'Gagal menyalin. Tahan teks lalu salin manual.', false); };
    $('#remWa', w).onclick = function () { openWA(wl + '?text=' + encodeURIComponent($('#remTxt', w).value)); };
  }
  function usePaketModal(r) {
    var list = activePaket(r.rm);
    var w = openModal('Pakai Paket untuk Tindakan', '<p style="margin:0 0 10px">' + esc(patName(r.rm)) + ' • ' + fmtTgl(r.tanggal) + '</p><div class="f-row"><label>Pilih paket</label><select id="upk">' +
      list.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.nama) + ' — sisa ' + (p.total - p.terpakai) + ' sesi (s.d. ' + fmtD(p.kedaluwarsa) + ')</option>'; }).join('') + '</select></div>' +
      '<p class="hint">Tindakan akan berstatus Selesai. Bila kuota habis, paket menjadi Selesai.</p><div class="err hidden" id="upErr"></div>' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" id="upOk">Pakai paket</button></div>');
    $('#upOk', w).onclick = async function () {
      busy(this, true, 'Memproses…');
      try { var pk = await api('paket.use', { paketId: $('#upk', w).value, rmdId: r.id }); invalidate(); closeModal(); toast(pk.status === 'selesai' ? 'Kuota paket habis, paket selesai.' : 'Paket terpakai (' + pk.terpakai + '/' + pk.total + ').'); loadPage(); }
      catch (e) { busy(this, false); showErr('upErr', e.message); }
    };
  }

  /* ---------- LAYANAN & PAKET ---------- */
  function pageLP() {
    var v = $('#view');
    v.innerHTML = '<div id="lproot"><div class="tabs tabs-top"><button data-lp="layanan">Layanan & Harga</button><button data-lp="paket">Paket Pasien</button></div><div id="lpbody"><div class="card empty">Memuat…</div></div></div>';
    $('#lproot').addEventListener('click', function (e) { var b = e.target.closest('[data-lp]'); if (b) { state.lp = b.dataset.lp; pageLP(); } });
    v.querySelectorAll('[data-lp]').forEach(function (b) { b.classList.toggle('on', b.dataset.lp === state.lp); });
    var need = [ensure('layanan', 'layanan.list')];
    if (state.lp === 'paket') need.push(ensure('patients', 'patients.list'), ensure('paket', 'paket.list'), ensure('records', 'rm.list'));
    Promise.all(need).then(function () { if (state.page === 'layanan' && $('#lpbody')) (state.lp === 'paket' ? renderPaket : renderLayanan)(); })
      .catch(function (e) { if (state.page === 'layanan' && $('#lpbody')) loadErr($('#lpbody'), e.message, pageLP); });
  }
  function renderLayanan() {
    var admin = state.user.role === 'admin', b = $('#lpbody');
    var group = function (jenis, title) {
      var items = state.layanan.filter(function (x) { return x.jenis === jenis; });
      return '<h3 class="sec">' + title + '</h3><div class="card plain">' + (items.length ? items.map(function (x) {
        return '<div class="lrow' + (x.aktif === false ? ' off' : '') + '" data-id="' + esc(x.id) + '"><div class="lm"><b>' + esc(x.nama) + '</b><span class="mut">' + (x.sesi ? x.sesi + ' sesi' : 'Tanpa kuota') + (x.aktif === false ? ' • nonaktif' : '') + '</span></div><div class="lp">' + rp(x.harga) + '</div>' +
          (admin ? '<button class="icon-btn" data-edit aria-label="Edit">' + ic('pencil') + '</button>' : '') + '</div>';
      }).join('') : '<div class="empty">Belum ada.</div>') + '</div>';
    };
    b.innerHTML = (admin ? '<div class="card toolbar"><span class="mut" style="flex:1">Atur nama, harga, dan jumlah sesi. Perubahan harga tidak mengubah transaksi lama.</span><button class="btn btn-grad" id="lyAdd">' + ic('plus') + ' Tambah Layanan</button></div>' : '<p class="hint">Hanya admin yang dapat mengubah layanan dan harga.</p>') +
      group('layanan', 'Layanan') + group('paket', 'Paket') + group('transport', 'Transport');
    if (admin) {
      $('#lyAdd').onclick = function () { layananForm(); };
      b.addEventListener('click', function (e) { var r = e.target.closest('[data-edit]'); if (!r) return; var x = state.layanan.filter(function (l) { return l.id === r.closest('.lrow').dataset.id; })[0]; if (x) layananForm(x); });
    }
  }
  function layananForm(x) {
    x = x || { jenis: 'layanan', sesi: 1, aktif: true };
    var w = openModal(x.id ? 'Edit Layanan' : 'Tambah Layanan', '<form id="lyf" novalidate>' + fT('nama', 'Nama layanan / paket *', x.nama) +
      '<div class="f-row"><label>Jenis</label>' + seg('jenis', [['layanan', 'Layanan'], ['paket', 'Paket'], ['transport', 'Transport']], x.jenis) + '</div>' +
      '<div class="f-2">' + fT('harga', 'Harga (Rp) *', x.harga, '', 'number') + fT('sesi', 'Kuota sesi (0 = tanpa kuota)', x.sesi, '', 'number') + '</div>' +
      '<label style="display:flex;gap:8px;align-items:center;font-weight:600;margin:6px 0"><input type="checkbox" name="aktif"' + (x.aktif !== false ? ' checked' : '') + '> Aktif (muncul di pilihan layanan)</label>' +
      '<div class="err hidden" id="lyErr"></div><div class="m-actions"><button type="button" class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" type="submit">Simpan</button></div></form>');
    $('#lyf', w).onsubmit = async function (ev) {
      ev.preventDefault();
      var fd = new FormData(this), btn = this.querySelector('[type=submit]');
      var o = { id: x.id || '', nama: fd.get('nama'), jenis: fd.get('jenis'), harga: fd.get('harga'), sesi: fd.get('sesi') || 0, aktif: fd.get('aktif') === 'on' };
      if (!String(o.nama).trim()) return showErr('lyErr', 'Nama wajib diisi.');
      if (o.harga === '' || +o.harga < 0) return showErr('lyErr', 'Harga tidak valid.');
      if (o.jenis === 'paket' && +o.sesi < 1) return showErr('lyErr', 'Paket harus memiliki kuota sesi minimal 1.');
      showErr('lyErr', ''); busy(btn, true, 'Menyimpan…');
      try { var s = await api('layanan.save', o); upsert(state.layanan, s, 'id'); closeModal(); if (state.page === 'layanan') renderLayanan(); toast('Layanan tersimpan.'); }
      catch (er) { busy(btn, false); showErr('lyErr', er.message); }
    };
  }
  function renderPaket() {
    var b = $('#lpbody'), q = state.pkq.trim().toLowerCase();
    var rows = state.paket.filter(function (p) { return (state.pks === 'all' || p.status === state.pks) && (!q || (patName(p.rm) + ' ' + p.rm + ' ' + p.nama).toLowerCase().indexOf(q) > -1); })
      .sort(function (a, c) { return a.mulai < c.mulai ? 1 : -1; });
    b.innerHTML = '<div class="card toolbar"><div class="search">' + ic('search') + '<input id="pkq" type="search" placeholder="Cari pasien atau paket..." autocomplete="off" value="' + esc(state.pkq) + '"></div>' +
      '<select id="pks"><option value="all">Semua Status</option><option value="aktif">Aktif</option><option value="selesai">Selesai</option><option value="kedaluwarsa">Kedaluwarsa</option></select>' +
      '<button class="btn btn-grad" id="pkAdd">' + ic('plus') + ' Aktifkan Paket</button></div><div id="pklist">' +
      (rows.length ? rows.map(function (p) {
        var pct = p.total ? Math.round(p.terpakai / p.total * 100) : 0, s = PST[p.status] || PST.aktif;
        return '<div class="card pk" data-id="' + esc(p.id) + '"><div class="pkh"><b>' + esc(patName(p.rm)) + '</b><span class="chip ' + s[1] + '">' + s[0] + '</span></div><div class="mut">' + esc(p.nama) + '</div>' +
          '<div class="bar pkbar"><i style="width:' + pct + '%"></i></div><div class="pkf"><span>' + p.terpakai + ' / ' + p.total + ' sesi terpakai</span><span class="mut">s.d. ' + fmtD(p.kedaluwarsa) + '</span></div></div>';
      }).join('') : '<div class="card empty">' + (state.paket.length ? 'Tidak ada paket yang cocok.' : 'Belum ada paket pasien. Klik "Aktifkan Paket".') + '</div>') + '</div>';
    $('#pks').value = state.pks;
    $('#pkq').oninput = function () { state.pkq = this.value; var c = this.selectionStart; renderPaket(); var i = $('#pkq'); i.focus(); try { i.setSelectionRange(c, c); } catch (e) {} };
    $('#pks').onchange = function () { state.pks = this.value; renderPaket(); };
    $('#pkAdd').onclick = function () { paketForm(); };
    $('#pklist').addEventListener('click', function (e) { var c = e.target.closest('[data-id]'); if (!c) return; var p = state.paket.filter(function (x) { return x.id === c.dataset.id; })[0]; if (p) paketDetail(p); });
  }
  function paketForm() {
    var lay = state.layanan.filter(function (x) { return x.aktif !== false && x.sesi >= 1; }).sort(function (a, b) { return (b.jenis === 'paket') - (a.jenis === 'paket'); });
    if (!lay.length) return toast('Belum ada layanan dengan kuota sesi. Tambahkan paket di tab Layanan.', true);
    var w = openModal('Aktifkan Paket Pasien', '<form id="pkf" novalidate>' + patOpts(true) +
      '<div class="f-row"><label>Pasien (nomor RM / nama) *</label><input class="inp" name="pas" list="dlPas" placeholder="Ketik RM atau nama lalu pilih" autocomplete="off"></div>' +
      '<div class="f-row"><label>Paket / layanan *</label><select name="layananId">' + lay.map(function (x) { return '<option value="' + esc(x.id) + '" data-h="' + x.harga + '">' + esc(x.nama) + ' — ' + x.sesi + ' sesi • ' + rp(x.harga) + '</option>'; }).join('') + '</select></div>' +
      '<div class="f-2">' + fT('mulai', 'Tanggal mulai', nowLocal().slice(0, 10), '', 'date') + fT('berlaku', 'Masa berlaku (hari)', '90', '', 'number') + '</div>' +
      '<label style="display:flex;gap:8px;align-items:center;font-weight:600;margin:6px 0"><input type="checkbox" name="bayar" checked> Lanjut catat pembayaran paket</label>' +
      '<div class="err hidden" id="pkErr"></div><div class="m-actions"><button type="button" class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" type="submit">Aktifkan</button></div></form>');
    $('#pkf', w).onsubmit = async function (ev) {
      ev.preventDefault();
      var fd = new FormData(this), btn = this.querySelector('[type=submit]'), rm = rmOf(fd.get('pas'));
      if (!rm) return showErr('pkErr', 'Pilih pasien dari daftar.');
      showErr('pkErr', ''); busy(btn, true, 'Menyimpan…');
      try {
        var pk = await api('paket.activate', { rm: rm, layananId: fd.get('layananId'), mulai: fd.get('mulai'), berlaku: fd.get('berlaku') });
        state.paket = null; closeModal(); toast('Paket diaktifkan.');
        if (fd.get('bayar') === 'on') { await ensure('pay', 'pay.list'); payForm({ rm: rm, paketId: pk.id, layananIds: [pk.layananId] }); }
        if (state.page === 'layanan') pageLP();
      } catch (er) { busy(btn, false); showErr('pkErr', er.message); }
    };
  }
  function paketDetail(p) {
    var admin = state.user.role === 'admin', s = PST[p.status] || PST.aktif, recById = {};
    (state.records || []).forEach(function (r) { recById[r.id] = r; });
    var hist = p.riwayat.length ? '<div class="tbl-wrap"><table class="tbl"><tr><th>#</th><th>Tanggal tindakan</th><th>Oleh</th>' + (admin ? '<th></th>' : '') + '</tr>' + p.riwayat.map(function (u, i) {
      return '<tr><td>' + (i + 1) + '</td><td>' + fmtTgl(u.tanggal) + '</td><td>' + esc(u.oleh) + '</td>' + (admin ? '<td><button class="btn btn-gray btn-sm" data-unuse="' + esc(u.id) + '">Batalkan</button></td>' : '') + '</tr>';
    }).join('') + '</table></div>' : '<p class="hint">Belum ada pemakaian.</p>';
    var cand = (state.records || []).filter(function (r) { return r.rm === p.rm && (r.status || 'terjadwal') === 'terjadwal' && !p.riwayat.some(function (u) { return u.rmdId === r.id; }); });
    var w = openModal(p.nama, '<p style="margin:0 0 6px"><b>' + esc(patName(p.rm)) + '</b> • ' + esc(p.rm) + ' <span class="chip ' + s[1] + '">' + s[0] + '</span></p>' +
      kvs([['Kuota', p.terpakai + ' dari ' + p.total + ' sesi (sisa ' + (p.total - p.terpakai) + ')'], ['Berlaku', fmtD(p.mulai) + ' s.d. ' + fmtD(p.kedaluwarsa)], ['Harga paket', rp(p.harga)]]) +
      '<h4 class="dh">Riwayat pemakaian</h4>' + hist +
      (p.status === 'aktif' ? '<h4 class="dh">Pakai untuk tindakan</h4>' + (cand.length ? '<div class="f-row"><select id="pkUse">' + cand.map(function (r) { return '<option value="' + esc(r.id) + '">' + esc(fmtTgl(r.tanggal) + ' — ' + (r.kasus || 'Tanpa kasus')) + '</option>'; }).join('') + '</select></div><button class="btn btn-soft btn-block" id="pkUseB">Pakai 1 sesi paket</button>' : '<p class="hint">Tidak ada tindakan terjadwal untuk pasien ini. Buat jadwal di Rekam Medis.</p>') : '') +
      '<div class="err hidden" id="pdErr"></div><div class="m-actions"><button class="btn btn-gray" data-close>Tutup</button>' + (admin ? '<button class="btn btn-red" id="pkDel">' + ic('trash') + '</button>' : '') + '</div>', { wide: true });
    var run = async function (btn, fn, msg) {
      busy(btn, true, '…');
      try { await fn(); invalidate(); closeModal(); toast(msg); if (state.page === 'layanan') pageLP(); } catch (e) { busy(btn, false); showErr('pdErr', e.message); }
    };
    var ub = $('#pkUseB', w); if (ub) ub.onclick = function () { run(this, function () { return api('paket.use', { paketId: p.id, rmdId: $('#pkUse', w).value }); }, 'Paket terpakai.'); };
    w.querySelectorAll('[data-unuse]').forEach(function (b) { b.onclick = function () { if (confirm('Batalkan pemakaian ini? Kuota dikembalikan.')) run(this, function () { return api('paket.unuse', { id: b.dataset.unuse }); }, 'Pemakaian dibatalkan.'); }; });
    var pd = $('#pkDel', w); if (pd) pd.onclick = function () { if (confirm('Hapus paket ini? Data tetap tersimpan di Google Sheet.')) run(this, function () { return api('paket.delete', { id: p.id }); }, 'Paket dihapus.'); };
  }

  /* ---------- PEMBAYARAN ---------- */
  function paidFor(rmdId, exceptId) {
    var s = 0; (state.pay || []).forEach(function (x) { if (x.rmdId === rmdId && x.id !== exceptId) s += x.tipe === 'refund' ? -x.jumlah : x.jumlah; }); return s;
  }
  function pageBayar() {
    var v = $('#view');
    v.innerHTML = '<div id="byroot"><div class="tabs tabs-top"><button data-bt="trx">Transaksi</button><button data-bt="exp">Pengeluaran</button><button data-bt="kas">Rekap Kas Harian</button></div><div id="bybody"><div class="card empty">Memuat…</div></div></div>';
    $('#byroot').addEventListener('click', function (e) { var b = e.target.closest('[data-bt]'); if (b) { state.bt = b.dataset.bt; pageBayar(); } });
    v.querySelectorAll('[data-bt]').forEach(function (b) { b.classList.toggle('on', b.dataset.bt === state.bt); });
    Promise.all([ensure('patients', 'patients.list'), ensure('pay', 'pay.list'), ensure('exp', 'exp.list'), ensure('layanan', 'layanan.list'), ensure('records', 'rm.list'), ensure('paket', 'paket.list')]).then(function () {
      if (state.page === 'bayar' && $('#bybody')) ({ trx: renderTrx, exp: renderExp, kas: renderKas })[state.bt]();
    }).catch(function (e) { if (state.page === 'bayar' && $('#bybody')) loadErr($('#bybody'), e.message, pageBayar); });
  }
  function monthBar(id) { return '<div class="f-row" style="margin:0;min-width:150px"><input class="inp" type="month" id="' + id + '" value="' + state.bm + '" aria-label="Bulan"></div>'; }
  function renderTrx() {
    var b = $('#bybody'), q = state.bq.trim().toLowerCase(), admin = state.user.role === 'admin';
    var inM = state.pay.filter(function (p) { return dayOf(p.tanggal).slice(0, 7) === state.bm; });
    var masuk = 0, ref = 0; inM.forEach(function (p) { if (p.tipe === 'refund') ref += p.jumlah; else masuk += p.jumlah; });
    var rows = inM.filter(function (p) { return !q || (patName(p.rm) + ' ' + p.rm + ' ' + p.inv).toLowerCase().indexOf(q) > -1; }).sort(function (a, c) { return a.tanggal < c.tanggal ? 1 : -1; });
    b.innerHTML = '<div class="card toolbar"><div class="search">' + ic('search') + '<input id="bq" type="search" placeholder="Cari pasien, RM, atau no. invoice..." autocomplete="off" value="' + esc(state.bq) + '"></div>' + monthBar('bm') +
      '<button class="btn btn-grad" id="bAdd">' + ic('plus') + ' Catat Pembayaran</button></div>' +
      stats([['Pemasukan', rp(masuk)], ['Refund', rp(ref), 'neg'], ['Pendapatan bersih', rp(masuk - ref), 'pos']]) +
      '<div class="card plain" id="trxl">' + (rows.length ? rows.map(function (p) {
        var ref = p.tipe === 'refund';
        return '<div class="lrow trx" data-id="' + esc(p.id) + '"><div class="lm" data-a="inv"><b>' + esc(patName(p.rm)) + '</b><span class="mut">' + esc(p.inv) + ' • ' + fmtD(p.tanggal) + ' • ' + (ref ? 'Refund' : (p.jenis === 'dp' ? 'DP' : 'Lunas')) + ' • ' + (p.metode === 'transfer' ? 'Transfer' : 'Tunai') + '</span></div>' +
          '<div class="lp ' + (ref ? 'neg' : '') + '">' + (ref ? '− ' : '') + rp(p.jumlah) + '</div><button class="icon-btn" data-a="edit" aria-label="Edit">' + ic('pencil') + '</button>' + (admin ? '<button class="icon-btn del" data-a="del" aria-label="Hapus">' + ic('trash') + '</button>' : '') + '</div>';
      }).join('') : '<div class="empty">Belum ada transaksi pada bulan ini.</div>') + '</div>';
    $('#bm').onchange = function () { if (this.value) { state.bm = this.value; renderTrx(); } };
    $('#bq').oninput = function () { state.bq = this.value; var c = this.selectionStart; renderTrx(); var i = $('#bq'); i.focus(); try { i.setSelectionRange(c, c); } catch (e) {} };
    $('#bAdd').onclick = function () { payForm({}); };
    $('#trxl').addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a) return;
      var p = state.pay.filter(function (x) { return x.id === a.closest('.trx').dataset.id; })[0]; if (!p) return;
      if (a.dataset.a === 'inv') invoiceModal(p); else if (a.dataset.a === 'edit') payForm({ pay: p }); else payDelete(p);
    });
  }
  function payDelete(p) {
    var w = openModal('Hapus Transaksi', '<p style="margin:0 0 6px;line-height:1.5">Hapus transaksi <b>' + esc(p.inv) + '</b> (' + rp(p.jumlah) + ') milik ' + esc(patName(p.rm)) + '?</p><p style="margin:0;color:var(--muted);font-size:13.5px">Status tindakan akan disesuaikan. Data tetap tersimpan di Google Sheet.</p><div class="err hidden" id="dErr"></div><div class="m-actions"><button class="btn btn-gray" data-close>Batal</button><button class="btn btn-red" id="dOk">Ya, hapus</button></div>');
    $('#dOk', w).onclick = async function () {
      busy(this, true, 'Menghapus…');
      try { await api('pay.delete', { id: p.id }); invalidate(); closeModal(); toast('Transaksi dihapus.'); loadPage(); } catch (e) { busy(this, false); showErr('dErr', e.message); }
    };
  }

  /* ---- form pembayaran ---- */
  async function payForm(o) {
    try { await Promise.all([ensure('patients', 'patients.list'), ensure('pay', 'pay.list'), ensure('layanan', 'layanan.list'), ensure('records', 'rm.list'), ensure('paket', 'paket.list')]); }
    catch (e) { return toast(e.message, true); }
    var P = o.pay || null, rmd = o.rmd || null;
    var rm0 = P ? P.rm : rmd ? rmd.rm : (o.rm || ''), rmdId0 = P ? P.rmdId : rmd ? rmd.id : (o.rmdId || '');
    var ids0 = P ? P.items.map(function (i) { return i.id; }) : rmd ? (rmd.layanan || []).map(function (l) { return l.id; }) : (o.layananIds || []);
    var map = {}; state.layanan.forEach(function (l) { map[l.id] = { id: l.id, nama: l.nama, harga: l.harga }; });
    if (P) P.items.forEach(function (i) { if (!map[i.id]) map[i.id] = { id: i.id, nama: i.nama, harga: i.harga }; });
    var chipsAll = Object.keys(map).filter(function (k) { var l = state.layanan.filter(function (x) { return x.id === k; })[0]; return !l || l.aktif !== false || ids0.indexOf(k) > -1; }).map(function (k) { return [k, map[k].nama + ' (' + rp(map[k].harga) + ')']; });
    var p0 = findPatient(rm0), isRef = P && P.tipe === 'refund' || o.tipe === 'refund';
    var w = openModal(P ? 'Edit Transaksi ' + P.inv : 'Catat Pembayaran', '<form id="pyf" novalidate>' + patOpts(true, rm0) +
      '<div class="f-row"><label>Jenis transaksi</label>' + seg('tipe', [['bayar', 'Pembayaran'], ['refund', 'Refund']], isRef ? 'refund' : 'bayar') + '</div>' +
      fT('tanggal', 'Tanggal & waktu', P ? P.tanggal : nowLocal(), '', 'datetime-local') +
      '<div class="f-row"><label>Pasien (nomor RM / nama) *</label><input class="inp" name="pas" list="dlPas" placeholder="Ketik RM atau nama lalu pilih" autocomplete="off" value="' + esc(p0 ? p0.rm + ' | ' + p0.nama : '') + '"></div>' +
      '<div class="f-row"><label>Tindakan terkait</label><select name="rmdId" id="pyR"></select></div>' +
      '<div class="f-row"><label>Paket terkait (bila membeli paket)</label><select name="paketId" id="pyK"></select></div>' +
      '<div id="pyBill"><div class="f-row"><label>Layanan / item tagihan</label>' + chips('layanan', chipsAll, ids0) + '</div>' +
      '<div class="f-2"><div class="f-row"><label>Diskon (Rp)</label><input class="inp" name="diskon" type="number" min="0" inputmode="numeric" value="' + (P ? P.diskon || '' : '') + '"></div>' +
      '<div class="f-row"><label>Jenis bayar</label>' + seg('jenis', [['dp', 'DP'], ['lunas', 'Lunas']], P && P.jenis === 'dp' ? 'dp' : 'lunas') + '</div></div>' +
      '<div class="sumbox" id="pySum"></div></div>' +
      '<div class="f-row"><label>Metode</label>' + seg('metode', [['tunai', 'Tunai'], ['transfer', 'Transfer']], P ? P.metode : 'tunai') + '</div>' +
      '<div class="f-row"><label id="pyJL">Jumlah dibayar (Rp) *</label><input class="inp" name="jumlah" id="pyJ" type="number" min="0" inputmode="numeric" value="' + (P ? P.jumlah : '') + '"></div>' +
      fA('catatan', 'Catatan', P ? P.catatan : '') +
      '<div class="err hidden" id="pyErr"></div><div class="m-actions"><button type="button" class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" type="submit">Simpan</button></div></form>', { wide: true });
    var f = $('#pyf', w), manual = !!P;
    var curRm = function () { return rmOf(f.elements.pas.value); };
    var fillSel = function () {
      var rm = curRm(), sel = $('#pyR', w), pk = $('#pyK', w), keepR = sel.dataset.v !== undefined ? sel.dataset.v : rmdId0, keepK = pk.dataset.v !== undefined ? pk.dataset.v : (P ? P.paketId : (o.paketId || ''));
      sel.innerHTML = '<option value="">— tidak terkait tindakan —</option>' + (state.records || []).filter(function (r) { return r.rm === rm; }).sort(function (a, c) { return a.tanggal < c.tanggal ? 1 : -1; }).map(function (r) {
        return '<option value="' + esc(r.id) + '">' + esc(fmtTgl(r.tanggal) + ' — ' + (r.kasus || 'Tanpa kasus') + ' (' + (STATUS[r.status || 'terjadwal'][0]) + ')') + '</option>'; }).join('');
      sel.value = keepR; if (sel.value !== keepR) sel.value = '';
      pk.innerHTML = '<option value="">— tidak terkait paket —</option>' + (state.paket || []).filter(function (x) { return x.rm === rm && (x.status === 'aktif' || x.id === keepK); }).map(function (x) { return '<option value="' + esc(x.id) + '">' + esc(x.nama + ' (' + x.terpakai + '/' + x.total + ')') + '</option>'; }).join('');
      pk.value = keepK; if (pk.value !== keepK) pk.value = '';
      sel.dataset.v = sel.value; pk.dataset.v = pk.value;
    };
    var calc = function () {
      var refund = f.elements.tipe.value === 'refund';
      $('#pyBill', w).classList.toggle('hidden', refund); $('#pyJL', w).textContent = refund ? 'Jumlah refund (Rp) *' : 'Jumlah dibayar (Rp) *';
      var sel = Array.prototype.filter.call(f.querySelectorAll('[name=layanan]:checked'), function () { return true; }).map(function (c) { return map[c.value]; }).filter(Boolean);
      var sub = sel.reduce(function (s, i) { return s + i.harga; }, 0), dis = Math.min(sub, Math.max(0, +f.elements.diskon.value || 0)), tag = sub - dis;
      var rmdId = $('#pyR', w).value, sudah = rmdId ? paidFor(rmdId, P && P.id) : 0;
      $('#pySum', w).innerHTML = '<div><span>Subtotal</span><b>' + rp(sub) + '</b></div><div><span>Diskon</span><b>− ' + rp(dis) + '</b></div><div><span>Total tagihan</span><b>' + rp(tag) + '</b></div>' + (rmdId ? '<div><span>Sudah dibayar sebelumnya</span><b>' + rp(sudah) + '</b></div>' : '');
      if (!refund && f.elements.jenis.value === 'lunas' && !manual) f.elements.jumlah.value = Math.max(0, tag - sudah) || '';
      return { sel: sel, sub: sub, dis: dis, tag: tag };
    };
    fillSel(); calc();
    var lastRm = curRm();
    var onPas = function () {
      var r = curRm(); if (r === lastRm) return; lastRm = r;
      $('#pyR', w).dataset.v = ''; $('#pyK', w).dataset.v = ''; manual = false; fillSel(); calc();
    };
    f.elements.pas.addEventListener('change', onPas); f.elements.pas.addEventListener('input', onPas);
    f.addEventListener('change', function (e) {
      if (e.target.id === 'pyR' || e.target.id === 'pyK') { e.target.dataset.v = e.target.value; manual = false; }
      if (e.target.id === 'pyR' && e.target.value && !P) {
        var r = state.records.filter(function (x) { return x.id === e.target.value; })[0];
        if (r && (r.layanan || []).length) f.querySelectorAll('[name=layanan]').forEach(function (c) { c.checked = r.layanan.some(function (l) { return l.id === c.value; }); });
        var prev = (state.pay || []).filter(function (x) { return x.rmdId === e.target.value && x.tipe !== 'refund'; }).sort(function (a, c) { return a.tanggal < c.tanggal ? 1 : -1; })[0];
        if (prev) {
          f.elements.diskon.value = prev.diskon || '';
          f.querySelectorAll('[name=layanan]').forEach(function (c) { c.checked = prev.items.some(function (i) { return i.id === c.value; }); });
          f.elements.jenis.value = 'lunas';
        }
      }
      if (e.target.name === 'jenis' || e.target.name === 'layanan' || e.target.name === 'tipe') manual = false;
      calc();
    });
    f.elements.diskon.addEventListener('input', function () { manual = false; calc(); });
    f.elements.jumlah.addEventListener('input', function () { manual = true; });
    f.onsubmit = async function (ev) {
      ev.preventDefault();
      var btn = f.querySelector('[type=submit]'), c = calc(), rm = curRm(), refund = f.elements.tipe.value === 'refund';
      if (!rm) return showErr('pyErr', 'Pilih pasien dari daftar.');
      if (!refund && !c.sel.length) return showErr('pyErr', 'Pilih minimal satu layanan / item tagihan.');
      if (!(+f.elements.jumlah.value > 0) && !(c.tag === 0 && c.sel.length && !refund)) return showErr('pyErr', 'Jumlah wajib diisi.');
      var data = { id: P ? P.id : '', tanggal: f.elements.tanggal.value, rm: rm, rmdId: $('#pyR', w).value, paketId: $('#pyK', w).value, tipe: refund ? 'refund' : 'bayar', jenis: f.elements.jenis.value, metode: f.elements.metode.value,
        items: refund ? [] : c.sel.map(function (i) { return { id: i.id, nama: i.nama, harga: i.harga, qty: 1 }; }), diskon: refund ? 0 : c.dis, jumlah: +f.elements.jumlah.value || 0, catatan: f.elements.catatan.value };
      showErr('pyErr', ''); busy(btn, true, 'Menyimpan…');
      try {
        var s = await api('pay.save', data); invalidate(); closeModal(); toast('Transaksi tersimpan.');
        await ensure('pay', 'pay.list');
        var saved = state.pay.filter(function (x) { return x.id === s.id; })[0];
        if (!saved) { delete s.rmStatus; state.pay.unshift(s); toast('Transaksi terkirim, tetapi belum terbaca dari sheet "Pembayaran". Periksa sheet tersebut di Google Sheet.', true); }
        if (state.page === 'bayar' || state.page === 'jadwal' || state.page === 'layanan') loadPage();
        invoiceModal(saved || s);
      } catch (er) { busy(btn, false); showErr('pyErr', er.message); }
    };
  }

  /* ---- invoice (gambar) ---- */
  function drawInvoice(p) {
    return new Promise(function (res) {
      var im = new Image(); im.onload = go; im.onerror = go; im.src = 'logo.png';
      function go() {
        var pat = findPatient(p.rm) || { nama: p.rm }, ref = p.tipe === 'refund', W = 800, items = ref ? [] : p.items;
        var group = (state.pay || []).filter(function (x) { return p.rmdId ? x.rmdId === p.rmdId : (p.paketId ? x.paketId === p.paketId : x.id === p.id); });
        var paid = group.reduce(function (s, x) { return s + (x.tipe === 'refund' ? -x.jumlah : x.jumlah); }, 0), sisa = Math.max(0, p.tagihan - paid);
        var H = 400 + items.length * 46 + (ref ? 70 : 330) + (p.catatan ? 36 : 0), c = document.createElement('canvas'); c.width = W; c.height = H;
        var g = c.getContext('2d'), F = 'Arial, Helvetica, sans-serif';
        g.fillStyle = '#fff'; g.fillRect(0, 0, W, H);
        var gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, '#1F6F9A'); gr.addColorStop(1, '#2FA37A'); g.fillStyle = gr; g.fillRect(0, 0, W, 150);
        g.fillStyle = '#fff'; g.beginPath(); g.arc(80, 75, 48, 0, 7); g.fill();
        if (im.width) { var s = 72 / Math.max(im.width, im.height); g.drawImage(im, 80 - im.width * s / 2, 75 - im.height * s / 2, im.width * s, im.height * s); }
        g.fillStyle = '#fff'; g.font = 'bold 34px ' + F; g.fillText('SENTARA AKUPUNKTUR', 150, 72); g.font = '20px ' + F; g.fillText('Homecare Akupunktur & Bekam', 150, 104);
        g.textAlign = 'right'; g.font = 'bold 28px ' + F; g.fillText(ref ? 'BUKTI REFUND' : 'INVOICE', W - 40, 72); g.font = '20px ' + F; g.fillText(p.inv, W - 40, 104); g.textAlign = 'left';
        var y = 200, row = function (k, v) { g.fillStyle = '#64748B'; g.font = '20px ' + F; g.fillText(k, 40, y); g.fillStyle = '#1B2B3C'; g.font = 'bold 22px ' + F; g.fillText(v, 220, y); y += 38; };
        row('Tanggal', fmtD(p.tanggal) + (timeOf(p.tanggal) ? ' • ' + timeOf(p.tanggal) : '')); row('Pasien', pat.nama); row('No. RM', p.rm); row('Metode', p.metode === 'transfer' ? 'Transfer' : 'Tunai');
        y += 14;
        if (!ref) {
          g.fillStyle = '#E8F1F7'; g.fillRect(30, y - 28, W - 60, 42); g.fillStyle = '#1F6F9A'; g.font = 'bold 19px ' + F; g.fillText('LAYANAN', 44, y); g.textAlign = 'right'; g.fillText('HARGA', W - 44, y); g.textAlign = 'left'; y += 46;
          items.forEach(function (i) { g.fillStyle = '#1B2B3C'; g.font = '21px ' + F; g.fillText(String(i.nama).slice(0, 44) + (i.qty > 1 ? ' x' + i.qty : ''), 44, y); g.textAlign = 'right'; g.fillText(rp(i.harga * i.qty), W - 44, y); g.textAlign = 'left'; g.strokeStyle = '#E2E8F0'; g.beginPath(); g.moveTo(40, y + 14); g.lineTo(W - 40, y + 14); g.stroke(); y += 46; });
          y += 8;
        }
        var line = function (k, v, bold, col) { g.fillStyle = col || '#1B2B3C'; g.font = (bold ? 'bold ' : '') + (bold ? '24px ' : '21px ') + F; g.fillText(k, 330, y); g.textAlign = 'right'; g.fillText(v, W - 44, y); g.textAlign = 'left'; y += bold ? 42 : 36; };
        if (ref) { line('Jumlah refund', rp(p.jumlah), true, '#B42323'); }
        else {
          line('Subtotal', rp(p.tagihan + p.diskon)); if (p.diskon) line('Diskon', '− ' + rp(p.diskon), false, '#B42323'); line('Total tagihan', rp(p.tagihan), true);
          line('Pembayaran ini (' + (p.jenis === 'dp' ? 'DP' : 'Lunas') + ')', rp(p.jumlah)); line('Total dibayar', rp(paid)); line(sisa > 0 ? 'Sisa tagihan' : 'Status', sisa > 0 ? rp(sisa) : 'LUNAS', true, sisa > 0 ? '#B97709' : '#1E8E5F');
        }
        if (p.catatan) { y += 6; g.fillStyle = '#64748B'; g.font = 'italic 19px ' + F; g.fillText('Catatan: ' + String(p.catatan).slice(0, 70), 44, y); y += 30; }
        g.fillStyle = '#64748B'; g.font = '18px ' + F; g.textAlign = 'center'; g.fillText('Terima kasih atas kepercayaan Anda. Semoga lekas sehat.', W / 2, H - 34); g.textAlign = 'left';
        c.toBlob(function (blob) { res({ canvas: c, blob: blob, url: c.toDataURL('image/png'), paid: paid, sisa: sisa }); }, 'image/png');
      }
    });
  }
  async function invoiceModal(p) {
    var w = openModal('Invoice ' + p.inv, '<div class="empty">Membuat invoice…</div>', { wide: true });
    var inv = await drawInvoice(p), body = $('#mBody', w); if (!body) return;
    var pat = findPatient(p.rm) || {}, wl = waLink(pat.wa);
    var msg = (p.tipe === 'refund' ? 'Bukti refund ' : 'Invoice ') + p.inv + ' - Sentara Akupunktur\nPasien: ' + (pat.nama || p.rm) + '\n' + (p.tipe === 'refund' ? 'Refund: ' + rp(p.jumlah) : 'Total tagihan: ' + rp(p.tagihan) + '\nDibayar: ' + rp(inv.paid) + (inv.sisa > 0 ? '\nSisa: ' + rp(inv.sisa) : '\nStatus: LUNAS')) + '\nTerima kasih 🙏';
    body.innerHTML = '<img class="invimg" src="' + inv.url + '" alt="Invoice ' + esc(p.inv) + '"><div class="inv-act"><button class="btn btn-soft" id="ivCopy">Salin gambar</button><button class="btn btn-grad" id="ivWa"' + (wl ? '' : ' disabled') + '>' + ic('phone') + ' Kirim WhatsApp</button><button class="btn btn-gray" id="ivDl">Simpan</button></div>' +
      (wl ? '' : '<p class="hint">Pasien belum memiliki nomor WhatsApp.</p>') + '<div class="m-actions"><button class="btn btn-gray" data-close>Tutup</button></div>';
    var copyImg = function () {
      try { return navigator.clipboard.write([new ClipboardItem({ 'image/png': inv.blob })]).then(function () { return true; }, function () { return false; }); } catch (e) { return Promise.resolve(false); }
    };
    $('#ivCopy', w).onclick = async function () {
      if (IS_HUAWEI) { // khusus Huawei
        var okc = await huaweiCopy(inv.blob, inv.url);
        toast(okc ? 'Gambar disalin. Buka chat WhatsApp, tekan lama kolom pesan, pilih Tempel. Jika tidak muncul, simpan gambar lalu lampirkan dari galeri.' : 'Gambar belum bisa disalin di perangkat ini. Gunakan Simpan, atau tekan lama gambar.', !okc);
        return;
      }
      toast((await copyImg()) ? 'Gambar invoice disalin. Tempel di chat.' : 'Gagal menyalin. Gunakan tombol Simpan.', false); };
    $('#ivDl', w).onclick = function () {
      if (IS_HUAWEI) { // khusus Huawei: simpan gambar ke Google Drive lalu buka tautan unduhannya
        var sb = this; busy(sb, true, 'Menyimpan…');
        api('inv.upload', { inv: p.inv, dataUrl: inv.url }).then(function (r) {
          busy(sb, false); toast('Tersimpan di Google Drive (folder Sentara - Invoice). Membuka unduhan…');
          setTimeout(function () { var wn = window.open(r.dl, '_blank'); if (!wn) window.location.href = r.dl; }, 700);
        }).catch(function (er) { busy(sb, false); toast('Gagal menyimpan ke Drive: ' + er.message, true); huaweiViewer(inv.blob, inv.url, p.inv); });
        return;
      }
      var a = document.createElement('a'); a.href = inv.url; a.download = p.inv + '.png'; document.body.appendChild(a); a.click(); a.remove(); toast('Gambar ' + p.inv + '.png disimpan.');
    };
    $('#ivWa', w).onclick = function () {
      var file; try { file = new File([inv.blob], p.inv + '.png', { type: 'image/png' }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file], text: msg }).catch(function () {}); return; }
      if (IS_HUAWEI) { // khusus Huawei: tampilkan gambar untuk disimpan, WhatsApp dibuka lewat tombol terpisah
        huaweiViewer(inv.blob, inv.url, p.inv, wl + '?text=' + encodeURIComponent(msg));
        return;
      }
      var done = copyImg(); openWA(wl + '?text=' + encodeURIComponent(msg));
      done.then(function (ok) { toast(ok ? 'Gambar disalin. Tempel (paste) di chat WhatsApp.' : 'Gambar belum bisa dilampirkan otomatis. Gunakan Simpan lalu kirim manual.', !ok); });
    };
  }

  /* ---- pengeluaran ---- */
  function renderExp() {
    var b = $('#bybody'), admin = state.user.role === 'admin';
    var rows = state.exp.filter(function (e) { return e.tanggal.slice(0, 7) === state.bm; }).sort(function (a, c) { return a.tanggal < c.tanggal ? 1 : -1; });
    var tot = rows.reduce(function (s, e) { return s + e.jumlah; }, 0);
    b.innerHTML = '<div class="card toolbar"><span style="flex:1"></span>' + monthBar('bm') + '<button class="btn btn-grad" id="eAdd">' + ic('plus') + ' Catat Pengeluaran</button></div>' + stats([['Total pengeluaran', rp(tot), 'neg']]) +
      '<div class="card plain" id="expl">' + (rows.length ? rows.map(function (e) {
        return '<div class="lrow" data-id="' + esc(e.id) + '"><div class="lm"><b>' + esc(e.ket) + '</b><span class="mut">' + fmtD(e.tanggal) + ' • ' + esc(e.kategori) + ' • ' + (e.metode === 'transfer' ? 'Transfer' : 'Tunai') + '</span></div><div class="lp neg">' + rp(e.jumlah) + '</div>' +
          '<button class="icon-btn" data-a="edit" aria-label="Edit">' + ic('pencil') + '</button>' + (admin ? '<button class="icon-btn del" data-a="del" aria-label="Hapus">' + ic('trash') + '</button>' : '') + '</div>';
      }).join('') : '<div class="empty">Belum ada pengeluaran pada bulan ini.</div>') + '</div>';
    $('#bm').onchange = function () { if (this.value) { state.bm = this.value; renderExp(); } };
    $('#eAdd').onclick = function () { expForm(); };
    $('#expl').addEventListener('click', function (e) {
      var a = e.target.closest('[data-a]'); if (!a) return;
      var x = state.exp.filter(function (r) { return r.id === a.closest('.lrow').dataset.id; })[0]; if (!x) return;
      if (a.dataset.a === 'edit') expForm(x);
      else if (confirm('Hapus pengeluaran "' + x.ket + '"?')) api('exp.delete', { id: x.id }).then(function () { state.exp = state.exp.filter(function (r) { return r.id !== x.id; }); renderExp(); toast('Pengeluaran dihapus.'); }).catch(function (er) { toast(er.message, true); });
    });
  }
  function expForm(x) {
    x = x || {};
    var w = openModal(x.id ? 'Edit Pengeluaran' : 'Catat Pengeluaran', '<form id="exf" novalidate>' + fT('tanggal', 'Tanggal', x.tanggal || nowLocal().slice(0, 10), '', 'date') +
      '<div class="f-row"><label>Kategori</label><select name="kategori">' + KAT_EXP.map(function (k) { return '<option' + (k === x.kategori ? ' selected' : '') + '>' + esc(k) + '</option>'; }).join('') + '</select></div>' +
      fT('ket', 'Keterangan *', x.ket) + fT('jumlah', 'Jumlah (Rp) *', x.jumlah, '', 'number') + '<div class="f-row"><label>Dibayar dengan</label>' + seg('metode', [['tunai', 'Tunai'], ['transfer', 'Transfer']], x.metode || 'tunai') + '</div>' +
      '<div class="err hidden" id="exErr"></div><div class="m-actions"><button type="button" class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" type="submit">Simpan</button></div></form>');
    $('#exf', w).onsubmit = async function (ev) {
      ev.preventDefault();
      var fd = new FormData(this), btn = this.querySelector('[type=submit]');
      var o = { id: x.id || '', tanggal: fd.get('tanggal'), kategori: fd.get('kategori'), ket: fd.get('ket'), jumlah: fd.get('jumlah'), metode: fd.get('metode') };
      if (!String(o.ket).trim()) return showErr('exErr', 'Keterangan wajib diisi.');
      if (!(+o.jumlah > 0)) return showErr('exErr', 'Jumlah wajib diisi.');
      showErr('exErr', ''); busy(btn, true, 'Menyimpan…');
      try { var s = await api('exp.save', o); upsert(state.exp, s, 'id'); closeModal(); if (state.page === 'bayar') renderExp(); toast('Pengeluaran tersimpan.'); }
      catch (er) { busy(btn, false); showErr('exErr', er.message); }
    };
  }

  /* ---- rekap kas harian ---- */
  function renderKas() {
    var b = $('#bybody'), d = state.bday;
    var pays = state.pay.filter(function (p) { return dayOf(p.tanggal) === d; }), exps = state.exp.filter(function (e) { return dayOf(e.tanggal) === d; });
    var sum = { tunai: 0, transfer: 0, refT: 0, refF: 0, outT: 0, outF: 0 };
    pays.forEach(function (p) { if (p.tipe === 'refund') sum[p.metode === 'transfer' ? 'refF' : 'refT'] += p.jumlah; else sum[p.metode === 'transfer' ? 'transfer' : 'tunai'] += p.jumlah; });
    exps.forEach(function (e) { sum[e.metode === 'transfer' ? 'outF' : 'outT'] += e.jumlah; });
    var dps = dpOutstanding(), dpTotal = dps.reduce(function (s, x) { return s + x.sisa; }, 0);
    var kasT = sum.tunai - sum.refT - sum.outT, kasF = sum.transfer - sum.refF - sum.outF;
    b.innerHTML = '<div class="card toolbar"><div class="f-row" style="margin:0;flex:1"><input class="inp" type="date" id="kd" value="' + d + '" aria-label="Tanggal"></div></div>' +
      '<div class="card plain kas"><div class="lrow"><div class="lm"><b>Pemasukan tunai</b></div><div class="lp">' + rp(sum.tunai) + '</div></div><div class="lrow"><div class="lm"><b>Pemasukan transfer</b></div><div class="lp">' + rp(sum.transfer) + '</div></div>' +
      '<div class="lrow"><div class="lm"><b>Refund</b><span class="mut">Tunai ' + rp(sum.refT) + ' • Transfer ' + rp(sum.refF) + '</span></div><div class="lp neg">− ' + rp(sum.refT + sum.refF) + '</div></div>' +
      '<div class="lrow"><div class="lm"><b>Pengeluaran</b><span class="mut">Tunai ' + rp(sum.outT) + ' • Transfer ' + rp(sum.outF) + '</span></div><div class="lp neg">− ' + rp(sum.outT + sum.outF) + '</div></div></div>' +
      stats([['Saldo kas tunai hari ini', rp(kasT), kasT < 0 ? 'neg' : 'pos'], ['Saldo transfer hari ini', rp(kasF), kasF < 0 ? 'neg' : 'pos'], ['Total bersih', rp(kasT + kasF), 'pos']]) +
      '<h3 class="sec">DP belum dilunasi <small class="mut">(' + dps.length + ' tagihan)</small></h3><div class="card plain">' +
      (dps.length ? '<div class="lrow" style="background:var(--amber-bg,#FFF6E0)"><div class="lm"><b>Total DP belum dibayarkan</b><span class="mut">Sisa pelunasan seluruh tagihan berstatus DP</span></div><div class="lp" style="color:#B97709">' + rp(dpTotal) + '</div></div>' + dps.map(function (x) {
        return '<div class="lrow" data-dpid="' + esc(x.pay.id) + '" style="cursor:pointer"><div class="lm"><b>' + esc(patName(x.rm)) + '</b><span class="mut">' + esc(x.inv) + ' • Tagihan ' + rp(x.tagihan) + ' • Dibayar ' + rp(x.paid) + '</span></div><div class="lp neg">' + rp(x.sisa) + '</div></div>';
      }).join('') : '<div class="empty">Tidak ada DP yang belum dilunasi.</div>') + '</div>' +
      '<h3 class="sec">Rincian ' + esc(fmtHari(d)) + '</h3><div class="card plain">' + ((pays.length || exps.length) ? pays.map(function (p) {
        return '<div class="lrow"><div class="lm"><b>' + esc(patName(p.rm)) + '</b><span class="mut">' + esc(p.inv) + ' • ' + (p.tipe === 'refund' ? 'Refund' : p.jenis === 'dp' ? 'DP' : 'Lunas') + ' • ' + (p.metode === 'transfer' ? 'Transfer' : 'Tunai') + '</span></div><div class="lp ' + (p.tipe === 'refund' ? 'neg' : '') + '">' + (p.tipe === 'refund' ? '− ' : '') + rp(p.jumlah) + '</div></div>';
      }).join('') + exps.map(function (e) {
        return '<div class="lrow"><div class="lm"><b>' + esc(e.ket) + '</b><span class="mut">Pengeluaran • ' + esc(e.kategori) + ' • ' + (e.metode === 'transfer' ? 'Transfer' : 'Tunai') + '</span></div><div class="lp neg">− ' + rp(e.jumlah) + '</div></div>';
      }).join('') : '<div class="empty">Tidak ada transaksi pada tanggal ini.</div>') + '</div>';
    $('#kd').onchange = function () { if (this.value) { state.bday = this.value; renderKas(); } };
    b.onclick = function (e) { var r = e.target.closest('[data-dpid]'); if (!r) return; var p = state.pay.filter(function (x) { return x.id === r.dataset.dpid; })[0]; if (p) invoiceModal(p); };
  }

  /* ---------- KRITIK & SARAN ---------- */
  function pageKritik() {
    var v = $('#view');
    v.innerHTML = '<div id="krroot"><div class="card empty">Memuat kritik & saran…</div></div>';
    api('kritik.list').then(function (d) { state.kritik = d; if (state.page === 'kritik') renderKritik(); })
      .catch(function (e) { if (state.page === 'kritik' && $('#krroot')) loadErr($('#krroot'), e.message, pageKritik); });
  }
  function renderKritik() {
    var l = state.kritik, root = $('#krroot'); if (!root) return;
    var unread = l.filter(function (x) { return !x.dibaca; }).length, avg = l.length ? (l.reduce(function (s, x) { return s + x.bintang; }, 0) / l.length) : 0;
    var star = function (n) { var s = ''; for (var i = 1; i <= 5; i++) s += '<svg class="i st ' + (i <= n ? 'on' : '') + '" viewBox="0 0 24 24">' + ICONS.star + '</svg>'; return s; };
    root.innerHTML = stats([['Total masukan', String(l.length)], ['Rata-rata bintang', avg ? avg.toFixed(1) + ' / 5' : '-'], ['Belum dibaca', String(unread), unread ? 'neg' : '']]) +
      (l.length ? l.map(function (x) {
        return '<div class="card kr' + (x.dibaca ? '' : ' new') + '" data-id="' + esc(x.id) + '"><div class="krh"><span class="stars-s">' + star(x.bintang) + '</span>' + (x.dibaca ? '' : '<span class="chip amber">Baru</span>') + '</div>' +
          '<p>' + esc(x.pesan).replace(/\n/g, '<br>') + '</p><div class="krf"><span class="mut">' + esc(x.nama || 'Anonim') + ' • ' + esc(String(x.waktu).slice(0, 16)) + '</span><button class="btn btn-gray btn-sm" data-read="' + (x.dibaca ? '0' : '1') + '">' + (x.dibaca ? 'Tandai belum dibaca' : 'Tandai dibaca') + '</button></div></div>';
      }).join('') : '<div class="card empty">Belum ada kritik atau saran. Pasien dapat mengirimnya lewat tombol "Formulir Kritik & Saran" di halaman login.</div>');
    root.onclick = async function (e) {
      var b = e.target.closest('[data-read]'); if (!b) return;
      var id = b.closest('.kr').dataset.id; b.disabled = true;
      try { var r = await api('kritik.read', { id: id, dibaca: b.dataset.read === '1' }); state.kritik.forEach(function (x) { if (x.id === id) x.dibaca = r.dibaca; }); renderKritik(); }
      catch (er) { b.disabled = false; toast(er.message, true); }
    };
  }

  /* ================= TAHAP 4: LAPORAN, BACKUP, PEMULIHAN, PENYEMPURNAAN ================= */
  state.trash = null; state.backups = null; state.rpm = nowLocal().slice(0, 7); state.stamp = Date.now();

  var CACHE_KEYS = ['patients', 'records', 'paket', 'pay', 'exp', 'kritik', 'layanan', 'kasus'];
  function dropCache() { CACHE_KEYS.forEach(function (k) { state[k] = null; }); state.stamp = Date.now(); }
  function staleCheck() { if (Date.now() - (state.stamp || 0) > 45000) dropCache(); }
  function refreshAll() { dropCache(); toast('Data dimuat ulang.'); loadPage(); }

  /* ---- penulis XLSX sederhana (tanpa pustaka) ---- */
  function crc32(b) {
    var t = crc32.t, c, n, k;
    if (!t) { t = crc32.t = []; for (n = 0; n < 256; n++) { c = n; for (k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } }
    var crc = -1; for (n = 0; n < b.length; n++) crc = (crc >>> 8) ^ t[(crc ^ b[n]) & 255];
    return (crc ^ -1) >>> 0;
  }
  function zipStore(files) {
    var enc = new TextEncoder(), parts = [], cd = [], off = 0;
    files.forEach(function (f) {
      var nm = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data), sz = data.length;
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(12, 0x21, true);
      h.setUint32(14, crc, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, nm.length, true);
      parts.push(new Uint8Array(h.buffer), nm, data);
      var c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(14, 0x21, true);
      c.setUint32(16, crc, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
      cd.push(new Uint8Array(c.buffer), nm); off += 30 + nm.length + sz;
    });
    var cdSize = cd.reduce(function (s, x) { return s + x.length; }, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cdSize, true); e.setUint32(16, off, true);
    return new Blob(parts.concat(cd, [new Uint8Array(e.buffer)]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function colL(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  function xlsx(sheets) {
    var X = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); };
    var files = [
      { name: '[Content_Types].xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>' },
      { name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + sheets.map(function (s, i) { return '<sheet name="' + X(s.name.replace(/[\\\/?*\[\]:]/g, ' ').slice(0, 31)) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>' },
      { name: 'xl/_rels/workbook.xml.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
      { name: 'xl/styles.xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="3" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>' }
    ];
    sheets.forEach(function (s, i) {
      var w = s.widths || [], cols = s.rows[0] ? '<cols>' + s.rows[0].map(function (_, j) { return '<col min="' + (j + 1) + '" max="' + (j + 1) + '" width="' + (w[j] || 18) + '" customWidth="1"/>'; }).join('') + '</cols>' : '';
      var body = s.rows.map(function (row, r) {
        return '<row r="' + (r + 1) + '">' + row.map(function (v, c) {
          var ref = colL(c) + (r + 1);
          if (typeof v === 'number') return '<c r="' + ref + '" s="2"><v>' + v + '</v></c>';
          return '<c r="' + ref + '" t="inlineStr"' + (s.boldRows && s.boldRows.indexOf(r) > -1 ? ' s="1"' : '') + '><is><t xml:space="preserve">' + X(v == null ? '' : v) + '</t></is></c>';
        }).join('') + '</row>';
      }).join('');
      files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' + cols + '<sheetData>' + body + '</sheetData></worksheet>' });
    });
    return zipStore(files);
  }
  function download(blob, name) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  /* ---- LAPORAN BULANAN ---- */
  function reportData(ym) {
    var inM = function (s) { return dayOf(s).slice(0, 7) === ym; };
    var pays = state.pay.filter(function (p) { return inM(p.tanggal); }), exps = state.exp.filter(function (e) { return inM(e.tanggal); }), recs = state.records.filter(function (r) { return inM(r.tanggal); });
    var R = { ym: ym, pays: pays, exps: exps, recs: recs, tunai: 0, transfer: 0, refund: 0, keluar: 0, kat: {}, lay: {}, kasus: {}, hari: {} };
    pays.forEach(function (p) {
      if (p.tipe === 'refund') { R.refund += p.jumlah; R.hari[dayOf(p.tanggal)] = (R.hari[dayOf(p.tanggal)] || 0) - p.jumlah; }
      else { R[p.metode === 'transfer' ? 'transfer' : 'tunai'] += p.jumlah; R.hari[dayOf(p.tanggal)] = (R.hari[dayOf(p.tanggal)] || 0) + p.jumlah; }
    });
    exps.forEach(function (e) { R.keluar += e.jumlah; R.kat[e.kategori] = (R.kat[e.kategori] || 0) + e.jumlah; });
    recs.forEach(function (r) { (r.layanan || []).forEach(function (l) { R.lay[l.nama] = (R.lay[l.nama] || 0) + 1; }); if (r.kasus) R.kasus[r.kasus] = (R.kasus[r.kasus] || 0) + 1; });
    R.masuk = R.tunai + R.transfer; R.bersih = R.masuk - R.refund; R.laba = R.bersih - R.keluar;
    R.selesai = recs.filter(function (r) { return (r.status || 'terjadwal') === 'selesai'; }).length; R.jadwal = recs.length - R.selesai;
    R.baru = state.patients.filter(function (p) { return String(p.dibuat).slice(0, 7) === ym; }).length;
    R.pasienUnik = Object.keys(recs.reduce(function (o, r) { o[r.rm] = 1; return o; }, {})).length;
    R.paketAktif = state.paket.filter(function (p) { return p.status === 'aktif'; }).length;
    return R;
  }
  function topList(o, n) { return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, n || 8); }
  function pageLaporan() {
    var v = $('#view');
    v.innerHTML = '<div class="card toolbar no-print"><div class="f-row" style="margin:0;flex:1;min-width:150px"><input class="inp" type="month" id="rpm" value="' + state.rpm + '" aria-label="Bulan laporan"></div>' +
      '<button class="btn btn-soft" id="rpX">' + ic('file') + ' Unduh Excel</button><button class="btn btn-grad" id="rpP">' + ic('clip') + ' Cetak / PDF</button></div><div id="reportArea"><div class="card empty">Memuat data laporan…</div></div>';
    Promise.all([ensure('patients', 'patients.list'), ensure('records', 'rm.list'), ensure('pay', 'pay.list'), ensure('exp', 'exp.list'), ensure('paket', 'paket.list')]).then(function () { if (state.page === 'laporan' && $('#reportArea')) renderLaporan(); })
      .catch(function (e) { if (state.page === 'laporan' && $('#reportArea')) loadErr($('#reportArea'), e.message, pageLaporan); });
    $('#rpm').onchange = function () { if (this.value) { state.rpm = this.value; if (state.records) renderLaporan(); } };
    $('#rpP').onclick = function () { if (!state.pay) return; document.body.classList.add('printing'); setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('printing'); }, 400); }, 50); };
    $('#rpX').onclick = function () { if (state.pay) exportXlsx(reportData(state.rpm)); };
  }
  function renderLaporan() {
    var a = $('#reportArea'); if (!a || !state.pay) return;
    var R = reportData(state.rpm), p = state.rpm.split('-'), judul = BLN[+p[1] - 1] + ' ' + p[0];
    var tbl = function (rows, empty) { return rows.length ? '<table class="tbl">' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td style="text-align:right"><b>' + esc(r[1]) + '</b></td></tr>'; }).join('') + '</table>' : '<p class="hint">' + empty + '</p>'; };
    a.innerHTML = '<div class="card rep"><div class="rep-h"><img src="logo.png" alt=""><div><b>SENTARA AKUPUNKTUR</b><span>Laporan Bulanan • ' + esc(judul) + '</span></div></div>' +
      stats([['Pendapatan bersih', rp(R.bersih), 'pos'], ['Pengeluaran', rp(R.keluar), 'neg'], ['Laba / rugi', rp(R.laba), R.laba < 0 ? 'neg' : 'pos']]) +
      '<h4 class="dh">Keuangan</h4>' + tbl([['Pemasukan tunai', rp(R.tunai)], ['Pemasukan transfer', rp(R.transfer)], ['Refund', '− ' + rp(R.refund)], ['Pendapatan bersih', rp(R.bersih)], ['Pengeluaran', '− ' + rp(R.keluar)], ['Laba / rugi', rp(R.laba)]], '') +
      '<h4 class="dh">Kunjungan & pasien</h4>' + tbl([['Total tindakan', R.recs.length], ['Selesai', R.selesai], ['Masih terjadwal', R.jadwal], ['Pasien yang berkunjung', R.pasienUnik], ['Pasien baru terdaftar', R.baru], ['Paket aktif saat ini', R.paketAktif]], '') +
      '<h4 class="dh">Layanan terbanyak</h4>' + tbl(topList(R.lay).map(function (x) { return [x[0], x[1] + 'x']; }), 'Belum ada data.') +
      '<h4 class="dh">Kasus terbanyak</h4>' + tbl(topList(R.kasus).map(function (x) { return [x[0], x[1] + 'x']; }), 'Belum ada data.') +
      '<h4 class="dh">Pengeluaran per kategori</h4>' + tbl(topList(R.kat, 12).map(function (x) { return [x[0], rp(x[1])]; }), 'Belum ada pengeluaran.') +
      '<h4 class="dh">Pendapatan bersih per hari</h4>' + tbl(Object.keys(R.hari).sort().map(function (d) { return [fmtD(d), rp(R.hari[d])]; }), 'Belum ada transaksi.') +
      '<p class="hint" style="margin-top:14px">Dicetak ' + esc(fmtTgl(nowLocal())) + '</p></div>';
  }
  function exportXlsx(R) {
    var sum = [['Laporan Bulanan Sentara Akupunktur', R.ym], ['', ''], ['Pemasukan tunai', R.tunai], ['Pemasukan transfer', R.transfer], ['Refund', R.refund], ['Pendapatan bersih', R.bersih], ['Pengeluaran', R.keluar], ['Laba / rugi', R.laba], ['', ''],
      ['Total tindakan', R.recs.length], ['Selesai', R.selesai], ['Masih terjadwal', R.jadwal], ['Pasien berkunjung', R.pasienUnik], ['Pasien baru', R.baru], ['Paket aktif', R.paketAktif], ['', ''], ['Layanan terbanyak', 'Jumlah']].concat(topList(R.lay, 20)).concat([['', ''], ['Kasus terbanyak', 'Jumlah']]).concat(topList(R.kasus, 20));
    var trx = [['Tanggal', 'Invoice', 'No. RM', 'Pasien', 'Jenis', 'Metode', 'Tagihan', 'Diskon', 'Jumlah', 'Catatan']].concat(R.pays.slice().sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; }).map(function (p) {
      return [p.tanggal.replace('T', ' '), p.inv, p.rm, patName(p.rm), p.tipe === 'refund' ? 'Refund' : p.jenis === 'dp' ? 'DP' : 'Lunas', p.metode === 'transfer' ? 'Transfer' : 'Tunai', p.tagihan, p.diskon, p.tipe === 'refund' ? -p.jumlah : p.jumlah, p.catatan || ''];
    }));
    var ex = [['Tanggal', 'Kategori', 'Keterangan', 'Metode', 'Jumlah']].concat(R.exps.slice().sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; }).map(function (e) { return [e.tanggal, e.kategori, e.ket, e.metode === 'transfer' ? 'Transfer' : 'Tunai', e.jumlah]; }));
    var kj = [['Tanggal', 'No. RM', 'Pasien', 'Kasus', 'Layanan', 'Status']].concat(R.recs.slice().sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; }).map(function (r) { return [r.tanggal.replace('T', ' '), r.rm, patName(r.rm), r.kasus || '', layNames(r), (STATUS[r.status || 'terjadwal'] || STATUS.terjadwal)[0]]; }));
    download(xlsx([{ name: 'Ringkasan', rows: sum, widths: [34, 20], boldRows: [0, 16, 17 + topList(R.lay, 20).length + 1] }, { name: 'Transaksi', rows: trx, boldRows: [0] }, { name: 'Pengeluaran', rows: ex, boldRows: [0] }, { name: 'Kunjungan', rows: kj, boldRows: [0], widths: [18, 14, 24, 28, 34, 12] }]), 'Laporan-Sentara-' + R.ym + '.xlsx');
    toast('File Excel diunduh.');
  }

  /* ---- BACKUP & PEMULIHAN ---- */
  function pageBackup() {
    var v = $('#view');
    v.innerHTML = '<div id="bkroot"><div class="card plain" style="padding:16px"><b>Backup data</b><p class="hint" style="margin:6px 0 12px">Salinan seluruh Google Sheet disimpan di folder "Sentara - Backup" pada Google Drive Anda (14 salinan terbaru dipertahankan). Backup otomatis harian aktif setelah fungsi <b>T4_setupBackup</b> dijalankan sekali di Apps Script.</p><button class="btn btn-grad btn-block" id="bkMake">' + ic('lock') + ' Buat Backup Sekarang</button></div>' +
      '<h3 class="sec">Riwayat backup</h3><div class="card plain" id="bkList"><div class="empty">Memuat…</div></div>' +
      '<h3 class="sec">Data terhapus</h3><p class="hint" style="margin:0 0 8px">Data yang dihapus tidak hilang dari Sheet dan bisa dipulihkan di sini.</p><div class="card plain" id="trList"><div class="empty">Memuat…</div></div></div>';
    $('#bkMake').onclick = async function () {
      busy(this, true, 'Membuat backup…');
      try { var b = await api('backup.make'); state.backups = null; toast('Backup dibuat: ' + b.nama); pageBackup(); } catch (e) { busy(this, false); toast(e.message, true); }
    };
    api('backup.list').then(function (l) { state.backups = l; var el = $('#bkList'); if (!el || state.page !== 'backup') return;
      el.innerHTML = l.length ? l.map(function (b) { return '<div class="lrow"><div class="lm"><b>' + esc(b.nama) + '</b><span class="mut">' + esc(b.waktu) + '</span></div><a class="btn btn-gray btn-sm" target="_blank" rel="noopener" href="' + esc(b.url) + '">Buka</a></div>'; }).join('') : '<div class="empty">Belum ada backup.</div>';
    }).catch(function (e) { if ($('#bkList')) loadErr($('#bkList'), e.message, pageBackup); });
    api('trash.list').then(function (l) { state.trash = l; renderTrash(); }).catch(function (e) { if ($('#trList')) loadErr($('#trList'), e.message, pageBackup); });
  }
  function renderTrash() {
    var el = $('#trList'); if (!el || state.page !== 'backup') return;
    el.innerHTML = state.trash.length ? state.trash.map(function (t, i) {
      return '<div class="lrow"><div class="lm"><b>' + esc(t.judul) + '</b><span class="mut">' + esc(t.jenis) + (t.ket ? ' • ' + esc(t.ket) : '') + ' • dihapus ' + esc(String(t.waktu).slice(0, 16).replace('T', ' ')) + '</span></div><button class="btn btn-soft btn-sm" data-i="' + i + '">Pulihkan</button></div>';
    }).join('') : '<div class="empty">Tidak ada data terhapus.</div>';
    el.onclick = async function (e) {
      var b = e.target.closest('[data-i]'); if (!b) return; var t = state.trash[+b.dataset.i]; if (!t) return;
      busy(b, true, '…');
      try { await api('trash.restore', { tipe: t.tipe, id: t.id }); state.trash.splice(+b.dataset.i, 1); dropCache(); renderTrash(); toast('Data dipulihkan.'); }
      catch (er) { busy(b, false); toast(er.message, true); }
    };
  }

  /* ---- penyempurnaan: offline, muat ulang saat kembali, error global ---- */
  (function () {
    var bar = document.createElement('div'); bar.id = 'offBar'; bar.className = 'offbar hidden'; bar.textContent = 'Tidak ada koneksi internet. Data tidak dapat disimpan.'; document.body.appendChild(bar);
    var upd = function () { bar.classList.toggle('hidden', navigator.onLine !== false); };
    window.addEventListener('online', upd); window.addEventListener('offline', upd); upd();
    var hiddenAt = 0;
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { hiddenAt = Date.now(); return; }
      if (state.user && hiddenAt && Date.now() - hiddenAt > 60000 && !$('#modalWrap') && !$('#rf')) { dropCache(); loadPage(); }
    });
    window.addEventListener('unhandledrejection', function (e) { if (e && e.reason && !/Sesi|terkunci/.test(String(e.reason.message || ''))) toast('Terjadi kesalahan. Coba lagi.', true); });
  })();

  /* ---------- start ---------- */
  function render() { if (state.user) renderShell(); else renderLogin(); }
  render();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
