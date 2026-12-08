/* Sentara Akupunktur - Frontend PWA (Tahap 1 + 2) */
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
    return j.data;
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
    kasus: ['Kasus', '12 kategori kasus: pengertian medis, TCM, sindrom & titik']
  };
  var SOON = [['calendar', 'Jadwal Terapi'], ['pkg', 'Layanan & Paket'], ['card', 'Pembayaran'], ['msg', 'Kritik & Saran']];

  function renderShell() {
    var nav = [['dashboard', 'home', 'Dashboard'], ['pasien', 'users', 'Data Pasien'], ['rekam', 'clip', 'Rekam Medis'], ['kasus', 'book', 'Kasus']].map(function (n) {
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

  function go(p) { state.page = p; store.set('sentara_page', p); loadPage(); }

  function loadPage() {
    if (!PAGES[state.page]) state.page = 'dashboard';
    $('#ttl').textContent = PAGES[state.page][0];
    $('#sub').textContent = PAGES[state.page][1];
    $('#btnForm').classList.toggle('hidden', state.page !== 'pasien');
    document.querySelectorAll('.nav[data-nav]').forEach(function (b) { b.classList.toggle('on', b.dataset.nav === state.page); });
    window.scrollTo(0, 0);
    if (state.page === 'pasien') pagePasien(); else if (state.page === 'rekam') pageRekam(); else if (state.page === 'kasus') pageKasus(); else pageDashboard();
  }

  /* ---------- menu titik tiga ---------- */
  function closeMenu() { var m = $('.menu'); if (m) m.remove(); }
  function toggleMenu(btn) {
    if ($('.menu')) { closeMenu(); return; }
    var admin = state.user.role === 'admin';
    var items = [
      ['form', 'star', 'Tampilan Form Pasien'],
      ['profil', 'user', 'Profil & Password']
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
      ({ form: feedbackForm, profil: profileForm, users: usersModal, loglogin: function () { logsModal('login'); }, logubah: function () { logsModal('ubah'); }, logout: doLogout })[b.dataset.m]();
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
      '<div class="tabs"><button class="on" data-t="Kunjungan">Riwayat Kunjungan</button><button data-t="Terapi">Riwayat Terapi</button><button data-t="Pembayaran">Riwayat Pembayaran</button></div>' +
      '<div class="empty" id="tabBody" style="padding:22px 8px"></div>' +
      '<div class="m-actions"><button class="btn btn-gray" data-close>Tutup</button><button class="btn btn-soft" id="dEdit">' + ic('pencil') + ' Edit</button></div>');
    var set = async function (t) {
      var tb = $('#tabBody', w); if (!tb) return;
      if (t === 'Pembayaran') { tb.textContent = 'Riwayat pembayaran akan tampil di sini setelah modul pembayaran tersedia.'; return; }
      tb.textContent = 'Memuat…';
      try {
        await ensure('records', 'rm.list');
        var rs = state.records.filter(function (r) { return r.rm === p.rm; }).sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : -1; });
        if (!$('#tabBody', w)) return;
        if (!rs.length) { tb.textContent = 'Belum ada rekam medis untuk pasien ini.'; return; }
        tb.style.textAlign = 'left';
        tb.innerHTML = '<div class="tbl-wrap"><table class="tbl"><tr>' + (t === 'Kunjungan' ? '<th>Tanggal</th><th>Kasus</th><th>Status</th>' : '<th>Tanggal</th><th>Layanan & alat</th><th>Titik</th>') + '</tr>' +
          rs.map(function (r) {
            return '<tr><td>' + fmtTgl(r.tanggal) + '</td>' + (t === 'Kunjungan' ? '<td>' + esc(r.kasus || '-') + '</td><td>' + esc((STATUS[r.status] || STATUS.terjadwal)[0]) + '</td>' :
              '<td>' + esc(layNames(r) || '-') + (r.alat && r.alat.length ? '<br><small>' + esc(r.alat.join(', ')) + '</small>' : '') + '</td><td>' + esc(r.titik || '-') + '</td>') + '</tr>';
          }).join('') + '</table></div>';
      } catch (e) { tb.textContent = e.message; }
    };
    set('Kunjungan');
    w.querySelector('.tabs').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      $('#tabBody', w).style.textAlign = ''; set(b.dataset.t);
    };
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
  var STATUS = { terjadwal: ['Terjadwal', 'amber'], berhasil: ['Berhasil', 'on'], selesai: ['Selesai', 'blue'] };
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
      '<select id="rst" aria-label="Filter status"><option value="all">Semua Status</option><option value="terjadwal">Terjadwal</option><option value="berhasil">Berhasil</option><option value="selesai">Selesai</option></select>' +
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
      det('9. Kesimpulan TCM', '<div class="helprow"><button type="button" class="btn btn-soft btn-sm" id="fillK">Isi sindrom & titik dari data kasus</button></div>' + fA('sindrom', 'Sindrom', r.sindrom) + fA('prinsip', 'Prinsip terapi', r.prinsip) + fA('titik', 'Titik', r.titik), true) +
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
      '<div style="margin-bottom:6px">' + stChip(r.status) + '</div>' +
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
  function pageKasus() {
    var v = $('#view');
    v.innerHTML = '<div class="card toolbar"><div class="search">' + ic('search') + '<input id="kq" type="search" placeholder="Cari kasus, sindrom, atau titik..." autocomplete="off" value="' + esc(state.kq) + '"></div><button class="btn btn-grad" id="kadd">' + ic('plus') + ' Tambah Kasus</button></div><div id="klist"><div class="card empty" style="margin-top:16px">Memuat kasus…</div></div>';
    $('#kq').oninput = function () { state.kq = this.value; renderKasus(); };
    $('#kadd').onclick = function () { kasusForm(); };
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
        (items.length ? items.map(function (k) { return '<div class="krow" data-id="' + esc(k.id) + '"><span>' + esc(k.nama) + '</span>' + ((k.sindrom || k.titik) ? '<em>terisi</em>' : '') + '</div>'; }).join('') : '<p class="hint">Belum ada kasus.</p>') + '</div></details>';
    });
    l.innerHTML = out || '<div class="card empty" style="margin-top:16px">Tidak ada kasus yang cocok.</div>';
    l.style.marginTop = '16px';
  }
  function kasusDetail(k) {
    var w = openModal(k.nama,
      '<p class="hint" style="margin:0 0 8px">' + (+k.kategori) + '. ' + esc(KAT[k.kategori - 1] || '') + '</p>' + (KAT_NOTE[k.kategori] ? '<p class="note">' + esc(KAT_NOTE[k.kategori]) + '</p>' : '') +
      kvs([['Pengertian medis', k.medis], ['TCM', k.tcm], ['Sindrom', k.sindrom], ['Titik', k.titik]]) +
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
      fT('nama', 'Nama kasus *', k.nama) + fA('medis', 'Pengertian medis', k.medis) + fA('tcm', 'Pengertian TCM', k.tcm) + fA('sindrom', 'Sindrom', k.sindrom) + fA('titik', 'Titik', k.titik) +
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

  /* ---------- start ---------- */
  function render() { if (state.user) renderShell(); else renderLogin(); }
  render();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
