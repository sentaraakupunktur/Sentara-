/* Manajemen Visit - Frontend PWA */
(function () {
  'use strict';

  var CFG = window.APP_CONFIG || {};
  var DB_Q = (function () { try { return new URLSearchParams(location.search).get('db') || ''; } catch (e) { return ''; } })();
  var LOCK = !!CFG.kunciDb && /^https:/.test(CFG.apiUrl || '');   // database Sentara dikunci: layar "Hubungkan database" tidak dipakai
  // migrasi sesi dari versi Sentara sebelumnya (login tidak perlu diulang)
  try { if (!localStorage.getItem('mv_token') && localStorage.getItem('sentara_token')) { localStorage.setItem('mv_token', localStorage.getItem('sentara_token')); localStorage.setItem('mv_user', localStorage.getItem('sentara_user') || ''); } } catch (e) {}
  var API = LOCK ? CFG.apiUrl : (function () { try { return localStorage.getItem('mv_api'); } catch (e) { return ''; } })() || (/^https:/.test(CFG.apiUrl || '') ? CFG.apiUrl : '');
  if (!LOCK && DB_Q && /booking/.test(location.hash)) API = DB_Q;
  var BRAND = CFG.nama || 'Klinik Akupunktur', BRAND_UP = BRAND.toUpperCase();
  var TZL = CFG.zonaWaktu || 'WIB', LOGO = 'logo.png';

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
  var jst = { get: function (k) { try { return JSON.parse(store.get(k) || 'null'); } catch (e) { return null; } }, set: function (k, v) { store.set(k, JSON.stringify(v)); } };
  var rp = function (n) { return 'Rp ' + Number(n || 0).toLocaleString('id-ID'); };

  var ICONS = {
    pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    box: '<path d="M3 7.5 12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5 12 12l9-4.5M12 12v9"/>',
    coin: '<circle cx="12" cy="12" r="8.5"/><path d="M14.8 9.2c-.6-.8-1.6-1.2-2.8-1.2-1.7 0-2.8.8-2.8 2s1.2 1.7 2.8 2 2.8.8 2.8 2-1.1 2-2.8 2c-1.3 0-2.3-.5-2.9-1.3M12 6.5V8m0 8v1.5"/>',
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
    token: store.get('mv_token') || '',
    user: null,
    page: store.get('mv_page') || 'dashboard',
    patients: null,
    q: '',
    status: 'all',
    loginMsg: ''
  };
  try { state.user = JSON.parse(store.get('mv_user') || 'null'); } catch (e) { state.user = null; }
  if (!state.token) state.user = null;

  function saveSession() {
    store.set('mv_token', state.token);
    store.set('mv_user', JSON.stringify(state.user));
  }

  /* ---------- API ---------- */
  async function api(action, data) {
    if (!API) throw new Error('Aplikasi belum terhubung ke database.');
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
      '<img class="logo" src="' + esc(LOGO) + '" alt="Logo ' + esc(BRAND) + '">' +
      '<h1>' + esc(BRAND_UP) + '</h1>' +
      '<p class="sub">' + esc(CFG.tagline || 'Homecare Akupunktur & Bekam') + '</p>' +
      '<form id="lf" novalidate>' +
      '<label class="lb" for="lu">Username</label>' +
      '<div class="field">' + ic('user') + '<input id="lu" autocomplete="username" autocapitalize="off" spellcheck="false" placeholder="Masukkan username"></div>' +
      '<label class="lb" for="lp">Password</label>' +
      '<div class="field">' + ic('lock') + '<input id="lp" type="password" autocomplete="current-password" placeholder="Masukkan password">' +
      '<button type="button" class="eye" id="eye" aria-label="Tampilkan password">' + ic('eye') + '</button></div>' +
      '<div class="err ' + (state.loginMsg ? '' : 'hidden') + '" id="lerr">' + esc(state.loginMsg) + '</div>' +
      '<button class="btn btn-grad btn-block" id="lbtn" type="submit">Masuk ke Sistem ' + ic('arrow') + '</button>' +
      '</form>' +
      (LOCK ? '' : '<button class="link-green" id="lchg" type="button" style="margin-top:6px;color:var(--muted)">' + ic('file') + ' Ganti database</button>') +
      '</div></div>';
    state.loginMsg = '';
    $('#eye').onclick = function () {
      var p = $('#lp'), show = p.type === 'password';
      p.type = show ? 'text' : 'password';
      this.innerHTML = ic(show ? 'eyeoff' : 'eye');
    };
    if ($('#lchg')) $('#lchg').onclick = changeDb;
    $('#lf').onsubmit = async function (ev) {
      ev.preventDefault();
      var u = $('#lu').value.trim(), p = $('#lp').value, b = $('#lbtn');
      if (!u || !p) { showErr('lerr', 'Isi username dan password.'); return; }
      showErr('lerr', ''); busy(b, true);
      try {
        var r = await api('login', { username: u, password: p });
        state.token = r.token; state.user = r.user; state.page = 'dashboard'; state.patients = null;
        saveSession(); render();
      } catch (e) { busy(b, false); if (!LOCK && /Users" belum ada|Jalankan setup/.test(e.message)) return renderSetup(); showErr('lerr', e.message); }
    };
  }

  function doLogout(msg) {
    state.token = ''; state.user = null; state.patients = null;
    store.del('mv_token'); store.del('mv_user');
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
    booking: ['Booking Masuk', 'Permintaan jadwal dari pasien lewat link booking'],
    followup: ['Follow-up Pasien', 'Pasien yang lama tidak terapi, sapa lewat WhatsApp'],
    stok: ['Stok Alat & Bahan', 'Persediaan jarum, kapas, alat bekam & bahan lain'],
    komisi: ['Komisi Terapis', 'Visit selesai, pendapatan & komisi per terapis'],
    laporan: ['Laporan Bulanan', 'Ringkasan klinik, ekspor Excel & PDF'],
    backup: ['Backup & Pemulihan', 'Cadangan data dan pemulihan data terhapus']
  };
  var SOON = [];

  function renderShell() {
    var nav = [['dashboard', 'home', 'Dashboard'], ['pasien', 'users', 'Data Pasien'], ['rekam', 'clip', 'Rekam Medis'], ['kasus', 'book', 'Kasus'], ['jadwal', 'calendar', 'Jadwal Terapi'], ['booking', 'calendar', 'Booking Masuk'], ['followup', 'phone', 'Follow-up Pasien'], ['layanan', 'pkg', 'Layanan & Paket'], ['bayar', 'card', 'Pembayaran'], ['stok', 'box', 'Stok Alat'], ['kritik', 'msg', 'Kritik & Saran']].concat(state.user.role === 'admin' ? [['komisi', 'coin', 'Komisi Terapis'], ['laporan', 'file', 'Laporan Bulanan'], ['backup', 'lock', 'Backup & Pemulihan']] : []).map(function (n) {
      return '<button class="nav" data-nav="' + n[0] + '">' + ic(n[1]) + n[2] + '</button>';
    }).join('') + SOON.map(function (n) {
      return '<button class="nav dis" data-soon>' + ic(n[0]) + n[1] + '<small>Segera</small></button>';
    }).join('');
    $('#app').innerHTML =
      '<div class="scrim" id="scrim"></div>' +
      '<aside class="drawer" id="drawer"><div class="brand"><img src="' + esc(LOGO) + '" alt=""><div><b>' + esc(CFG.namaBaris1 || BRAND) + '</b><span>' + esc(CFG.namaBaris2 || '') + '</span></div></div>' + nav +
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
    pollBooking(); clearInterval(state.bkTimer); state.bkTimer = setInterval(pollBooking, 120000);
    $('#btnDots').onclick = function (e) { e.stopPropagation(); toggleMenu(this); };
    loadPage();
  }

  function go(p) { staleCheck(); state.page = p; store.set('mv_page', p); loadPage(); }

  function loadPage() {
    if (!PAGES[state.page] || (/^(laporan|backup|komisi)$/.test(state.page) && state.user.role !== 'admin')) state.page = 'dashboard';
    $('#ttl').textContent = PAGES[state.page][0];
    $('#sub').textContent = PAGES[state.page][1];
    $('#btnForm').classList.toggle('hidden', state.page !== 'pasien');
    document.querySelectorAll('.nav[data-nav]').forEach(function (b) { b.classList.toggle('on', b.dataset.nav === state.page); });
    window.scrollTo(0, 0);
    ({ pasien: pagePasien, rekam: pageRekam, kasus: pageKasus, jadwal: pageJadwal, layanan: pageLP, bayar: pageBayar, kritik: pageKritik, stok: pageStok, komisi: pageKomisi, booking: pageBooking, followup: pageFollowup, laporan: pageLaporan, backup: pageBackup }[state.page] || pageDashboard)();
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
    if (admin) items.push(['hr'], ['setelan', 'star', 'Pengaturan Klinik'], ['users', 'users', 'Pengguna & Hak Akses'], ['loglogin', 'clock', 'Riwayat Login'], ['logubah', 'file', 'Riwayat Perubahan Data']);
    items.push(['hr']); if (!LOCK) items.push(['gantidb', 'file', 'Ganti database']); items.push(['logout', 'logout', 'Keluar']);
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
      ({ form: feedbackForm, profil: profileForm, refresh: refreshAll, setelan: settingsModal, gantidb: changeDb, users: usersModal, loglogin: function () { logsModal('login'); }, logubah: function () { logsModal('ubah'); }, logout: doLogout })[b.dataset.m]();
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
    setTimeout(function () { var j = $('#pJarak'); if (j) j.onclick = function () { jarakModal(p); }; }, 0);
    var w = openModal('Detail Pasien',
      '<dl class="kv">' +
      '<dt>No. RM</dt><dd>' + esc(p.rm) + '</dd><dt>Nama</dt><dd>' + esc(p.nama) + '</dd>' +
      '<dt>Jenis kelamin</dt><dd>' + (p.jk === 'L' ? 'Laki-laki' : 'Perempuan') + '</dd><dt>Usia</dt><dd>' + esc(p.usia) + ' tahun</dd>' +
      '<dt>WhatsApp</dt><dd>' + (wl ? '<a class="wa" style="color:var(--green-d)" target="_blank" rel="noopener" href="' + wl + '">' + esc(p.wa) + '</a>' : '-') + '</dd>' +
      '<dt>Alamat</dt><dd>' + esc(p.alamat || '-') + '</dd><dt>Pekerjaan</dt><dd>' + esc(p.pekerjaan || '-') + '</dd>' +
      '<dt>Status</dt><dd>' + (p.aktif ? 'Aktif' : 'Tidak aktif') + '</dd></dl>' +
      (p.alamat ? '<div class="bc-tools" style="margin:2px 0 12px"><a class="btn btn-soft btn-sm" target="_blank" rel="noopener" href="' + esc(mapsLink(p.alamat)) + '">' + ic('pin') + ' Rute & estimasi di Maps</a><button class="btn btn-gray btn-sm" id="pJarak">Hitung jarak & transport</button></div>' : '') +
      '<div class="tabs"><button class="on" data-t="rm">Riwayat Rekam Medis</button><button data-t="prog">Progres Nyeri</button><button data-t="pay">Riwayat Pembayaran</button></div>' +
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
        if (t === 'prog') { tb.innerHTML = progresChart(rs); return; }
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
      '<p style="margin:0 0 14px;color:var(--muted);text-align:center">Bagaimana pengalaman Anda di ' + esc(BRAND) + '?</p>' +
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
  function layNames(r) { var n = (r.layanan || []).map(function (l) { return l.nama; }); if (r.paketNama) n.unshift('Paket: ' + r.paketNama); return n.join(', '); }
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
      else if (el.type === 'radio') { if (el.checked) o[el.name] = el.value; else if (!(el.name in o)) o[el.name] = ''; }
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
    try { await Promise.all([ensure('patients', 'patients.list'), ensure('kasus', 'kasus.list'), ensure('layanan', 'layanan.list'), ensureSoft('terapis', 'terapis.list'), ensureSoft('paket', 'paket.list')]); }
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
        '<div class="f-row hidden" id="pkBox"></div>' +
        '<div class="f-row"><label id="layLbl">Layanan terapi / paket</label>' + chips('layanan', state.layanan.filter(function (x) { return x.aktif !== false || layOn.indexOf(x.id) > -1; }).map(function (x) { return [x.id, x.nama + ' (' + rp(x.harga) + ')']; }), layOn) + '</div>' +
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
      det('10. Evaluasi Nyeri', '<div class="f-row"><label>Skala nyeri SEBELUM terapi</label>' + vasPick('vasSbl', r.vasSbl) + '</div><div class="f-row"><label>Skala nyeri SESUDAH terapi</label>' + vasPick('vasSdh', r.vasSdh) + '</div><p class="hint" style="margin:0">Tanyakan ke pasien: "Dari 0 sampai 10, seberapa nyeri yang dirasakan?" Hasilnya tampil sebagai grafik di Data Pasien.</p>', true) +
      det('11. Body Chart (lokasi nyeri & titik)', '<div id="bcBox"></div>', true) +
      det('12. Persetujuan Tindakan', '<div class="consent">Saya telah mendapat penjelasan mengenai tindakan terapi yang akan dilakukan, termasuk manfaat dan kemungkinan efek sampingnya (misalnya memar, nyeri ringan, atau pusing), dan saya <b>menyetujui</b> tindakan tersebut.</div>' +
        '<div class="chips" style="margin:10px 0"><label><input type="checkbox" name="setuju" value="ya"' + (r.setuju ? ' checked' : '') + '><span>✓ Pasien / wali menyetujui</span></label></div>' +
        grid('f-2', [fT('ttdNama', 'Nama yang menandatangani', r.ttdNama, 'Nama pasien / wali'), fT('ttdHub', 'Hubungan dengan pasien', r.ttdHub, 'Pasien sendiri / suami / anak')]) +
        '<div class="f-row"><label>Tanda tangan</label>' + (r.ttd ? '<div id="sigOld" class="bc-tools"><span class="chip on">Sudah ditandatangani' + (r.ttdWaktu ? ' • ' + fmtTgl(r.ttdWaktu) : '') + '</span><button type="button" class="btn btn-sm btn-soft" id="sigSee">Lihat</button><button type="button" class="btn btn-sm btn-gray" id="sigNew">Tanda tangan ulang</button></div>' : '') +
        '<div id="sigBox"' + (r.ttd ? ' class="hidden"' : '') + '></div></div>', true) +
      det('13. Terapis', bahanSection(r), true) +
      '<div class="err hidden" id="rfErr"></div><div class="savebar"><button type="button" class="btn btn-gray" id="rCancel">Batal</button><button class="btn btn-grad" type="submit">Simpan Tindakan</button></div></form>';

    var form = $('#rf'), newFoto = null, delFoto = false;
    var marks = (Array.isArray(r.body) ? r.body : []).map(function (p) { return { x: +p.x, y: +p.y, k: p.k === 't' ? 't' : 'n' }; });
    bodyEditor($('#bcBox'), marks);
    var sig = null, sigBox = $('#sigBox');
    if (!r.ttd) sig = sigPad(sigBox);
    else {
      $('#sigNew').onclick = function () { sigBox.classList.remove('hidden'); sig = sigPad(sigBox); $('#sigOld').remove(); };
      $('#sigSee').onclick = async function () { busy(this, true, 'Memuat…'); try { var f = await api('rm.foto.get', { id: r.ttd }); this.outerHTML = '<img src="' + f.dataUrl + '" alt="Tanda tangan" class="sig-img">'; } catch (e) { busy(this, false); toast(e.message, true); } };
    }
    var back = function () { pageRekam(); window.scrollTo(0, 0); };
    $('#rBack').onclick = back; $('#rCancel').onclick = back;
    form.addEventListener('click', function (e) { var h = e.target.closest('[data-help]'); if (h) helpModal(h.dataset.help); });
    /* Paket terapi aktif: bila pasien punya paket, pilih paketnya (tidak perlu memilih layanan lagi, kecuali menambah treatment lain) */
    var usedPk = edit ? (state.paket || []).filter(function (p) { return (p.riwayat || []).some(function (u) { return u.rmdId === r.id; }); })[0] : null;
    var pkRender = function () {
      var box = $('#pkBox'), rmv = String(form.elements.pas.value).split(' | ')[0].trim(), cur = form.elements.paketId ? form.elements.paketId.value : (r.paketId || '');
      var lst = findPatient(rmv) ? activePaket(rmv) : [];
      if (usedPk && usedPk.rm === rmv) { box.classList.remove('hidden'); box.innerHTML = '<label>Paket terapi</label><div class="note">Tindakan ini memakai paket <b>' + esc(usedPk.nama) + '</b> (' + usedPk.terpakai + '/' + usedPk.total + ' sesi terpakai). Untuk membatalkan, buka menu Layanan & Paket.</div><input type="hidden" name="paketId" value="' + esc(usedPk.id) + '">'; $('#layLbl').textContent = 'Layanan tambahan (hanya jika menambah treatment lain)'; return; }
      if (!lst.length) { box.classList.add('hidden'); box.innerHTML = ''; $('#layLbl').textContent = 'Layanan terapi / paket'; return; }
      if (cur === '' && !edit && !form.dataset.pkTouched) cur = lst[0].id;
      box.classList.remove('hidden');
      box.innerHTML = '<label>Paket terapi aktif</label><select name="paketId" id="pkSel"><option value="">Tidak memakai paket</option>' + lst.map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === cur ? ' selected' : '') + '>' + esc(p.nama) + ' — sisa ' + (p.total - p.terpakai) + ' sesi (s.d. ' + fmtD(p.kedaluwarsa) + ')</option>'; }).join('') + '</select><p class="hint" id="pkHint" style="margin:4px 0 0"></p>';
      var upd = function () { var on = !!$('#pkSel').value; form.dataset.pkTouched = '1'; $('#layLbl').textContent = on ? 'Layanan tambahan (hanya jika menambah treatment lain)' : 'Layanan terapi / paket'; $('#pkHint').textContent = on ? 'Satu sesi paket dipakai untuk tindakan ini. Pilih layanan di bawah hanya bila pasien menambah treatment lain.' : ''; };
      $('#pkSel').onchange = upd; upd();
    };
    form.elements.pas.addEventListener('change', pkRender); form.elements.pas.addEventListener('input', pkRender); pkRender();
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
      var pkId = (o.paketId || ''), pkRec = pkId ? (state.paket || []).filter(function (p) { return p.id === pkId; })[0] : null;
      o.paketId = pkRec ? pkRec.id : ''; o.paketNama = pkRec ? pkRec.nama : '';
      o.foto = delFoto ? '' : (r.foto || '');
      o.setuju = (o.setuju || []).length > 0;
      o.body = marks.slice();
      o.bahan = r.bahan || []; o.terapis = $('#rfTer') ? $('#rfTer').value : (r.terapis || ''); o.terapis2 = $('#rfTer2') ? $('#rfTer2').value : (r.terapis2 || ''); if (o.terapis2 && o.terapis2 === o.terapis) o.terapis2 = '';
      o.ttd = r.ttd || ''; o.ttdWaktu = r.ttdWaktu || '';
      var sigNew = sig && sig.used();
      if (sigNew && !o.setuju) return showErr('rfErr', 'Centang "Pasien / wali menyetujui" sebelum menyimpan tanda tangan.');
      if (sigNew && !String(o.ttdNama || '').trim()) return showErr('rfErr', 'Isi nama yang menandatangani.');
      showErr('rfErr', ''); busy(btn, true, 'Menyimpan…');
      try {
        if (newFoto) { var u = await api('rm.foto.upload', { dataUrl: newFoto }); o.foto = u.id; }
        if (sigNew) { var t = await api('rm.foto.upload', { dataUrl: sig.data() }); o.ttd = t.id; o.ttdWaktu = nowLocal(); }
        var saved = await api('rm.save', o), pkMsg = '';
        if (pkRec && !(usedPk && usedPk.id === pkRec.id)) {
          if (String(o.tanggal).slice(0, 10) <= nowLocal().slice(0, 10)) {   // tindakan hari ini / sudah lewat: sesi paket dipakai sekarang
            try { await api('paket.use', { paketId: pkRec.id, rmdId: saved.id }); invalidate(); pkMsg = ' Sesi paket terpakai.'; saved.status = 'selesai'; }
            catch (pe) { pkMsg = ' Paket belum terpakai: ' + pe.message; }
          } else pkMsg = ' Paket akan dipakai saat tindakan dilakukan (tombol Pakai paket di Jadwal).';
        }
        upsert(state.records || (state.records = []), saved, 'id'); toast((edit ? 'Rekam medis diperbarui.' : 'Rekam medis tersimpan.') + pkMsg); back();
      } catch (er) { busy(btn, false); showErr('rfErr', er.message); }
    };
    window.scrollTo(0, 0);
  }

  /* ---- PAKET B: skala nyeri, body chart, persetujuan tindakan, grafik progres ---- */
  var VAS_COL = ['#12A05C', '#3DAA55', '#69B44D', '#94BD45', '#BFC63D', '#E3C235', '#E8A92E', '#E38F28', '#DD7322', '#D6581C', '#D03C16'];
  var VAS_TXT = function (n) { n = +n; return n === 0 ? 'Tidak nyeri' : n <= 3 ? 'Ringan' : n <= 6 ? 'Sedang' : 'Berat'; };
  function hasVas(v) { return v !== undefined && v !== null && String(v) !== ''; }
  function vasPick(name, val) {
    var o = '';
    for (var i = 0; i <= 10; i++) o += '<label><input type="radio" name="' + name + '" value="' + i + '"' + (hasVas(val) && +val === i ? ' checked' : '') + '><span style="--c:' + VAS_COL[i] + '">' + i + '</span></label>';
    return '<div class="vas">' + o + '</div><div class="vas-l"><span>0 Tidak nyeri</span><span>10 Sangat nyeri</span></div>';
  }
  function vasBadge(v) { return hasVas(v) ? '<span class="vas-b" style="background:' + VAS_COL[+v] + '">' + (+v) + '</span> ' + VAS_TXT(v) : '-'; }

  var BODY_FIG = '<circle cx="60" cy="24" r="15"/><path d="M53 37h14v8H53z"/>' +
    '<path d="M42 44Q60 38 78 44L84 50Q86 90 80 120L82 132Q60 138 38 132L40 120Q34 90 36 50Z"/>' +
    '<path d="M36 50Q26 56 24 90L20 128Q18 135 24 135L28 128 32 92Q34 76 38 70Z"/><path d="M84 50Q94 56 96 90L100 128Q102 135 96 135L92 128 88 92Q86 76 82 70Z"/>' +
    '<path d="M40 130L42 190 44 232Q44 239 52 239L57 236 58 190 60 142 62 190 63 236 68 239Q76 239 76 232L78 190 80 130Z"/>';
  function bodySvg(marks, id) {
    var m = (marks || []).map(function (p, i) {
      var t = p.k === 't';
      return '<circle data-i="' + i + '" cx="' + p.x + '" cy="' + p.y + '" r="' + (t ? 3.6 : 4.6) + '" fill="' + (t ? '#1F6F9A' : '#D64545') + '" stroke="#fff" stroke-width="1.4"' + (t ? '' : ' fill-opacity=".85"') + '/>';
    }).join('');
    return '<svg ' + (id ? 'id="' + id + '" ' : '') + 'class="bchart" viewBox="0 0 240 256" role="img" aria-label="Body chart depan dan belakang">' +
      '<g class="fig">' + BODY_FIG + '</g><g class="fig" transform="translate(120 0)">' + BODY_FIG + '<path class="spine" d="M60 44V128"/></g>' +
      '<text x="60" y="252">Depan</text><text x="180" y="252">Belakang</text>' + m + '</svg>';
  }
  function bodyLegend(marks) {
    var n = (marks || []).filter(function (p) { return p.k !== 't'; }).length, t = (marks || []).length - n;
    return '<div class="bc-leg"><span><i style="background:#D64545"></i>Area nyeri (' + n + ')</span><span><i style="background:#1F6F9A"></i>Titik dipakai (' + t + ')</span></div>';
  }
  function bodyEditor(box, marks) {
    var mode = 'n';
    var draw = function () {
      box.innerHTML = '<div class="bc-tools"><button type="button" class="btn btn-sm ' + (mode === 'n' ? 'btn-red' : 'btn-gray') + '" data-m="n">● Area nyeri</button>' +
        '<button type="button" class="btn btn-sm ' + (mode === 't' ? 'btn-grad' : 'btn-gray') + '" data-m="t">● Titik</button>' +
        '<button type="button" class="btn btn-sm btn-gray" data-m="undo">Batal</button><button type="button" class="btn btn-sm btn-gray" data-m="clear">Hapus semua</button></div>' +
        bodySvg(marks, 'bcEdit') + bodyLegend(marks) + '<p class="hint" style="margin:4px 0 0">Pilih jenis tanda, lalu ketuk gambar. Ketuk tanda yang sudah ada untuk menghapusnya.</p>';
    };
    box.addEventListener('click', function (e) {
      var b = e.target.closest('[data-m]');
      if (b) {
        var m = b.dataset.m;
        if (m === 'undo') marks.pop(); else if (m === 'clear') { if (marks.length && confirm('Hapus semua tanda?')) marks.length = 0; } else mode = m;
        return draw();
      }
      var svg = e.target.closest('svg'); if (!svg) return;
      var c = e.target.closest('circle[data-i]');
      if (c) { marks.splice(+c.dataset.i, 1); return draw(); }
      var pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      var q = pt.matrixTransform(svg.getScreenCTM().inverse());
      if (q.y > 242 || q.y < 4) return;
      marks.push({ x: Math.round(q.x * 10) / 10, y: Math.round(q.y * 10) / 10, k: mode });
      draw();
    });
    draw();
  }
  function sigPad(box) {
    box.innerHTML = '<canvas class="sig" width="600" height="220" aria-label="Kolom tanda tangan"></canvas><div class="bc-tools" style="margin-top:6px"><button type="button" class="btn btn-sm btn-gray" data-sc>Ulangi tanda tangan</button></div>';
    var cv = box.querySelector('canvas'), g = cv.getContext('2d'), down = false, used = false, last = null;
    var clear = function () { g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = '#CBD5E1'; g.lineWidth = 2; g.beginPath(); g.moveTo(30, 180); g.lineTo(570, 180); g.stroke(); used = false; };
    var pos = function (e) { var r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height }; };
    cv.style.touchAction = 'none';
    cv.addEventListener('pointerdown', function (e) { down = true; last = pos(e); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener('pointermove', function (e) {
      if (!down) return; var p = pos(e);
      g.strokeStyle = '#1B2B3C'; g.lineWidth = 3.2; g.lineCap = 'round'; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(last.x, last.y); g.lineTo(p.x, p.y); g.stroke(); last = p; used = true;
    });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(function (t) { cv.addEventListener(t, function () { down = false; }); });
    box.querySelector('[data-sc]').onclick = clear;
    clear();
    return { used: function () { return used; }, data: function () { return cv.toDataURL('image/jpeg', 0.8); } };
  }
  function progresChart(rs) {
    var pts = rs.filter(function (r) { return hasVas(r.vasSbl) || hasVas(r.vasSdh); }).sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; });
    if (!pts.length) return '<div class="empty" style="padding:18px 8px">Belum ada data skala nyeri. Isi bagian "Evaluasi Nyeri" saat menambah tindakan.</div>';
    var W = 640, H = 260, L = 34, R = 28, T = 16, B = 46, n = pts.length;
    var X = function (i) { return n === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (n - 1); }, Y = function (v) { return T + (10 - v) * (H - T - B) / 10; };
    var grid = '';
    [0, 2, 4, 6, 8, 10].forEach(function (v) { grid += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" class="gl"/><text x="' + (L - 8) + '" y="' + (Y(v) + 4) + '" text-anchor="end">' + v + '</text>'; });
    var line = function (k, col) {
      var d = '', dots = '';
      pts.forEach(function (r, i) { if (!hasVas(r[k])) return; d += (d ? 'L' : 'M') + X(i) + ' ' + Y(+r[k]); dots += '<circle cx="' + X(i) + '" cy="' + Y(+r[k]) + '" r="4.5" fill="' + col + '"><title>' + fmtD(r.tanggal) + ': ' + r[k] + '</title></circle>'; });
      return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.5" stroke-linejoin="round"/>' + dots;
    };
    var step = Math.ceil(n / 6), lbl = '';
    pts.forEach(function (r, i) { if (i % step === 0 || i === n - 1) lbl += '<text x="' + X(i) + '" y="' + (H - B + 18) + '" text-anchor="middle">' + esc(new Date(dayOf(r.tanggal) + 'T00:00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })) + '</text>'; });
    var first = pts.filter(function (r) { return hasVas(r.vasSbl); })[0], lastR = pts.slice().reverse().filter(function (r) { return hasVas(r.vasSdh) || hasVas(r.vasSbl); })[0];
    var lastV = lastR ? (hasVas(lastR.vasSdh) ? +lastR.vasSdh : +lastR.vasSbl) : null;
    var drops = pts.filter(function (r) { return hasVas(r.vasSbl) && hasVas(r.vasSdh); }).map(function (r) { return r.vasSbl - r.vasSdh; });
    var avg = drops.length ? Math.round(drops.reduce(function (s, x) { return s + x; }, 0) / drops.length * 10) / 10 : null;
    var pct = first && lastV !== null && +first.vasSbl > 0 ? Math.round((+first.vasSbl - lastV) / +first.vasSbl * 100) : null;
    return stats([['Nyeri awal', first ? first.vasSbl + '/10' : '-'], ['Nyeri terakhir', lastV !== null ? lastV + '/10' : '-', 'pos'], ['Turun per sesi', avg !== null ? avg : '-'], ['Perbaikan', pct !== null ? pct + '%' : '-', pct > 0 ? 'pos' : '']]) +
      '<svg class="pchart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Grafik skala nyeri">' + grid + line('vasSbl', '#D64545') + line('vasSdh', '#12A05C') + lbl + '</svg>' +
      '<div class="bc-leg"><span><i style="background:#D64545"></i>Sebelum terapi</span><span><i style="background:#12A05C"></i>Sesudah terapi</span></div>' +
      '<p class="hint" style="margin:6px 0 0">' + n + ' sesi tercatat. Grafik ini bisa ditunjukkan ke pasien untuk melihat perkembangannya.</p>';
  }

  /* ================= PAKET A: rute, jarak, stok alat, komisi terapis ================= */
  state.stok = null; state.terapis = null; state.komisi = null; state.km = nowLocal().slice(0, 7);
  async function ensureSoft(key, action) { try { return await ensure(key, action); } catch (e) { state[key] = state[key] || []; return state[key]; } }
  function mapsLink(alamat) { return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=' + encodeURIComponent(alamat); }
  function routeLink(list) {
    var a = list.slice(0, 10), dest = a.pop();
    return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&destination=' + encodeURIComponent(dest) + (a.length ? '&waypoints=' + encodeURIComponent(a.join('|')) : '');
  }
  function terapisName(u) { var t = (state.terapis || []).filter(function (x) { return x.username === u; })[0]; return t ? t.nama : (u || ''); }
  function transportFor(km) {
    var best = null;
    (state.layanan || []).filter(function (l) { return l.jenis === 'transport' && l.aktif; }).forEach(function (l) {
      var m = /(\d+(?:[.,]\d+)?)\s*-\s*(\d+(?:[.,]\d+)?)\s*km/i.exec(l.nama), g = />\s*(\d+(?:[.,]\d+)?)\s*km/i.exec(l.nama);
      if (m && km >= parseFloat(m[1].replace(',', '.')) && km <= parseFloat(m[2].replace(',', '.')) + 0.99) best = l;
      else if (g && km > parseFloat(g[1].replace(',', '.')) && !best) best = l;
    });
    return best;
  }
  async function jarakModal(p) {
    var w = openModal('Jarak ke Rumah Pasien', '<p style="margin:0 0 6px"><b>' + esc(p.nama) + '</b></p><p class="mut" style="margin:0 0 12px">' + esc(p.alamat || '-') + '</p><div id="jkRes" class="empty" style="padding:14px">Menghitung jarak…</div>' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Tutup</button><a class="btn btn-grad" href="' + esc(mapsLink(p.alamat)) + '" target="_blank" rel="noopener">' + ic('pin') + ' Buka Maps</a></div>');
    try {
      await ensureSoft('layanan', 'layanan.list');
      var j = await api('jarak.hitung', { alamat: p.alamat }), t = transportFor(j.km);
      $('#jkRes', w).outerHTML = stats([['Jarak', j.km + ' km'], ['Waktu tempuh', '± ' + j.menit + ' menit']]) +
        '<div class="card" style="padding:12px 14px;margin-top:8px">' + (t ? 'Biaya transport yang sesuai: <b>' + esc(t.nama) + '</b> (' + rp(t.harga) + ')' : 'Tidak ada tarif transport yang cocok. Atur nama tarif seperti "Transport 8-15 km" di menu Layanan.') + '</div>' +
        (j.alamatTujuan ? '<p class="hint">Ditemukan di Maps: ' + esc(j.alamatTujuan) + '</p>' : '');
    } catch (e) { var el = $('#jkRes', w); if (el) el.innerHTML = esc(e.message); }
  }

  /* ---- bagian formulir tindakan: terapis & bahan terpakai ---- */
  function bahanSection(r) {
    var tl = state.terapis || [], cur = r.terapis || (r.id ? '' : state.user.username), used = {};
    (r.bahan || []).forEach(function (b) { used[b.id] = b.jml; });
    var opts = '<option value="">— Pilih terapis —</option>' + tl.map(function (t) { return '<option value="' + esc(t.username) + '"' + (t.username === cur ? ' selected' : '') + '>' + esc(t.nama) + '</option>'; }).join('');
    if (cur && !tl.some(function (t) { return t.username === cur; })) opts += '<option value="' + esc(cur) + '" selected>' + esc(cur) + '</option>';
    var cur2 = r.terapis2 || '', opts2 = '<option value="">— Tidak ada —</option>' + tl.map(function (t) { return '<option value="' + esc(t.username) + '"' + (t.username === cur2 ? ' selected' : '') + '>' + esc(t.nama) + '</option>'; }).join('');
    if (cur2 && !tl.some(function (t) { return t.username === cur2; })) opts2 += '<option value="' + esc(cur2) + '" selected>' + esc(cur2) + '</option>';
    return '<div class="f-row"><label>Terapis yang menangani</label><select id="rfTer">' + opts + '</select></div>' +
      '<div class="f-row"><label>Terapis ke-2 (jika kunjungan dilakukan 2 terapis)</label><select id="rfTer2">' + opts2 + '</select></div>';
  }
  function bahanDetail(r) {
    return '<h4 class="dh">Terapis</h4><dl class="kv"><dt>Terapis</dt><dd>' + esc(terapisName(r.terapis) || '-') + (r.terapis2 ? ' & ' + esc(terapisName(r.terapis2)) : '') + '</dd></dl>';
  }

  /* ---- halaman Stok Alat ---- */
  function pageStok() {
    var v = $('#view'), admin = state.user.role === 'admin';
    v.innerHTML = '<div class="card toolbar"><div class="search">' + ic('search') + '<input type="search" id="sq" placeholder="Cari alat / bahan…" aria-label="Cari stok" autocomplete="off"></div>' +
      (admin ? '<button class="btn btn-grad" id="sadd">' + ic('plus') + ' Tambah Alat</button>' : '') + '<button class="btn btn-soft" id="slog">' + ic('clock') + ' Riwayat</button></div><div id="sroot"><div class="card empty">Memuat stok…</div></div>';
    if (admin) $('#sadd').onclick = function () { stokForm(); };
    $('#slog').onclick = function () { stokLogModal(); };
    $('#sq').oninput = renderStok;
    state.stok = null;
    ensure('stok', 'stok.list').then(function () { if (state.page === 'stok') renderStok(); })
      .catch(function (e) { if (state.page === 'stok' && $('#sroot')) loadErr($('#sroot'), e.message, pageStok); });
  }
  function renderStok() {
    var root = $('#sroot'); if (!root || !state.stok) return;
    var q = ($('#sq').value || '').toLowerCase(), admin = state.user.role === 'admin';
    var L = state.stok.filter(function (s) { return !q || s.nama.toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return (a.stok <= a.minimal ? 0 : 1) - (b.stok <= b.minimal ? 0 : 1) || a.nama.localeCompare(b.nama); });
    var low = state.stok.filter(function (s) { return s.stok <= s.minimal; }).length;
    root.innerHTML = stats([['Jenis alat/bahan', String(state.stok.length)], ['Perlu dibeli', String(low), low ? 'neg' : 'pos']]) +
      (L.length ? L.map(function (s) {
        var lw = s.stok <= s.minimal, pct = Math.max(4, Math.min(100, s.minimal ? s.stok / (s.minimal * 3) * 100 : 100));
        return '<div class="card st-i' + (lw ? ' low' : '') + '" data-id="' + esc(s.id) + '"><div class="st-h"><b>' + esc(s.nama) + '</b>' + (lw ? '<span class="chip red">Perlu dibeli</span>' : '<span class="chip green">Aman</span>') + '</div>' +
          '<div class="st-n"><b>' + s.stok + '</b> ' + esc(s.satuan) + '<span class="mut"> • minimal ' + s.minimal + (s.perSesi ? ' • standar ' + s.perSesi + '/sesi' : '') + '</span></div>' +
          '<div class="st-bar"><i style="width:' + pct + '%"></i></div><div class="ja"><button class="btn btn-grad btn-sm" data-sa="in">' + ic('plus') + ' Barang masuk</button><button class="btn btn-soft btn-sm" data-sa="out">Pengeluaran</button>' +
          '<button class="btn btn-gray btn-sm" data-sa="log">Riwayat</button>' + (admin ? '<button class="btn btn-gray btn-sm" data-sa="edit">Edit</button><button class="btn btn-gray btn-sm" data-sa="del">Hapus</button>' : '') + '</div></div>';
      }).join('') : '<div class="card empty">' + (state.stok.length ? 'Tidak ditemukan.' : 'Belum ada data stok.') + '</div>');
    root.onclick = async function (e) {
      var b = e.target.closest('[data-sa]'); if (!b) return;
      var s = state.stok.filter(function (x) { return x.id === b.closest('.st-i').dataset.id; })[0]; if (!s) return;
      var a = b.dataset.sa;
      if (a === 'in') stokMasukModal(s); else if (a === 'out') stokKeluarModal(s); else if (a === 'log') stokLogModal(s); else if (a === 'edit') stokForm(s);
      else if (a === 'del' && confirm('Hapus "' + s.nama + '" dari daftar stok?')) {
        try { await api('stok.delete', { id: s.id }); state.stok = state.stok.filter(function (x) { return x.id !== s.id; }); renderStok(); toast('Dihapus.'); } catch (er) { toast(er.message, true); }
      }
    };
  }
  function stokForm(s) {
    s = s || {};
    var w = openModal(s.id ? 'Edit Alat / Bahan' : 'Tambah Alat / Bahan', '<form id="sf">' + fT('nama', 'Nama alat / bahan', s.nama, 'Contoh: Jarum akupunktur 0.25x25') +
      grid('f-2', [fT('satuan', 'Satuan', s.satuan || 'pcs', 'pcs / box / pasang'), s.id ? '<div class="f-row"><label>Stok sekarang</label><input value="' + s.stok + '" disabled></div>' : '<div class="f-row"><label>Stok awal</label><input type="number" name="stok" min="0" value="0"></div>']) +
      grid('f-2', ['<div class="f-row"><label>Batas minimal (peringatan)</label><input type="number" name="minimal" min="0" value="' + (s.minimal || 0) + '"></div>', '<div class="f-row"><label>Standar pemakaian per sesi</label><input type="number" name="perSesi" min="0" value="' + (s.perSesi || 0) + '"></div>']) +
      '<div class="err hidden" id="sfErr"></div><div class="m-actions"><button type="button" class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" id="sfOk">Simpan</button></div></form>');
    $('#sf', w).onsubmit = async function (e) {
      e.preventDefault(); var f = this, o = { id: s.id, nama: f.nama.value, satuan: f.satuan.value, minimal: f.minimal.value, perSesi: f.perSesi.value, stok: f.stok ? f.stok.value : 0 };
      busy($('#sfOk', w), true, 'Menyimpan…');
      try { await api('stok.save', o); state.stok = null; closeModal(); toast('Tersimpan.'); pageStok(); } catch (er) { busy($('#sfOk', w), false); showErr('sfErr', er.message); }
    };
  }
  function stokMasukModal(s) {
    var w = openModal('Barang Masuk / Koreksi', '<p style="margin:0 0 10px"><b>' + esc(s.nama) + '</b> • stok sekarang ' + s.stok + ' ' + esc(s.satuan) + '</p>' +
      '<div class="f-row"><label>Jumlah (isi minus untuk koreksi, misal -5)</label><input type="number" id="smJ" inputmode="numeric" step="1"></div>' +
      '<div class="f-row"><label>Keterangan</label><input id="smK" placeholder="Beli di toko alat kesehatan"></div><div class="err hidden" id="smErr"></div>' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" id="smOk">Simpan</button></div>');
    $('#smJ', w).focus();
    $('#smOk', w).onclick = async function () {
      busy(this, true, 'Menyimpan…');
      try { var r = await api('stok.masuk', { id: s.id, jumlah: $('#smJ', w).value, ket: $('#smK', w).value }); Object.assign(s, r); closeModal(); toast('Stok ' + s.nama + ' sekarang ' + r.stok + '.'); renderStok(); }
      catch (er) { busy(this, false); showErr('smErr', er.message); }
    };
  }
  function stokKeluarModal(s) {
    var w = openModal('Pengeluaran Stok', '<p style="margin:0 0 10px"><b>' + esc(s.nama) + '</b> • stok sekarang ' + s.stok + ' ' + esc(s.satuan) + '</p>' +
      '<div class="f-row"><label>Jumlah keluar</label><input type="number" id="skJ" inputmode="numeric" min="1" step="1"></div>' +
      '<div class="f-row"><label>Alasan</label><select id="skA"><option>Dipakai</option><option>Rusak</option><option>Hilang</option><option>Kedaluwarsa</option><option>Dibuang</option><option>Lainnya</option></select></div>' +
      '<div class="f-row"><label>Keterangan (opsional)</label><input id="skK" placeholder="Contoh: dipakai visit Bu Ani"></div><div class="err hidden" id="skErr"></div>' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" id="skOk">Simpan</button></div>');
    $('#skJ', w).focus();
    $('#skOk', w).onclick = async function () {
      busy(this, true, 'Menyimpan…');
      try { var r = await api('stok.keluar', { id: s.id, jumlah: $('#skJ', w).value, alasan: $('#skA', w).value, ket: $('#skK', w).value }); Object.assign(s, r); closeModal(); toast('Stok ' + s.nama + ' sekarang ' + r.stok + '.'); renderStok(); }
      catch (er) { busy(this, false); showErr('skErr', er.message); }
    };
  }
  async function stokLogModal(s) {
    var w = openModal('Riwayat Stok' + (s ? ' • ' + s.nama : ''), '<div id="slg" class="empty">Memuat…</div><div class="m-actions"><button class="btn btn-gray" data-close>Tutup</button></div>');
    try {
      var L = await api('stok.log', { id: s ? s.id : '' });
      $('#slg', w).outerHTML = L.length ? '<div class="slg">' + L.map(function (x) {
        return '<div class="slg-i"><b class="' + (x.jumlah < 0 ? 'neg' : 'pos') + '">' + (x.jumlah > 0 ? '+' : '') + x.jumlah + '</b><div><span>' + (s ? '' : esc(x.nama) + ' • ') + esc(x.ket) + (x.rm ? ' • ' + esc(patName(x.rm)) : '') + '</span><small class="mut">' + esc(fmtTgl(x.waktu)) + ' • ' + esc(x.oleh || '-') + ' • sisa ' + x.sisa + '</small></div></div>';
      }).join('') + '</div>' : '<div class="empty">Belum ada riwayat.</div>';
    } catch (er) { var el = $('#slg', w); if (el) el.textContent = er.message; }
  }

  /* ---- halaman Komisi Terapis (admin) ---- */
  function pageKomisi() {
    var v = $('#view');
    v.innerHTML = '<div class="card toolbar jbar"><button class="btn btn-gray btn-sm" data-km="-1" aria-label="Bulan sebelumnya">‹</button><b class="mtitle" id="kmT"></b><button class="btn btn-gray btn-sm" data-km="1" aria-label="Bulan berikutnya">›</button></div><div id="kroot"><div class="card empty">Menghitung komisi…</div></div>';
    v.querySelectorAll('[data-km]').forEach(function (b) { b.onclick = function () { var p = state.km.split('-'), d = new Date(+p[0], +p[1] - 1 + +b.dataset.km, 1); state.km = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2); renderKomisi(); }; });
    state.komisi = null;
    Promise.all([ensure('records', 'rm.list'), ensure('pay', 'pay.list'), ensure('paket', 'paket.list'), ensure('patients', 'patients.list'), ensure('komisi', 'komisi.list')])
      .then(function () { if (state.page === 'komisi') renderKomisi(); })
      .catch(function (e) { if (state.page === 'komisi' && $('#kroot')) loadErr($('#kroot'), e.message, pageKomisi); });
  }
  function komisiCalc(month) {
    var paid = {}, pkSesi = {};
    (state.pay || []).forEach(function (p) { if (!p.rmdId) return; paid[p.rmdId] = (paid[p.rmdId] || 0) + (p.tipe === 'refund' ? -p.jumlah : p.jumlah); });
    (state.paket || []).forEach(function (k) { var per = k.total ? k.harga / k.total : 0; (k.riwayat || []).forEach(function (u) { pkSesi[u.rmdId] = (pkSesi[u.rmdId] || 0) + per; }); });
    var by = {};
    (state.records || []).forEach(function (r) {
      if (r.status !== 'selesai' || dayOf(r.tanggal).slice(0, 7) !== month) return;
      var ts = [r.terapis, r.terapis2].filter(function (x, i, arr) { return x && arr.indexOf(x) === i; }); if (!ts.length) ts = [''];
      var pend = Math.round(paid[r.id] || 0);   // 2 terapis: tiap terapis persen dihitung dari pendapatan awal visit (tidak dibagi); terapis nominal dapat nominalnya
      ts.forEach(function (k) { var g = by[k] = by[k] || { visit: 0, pend: 0, list: [] }; g.visit++; g.pend += pend; g.list.push({ r: r, pend: pend }); });
    });
    return by;
  }
  function renderKomisi() {
    var root = $('#kroot'); if (!root || !state.komisi) return;
    var p = state.km.split('-'); $('#kmT').textContent = BLN[+p[1] - 1] + ' ' + p[0];
    var by = komisiCalc(state.km), tot = 0, totV = 0;
    var rows = state.komisi.filter(function (u) { return u.aktif || by[u.username]; }).map(function (u) {
      var g = by[u.username] || { visit: 0, pend: 0, list: [] };
      var kom = u.tipe === 'rp' ? u.nilai * g.visit : Math.round(g.pend * u.nilai / 100);
      tot += kom; totV += g.visit;
      return '<div class="card km-i" data-u="' + esc(u.username) + '"><div class="st-h"><b>' + esc(u.nama) + '</b><span><button class="btn btn-gray btn-sm" data-ka="set">Atur komisi</button></span></div>' +
        '<div class="km-g"><span>Visit selesai<b>' + g.visit + '</b></span><span>Pendapatan<b>' + rp(g.pend) + '</b></span><span>Komisi<b class="pos">' + rp(kom) + '</b></span></div>' +
        '<p class="hint" style="margin:6px 0 0">Aturan: ' + (u.nilai ? (u.tipe === 'rp' ? rp(u.nilai) + ' per visit selesai' : u.nilai + '% dari pendapatan tindakan') : 'belum diatur') + '</p>' +
        (g.list.length ? '<details class="km-d"><summary>Rincian ' + g.list.length + ' visit</summary>' + g.list.sort(function (a, b) { return a.r.tanggal < b.r.tanggal ? -1 : 1; }).map(function (x) { return '<div class="km-r"><span>' + esc(fmtD(x.r.tanggal)) + ' • ' + esc(patName(x.r.rm)) + '</span><b>' + rp(x.pend) + ' <button class="btn btn-gray btn-sm" data-kv="' + esc(x.r.id) + '" data-ku="' + esc(u.username) + '" style="color:#c0392b;padding:2px 8px">Hapus</button></b></div>'; }).join('') + '</details>' : '') + '</div>';
    }).join('');
    var none = by[''];
    root.innerHTML = stats([['Total visit selesai', String(totV + (none ? none.visit : 0))], ['Total komisi', rp(tot), 'pos']]) + rows +
      (none ? '<div class="card empty" style="text-align:left">' + none.visit + ' visit selesai belum ada terapisnya. Buka Rekam Medis, edit tindakannya, lalu pilih terapis di bagian 13.</div>' : '') +
      '<p class="hint">Pendapatan dihitung dari pembayaran yang terhubung ke tindakan (sesuai transaksi pembayaran). Sesi paket tidak ditambah harga per sesi. Bila visit dilakukan 2 terapis, komisi persen tiap terapis dihitung dari pendapatan awal visit, sedangkan terapis bernominal tetap mendapat nominalnya.</p>';
    root.onclick = function (e) {
      var v = e.target.closest('[data-kv]'); if (v) { komisiHapus(v.dataset.kv, v.dataset.ku, v); return; }
      var b = e.target.closest('[data-ka]'); if (!b) return;
      var u = state.komisi.filter(function (x) { return x.username === b.closest('.km-i').dataset.u; })[0]; if (!u) return;
      komisiForm(u);
    };
  }
  async function komisiHapus(id, un, btn) {
    if (!confirm('Hapus komisi visit ini?\n\nNama petugas ini pada rekam medis visit ini dikosongkan. Visit lain tidak berubah.')) return;
    btn.disabled = true;
    try {
      await api('komisi.delete', { rmdId: id, username: un });
      (state.records || []).forEach(function (x) { if (x.id === id) { if (x.terapis === un) { x.terapis = x.terapis2 || ''; x.terapis2 = ''; } else if (x.terapis2 === un) x.terapis2 = ''; } });
      renderKomisi(); toast('Komisi visit dihapus.');
    } catch (er) { btn.disabled = false; toast(er.message, true); }
  }
  function komisiForm(u) {
    var w = openModal('Atur Komisi • ' + u.nama, '<div class="f-row"><label>Cara hitung</label><select id="kfT"><option value="persen"' + (u.tipe !== 'rp' ? ' selected' : '') + '>Persen dari pendapatan tindakan</option><option value="rp"' + (u.tipe === 'rp' ? ' selected' : '') + '>Nominal tetap per visit selesai</option></select></div>' +
      '<div class="f-row"><label id="kfL">Nilai</label><input type="number" id="kfN" min="0" step="any" value="' + (u.nilai || '') + '"></div><div class="err hidden" id="kfErr"></div>' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" id="kfOk">Simpan</button></div>');
    var lab = function () { $('#kfL', w).textContent = $('#kfT', w).value === 'rp' ? 'Nominal per visit (Rp)' : 'Persen (%)'; }; lab(); $('#kfT', w).onchange = lab;
    $('#kfOk', w).onclick = async function () {
      busy(this, true, 'Menyimpan…');
      try { var r = await api('komisi.save', { username: u.username, tipe: $('#kfT', w).value, nilai: $('#kfN', w).value }); u.tipe = r.tipe; u.nilai = r.nilai; closeModal(); renderKomisi(); toast('Komisi diatur.'); }
      catch (er) { busy(this, false); showErr('kfErr', er.message); }
    };
  }

  /* ================= PAKET C & D: pengaturan klinik, booking online, follow-up, twibbon, data contoh ================= */
  state.booking = null;
  function shade(hex, f) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; var m = function (c) { return Math.max(0, Math.min(255, Math.round(f < 0 ? c * (1 + f) : c + (255 - c) * f))); }; return '#' + ((1 << 24) + (m(r) << 16) + (m(g) << 8) + m(b)).toString(16).slice(1); }
  function applyBrand(s) {
    if (!s) return;
    if (s.nama) { CFG.nama = s.nama; BRAND = s.nama; BRAND_UP = s.nama.toUpperCase(); }
    if (s.baris1 || s.nama) CFG.namaBaris1 = s.baris1 || s.nama;
    CFG.namaBaris2 = s.baris1 ? (s.baris2 || '') : (CFG.namaBaris2 || '');
    if (s.tagline) CFG.tagline = s.tagline;
    if (s.zona) { CFG.zonaWaktu = s.zona; TZL = s.zona; }
    CFG.waKlinik = s.wa || CFG.waKlinik || '';
    LOGO = s.logo || 'logo.png';
    var c1 = /^#[0-9a-f]{6}$/i.test(s.warna1 || '') ? s.warna1 : null, c2 = /^#[0-9a-f]{6}$/i.test(s.warna2 || '') ? s.warna2 : null, st = document.documentElement.style;
    if (c1) { st.setProperty('--blue', c1); st.setProperty('--blue-d', shade(c1, -0.2)); } else { st.removeProperty('--blue'); st.removeProperty('--blue-d'); }
    if (c2) { st.setProperty('--green', c2); st.setProperty('--green-d', shade(c2, -0.2)); st.setProperty('--mint', shade(c2, 0.88)); } else { st.removeProperty('--green'); st.removeProperty('--green-d'); st.removeProperty('--mint'); }
    if (c1 || c2) st.setProperty('--grad', 'linear-gradient(120deg,' + (c1 || '#1B6E96') + ' 0%,' + (c2 || '#0AA760') + ' 100%)'); else st.removeProperty('--grad');
    var tc = document.querySelector('meta[name=theme-color]'); if (tc && c1) tc.setAttribute('content', c1);
    document.title = BRAND;
  }
  function brandCol() { var cs = getComputedStyle(document.documentElement); return [cs.getPropertyValue('--blue').trim() || '#1F6F9A', cs.getPropertyValue('--green').trim() || '#12A05C']; }
  function loadBrand() {
    applyBrand(jst.get('mv_brand'));
    if (!API) return;
    api('settings.get').then(function (s) {
      var old = JSON.stringify(jst.get('mv_brand') || {}); jst.set('mv_brand', s); applyBrand(s);
      if (old !== JSON.stringify(s) && !$('#modalWrap') && !$('#rf') && !$('#bkf')) { if (isBooking()) renderBooking(); else render(); }
    }).catch(function () {});
  }

  /* ---- pengaturan klinik (admin) ---- */
  function settingsModal() {
    var s = jst.get('mv_brand') || {}, c = brandCol(), newLogo = null;
    var w = openModal('Pengaturan Klinik', '<form id="psf">' +
      fT('nama', 'Nama klinik (login, invoice, laporan, pesan WA)', s.nama || BRAND) +
      grid('f-2', [fT('baris1', 'Nama di menu – baris tebal', s.baris1 || CFG.namaBaris1), fT('baris2', 'Nama di menu – baris kecil', s.baris2 || CFG.namaBaris2)]) +
      fT('tagline', 'Tulisan kecil di invoice', s.tagline || CFG.tagline, 'Homecare Akupunktur & Bekam') +
      grid('f-2', [fT('wa', 'WhatsApp klinik (untuk pasien booking)', s.wa || '', '0812…'), '<div class="f-row"><label>Zona waktu</label><select name="zona">' + ['WIB', 'WITA', 'WIT'].map(function (z) { return '<option' + ((s.zona || TZL) === z ? ' selected' : '') + '>' + z + '</option>'; }).join('') + '</select></div>']) +
      fA('alamat', 'Alamat titik berangkat terapis (untuk hitung jarak)', s.alamat || '') +
      '<div class="f-row"><label>Logo</label><div class="lg-row"><img id="psLogo" src="' + esc(LOGO) + '" alt="Logo"><label class="btn btn-soft btn-sm" for="psFile">Ganti logo</label><input type="file" accept="image/*" id="psFile" class="hidden"></div></div>' +
      grid('f-2', ['<div class="f-row"><label>Warna utama</label><input type="color" name="warna1" class="clr" value="' + (s.warna1 || c[0]) + '"></div>', '<div class="f-row"><label>Warna kedua</label><input type="color" name="warna2" class="clr" value="' + (s.warna2 || c[1]) + '"></div>']) +
      '<div class="chips" style="margin:4px 0 12px"><label><input type="checkbox" name="bookingAktif"' + (s.bookingAktif !== false ? ' checked' : '') + '><span>Booking online dibuka</span></label></div>' +
      '<div class="card bk-link"><b>Link booking untuk pasien</b><span id="bkUrl">' + esc(bookingUrl()) + '</span><button type="button" class="btn btn-sm btn-soft" id="bkCopy">Salin link</button></div>' +
      '<div class="err hidden" id="psErr"></div><div class="m-actions"><button type="button" class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" id="psOk">Simpan</button></div></form>' +
      '<h4 class="dh" style="margin-top:22px">Data contoh</h4><p class="hint">Untuk mencoba aplikasi: menambahkan 3 pasien "(Contoh)" beserta jadwal, rekam medis, skala nyeri, dan pembayaran. Bisa dihapus lagi kapan saja.</p>' +
      '<div class="bc-tools"><button class="btn btn-soft btn-sm" id="demoAdd">Isi data contoh</button><button class="btn btn-gray btn-sm" id="demoDel">Hapus data contoh</button></div>');
    var f = $('#psf', w), prev = function () { applyBrand(Object.assign({}, s, { warna1: f.warna1.value, warna2: f.warna2.value, logo: newLogo || s.logo })); };
    f.warna1.oninput = prev; f.warna2.oninput = prev;
    $('#bkCopy', w).onclick = async function () { toast((await copyText(bookingUrl())) ? 'Link booking disalin.' : 'Gagal menyalin.', false); };
    $('#psFile', w).onchange = function () {
      var file = this.files[0]; if (!file) return;
      var fr = new FileReader(); fr.onerror = function () { toast('Gagal membaca gambar.', true); };
      fr.onload = function () { var im = new Image(); im.onerror = function () { toast('Format gambar tidak didukung. Pilih file JPG atau PNG.', true); };
        im.onload = function () {
          var k = Math.min(1, 400 / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
          var g = cv.getContext('2d'); g.drawImage(im, 0, 0, cv.width, cv.height); newLogo = cv.toDataURL('image/png');
          if (newLogo.length > 500000) { var c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height; var g2 = c2.getContext('2d'); g2.fillStyle = '#fff'; g2.fillRect(0, 0, c2.width, c2.height); g2.drawImage(cv, 0, 0); newLogo = c2.toDataURL('image/jpeg', 0.88); }
          $('#psLogo', w).src = newLogo; prev(); toast('Logo dipilih. Tekan Simpan untuk menerapkan.');
        }; im.src = fr.result; }; fr.readAsDataURL(file);
    };
    w.addEventListener('click', function (e) { if (e.target.closest('[data-close]')) applyBrand(jst.get('mv_brand')); });
    f.onsubmit = async function (e) {
      e.preventDefault();
      var o = { nama: f.nama.value, baris1: f.baris1.value, baris2: f.baris2.value, tagline: f.tagline.value, wa: f.wa.value, zona: f.zona.value, alamat: f.alamat.value, warna1: f.warna1.value, warna2: f.warna2.value, bookingAktif: f.bookingAktif.checked };
      if (newLogo) o.logo = newLogo;
      busy($('#psOk', w), true, 'Menyimpan…');
      try { var r = await api('settings.save', o); if (o.logo && !r.logo) r.logo = o.logo; jst.set('mv_brand', r); applyBrand(r); closeModal(); toast('Pengaturan tersimpan.'); renderShell(); }
      catch (er) { busy($('#psOk', w), false); showErr('psErr', er.message); }
    };
    $('#demoAdd', w).onclick = function () { demoSeed(this); };
    $('#demoDel', w).onclick = function () { demoClear(this); };
  }
  async function demoSeed(btn) {
    if (!confirm('Tambahkan data contoh (3 pasien beserta riwayatnya)?')) return;
    busy(btn, true, 'Mengisi…');
    try {
      await Promise.all([ensure('layanan', 'layanan.list'), ensureSoft('stok', 'stok.list')]);
      var lay = (state.layanan || []).filter(function (l) { return l.jenis === 'layanan' && l.aktif; })[0];
      var P = [['Budi Santoso (Contoh)', 'L', 46, '081200000001', 'Jl. Pandanaran 10, Semarang', 'Karyawan', 'Nyeri pinggang (low back pain)'],
        ['Siti Aminah (Contoh)', 'P', 38, '081200000002', 'Jl. Pemuda 25, Semarang', 'Guru', 'Migrain'],
        ['Hendra Wijaya (Contoh)', 'L', 60, '081200000003', 'Jl. Gajahmada 7, Semarang', 'Pensiunan', 'Nyeri lutut']];
      var day = function (n, h) { var d = new Date(); d.setDate(d.getDate() + n); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10) + 'T' + h; };
      for (var i = 0; i < P.length; i++) {
        var p = await api('patients.save', { nama: P[i][0], jk: P[i][1], usia: P[i][2], wa: P[i][3], alamat: P[i][4], pekerjaan: P[i][5] });
        for (var k = 0; k < 4; k++) {
          var done = k < 3, sbl = Math.max(2, 8 - k * 2 - i), sdh = Math.max(0, sbl - 3);
          var rec = await api('rm.save', { tanggal: day(done ? -(21 - k * 7) - i : 2 + i, ('0' + (9 + i * 2)).slice(-2) + ':00'), rm: p.rm, kasus: P[i][6], keluhan: 'Contoh keluhan: ' + P[i][6].toLowerCase(),
            layanan: lay ? [{ id: lay.id, nama: lay.nama, harga: lay.harga, sesi: lay.sesi }] : [], terapis: state.user.username,
            vasSbl: done ? String(sbl) : '', vasSdh: done ? String(sdh) : '', body: done ? [{ x: i === 1 ? 60 : 180, y: i === 1 ? 22 : (i === 0 ? 118 : 190), k: 'n' }] : [], bahan: [] });
          if (done && lay) await api('pay.save', { tanggal: rec.tanggal.slice(0, 10), rm: p.rm, rmdId: rec.id, tipe: 'bayar', jenis: 'lunas', metode: k % 2 ? 'transfer' : 'tunai', items: [{ id: lay.id, nama: lay.nama, harga: lay.harga, qty: 1 }], diskon: 0, jumlah: lay.harga });
        }
      }
      dropCache(); closeModal(); toast('Data contoh ditambahkan.'); loadPage();
    } catch (e) { busy(btn, false); toast(e.message, true); }
  }
  async function demoClear(btn) {
    if (!confirm('Hapus semua pasien bertanda "(Contoh)" beserta rekam medisnya?')) return;
    busy(btn, true, 'Menghapus…');
    try {
      dropCache(); await Promise.all([ensure('patients', 'patients.list'), ensure('records', 'rm.list'), ensure('pay', 'pay.list')]);
      var rms = state.patients.filter(function (p) { return /\(Contoh\)\s*$/.test(p.nama); }).map(function (p) { return p.rm; });
      if (!rms.length) { busy(btn, false); return toast('Tidak ada data contoh.'); }
      var pays = state.pay.filter(function (x) { return rms.indexOf(x.rm) >= 0; });
      for (var i = 0; i < pays.length; i++) await api('pay.delete', { id: pays[i].id });
      var recs = state.records.filter(function (r) { return rms.indexOf(r.rm) >= 0; });
      for (var j = 0; j < recs.length; j++) await api('rm.delete', { id: recs[j].id });
      for (var k = 0; k < rms.length; k++) await api('patients.delete', { rm: rms[k] });
      dropCache(); closeModal(); toast('Data contoh dihapus.'); loadPage();
    } catch (e) { busy(btn, false); toast(e.message, true); }
  }

  /* ---- booking online (halaman publik) ---- */
  function bookingUrl() { return LOCK ? (CFG.pasienUrl || 'https://sentaraakupunktur.github.io/Form-pasien/') : location.href.split('#')[0].split('?')[0] + '?db=' + encodeURIComponent(API) + '#booking'; }
  function isBooking() { return /booking/.test(location.hash) || /[?&]booking/.test(location.search); }
  function renderBooking() {
    var t = nowLocal().slice(0, 10);
    $('#app').innerHTML = '<div class="login-wrap"><div class="login-card bk-card"><img class="logo" src="' + esc(LOGO) + '" alt="Logo ' + esc(BRAND) + '"><h1>' + esc(BRAND_UP) + '</h1><p class="sub">Booking Terapi ke Rumah</p>' +
      '<div id="bkBody"><div class="empty">Memuat…</div></div></div></div>';
    api('booking.info').then(function (inf) {
      if (!inf.aktif) { $('#bkBody').innerHTML = '<div class="card empty">Booking online sedang ditutup.' + (CFG.waKlinik ? '<br><br><a class="btn btn-grad" href="' + esc(waLink(CFG.waKlinik)) + '" target="_blank" rel="noopener">Hubungi lewat WhatsApp</a>' : '') + '</div>'; return; }
      $('#bkBody').innerHTML = '<form id="bkf" novalidate>' + fT('nama', 'Nama lengkap pasien', '', 'Nama sesuai KTP') +
        '<div class="f-row"><label>Jenis kelamin</label>' + seg('jk', [['L', 'Laki-laki'], ['P', 'Perempuan']], '') + '</div>' +
        grid('f-2', [fT('usia', 'Usia (tahun)', '', '', 'number'), fT('wa', 'Nomor WhatsApp', '', '08…', 'tel')]) +
        fA('alamat', 'Alamat lengkap (untuk kunjungan terapis)', '') + fA('keluhan', 'Keluhan yang dirasakan', '') +
        '<div class="f-row"><label>Layanan yang diinginkan</label><select name="layanan"><option value="">Belum tahu, konsultasikan dulu</option>' + inf.layanan.map(function (l) { return '<option>' + esc(l.nama) + '</option>'; }).join('') + '</select></div>' +
        grid('f-2', ['<div class="f-row"><label>Tanggal</label><input class="inp" type="date" name="tanggal" min="' + t + '" value="' + t + '"></div>', '<div class="f-row"><label>Jam (perkiraan)</label><input class="inp" type="time" name="jam" value="09:00"></div>']) +
        '<p class="hint">Jadwal akan dikonfirmasi oleh klinik lewat WhatsApp.</p><div class="err hidden" id="bkErr"></div>' +
        '<button class="btn btn-grad btn-block" id="bkOk">Kirim Booking</button></form>';
      $('#bkf').onsubmit = async function (e) {
        e.preventDefault(); var f = this, jk = f.querySelector('input[name=jk]:checked');
        var o = { nama: f.nama.value, jk: jk ? jk.value : '', usia: f.usia.value, wa: f.wa.value, alamat: f.alamat.value, keluhan: f.keluhan.value, layanan: f.layanan.value, tanggal: f.tanggal.value, jam: f.jam.value };
        busy($('#bkOk'), true, 'Mengirim…');
        try {
          var r = await api('booking.submit', o), wl = waLink(r.wa);
          var msg = 'Halo ' + (r.nama || BRAND) + ', saya ' + o.nama + ' sudah booking terapi untuk ' + fmtHari(o.tanggal) + (o.jam ? ' pukul ' + o.jam : '') + '. Mohon konfirmasinya. Terima kasih.';
          $('#bkBody').innerHTML = '<div class="bk-ok">' + ic('check') + '<h3>Booking terkirim</h3><p>Terima kasih, ' + esc(o.nama) + '. Klinik akan menghubungi Anda lewat WhatsApp untuk konfirmasi jadwal.</p>' +
            (wl ? '<a class="btn btn-grad btn-block" target="_blank" rel="noopener" href="' + esc(wl + '?text=' + encodeURIComponent(msg)) + '">' + ic('phone') + ' Konfirmasi lewat WhatsApp</a>' : '') + '</div>';
        } catch (er) { busy($('#bkOk'), false); showErr('bkErr', er.message); }
      };
    }).catch(function (e) { $('#bkBody').innerHTML = '<div class="card empty">' + esc(e.message) + '</div>'; });
  }

  /* ---- booking masuk (petugas/admin) ---- */
  var BK_ST = { baru: ['Baru', 'amber'], diterima: ['Diterima', 'green'], ditolak: ['Ditolak', 'red'] };
  function pageBooking() {
    var v = $('#view');
    v.innerHTML = '<div class="card toolbar"><select id="bkF" class="inp" style="max-width:220px"><option value="baru">Belum diproses</option><option value="">Semua</option><option value="diterima">Diterima</option><option value="ditolak">Ditolak</option></select>' +
      '<button class="btn btn-soft" id="bkLink">' + ic('file') + ' Salin link booking</button></div><div id="bkroot"><div class="card empty">Memuat booking…</div></div>';
    $('#bkF').onchange = renderBookingList;
    $('#bkLink').onclick = async function () { toast((await copyText(bookingUrl())) ? 'Link halaman pasien disalin. Bagikan lewat WA atau bio Instagram.' : 'Gagal menyalin.', false); };
    Promise.all([api('booking.list'), ensure('patients', 'patients.list'), ensure('layanan', 'layanan.list')]).then(function (r) { state.booking = r[0]; if (state.page === 'booking') renderBookingList(); updateBadge(); })
      .catch(function (e) { if (state.page === 'booking' && $('#bkroot')) loadErr($('#bkroot'), e.message, pageBooking); });
  }
  function renderBookingList() {
    var root = $('#bkroot'); if (!root || !state.booking) return;
    var f = $('#bkF').value, L = state.booking.filter(function (b) { return !f || b.status === f; });
    root.innerHTML = L.length ? L.map(function (b) {
      var st = BK_ST[b.status] || BK_ST.baru;
      return '<div class="card st-i" data-id="' + esc(b.id) + '"><div class="st-h"><b>' + esc(b.nama) + '</b><span class="chip ' + st[1] + '">' + st[0] + '</span></div>' +
        '<div class="mut" style="margin:6px 0">' + esc(fmtHari(b.tanggal)) + (b.jam ? ' • ' + esc(b.jam) : '') + '</div>' +
        '<dl class="kv"><dt>Layanan</dt><dd>' + esc(b.layanan || 'Konsultasi dulu') + '</dd><dt>Keluhan</dt><dd>' + esc(b.keluhan || '-') + '</dd><dt>Pasien</dt><dd>' + (b.jk === 'L' ? 'Laki-laki' : 'Perempuan') + ', ' + esc(b.usia) + ' th • ' + esc(b.wa) + '</dd><dt>Alamat</dt><dd>' + esc(b.alamat) + '</dd></dl>' +
        '<div class="ja">' + (b.status === 'baru' ? '<button class="btn btn-grad btn-sm" data-bk="ok">' + ic('check') + ' Terima & jadwalkan</button><button class="btn btn-gray btn-sm" data-bk="no">Tolak</button>' : (b.rm ? '<span class="mut">' + esc(b.rm) + '</span>' : '')) +
        '<a class="btn btn-soft btn-sm" target="_blank" rel="noopener" href="' + esc(waLink(b.wa)) + '">' + ic('phone') + ' Chat</a></div></div>';
    }).join('') : '<div class="card empty">' + (f === 'baru' ? 'Tidak ada booking baru.' : 'Belum ada booking.') + '<br><br>Bagikan link booking ke pasien agar mereka bisa memesan sendiri.</div>';
    root.onclick = function (e) {
      var b = e.target.closest('[data-bk]'); if (!b) return;
      var bk = state.booking.filter(function (x) { return x.id === b.closest('.st-i').dataset.id; })[0]; if (!bk) return;
      if (b.dataset.bk === 'ok') bookingAccept(bk); else bookingReject(bk);
    };
  }
  function normWa(n) { n = String(n || '').replace(/\D/g, ''); return n.replace(/^62/, '0'); }
  function bookingAccept(bk) {
    var match = (state.patients || []).filter(function (p) { return p.wa && normWa(p.wa) === normWa(bk.wa); });
    var w = openModal('Terima Booking', '<p style="margin:0 0 10px"><b>' + esc(bk.nama) + '</b> • ' + esc(bk.wa) + '</p>' +
      '<div class="f-row"><label>Data pasien</label><select id="baP"><option value="">+ Buat pasien baru dari data booking</option>' + match.map(function (p) { return '<option value="' + esc(p.rm) + '" selected>' + esc(p.rm + ' • ' + p.nama) + ' (WA sama)</option>'; }).join('') + '</select></div>' +
      '<div class="f-row"><label>Jadwal terapi</label><input class="inp" type="datetime-local" id="baT" value="' + esc(bk.tanggal + 'T' + (bk.jam || '09:00')) + '"></div>' +
      '<div class="err hidden" id="baErr"></div><div class="m-actions"><button class="btn btn-gray" data-close>Batal</button><button class="btn btn-grad" id="baOk">Jadwalkan</button></div>');
    $('#baOk', w).onclick = async function () {
      var me = this; busy(me, true, 'Memproses…');
      try {
        var rm = $('#baP', w).value;
        if (!rm) { var p = await api('patients.save', { nama: bk.nama, jk: bk.jk, usia: bk.usia, wa: bk.wa, alamat: bk.alamat }); rm = p.rm; }
        var l = (state.layanan || []).filter(function (x) { return x.nama === bk.layanan; })[0];
        var rec = await api('rm.save', { tanggal: $('#baT', w).value, rm: rm, keluhan: bk.keluhan, layanan: l ? [{ id: l.id, nama: l.nama, harga: l.harga, sesi: l.sesi }] : [], catatan: 'Dari booking online ' + bk.id });
        var u = await api('booking.update', { id: bk.id, status: 'diterima', rm: rm, rmdId: rec.id });
        Object.assign(bk, u); dropCache(); closeModal(); renderBookingList(); updateBadge();
        var wl = waLink(bk.wa), msg = 'Halo ' + bk.nama + ', booking Anda di ' + BRAND + ' sudah kami jadwalkan pada ' + fmtHari(rec.tanggal) + ' pukul ' + timeOf(rec.tanggal) + ' ' + TZL + '. Terapis akan datang ke alamat Anda. Terima kasih 🙏';
        if (wl && confirm('Jadwal dibuat. Kirim konfirmasi ke pasien lewat WhatsApp?')) openWA(wl + '?text=' + encodeURIComponent(msg)); else toast('Jadwal dibuat.');
      } catch (er) { busy(me, false); showErr('baErr', er.message); }
    };
  }
  async function bookingReject(bk) {
    var why = prompt('Alasan menolak (dikirim ke pasien, boleh dikosongkan):', 'Jadwal pada waktu tersebut sudah penuh');
    if (why === null) return;
    try {
      Object.assign(bk, await api('booking.update', { id: bk.id, status: 'ditolak', catatan: why })); renderBookingList(); updateBadge();
      var wl = waLink(bk.wa);
      if (wl && confirm('Kirim pemberitahuan ke pasien lewat WhatsApp?')) openWA(wl + '?text=' + encodeURIComponent('Halo ' + bk.nama + ', mohon maaf booking Anda di ' + BRAND + ' untuk ' + fmtHari(bk.tanggal) + ' belum bisa kami terima' + (why ? ' (' + why + ')' : '') + '. Silakan balas pesan ini untuk memilih waktu lain. Terima kasih.'));
    } catch (e) { toast(e.message, true); }
  }
  function updateBadge() {
    var n = (state.booking || []).filter(function (b) { return b.status === 'baru'; }).length, b = document.querySelector('.nav[data-nav=booking]');
    if (!b) return; var s = b.querySelector('.nb'); if (s) s.remove();
    if (n) b.insertAdjacentHTML('beforeend', '<span class="nb">' + n + '</span>');
  }
  function pollBooking() { if (!state.user) return; api('booking.list').then(function (l) { state.booking = l; updateBadge(); }).catch(function () {}); }

  /* ---- follow-up pasien lama ---- */
  state.fuDays = 30;
  function pageFollowup() {
    var v = $('#view');
    v.innerHTML = '<div class="card toolbar"><div class="seg" id="fuSeg">' + [30, 60, 90].map(function (d) { return '<label><input type="radio" name="fu" value="' + d + '"' + (state.fuDays === d ? ' checked' : '') + '><span>&gt; ' + d + ' hari</span></label>'; }).join('') + '</div></div><div id="furoot"><div class="card empty">Memuat…</div></div>';
    $('#fuSeg').onchange = function (e) { state.fuDays = +e.target.value; renderFollowup(); };
    Promise.all([ensure('patients', 'patients.list'), ensure('records', 'rm.list')]).then(function () { if (state.page === 'followup') renderFollowup(); })
      .catch(function (e) { if (state.page === 'followup' && $('#furoot')) loadErr($('#furoot'), e.message, pageFollowup); });
  }
  function fuDone() { return jst.get('mv_fu') || {}; }
  function renderFollowup() {
    var root = $('#furoot'); if (!root) return;
    var today = nowLocal().slice(0, 10), last = {}, next = {}, done = fuDone();
    state.records.forEach(function (r) {
      var d = dayOf(r.tanggal);
      if (r.status === 'selesai' && (!last[r.rm] || d > dayOf(last[r.rm].tanggal))) last[r.rm] = r;
      if ((r.status || 'terjadwal') === 'terjadwal' && d >= today) next[r.rm] = true;
    });
    var L = state.patients.filter(function (p) { return p.aktif && last[p.rm] && !next[p.rm]; }).map(function (p) {
      var d = Math.floor((new Date(today) - new Date(dayOf(last[p.rm].tanggal))) / 864e5); return { p: p, r: last[p.rm], d: d };
    }).filter(function (x) { return x.d > state.fuDays; }).sort(function (a, b) { return a.d - b.d; });
    var fresh = L.filter(function (x) { return !(done[x.p.rm] && (Date.now() - done[x.p.rm]) < 30 * 864e5); });
    root.innerHTML = stats([['Perlu dihubungi', String(fresh.length), fresh.length ? 'neg' : 'pos'], ['Sudah dihubungi (30 hari)', String(L.length - fresh.length)]]) +
      (L.length ? L.map(function (x) {
        var c = done[x.p.rm] && (Date.now() - done[x.p.rm]) < 30 * 864e5;
        return '<div class="card st-i" data-rm="' + esc(x.p.rm) + '"' + (c ? ' style="opacity:.6"' : '') + '><div class="st-h"><b>' + esc(x.p.nama) + '</b><span class="chip ' + (c ? 'green' : 'amber') + '">' + (c ? 'Sudah dihubungi' : x.d + ' hari') + '</span></div>' +
          '<div class="mut" style="margin:6px 0 10px">Terakhir terapi ' + esc(fmtD(x.r.tanggal)) + ' • ' + esc(x.r.kasus || 'tanpa kasus') + '</div>' +
          '<div class="ja"><button class="btn btn-grad btn-sm" data-fu="wa"' + (waLink(x.p.wa) ? '' : ' disabled') + '>' + ic('phone') + ' Sapa lewat WA</button><button class="btn btn-gray btn-sm" data-fu="ok">' + (c ? 'Batalkan tanda' : 'Tandai sudah') + '</button></div></div>';
      }).join('') : '<div class="card empty">Tidak ada pasien yang perlu di-follow-up. Semua pasien aktif datang kurang dari ' + state.fuDays + ' hari lalu atau sudah punya jadwal.</div>') +
      '<p class="hint">Tanda "sudah dihubungi" tersimpan di HP ini selama 30 hari.</p>';
    root.onclick = function (e) {
      var b = e.target.closest('[data-fu]'); if (!b) return;
      var rm = b.closest('[data-rm]').dataset.rm, x = L.filter(function (y) { return y.p.rm === rm; })[0], m = fuDone();
      if (b.dataset.fu === 'wa') {
        var msg = 'Halo ' + x.p.nama + ', semoga sehat selalu. Kami dari ' + BRAND + ' ingin menanyakan kabar ' + (x.r.kasus ? 'keluhan ' + x.r.kasus.replace(/\s*\(.*\)/, '').toLowerCase() + ' ' : '') + 'setelah terapi terakhir pada ' + fmtD(x.r.tanggal) + '. Bila ada keluhan lagi atau ingin terapi lanjutan, kami siap datang ke rumah. Terima kasih 🙏';
        openWA(waLink(x.p.wa) + '?text=' + encodeURIComponent(msg)); m[rm] = Date.now();
      } else { if (m[rm] && (Date.now() - m[rm]) < 30 * 864e5) delete m[rm]; else m[rm] = Date.now(); }
      jst.set('mv_fu', m); renderFollowup();
    };
  }

  /* ---- twibbon story dokumentasi treatment & testimoni ---- */
  function loadImg(src) { return new Promise(function (res, rej) { var im = new Image(); im.onload = function () { res(im); }; im.onerror = rej; im.src = src; }); }
  function wrapText(g, text, x, y, maxW, lh, maxLines) {
    var words = String(text || '').split(/\s+/), line = '', lines = [];
    words.forEach(function (w) { var t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line); lines = lines.slice(0, maxLines || 9);
    lines.forEach(function (l, i) { g.fillText(l, x, y + i * lh); }); return lines.length * lh;
  }
  function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function coverDraw(g, im, x, y, w, h) { var k = Math.max(w / im.width, h / im.height), sw = w / k, sh = h / k; g.drawImage(im, (im.width - sw) / 2, (im.height - sh) / 2, sw, sh, x, y, w, h); }
  function containDraw(g, im, x, y, w, h) { var k = Math.min(w / im.width, h / im.height), dw = im.width * k, dh = im.height * k; g.drawImage(im, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); }
  async function drawTwibbon(cv, o) {
    var g = cv.getContext('2d'), W = 1080, H = 1920, c = brandCol(), F = 'Inter,system-ui,Arial,sans-serif';
    cv.width = W; cv.height = H;
    var gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, c[0]); gr.addColorStop(1, c[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.globalAlpha = 0.08; g.fillStyle = '#fff'; g.beginPath(); g.arc(W - 80, 260, 360, 0, 7); g.fill(); g.beginPath(); g.arc(60, H - 200, 300, 0, 7); g.fill(); g.globalAlpha = 1;
    // header logo
    g.fillStyle = '#fff'; rrect(g, W / 2 - 330, 70, 660, 150, 75); g.fill();
    try { var lg = await loadImg(LOGO); containDraw(g, lg, W / 2 - 300, 85, 120, 120); } catch (e) {}
    g.fillStyle = c[0]; g.textAlign = 'left'; var fs = 46; do { g.font = '800 ' + fs + 'px ' + F; fs -= 2; } while (g.measureText(BRAND_UP).width > 470 && fs > 22); g.fillText(BRAND_UP, W / 2 - 165, 148);
    g.fillStyle = '#64748B'; g.font = '500 30px ' + F; wrapText(g, CFG.tagline || '', W / 2 - 165, 192, 470, 34, 1);
    // label
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 64px ' + F; g.fillText(o.judul || '', W / 2, 330);
    // foto
    var fx = 90, fy = 380, fw = W - 180, fh = o.tipe === 'testi' ? 1080 : 1000;
    g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 40; g.fillStyle = '#fff'; rrect(g, fx - 14, fy - 14, fw + 28, fh + 28, 46); g.fill(); g.restore();
    g.save(); rrect(g, fx, fy, fw, fh, 36); g.clip(); g.fillStyle = '#EEF2F6'; g.fillRect(fx, fy, fw, fh);
    if (o.img) { if (o.tipe === 'testi') containDraw(g, o.img, fx, fy, fw, fh); else coverDraw(g, o.img, fx, fy, fw, fh); }
    else { g.fillStyle = '#94A3B8'; g.font = '600 40px ' + F; g.fillText(o.tipe === 'testi' ? 'Tempel screenshot chat pasien' : 'Pilih foto treatment', W / 2, fy + fh / 2); }
    g.restore();
    // caption
    var cy = fy + fh + 80;
    g.fillStyle = '#fff'; rrect(g, 90, cy - 10, W - 180, 230, 40); g.fill();
    g.fillStyle = c[0]; g.font = '800 58px ' + F; var hh = wrapText(g, (o.caption || '').toUpperCase(), W / 2, cy + 80, W - 260, 66, 2);
    g.fillStyle = '#334155'; g.font = '500 36px ' + F; wrapText(g, o.sub || '', W / 2, cy + 80 + hh + 6, W - 260, 44, 2);
    // footer
    g.fillStyle = '#fff'; g.font = '600 34px ' + F;
    g.fillText([CFG.waKlinik ? 'WA ' + CFG.waKlinik : '', 'Terapis datang ke rumah Anda'].filter(Boolean).join('  •  '), W / 2, H - 90);
  }
  function twibbonModal(r) {
    var o = { tipe: 'treat', judul: 'Treatment Session', caption: (r && r.kasus ? 'Akupunktur ' + String(r.kasus).replace(/\s*\(.*\)/, '') : 'Akupunktur'), sub: r ? fmtHari(r.tanggal) : '', img: null };
    var w = openModal('Twibbon Story', '<div class="seg" id="twT" style="margin-bottom:12px"><label><input type="radio" name="twt" value="treat" checked><span>Treatment</span></label><label><input type="radio" name="twt" value="testi"><span>Testimoni</span></label></div>' +
      '<canvas id="twC" class="tw-c"></canvas>' +
      '<label class="btn btn-soft btn-block" style="margin:12px 0" for="twF">' + ic('cam') + ' <span id="twFl">Pilih foto</span></label><input type="file" accept="image/*" id="twF" class="hidden">' +
      fT('judul', 'Label atas', o.judul) + fT('caption', 'Judul bawah', o.caption) + fT('sub', 'Keterangan kecil', o.sub) +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Tutup</button><button class="btn btn-grad" id="twDl">Simpan / Bagikan</button></div>');
    var cv = $('#twC', w), redraw = function () { drawTwibbon(cv, o); };
    ['judul', 'caption', 'sub'].forEach(function (k) { w.querySelector('[name=' + k + ']').oninput = function () { o[k] = this.value; redraw(); }; });
    $('#twT', w).onchange = function (e) {
      o.tipe = e.target.value;
      if (o.tipe === 'testi') { o.judul = 'Testimoni Pasien'; o.caption = 'Terima kasih atas kepercayaannya'; o.sub = r && r.kasus ? 'Keluhan: ' + r.kasus : ''; $('#twFl', w).textContent = 'Pilih screenshot chat'; }
      else { o.judul = 'Treatment Session'; o.caption = r && r.kasus ? 'Akupunktur ' + String(r.kasus).replace(/\s*\(.*\)/, '') : 'Akupunktur'; o.sub = r ? fmtHari(r.tanggal) : ''; $('#twFl', w).textContent = 'Pilih foto'; }
      ['judul', 'caption', 'sub'].forEach(function (k) { w.querySelector('[name=' + k + ']').value = o[k]; }); redraw();
    };
    $('#twF', w).onchange = function () { var f = this.files[0]; if (!f) return; var u = URL.createObjectURL(f); loadImg(u).then(function (im) { o.img = im; redraw(); }); };
    $('#twDl', w).onclick = function () {
      cv.toBlob(function (blob) {
        var name = 'twibbon-' + nowLocal().slice(0, 10) + '.png', file; try { file = new File([blob], name, { type: 'image/png' }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) { navigator.share({ files: [file] }).catch(function () {}); return; }
        if (typeof IS_HUAWEI !== 'undefined' && IS_HUAWEI && typeof huaweiViewer === 'function') { huaweiViewer(blob, URL.createObjectURL(blob), name.replace('.png', '')); return; }
        download(blob, name); toast('Gambar disimpan.');
      }, 'image/png');
    };
    redraw();
  }

  /* ================= REVISI 1 ================= */
  /* ---- pilihan pasien/kasus: daftar saran buatan sendiri (datalist tidak jalan di sebagian HP/tablet) ---- */
  (function () {
    var dd = null, cur = null;
    var hide = function () { if (dd) { dd.remove(); dd = null; } cur = null; };
    var show = function (inp) {
      var id = inp.dataset.dl, dl = id && document.getElementById(id); if (!dl) return hide();
      var q = inp.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      var opts = Array.prototype.map.call(dl.options, function (o) { return o.value; }).filter(function (v) { var l = v.toLowerCase(); return q.every(function (t) { return l.indexOf(t) > -1; }); });
      if (opts.length === 1 && opts[0] === inp.value) opts = [];
      if (!opts.length) { if (dd) dd.remove(); dd = null; return; }
      if (!dd) { dd = document.createElement('div'); dd.className = 'dd'; }
      dd.innerHTML = opts.slice(0, 40).map(function (v) { return '<button type="button" data-v="' + esc(v) + '">' + esc(v) + '</button>'; }).join('');
      if (dd.parentNode !== inp.parentNode || dd.previousSibling !== inp) inp.insertAdjacentElement('afterend', dd);
      cur = inp;
    };
    var prep = function (inp) { if (inp.getAttribute('list')) { inp.dataset.dl = inp.getAttribute('list'); inp.removeAttribute('list'); } };
    document.addEventListener('focusin', function (e) { var t = e.target; if (t.matches && t.matches('input[list],input[data-dl]')) { prep(t); show(t); } });
    document.addEventListener('input', function (e) { var t = e.target; if (t.matches && t.matches('input[data-dl]') && !t._pick) show(t); });
    document.addEventListener('pointerdown', function (e) {
      var b = e.target.closest && e.target.closest('.dd button');
      if (b && cur) {
        e.preventDefault(); var inp = cur; inp.value = b.dataset.v; hide();
        inp._pick = true; inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); inp._pick = false;
        return;
      }
      if (dd && !(e.target.closest && e.target.closest('.dd')) && e.target !== cur) hide();
    }, true);
    document.addEventListener('focusout', function (e) { if (e.target === cur) setTimeout(function () { if (document.activeElement !== cur) hide(); }, 150); });
  })();

  /* ---- template pesan pengingat (berlaku untuk semua pengguna) ---- */
  var TPL_DEF = 'Halo {nama}, kami dari {klinik} mengingatkan jadwal terapi Anda pada {tanggal} pukul {jam} ({layanan}). Mohon konfirmasi kehadiran Anda. Terima kasih 🙏';
  function tplGet() { var b = jst.get('mv_brand') || {}; return b.pesanPengingat || TPL_DEF; }
  function tplFill(t, r) {
    var p = findPatient(r.rm) || {};
    var v = { nama: p.nama || 'Bapak/Ibu', klinik: BRAND, tanggal: fmtHari(r.tanggal), jam: timeOf(r.tanggal) ? timeOf(r.tanggal) + ' ' + TZL : '-', layanan: layNames(r) || 'terapi', kasus: r.kasus || '', alamat: p.alamat || '' };
    return t.replace(/\{(\w+)\}/g, function (m, k) { return k in v ? v[k] : m; }).replace(/\s*\(terapi\)/, '');
  }
  /* ---- template caption invoice ---- */
  var INV_DEF = 'Invoice {inv} - {klinik}\nPasien: {nama}\nTanggal: {tanggal}\nTotal tagihan: {tagihan}\nDibayar: {dibayar}\nStatus: {status}\nTerima kasih 🙏';
  var INV_REF = 'Bukti refund {inv} - {klinik}\nPasien: {nama}\nRefund: {jumlah}\nTerima kasih 🙏';
  function invTplGet() { var b = jst.get('mv_brand') || {}; return b.pesanInvoice || INV_DEF; }
  function invCaption(t, v) { return String(t).replace(/\{(\w+)\}/g, function (m, k) { return v[k] !== undefined ? v[k] : m; }); }
  function invTplModal(ex, after) {
    var keys = ['{nama}', '{inv}', '{tanggal}', '{tagihan}', '{dibayar}', '{sisa}', '{status}', '{klinik}'];
    var w = openModal('Template Caption Invoice', '<p class="hint" style="margin:0 0 10px">Template ini dipakai untuk caption <b>semua</b> invoice oleh semua pengguna. Kata dalam kurung kurawal diganti otomatis:</p>' +
      '<div class="tpl-k">' + keys.map(function (k) { return '<button type="button" class="chip blue" data-k="' + k + '">' + k + '</button>'; }).join('') + '</div>' +
      '<div class="f-row"><textarea id="itT" rows="8">' + esc(invTplGet()) + '</textarea></div><div class="card" style="padding:12px 14px"><b style="font-size:13px">Contoh hasil</b><p id="itP" style="margin:6px 0 0;font-size:14px;line-height:1.5;white-space:pre-line"></p></div>' +
      '<div class="err hidden" id="itErr"></div><div class="m-actions"><button class="btn btn-gray" id="itDef">Kembalikan bawaan</button><button class="btn btn-grad" id="itOk">Simpan untuk semua</button></div>');
    var ta = $('#itT', w), prev = function () { $('#itP', w).textContent = invCaption(ta.value, ex); };
    ta.oninput = prev; prev();
    w.querySelector('.tpl-k').onclick = function (e) { var b = e.target.closest('[data-k]'); if (!b) return; var s = ta.selectionStart || ta.value.length; ta.value = ta.value.slice(0, s) + b.dataset.k + ta.value.slice(ta.selectionEnd || s); ta.focus(); prev(); };
    $('#itDef', w).onclick = function () { ta.value = INV_DEF; prev(); };
    $('#itOk', w).onclick = async function () {
      busy(this, true, 'Menyimpan…');
      try { var r = await api('template.save', { invoice: ta.value }); var b = jst.get('mv_brand') || {}; b.pesanInvoice = r.invoice; jst.set('mv_brand', b); closeModal(); toast('Template caption invoice disimpan.'); if (after) after(); }
      catch (e) { busy(this, false); showErr('itErr', e.message); }
    };
  }
  function tplModal(after) {
    var w = openModal('Template Pesan Pengingat', '<p class="hint" style="margin:0 0 10px">Template ini dipakai untuk <b>semua</b> pengingat jadwal oleh semua pengguna. Kata dalam kurung kurawal diganti otomatis:</p>' +
      '<div class="tpl-k">' + ['{nama}', '{tanggal}', '{jam}', '{layanan}', '{kasus}', '{alamat}', '{klinik}'].map(function (k) { return '<button type="button" class="chip blue" data-k="' + k + '">' + k + '</button>'; }).join('') + '</div>' +
      '<div class="f-row"><textarea id="tplT" rows="7">' + esc(tplGet()) + '</textarea></div><div class="card" style="padding:12px 14px"><b style="font-size:13px">Contoh hasil</b><p id="tplP" style="margin:6px 0 0;font-size:14px;line-height:1.5"></p></div>' +
      '<div class="err hidden" id="tplErr"></div><div class="m-actions"><button class="btn btn-gray" id="tplDef">Kembalikan bawaan</button><button class="btn btn-grad" id="tplOk">Simpan untuk semua</button></div>');
    var ta = $('#tplT', w), ex = { rm: '', tanggal: nowLocal().slice(0, 10) + 'T09:00', layanan: [{ nama: 'Akupunktur kesehatan' }], kasus: 'Nyeri pinggang' };
    var prev = function () { var t = ta.value; $('#tplP', w).textContent = t.replace(/\{nama\}/g, 'Ibu Siti').replace(/\{alamat\}/g, 'Jl. Melati 3') .replace(/\{(\w+)\}/g, function (m, k) { return { klinik: BRAND, tanggal: fmtHari(ex.tanggal), jam: '09:00 ' + TZL, layanan: 'Akupunktur kesehatan', kasus: 'Nyeri pinggang' }[k] || m; }); };
    ta.oninput = prev; prev();
    w.querySelector('.tpl-k').onclick = function (e) { var b = e.target.closest('[data-k]'); if (!b) return; var s = ta.selectionStart || ta.value.length; ta.value = ta.value.slice(0, s) + b.dataset.k + ta.value.slice(ta.selectionEnd || s); ta.focus(); prev(); };
    $('#tplDef', w).onclick = function () { ta.value = TPL_DEF; prev(); };
    $('#tplOk', w).onclick = async function () {
      busy(this, true, 'Menyimpan…');
      try { var r = await api('template.save', { pengingat: ta.value }); var b = jst.get('mv_brand') || {}; b.pesanPengingat = r.pengingat; jst.set('mv_brand', b); closeModal(); toast('Template disimpan untuk semua pengguna.'); if (after) after(); }
      catch (e) { busy(this, false); showErr('tplErr', e.message); }
    };
  }

  /* ---- reset data (admin) ---- */
  function resetModal() {
    var w = openModal('Reset Data', '<div class="consent" style="border-color:#F3C2C2;background:#FDF2F2"><b style="color:#B42323">Perhatian.</b> Semua data <b>pasien, rekam medis, jadwal, paket, pembayaran, pengeluaran, kritik, booking, dan riwayat stok</b> akan dikosongkan.<br><br>Yang tetap: akun pengguna, daftar layanan & harga, kasus, pengaturan klinik, dan daftar stok alat.<br><br>Backup otomatis dibuat dulu sebelum reset, jadi data lama masih bisa dibuka di Google Drive.</div>' +
      '<div class="f-row" style="margin-top:12px"><label>Ketik <b>RESET</b> untuk konfirmasi</label><input class="inp" id="rsK" autocomplete="off" autocapitalize="characters"></div>' +
      '<div class="f-row"><label>Password admin Anda</label><input class="inp" id="rsP" type="password" autocomplete="current-password"></div><div class="err hidden" id="rsErr"></div>' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Batal</button><button class="btn btn-red" id="rsOk">Reset sekarang</button></div>');
    $('#rsOk', w).onclick = async function () {
      if ($('#rsK', w).value.trim() !== 'RESET') return showErr('rsErr', 'Ketik RESET (huruf besar) untuk konfirmasi.');
      busy(this, true, 'Membuat backup & mereset…');
      try { var r = await api('data.reset', { konfirmasi: 'RESET', password: $('#rsP', w).value }); dropCache(); state.trash = null; state.backups = null; closeModal(); toast('Data direset. Backup: ' + r.backup); pageBackup(); }
      catch (e) { busy(this, false); showErr('rsErr', e.message); }
    };
  }

  /* ---- estimasi jarak di jadwal ---- */
  state.jk = {};
  function jarakFill() {
    var b = jst.get('mv_brand') || {}; if (!b.alamat) return;
    document.querySelectorAll('[data-jk]').forEach(function (el) {
      var a = el.dataset.jk, c = state.jk[a];
      var put = function (j) { el.innerHTML = j && j.km ? ic('pin') + ' ± ' + j.km + ' km • ' + j.menit + ' menit dari titik berangkat' : ''; };
      if (c && c.then) c.then(put); else if (c !== undefined) put(c);
      else state.jk[a] = api('jarak.hitung', { alamat: a }).then(function (j) { state.jk[a] = j; put(j); return j; }).catch(function () { state.jk[a] = null; return null; });
    });
  }

  /* ================= HUBUNGKAN DATABASE ================= */
  function cleanApi(u) { u = String(u || '').trim().replace(/\s+/g, ''); var m = /^https:\/\/script\.google\.com\/(?:a\/macros\/[^/]+|macros)\/s\/[A-Za-z0-9_-]+\/(exec|dev)$/.exec(u); return m ? (m[1] === 'dev' ? 'dev' : u) : ''; }
  function renderConnect(msg) {
    var guide = CFG.panduanUrl ? '<a class="link-green" href="' + esc(CFG.panduanUrl) + '" target="_blank" rel="noopener" style="text-decoration:none">' + ic('help') + ' Lihat panduan pemasangan</a>' : '';
    $('#app').innerHTML = '<div class="login-wrap"><div class="login-card cn-card"><img class="logo" src="' + esc(LOGO) + '" alt="Logo"><h1>Hubungkan database</h1>' +
      '<p class="sub">Sekali saja. Data klinik Anda disimpan di Google Sheet milik Anda sendiri.</p>' +
      '<ol class="cn-steps"><li>Buka link salinan Google Sheet dari pembelian, lalu buat salinannya</li><li>Di Sheet: <b>Ekstensi &gt; Apps Script &gt; Terapkan &gt; Deployment baru</b> sebagai Aplikasi web (akses: Siapa saja)</li><li>Salin URL Web App (berakhiran <b>/exec</b>) dan tempel di bawah</li></ol>' +
      '<form id="cnf" novalidate><label class="lb" for="cnU">URL Web App</label><div class="field">' + ic('file') + '<input id="cnU" inputmode="url" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="https://script.google.com/macros/s/…/exec" value="' + esc(store.get('mv_api') || '') + '"></div>' +
      '<div class="err ' + (msg ? '' : 'hidden') + '" id="cnErr">' + esc(msg || '') + '</div>' +
      '<button class="btn btn-grad btn-block" id="cnOk" type="submit">Hubungkan ' + ic('arrow') + '</button></form>' + (guide ? '<div class="login-sep"></div>' + guide : '') + '</div></div>';
    $('#cnf').onsubmit = async function (e) {
      e.preventDefault();
      var u = cleanApi($('#cnU').value), b = $('#cnOk');
      if (u === 'dev') return showErr('cnErr', 'Itu URL uji coba (berakhiran /dev). Pakai URL dari Deploy > Kelola deployment yang berakhiran /exec.');
      if (!u) return showErr('cnErr', 'URL tidak valid. Salin URL Web App yang diawali https://script.google.com/macros/s/ dan berakhiran /exec.');
      busy(b, true, 'Memeriksa…');
      var old = API; API = u;
      try {
        var s = await api('settings.get');
        if (!s || typeof s !== 'object' || !('nama' in s)) throw new Error('Database belum lengkap. Pastikan semua file Apps Script (termasuk Tahap6) sudah terpasang, lalu deploy versi baru.');
        if (old !== u) { state.token = ''; state.user = null; store.del('mv_token'); store.del('mv_user'); dropCache(); }
        store.set('mv_api', u); jst.set('mv_brand', s); applyBrand(s);
        var st = null; try { st = await api('setup.status'); } catch (x) {}
        toast('Tersambung ke ' + (s.nama || 'database') + '.');
        if (!LOCK && st && st.siap === false) renderSetup(); else render();
      } catch (er) {
        API = old; busy(b, false);
        showErr('cnErr', /Respons server tidak valid|Tidak dapat terhubung/.test(er.message) ? 'Tidak bisa tersambung. Pastikan saat deploy dipilih "Execute as: Me" dan "Who has access: Anyone", lalu salin URL /exec yang benar.' : er.message);
      }
    };
  }
  function renderSetup() {
    $('#app').innerHTML = '<div class="login-wrap"><div class="login-card cn-card"><img class="logo" src="' + esc(LOGO) + '" alt="Logo"><h1>Buat akun admin</h1>' +
      '<p class="sub">Database baru terdeteksi. Buat password admin untuk menyiapkan semua sheet secara otomatis.</p>' +
      '<form id="suf" novalidate><label class="lb">Username</label><div class="field">' + ic('user') + '<input value="admin" disabled></div>' +
      '<label class="lb" for="suP">Password admin (minimal 6 karakter)</label><div class="field">' + ic('lock') + '<input id="suP" type="password" autocomplete="new-password"></div>' +
      '<label class="lb" for="suP2">Ulangi password</label><div class="field">' + ic('lock') + '<input id="suP2" type="password" autocomplete="new-password"></div>' +
      '<div class="err hidden" id="suErr"></div><button class="btn btn-grad btn-block" id="suOk" type="submit">Siapkan database ' + ic('arrow') + '</button></form>' +
      '<div class="login-sep"></div><button class="link-green" id="suBack" type="button" style="color:var(--muted)">' + ic('file') + ' Ganti database</button></div></div>';
    $('#suBack').onclick = changeDb;
    $('#suf').onsubmit = async function (e) {
      e.preventDefault(); var p1 = $('#suP').value, p2 = $('#suP2').value, b = $('#suOk');
      if (p1.length < 6) return showErr('suErr', 'Password minimal 6 karakter.');
      if (p1 !== p2) return showErr('suErr', 'Kedua password tidak sama.');
      busy(b, true, 'Menyiapkan database… (±30 detik)');
      try { await api('setup.init', { password: p1 }); state.loginMsg = ''; toast('Database siap. Silakan login dengan username admin.'); renderLogin(); var u = $('#lu'); if (u) u.value = 'admin'; }
      catch (er) { busy(b, false); showErr('suErr', er.message); }
    };
  }
  function changeDb() {
    if (LOCK) return;
    if (!confirm('Ganti database? Anda akan keluar dan perlu login lagi di database yang baru.')) return;
    state.token = ''; state.user = null; store.del('mv_token'); store.del('mv_user'); store.del('mv_brand'); dropCache();
    closeModal(); closeMenu(); renderConnect();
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
      '<h4 class="dh">Evaluasi nyeri</h4>' + (hasVas(r.vasSbl) || hasVas(r.vasSdh) ? '<dl class="kv"><dt>Sebelum</dt><dd>' + vasBadge(r.vasSbl) + '</dd><dt>Sesudah</dt><dd>' + vasBadge(r.vasSdh) + '</dd></dl>' : '<p class="hint">Tidak diisi.</p>') +
      '<h4 class="dh">Body chart</h4>' + (r.body && r.body.length ? '<div class="bc-view">' + bodySvg(r.body) + bodyLegend(r.body) + '</div>' : '<p class="hint">Tidak diisi.</p>') +
      sec('Persetujuan tindakan', [['Status', r.setuju ? 'Disetujui' : ''], ['Penanda tangan', r.ttdNama ? r.ttdNama + (r.ttdHub ? ' (' + r.ttdHub + ')' : '') : ''], ['Waktu', r.ttdWaktu ? fmtTgl(r.ttdWaktu) : '']]) +
      (r.ttd ? '<div id="dTtd" style="margin:4px 0 8px"><button class="btn btn-soft btn-sm" id="dTtdB">Lihat tanda tangan</button></div>' : '') +
      bahanDetail(r) +
      '<button class="btn btn-soft btn-block" id="dTw" style="margin:6px 0 4px">' + ic('cam') + ' Buat Twibbon Story</button>' +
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
    $('#dTw', w).onclick = function () { closeModal(); twibbonModal(r); };
    var tb2 = $('#dTtdB', w);
    if (tb2) tb2.onclick = async function () { busy(this, true, 'Memuat…'); try { var f = await api('rm.foto.get', { id: r.ttd }); $('#dTtd', w).innerHTML = '<img src="' + f.dataUrl + '" alt="Tanda tangan" class="sig-img">'; } catch (e) { busy(this, false); toast(e.message, true); } };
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
      '<button class="btn btn-soft btn-sm" data-today>Hari ini</button><button class="btn btn-gray btn-sm" id="jtpl">Template pesan</button>' + (state.user.role === 'admin' ? '<button class="btn btn-gray btn-sm" id="jkal">Kalender HP</button>' : '') + '<button class="btn btn-grad" id="jadd">' + ic('plus') + ' Tambah Jadwal</button></div>' +
      '<div class="card cal" id="cal"><div class="empty">Memuat jadwal…</div></div><div id="jday"></div></div>';
    var root = $('#jroot');
    root.addEventListener('click', function (e) {
      var mv = e.target.closest('[data-mv]'), td = e.target.closest('[data-today]'), d = e.target.closest('[data-d]'), a = e.target.closest('[data-ja]');
      if (mv) { var p = state.jm.split('-'), dt = new Date(+p[0], +p[1] - 1 + +mv.dataset.mv, 1); state.jm = dt.getFullYear() + '-' + ('0' + (dt.getMonth() + 1)).slice(-2); renderJadwal(); }
      else if (td) { state.jd = nowLocal().slice(0, 10); state.jm = state.jd.slice(0, 7); renderJadwal(); }
      else if (d) { state.jd = d.dataset.d; renderJadwal(); }
      else if (a) {
        var r = state.records.filter(function (x) { return x.id === a.dataset.id; })[0]; if (!r) return;
        if (a.dataset.ja === 'ingat') reminderModal(r); else if (a.dataset.ja === 'bayar') payForm({ rmd: r }); else if (a.dataset.ja === 'paket') usePaketModal(r); else if (a.dataset.ja === 'detail') recDetail(r); else if (a.dataset.ja === 'kal') kalenderVisit(r);
      }
    });
    $('#jtpl').onclick = function () { tplModal(); };
    if ($('#jkal')) $('#jkal').onclick = kalenderModal;
    $('#jadd').onclick = function () { state.page = 'rekam'; store.set('mv_page', 'rekam'); loadPage(); setTimeout(function () { var b = $('#radd'); if (b) b.click(); }, 50); };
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
    var addr = []; L2.forEach(function (r) { var a = (findPatient(r.rm) || {}).alamat; if (a && (r.status || 'terjadwal') === 'terjadwal' && addr.indexOf(a) < 0) addr.push(a); });
    $('#jday').innerHTML = '<div class="jhead"><h3 class="sec">' + esc(fmtHari(state.jd)) + '</h3>' + (addr.length ? '<a class="btn btn-grad btn-sm" target="_blank" rel="noopener" href="' + esc(routeLink(addr)) + '">' + ic('pin') + ' Rute ' + (addr.length > 1 ? addr.length + ' visit' : 'visit') + '</a>' : '') + '</div>' + (L2.length ? L2.map(function (r) {
      var st = r.status || 'terjadwal', pk = activePaket(r.rm).length && st === 'terjadwal';
      return '<div class="card jitem" data-id="' + esc(r.id) + '"><div class="jt"><b>' + esc(timeOf(r.tanggal) || '--:--') + '</b>' + stChip(st) + '</div>' +
        '<div class="jb" data-ja="detail" data-id="' + esc(r.id) + '"><b>' + esc(patName(r.rm)) + '</b><span class="mut">' + esc(r.rm) + ' • ' + esc(r.kasus || 'Tanpa kasus') + '</span><span class="mut">' + esc(layNames(r) || 'Layanan belum dipilih') + '</span>' + ((findPatient(r.rm) || {}).alamat ? '<span class="jk" data-jk="' + esc(findPatient(r.rm).alamat) + '"></span>' : '') + '</div>' +
        '<div class="ja"><button class="btn btn-soft btn-sm" data-ja="ingat" data-id="' + esc(r.id) + '">' + ic('phone') + ' Pengingat</button>' +
        ((findPatient(r.rm) || {}).alamat ? '<a class="btn btn-gray btn-sm" target="_blank" rel="noopener" href="' + esc(mapsLink(findPatient(r.rm).alamat)) + '">' + ic('pin') + ' Rute</a>' : '') +
        (st === 'terjadwal' ? '<button class="btn btn-grad btn-sm" data-ja="bayar" data-id="' + esc(r.id) + '">' + ic('card') + ' Bayar</button>' : '') +
        (st === 'terjadwal' ? '<button class="btn btn-gray btn-sm" data-ja="kal" data-id="' + esc(r.id) + '">Kalender</button>' : '') +
        (pk ? '<button class="btn btn-gray btn-sm" data-ja="paket" data-id="' + esc(r.id) + '">' + ic('pkg') + ' Pakai paket</button>' : '') + '</div></div>';
    }).join('') : '<div class="card empty">Tidak ada jadwal pada hari ini.</div>');
    jarakFill();
  }
  /* ---- Kalender HP: tautan langganan (.ics) + tombol tambah per visit ---- */
  function kalenderModal() {
    var w = openModal('Kalender HP (langganan jadwal)', '<p class="hint" style="margin:0 0 8px">Tautkan sekali di aplikasi Kalender HP/tablet, lalu pasien terjadwal muncul otomatis dan ikut berubah bila jadwal diubah. Tautan ini rahasia, jangan dibagikan. Isi event: nama pasien, jam, layanan (tanpa alamat).</p><div class="f-row"><label>Tautan langganan</label><input id="kalU" readonly value="Memuat…"></div>' +
      '<div class="m-actions"><button class="btn btn-gray" id="kalNew">Buat tautan baru</button><button class="btn btn-grad" id="kalCp">Salin tautan</button></div>' +
      '<p class="hint" style="margin-top:10px"><b>Di Kalender Huawei:</b> buka Kalender → menu (⋮ / ☰) → Pengaturan → Tambah akun/Langganan kalender (nama menu bisa berbeda) → tempel tautan. Pembaruan mengikuti jadwal sinkron Kalender (biasanya tiap beberapa jam).</p>' +
      '<h4 class="dh" style="margin-top:14px">Lewat Google Calendar</h4><p class="hint" style="margin:0 0 8px">Jadwal terjadwal ditulis otomatis ke Google Calendar akun pemilik Apps Script (diperbarui tiap 10 menit). Tambahkan akun Google yang sama di HP/tablet (Pengaturan → Akun → Google) dan aktifkan sinkron Kalender.</p><div class="m-actions"><button class="btn btn-soft" id="kalSync">Sinkronkan sekarang</button></div><p class="hint" id="kalSyncR" style="margin:6px 0 0"></p>');
    var set = function (k) { $('#kalU', w).value = String(CFG.apiUrl).replace(/[?#].*$/, '') + '?kal=' + k; };
    api('kal.info', {}).then(function (r) { set(r.key); }).catch(function (e) { $('#kalU', w).value = e.message; });
    $('#kalSync', w).onclick = async function () {
      busy(this, true, 'Menyinkronkan…');
      try { var r = await api('kal.sync', {}); $('#kalSyncR', w).textContent = 'Selesai: ' + r.dibuat + ' dibuat, ' + r.diubah + ' diubah, ' + r.dihapus + ' dihapus.'; }
      catch (e) { $('#kalSyncR', w).textContent = e.message + ' (pastikan T5_setupKalender sudah dijalankan sekali di Apps Script)'; }
      busy(this, false);
    };
    $('#kalCp', w).onclick = async function () { toast((await copyText($('#kalU', w).value)) ? 'Tautan disalin.' : 'Gagal menyalin. Tahan tautan lalu salin manual.', false); };
    $('#kalNew', w).onclick = async function () { if (!confirm('Buat tautan baru? Tautan lama berhenti bekerja dan kalender HP harus berlangganan ulang.')) return; try { var r = await api('kal.reset', {}); set(r.key); toast('Tautan baru dibuat.'); } catch (e) { toast(e.message, true); } };
  }
  function kalenderVisit(r) {
    var t = String(r.tanggal).replace(/[-:]/g, '').replace(/ /g, 'T').slice(0, 13), p = findPatient(r.rm) || {};
    var pad = function (s) { return s; }, endH = (+t.slice(9, 11) + 1), end = t.slice(0, 9) + ('0' + Math.min(endH, 23)).slice(-2) + t.slice(11, 13);
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z/, 'Z');
    var tx = function (s) { return String(s || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n'); };
    var ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Sentara Akupunktur//Visit//ID', 'BEGIN:VEVENT', 'UID:' + r.id + '@sentara', 'DTSTAMP:' + stamp,
      t.length >= 13 ? 'DTSTART:' + t + '00' : 'DTSTART;VALUE=DATE:' + t.slice(0, 8), t.length >= 13 ? 'DTEND:' + end + '00' : 'DTEND;VALUE=DATE:' + t.slice(0, 8),
      'SUMMARY:' + tx('Visit: ' + (p.nama || r.rm)), 'DESCRIPTION:' + tx((layNames(r) ? layNames(r) + '\n' : '') + 'No. RM ' + r.rm), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    var blob = new Blob([ics], { type: 'text/calendar' }), u = URL.createObjectURL(blob);
    if (IS_HUAWEI) { window.open(u, '_blank'); toast('Membuka file kalender. Pilih Kalender untuk menyimpan.', false); return; }
    var a = document.createElement('a'); a.href = u; a.download = 'visit-' + r.id + '.ics'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 2000); toast('File kalender dibuat. Buka untuk menambah ke Kalender.', false);
  }
  function reminderModal(r) {
    var p = findPatient(r.rm) || {}, lay = layNames(r);
    var txt = tplFill(tplGet(), r);
    var wl = waLink(p.wa);
    var w = openModal('Pengingat Jadwal', '<div class="f-row"><label>Teks pengingat (boleh diubah)</label><textarea id="remTxt" rows="7">' + esc(txt) + '</textarea></div>' +
      (wl ? '' : '<p class="hint">Pasien ini belum memiliki nomor WhatsApp. Isi di menu Data Pasien.</p>') +
      '<button class="btn btn-soft btn-sm" id="remTpl" style="margin-bottom:4px">Ubah template untuk semua pengingat</button>' +
      '<div class="m-actions"><button class="btn btn-gray" id="remCopy">Salin teks</button><button class="btn btn-grad" id="remWa"' + (wl ? '' : ' disabled') + '>' + ic('phone') + ' WhatsApp</button></div>');
    $('#remTpl', w).onclick = function () { closeModal(); tplModal(function () { reminderModal(r); }); };
    $('#remCopy', w).onclick = async function () { toast((await copyText($('#remTxt', w).value)) ? 'Teks pengingat disalin.' : 'Gagal menyalin. Tahan teks lalu salin manual.', false); };
    $('#remWa', w).onclick = function () { openWA(wl + '?text=' + encodeURIComponent($('#remTxt', w).value)); };
  }
  function usePaketModal(r) {
    var list = activePaket(r.rm);
    var w = openModal('Pakai Paket untuk Tindakan', '<p style="margin:0 0 10px">' + esc(patName(r.rm)) + ' • ' + fmtTgl(r.tanggal) + '</p><div class="f-row"><label>Pilih paket</label><select id="upk">' +
      list.map(function (p) { return '<option value="' + esc(p.id) + '"' + (p.id === r.paketId ? ' selected' : '') + '>' + esc(p.nama) + ' — sisa ' + (p.total - p.terpakai) + ' sesi (s.d. ' + fmtD(p.kedaluwarsa) + ')</option>'; }).join('') + '</select></div>' +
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
  /** Sisa tagihan untuk transaksi DP yang belum dilunasi (0 bila sudah lunas / bukan DP). */
  function dpSisa(p) {
    if (p.tipe === 'refund' || p.jenis !== 'dp') return 0;
    var same = (state.pay || []).filter(function (x) { return p.rmdId ? x.rmdId === p.rmdId : (x.rm === p.rm && !x.rmdId && x.tanggal >= p.tanggal); });
    if (!p.rmdId && same.some(function (x) { return x.id !== p.id && x.tipe !== 'refund' && x.jenis === 'lunas'; })) return 0;
    var tag = Math.max.apply(null, same.map(function (x) { return x.tagihan || 0; }).concat([p.tagihan || 0]));
    var paid = same.reduce(function (s, x) { return s + (x.tipe === 'refund' ? -x.jumlah : x.jumlah); }, 0);
    return Math.max(0, tag - paid);
  }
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
    var openDp = inM.filter(function (p) { return dpSisa(p) > 0; }).length;
    b.innerHTML = '<div class="card toolbar"><div class="search">' + ic('search') + '<input id="bq" type="search" placeholder="Cari pasien, RM, atau no. invoice..." autocomplete="off" value="' + esc(state.bq) + '"></div>' + monthBar('bm') +
      '<button class="btn btn-grad" id="bAdd">' + ic('plus') + ' Catat Pembayaran</button></div>' +
      stats([['Pemasukan', rp(masuk)], ['Refund', rp(ref), 'neg'], ['Pendapatan bersih', rp(masuk - ref), 'pos']]) +
      (openDp ? '<div class="card dp-warn">' + openDp + ' transaksi DP belum lunas (ditandai merah)</div>' : '') +
      '<div class="card plain" id="trxl">' + (rows.length ? rows.map(function (p) {
        var ref = p.tipe === 'refund', s = dpSisa(p);
        return '<div class="lrow trx' + (s > 0 ? ' dp-open' : '') + '" data-id="' + esc(p.id) + '"><div class="lm" data-a="inv"><b>' + esc(patName(p.rm)) + (s > 0 ? ' <span class="chip red">Belum lunas • sisa ' + rp(s) + '</span>' : '') + '</b><span class="mut">' + esc(p.inv) + ' • ' + fmtD(p.tanggal) + ' • ' + (ref ? 'Refund' : (p.jenis === 'dp' ? 'DP' : 'Lunas')) + ' • ' + (p.metode === 'transfer' ? 'Transfer' : 'Tunai') + '</span></div>' +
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
      var im = new Image(); im.onload = go; im.onerror = go; im.src = LOGO;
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
        g.fillStyle = '#fff'; g.font = 'bold 34px ' + F; g.fillText(BRAND_UP, 150, 72); g.font = '20px ' + F; g.fillText(CFG.tagline || '', 150, 104);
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
    var invVals = { inv: p.inv, klinik: BRAND, nama: pat.nama || p.rm, tanggal: fmtD(p.tanggal), tagihan: rp(p.tagihan), dibayar: rp(inv.paid), sisa: rp(inv.sisa), jumlah: rp(p.jumlah),
      status: p.tipe === 'refund' ? 'REFUND' : (inv.sisa > 0 ? 'BELUM LUNAS (sisa ' + rp(inv.sisa) + ')' : 'LUNAS') };
    var msg = invCaption(p.tipe === 'refund' ? INV_REF : invTplGet(), invVals);
    body.innerHTML = '<img class="invimg" src="' + inv.url + '" alt="Invoice ' + esc(p.inv) + '"><div class="inv-act"><button class="btn btn-soft" id="ivCopy">Salin gambar</button><button class="btn btn-grad" id="ivWa"' + (wl ? '' : ' disabled') + '>' + ic('phone') + ' Kirim WhatsApp</button><button class="btn btn-gray" id="ivDl">Simpan</button></div>' +
      (wl ? '' : '<p class="hint">Pasien belum memiliki nomor WhatsApp.</p>') +
      '<div class="f-row" style="margin-top:12px"><label>Caption pesan WhatsApp (bisa diedit sebelum dikirim)</label><textarea id="ivMsg" rows="7">' + esc(msg) + '</textarea></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-gray btn-sm" id="ivCp">Salin caption</button><button class="btn btn-gray btn-sm" id="ivReset">Kembalikan dari template</button>' + (p.tipe === 'refund' ? '' : '<button class="btn btn-gray btn-sm" id="ivTpl">Ubah template caption</button>') + '</div>' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Tutup</button></div>';
    var ta = $('#ivMsg', w);
    $('#ivCp', w).onclick = async function () { toast((await copyText(ta.value)) ? 'Caption disalin.' : 'Gagal menyalin. Tahan teks lalu salin manual.', false); };
    $('#ivReset', w).onclick = function () { ta.value = invCaption(p.tipe === 'refund' ? INV_REF : invTplGet(), invVals); };
    if ($('#ivTpl', w)) $('#ivTpl', w).onclick = function () { invTplModal(invVals, function () { invoiceModal(p); }); };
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
          busy(sb, false); toast('Tersimpan di Google Drive (folder Invoice Klinik). Membuka unduhan…');
          setTimeout(function () { var wn = window.open(r.dl, '_blank'); if (!wn) window.location.href = r.dl; }, 700);
        }).catch(function (er) { busy(sb, false); toast('Gagal menyimpan ke Drive: ' + er.message, true); huaweiViewer(inv.blob, inv.url, p.inv); });
        return;
      }
      var a = document.createElement('a'); a.href = inv.url; a.download = p.inv + '.png'; document.body.appendChild(a); a.click(); a.remove(); toast('Gambar ' + p.inv + '.png disimpan.');
    };
    $('#ivWa', w).onclick = function () {
      msg = ta.value;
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

  var CACHE_KEYS = ['patients', 'records', 'paket', 'pay', 'exp', 'kritik', 'layanan', 'kasus', 'stok', 'terapis', 'komisi', 'booking'];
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
    /* komisi terapis bulan ini dihitung sebagai pengeluaran */
    var kb = komisiCalc(ym); R.komisi = 0; R.komisiDet = [];
    (state.komisi || []).forEach(function (u) { var g = kb[u.username]; if (!g) return; var kom = u.tipe === 'rp' ? u.nilai * g.visit : Math.round(g.pend * u.nilai / 100); if (kom > 0) { R.komisi += kom; R.komisiDet.push([u.nama, kom]); } });
    if (R.komisi) { R.keluar += R.komisi; R.kat['Komisi terapis'] = (R.kat['Komisi terapis'] || 0) + R.komisi; }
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
    Promise.all([ensure('patients', 'patients.list'), ensure('records', 'rm.list'), ensure('pay', 'pay.list'), ensure('exp', 'exp.list'), ensure('paket', 'paket.list'), ensureSoft('komisi', 'komisi.list')]).then(function () { if (state.page === 'laporan' && $('#reportArea')) renderLaporan(); })
      .catch(function (e) { if (state.page === 'laporan' && $('#reportArea')) loadErr($('#reportArea'), e.message, pageLaporan); });
    $('#rpm').onchange = function () { if (this.value) { state.rpm = this.value; if (state.records) renderLaporan(); } };
    $('#rpP').onclick = function () { if (!state.pay) return; document.body.classList.add('printing'); setTimeout(function () { window.print(); setTimeout(function () { document.body.classList.remove('printing'); }, 400); }, 50); };
    $('#rpX').onclick = function () { if (state.pay) exportXlsx(reportData(state.rpm)); };
  }
  function renderLaporan() {
    var a = $('#reportArea'); if (!a || !state.pay) return;
    var R = reportData(state.rpm), p = state.rpm.split('-'), judul = BLN[+p[1] - 1] + ' ' + p[0];
    var tbl = function (rows, empty) { return rows.length ? '<table class="tbl">' + rows.map(function (r) { return '<tr><td>' + esc(r[0]) + '</td><td style="text-align:right"><b>' + esc(r[1]) + '</b></td></tr>'; }).join('') + '</table>' : '<p class="hint">' + empty + '</p>'; };
    a.innerHTML = '<div class="card rep"><div class="rep-h"><img src="' + esc(LOGO) + '" alt=""><div><b>' + esc(BRAND_UP) + '</b><span>Laporan Bulanan • ' + esc(judul) + '</span></div></div>' +
      stats([['Pendapatan bersih', rp(R.bersih), 'pos'], ['Pengeluaran', rp(R.keluar), 'neg'], ['Laba / rugi', rp(R.laba), R.laba < 0 ? 'neg' : 'pos']]) +
      '<h4 class="dh">Keuangan</h4>' + tbl([['Pemasukan tunai', rp(R.tunai)], ['Pemasukan transfer', rp(R.transfer)], ['Refund', '− ' + rp(R.refund)], ['Pendapatan bersih', rp(R.bersih)], ['Pengeluaran (termasuk komisi terapis)', '− ' + rp(R.keluar)], ['Laba / rugi', rp(R.laba)]], '') +
      (R.komisiDet.length ? '<h4 class="dh">Komisi terapis (masuk pengeluaran)</h4>' + tbl(R.komisiDet.map(function (x) { return [x[0], rp(x[1])]; }).concat([['Total komisi', rp(R.komisi)]]), '') : '') +
      '<h4 class="dh">Kunjungan & pasien</h4>' + tbl([['Total tindakan', R.recs.length], ['Selesai', R.selesai], ['Masih terjadwal', R.jadwal], ['Pasien yang berkunjung', R.pasienUnik], ['Pasien baru terdaftar', R.baru], ['Paket aktif saat ini', R.paketAktif]], '') +
      '<h4 class="dh">Layanan terbanyak</h4>' + tbl(topList(R.lay).map(function (x) { return [x[0], x[1] + 'x']; }), 'Belum ada data.') +
      '<h4 class="dh">Kasus terbanyak</h4>' + tbl(topList(R.kasus).map(function (x) { return [x[0], x[1] + 'x']; }), 'Belum ada data.') +
      '<h4 class="dh">Pengeluaran per kategori</h4>' + tbl(topList(R.kat, 12).map(function (x) { return [x[0], rp(x[1])]; }), 'Belum ada pengeluaran.') +
      '<h4 class="dh">Pendapatan bersih per hari</h4>' + tbl(Object.keys(R.hari).sort().map(function (d) { return [fmtD(d), rp(R.hari[d])]; }), 'Belum ada transaksi.') +
      '<p class="hint" style="margin-top:14px">Dicetak ' + esc(fmtTgl(nowLocal())) + '</p></div>';
  }
  function exportXlsx(R) {
    var sum = [['Laporan Bulanan ' + BRAND, R.ym], ['', ''], ['Pemasukan tunai', R.tunai], ['Pemasukan transfer', R.transfer], ['Refund', R.refund], ['Pendapatan bersih', R.bersih], ['Pengeluaran (termasuk komisi terapis)', R.keluar], ['  - Komisi terapis', R.komisi], ['Laba / rugi', R.laba], ['', ''],
      ['Total tindakan', R.recs.length], ['Selesai', R.selesai], ['Masih terjadwal', R.jadwal], ['Pasien berkunjung', R.pasienUnik], ['Pasien baru', R.baru], ['Paket aktif', R.paketAktif], ['', ''], ['Layanan terbanyak', 'Jumlah']].concat(topList(R.lay, 20)).concat([['', ''], ['Kasus terbanyak', 'Jumlah']]).concat(topList(R.kasus, 20));
    var trx = [['Tanggal', 'Invoice', 'No. RM', 'Pasien', 'Jenis', 'Metode', 'Tagihan', 'Diskon', 'Jumlah', 'Catatan']].concat(R.pays.slice().sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; }).map(function (p) {
      return [p.tanggal.replace('T', ' '), p.inv, p.rm, patName(p.rm), p.tipe === 'refund' ? 'Refund' : p.jenis === 'dp' ? 'DP' : 'Lunas', p.metode === 'transfer' ? 'Transfer' : 'Tunai', p.tagihan, p.diskon, p.tipe === 'refund' ? -p.jumlah : p.jumlah, p.catatan || ''];
    }));
    var ex = [['Tanggal', 'Kategori', 'Keterangan', 'Metode', 'Jumlah']].concat(R.exps.slice().sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; }).map(function (e) { return [e.tanggal, e.kategori, e.ket, e.metode === 'transfer' ? 'Transfer' : 'Tunai', e.jumlah]; })).concat(R.komisiDet.map(function (k) { return [R.ym, 'Komisi terapis', k[0], '-', k[1]]; }));
    var kj = [['Tanggal', 'No. RM', 'Pasien', 'Kasus', 'Layanan', 'Status']].concat(R.recs.slice().sort(function (a, b) { return a.tanggal < b.tanggal ? -1 : 1; }).map(function (r) { return [r.tanggal.replace('T', ' '), r.rm, patName(r.rm), r.kasus || '', layNames(r), (STATUS[r.status || 'terjadwal'] || STATUS.terjadwal)[0]]; }));
    download(xlsx([{ name: 'Ringkasan', rows: sum, widths: [34, 20], boldRows: [0, 16, 17 + topList(R.lay, 20).length + 1] }, { name: 'Transaksi', rows: trx, boldRows: [0] }, { name: 'Pengeluaran', rows: ex, boldRows: [0] }, { name: 'Kunjungan', rows: kj, boldRows: [0], widths: [18, 14, 24, 28, 34, 12] }]), 'Laporan-' + BRAND.replace(/[^A-Za-z0-9]+/g, '-') + '-' + R.ym + '.xlsx');
    toast('File Excel diunduh.');
  }

  /* ---- BACKUP & PEMULIHAN ---- */
  function pageBackup() {
    var v = $('#view');
    v.innerHTML = '<div id="bkroot"><div class="card plain" style="padding:16px"><b>Backup data</b><p class="hint" style="margin:6px 0 12px">Salinan seluruh Google Sheet disimpan di folder "Backup" pada Google Drive Anda (14 salinan terbaru dipertahankan). Backup otomatis harian aktif setelah fungsi <b>T4_setupBackup</b> dijalankan sekali di Apps Script.</p><button class="btn btn-grad btn-block" id="bkMake">' + ic('lock') + ' Buat Backup Sekarang</button></div>' +
      '<h3 class="sec">Riwayat backup</h3><div class="card plain" id="bkList"><div class="empty">Memuat…</div></div>' +
      '<h3 class="sec">Data terhapus</h3><p class="hint" style="margin:0 0 8px">Data yang dihapus tidak hilang dari Sheet dan bisa dipulihkan di sini.</p><div class="card plain" id="trList"><div class="empty">Memuat…</div></div>' +
      '<h3 class="sec">Reset data</h3><div class="card plain" style="padding:16px"><p class="hint" style="margin:0 0 12px">Mengosongkan semua data pasien & transaksi, misalnya setelah selesai mencoba aplikasi. Backup dibuat otomatis sebelum reset.</p><button class="btn btn-red btn-block" id="rsBtn">' + ic('trash') + ' Reset Data</button></div></div>';
    $('#rsBtn').onclick = resetModal;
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
  function render() { if (isBooking()) renderBooking(); else if (!API) renderConnect(); else if (state.user) renderShell(); else renderLogin(); }
  window.addEventListener('hashchange', function () { if (isBooking()) renderBooking(); else if (!$('#drawer')) render(); });
  loadBrand();
  render();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
