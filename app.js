/* Sentara Akupunktur - Frontend PWA (Tahap 1) */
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
    pasien: ['Manajemen Data Pasien', 'Database identitas pasien, pencarian RM & riwayat lengkap']
  };
  var SOON = [['clip', 'Rekam Medis'], ['calendar', 'Jadwal Terapi'], ['pkg', 'Layanan & Paket'], ['card', 'Pembayaran'], ['book', 'Kasus'], ['msg', 'Kritik & Saran']];

  function renderShell() {
    var nav = [['dashboard', 'home', 'Dashboard'], ['pasien', 'users', 'Data Pasien']].map(function (n) {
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
    if (state.page === 'pasien') pagePasien(); else pageDashboard();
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
    var set = function (t) { $('#tabBody', w).textContent = 'Riwayat ' + t.toLowerCase() + ' akan tampil di sini setelah modul rekam medis dan pembayaran tersedia.'; };
    set('Kunjungan');
    w.querySelector('.tabs').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      this.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
      set(b.dataset.t);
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

  /* ---------- start ---------- */
  function render() { if (state.user) renderShell(); else renderLogin(); }
  render();

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
})();
