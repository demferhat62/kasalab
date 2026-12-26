/* ============================================================
   KASA//LAB — Sade, Adım Adım Sistem Kurucu
   ============================================================ */

const App = (() => {
  const KEY = 'kasalab_v2';
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = (p = 'id') => p + '-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const money = Engine.money;
  const hashPass = (pw) => { let h = 5381; const s = 'KASA//' + pw; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(16); };

  const defaults = () => ({
    hw: clone(DEFAULT_HARDWARE), games: clone(DEFAULT_GAMES), systems: clone(DEFAULT_PRESET_BUILDS),
    activeSystemId: 'sys-1440', users: [], currentUserId: null, oauthClientId: '',
    view: 'builder', step: 1, category: 'cpu', detailId: null, theme: 'light',
    resolution: '1080p', quality: 'high', rt: false,
    budget: 45000, targetFps: 60, focusGame: 'all', search: ''
  });

  function load() {
    try { const raw = localStorage.getItem(KEY); return raw ? { ...defaults(), ...JSON.parse(raw) } : defaults(); }
    catch { return defaults(); }
  }
  let state = load();
  let hwMap = Engine.mapById(state.hw);
  const refreshMap = () => { hwMap = Engine.mapById(state.hw); };
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { toast('Tarayıcı depolaması dolu', 'err'); } }
  const currentUser = () => state.users.find(u => u.id === state.currentUserId) || null;
  const activeSystem = () => state.systems.find(s => s.id === state.activeSystemId) || state.systems[0] || null;
  const opts = () => ({ resolution: state.resolution, quality: state.quality, rt: state.rt });
  const emptyImg = Art.hardware({ id: 'empty', category: 'case', color: '#3b82f6', model: 'Parça seçilmedi' });

  /* ---------- Bildirim & Modal ---------- */
  function toast(msg, type = 'ok') {
    const root = document.getElementById('toastRoot');
    const t = document.createElement('div');
    t.className = 'toast ' + (type === 'err' ? 'err' : '');
    t.innerHTML = `<span>${type === 'err' ? '⚠' : '✓'}</span><span>${esc(msg)}</span>`;
    root.appendChild(t);
    setTimeout(() => { t.style.opacity = '0'; t.style.transform = 'translateX(24px)'; t.style.transition = '.28s'; setTimeout(() => t.remove(), 300); }, 3000);
  }
  function modal(html, wide = false) {
    document.getElementById('modalRoot').innerHTML = `<div class="modal-backdrop" data-close-modal><div class="modal-box ${wide ? 'wide' : ''}" data-stop>${html}</div></div>`;
    document.body.style.overflow = 'hidden';
  }
  function closeModal() { document.getElementById('modalRoot').innerHTML = ''; document.body.style.overflow = ''; }

  /* ---------- Hesap / Google ---------- */
  function loginUser(u) { state.currentUserId = u.id; save(); closeModal(); renderAll(); toast(`Hoş geldin, ${u.name}`); }
  function googleUser(profile) {
    let u = state.users.find(x => x.email === profile.email);
    if (!u) { u = { id: uid('usr'), name: profile.name, email: profile.email, passwordHash: '', provider: 'google', createdAt: new Date().toISOString() }; state.users.push(u); }
    loginUser(u);
  }
  function initGoogleGIS() {
    if (!state.oauthClientId) return;
    if (window.google && google.accounts) {
      google.accounts.id.initialize({
        client_id: state.oauthClientId,
        callback: (resp) => {
          try {
            const p = JSON.parse(atob(resp.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            googleUser({ name: p.name || p.email.split('@')[0], email: p.email });
          } catch { toast('Google girişi doğrulanamadı', 'err'); }
        }
      });
      return;
    }
    const s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
    s.onload = initGoogleGIS; document.head.appendChild(s);
  }
  function openAuthModal(tab = 'login') {
    modal(`
      <button class="icon-btn modal-close" data-action="closeModal">✕</button>
      <h2>${tab === 'login' ? 'Giriş Yap' : 'Hesap Oluştur'}</h2>
      <p class="modal-sub">Kurduğun kasaları bu cihazda kendi hesabınla sakla.</p>
      <div class="auth-tabs">
        <button class="${tab === 'login' ? 'active' : ''}" data-action="authTab" data-tab="login">Giriş Yap</button>
        <button class="${tab === 'register' ? 'active' : ''}" data-action="authTab" data-tab="register">Hesap Oluştur</button>
      </div>
      ${tab === 'register' ? '<div class="form-field"><label>Ad Soyad</label><input class="input" id="authName" placeholder="Adın" /></div>' : ''}
      <div class="form-field"><label>E-posta</label><input class="input" id="authEmail" type="email" placeholder="ornek@eposta.com" /></div>
      <div class="form-field"><label>Şifre</label><input class="input" id="authPass" type="password" placeholder="En az 6 karakter" /></div>
      <button class="btn btn-primary btn-lg" style="width:100%" data-action="authSubmit" data-tab="${tab}">${tab === 'login' ? 'Giriş Yap' : 'Hesap Oluştur'}</button>
      <div class="divider">veya</div>
      <button class="google-btn" data-action="googleLogin"><span class="google-g">G</span> Google ile Giriş Yap</button>
      <p class="dim" style="font-size:10px;margin:14px 0 0;line-height:1.5">Gerçek Google OAuth için <button class="u-login" style="font-size:10px" data-action="googleSettings">Client ID ayarla</button> (Google Cloud → OAuth İstemci Kimliği).</p>
    `);
  }
  function openGoogleModal() {
    if (state.oauthClientId && window.google && google.accounts) { google.accounts.id.prompt(); return; }
    modal(`
      <button class="icon-btn modal-close" data-action="closeModal">✕</button>
      <button class="google-btn" style="margin-bottom:16px;pointer-events:none"><span class="google-g">G</span> Google ile Devam Et</button>
      <h2 style="font-size:16px">Google Hesabı Seç</h2>
      <p class="modal-sub">Client ID tanımlanmadığı için örnek hesaplarla demo girişi yapılır.</p>
      <div style="display:flex;flex-direction:column;gap:8px">
        <button class="btn btn-outline" style="justify-content:flex-start" data-action="googlePick" data-name="Deniz Yılmaz" data-email="deniz.yilmaz@gmail.com">👤 Deniz Yılmaz <span class="dim" style="margin-left:auto;font-size:10.5px">deniz.yilmaz@gmail.com</span></button>
        <button class="btn btn-outline" style="justify-content:flex-start" data-action="googlePick" data-name="Ece Demir" data-email="ece.demir@gmail.com">👤 Ece Demir <span class="dim" style="margin-left:auto;font-size:10.5px">ece.demir@gmail.com</span></button>
      </div>
      <div class="divider">Google OAuth anahtarı</div>
      <div style="display:flex;gap:7px"><input class="input" id="oauthInput" style="flex:1" placeholder="xxxx.apps.googleusercontent.com" value="${esc(state.oauthClientId)}" /><button class="btn btn-outline btn-sm" data-action="saveOauth">Kaydet</button></div>
    `);
  }
  function openAccountModal() {
    const u = currentUser();
    if (!u) return openAuthModal('login');
    modal(`
      <button class="icon-btn modal-close" data-action="closeModal">✕</button>
      <div class="avatar" style="width:46px;height:46px;font-size:18px;margin-bottom:12px">${esc(u.name.slice(0, 1).toUpperCase())}</div>
      <h2>${esc(u.name)}</h2>
      <p class="modal-sub">${esc(u.email)} • ${u.provider === 'google' ? 'Google ile giriş' : 'Yerel hesap'}</p>
      <div class="kpi" style="margin-bottom:16px"><b>${state.systems.length}</b><span>Kayıtlı Sistem</span></div>
      <button class="btn btn-outline" style="width:100%" data-action="closeModal">Kapat</button>
      <button class="btn btn-danger" style="width:100%;margin-top:8px" data-action="logout">Çıkış Yap</button>
    `);
  }

  /* ---------- Ortak parçalar ---------- */
  function caseStage(dark = false) {
    const sys = activeSystem();
    return `<div class="case-stage ${dark ? 'dark' : ''}">${Art.casePreviewSVG(sys ? sys.parts : {}, hwMap)}</div>`;
  }
  function compatHtml(parts) {
    const c = Engine.checkCompatibility(parts, hwMap);
    if (!c.issues.length) return '<div class="compat ok"><span>✓</span><span>Tüm parçalar uyumlu.</span></div>';
    return c.issues.map(i => `<div class="compat ${i.level === 'error' ? 'err' : 'warn'}"><span>${i.level === 'error' ? '✕' : '!'}</span><span>${esc(i.message)}</span></div>`).join('');
  }
  function fpsChart(parts) {
    const perf = Engine.computeAllFPS(parts, hwMap, state.games, opts());
    const max = Math.max(120, ...perf.list.map(x => x.fps));
    return `<div class="fps-chart stagger">
      ${perf.list.slice().sort((a, b) => a.fps - b.fps).map((x, i) => `<div class="fps-row" style="--i:${Math.min(i, 10)}">
        <span class="fname">${esc(x.game.title)}</span>
        <div class="track"><div class="fill ${x.rating.cls}" data-target="${Math.min(100, x.fps / max * 100)}"></div></div>
        <span class="fps-num rating-${x.rating.cls}">${x.fps} FPS</span>
      </div>`).join('')}
    </div>`;
  }
  function qualityControls() {
    return `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
      <div class="seg">${Object.entries(Engine.RESOLUTIONS).map(([k, r]) => `<button class="${state.resolution === k ? 'active' : ''}" data-action="setResolution" data-res="${k}">${k}</button>`).join('')}</div>
      <div class="seg">${['medium', 'high', 'ultra'].map(k => `<button class="${state.quality === k ? 'active' : ''}" data-action="setQuality" data-q="${k}">${Engine.QUALITIES[k].label}</button>`).join('')}</div>
    </div>`;
  }

  /* ---------- Tema ---------- */
  const THEMES = { light: 'Resmi Açık', dark: 'Gece Koyu', ocean: 'Mavi Kurumsal' };
  function applyTheme() {
    document.documentElement.dataset.theme = THEMES[state.theme] ? state.theme : 'light';
    document.querySelectorAll('.theme-btn').forEach(b => b.classList.toggle('active', b.dataset.theme === state.theme));
  }

  /* Kısa canlı FPS önizlemesi (parça seçerken sonuç anında görünsün) */
  function fpsPreviewHtml(parts) {
    const perf = Engine.computeAllFPS(parts, hwMap, state.games, opts());
    if (!perf.list.length) return `<div class="fps-mini-empty">FPS hesabı için <b>İşlemci + Ekran Kartı + Bellek</b> seç.</div>`;
    const top = perf.list.slice().sort((a, b) => b.fps - a.fps).slice(0, 4);
    return `<div class="fps-mini">
      <div class="fps-mini-head"><span>Tahmini Performans</span><b>${perf.avg} FPS<span> ort.</span></b></div>
      <div class="track" style="margin:6px 0 9px"><div class="fill ${perf.avg >= 120 ? 'great' : perf.avg >= 60 ? 'good' : perf.avg >= 30 ? 'mid' : 'bad'}" data-target="${Math.min(100, perf.avg)}"></div></div>
      ${top.map(x => `<div class="fps-mini-row"><span>${esc(x.game.title)}</span><b class="rating-${x.rating.cls}">${x.fps} FPS</b></div>`).join('')}
      <div class="fps-mini-foot">${perf.list.filter(x => x.fps >= 60).length}/${state.games.length} oyun 60+ FPS</div>
    </div>`;
  }

  /* ---------- Render kabuk ---------- */
  function renderAll() { refreshMap(); applyTheme(); renderSidebar(); renderTopbar(); renderView(); }
  function renderSidebar() {
    const u = currentUser();
    document.getElementById('sidebarUser').innerHTML = u
      ? `<div class="avatar">${esc(u.name.slice(0, 1).toUpperCase())}</div><div class="u-info"><div class="u-name">${esc(u.name)}</div><div class="u-sub">${u.provider === 'google' ? 'Google ile bağlı' : 'Yerel hesap'}</div></div><button class="icon-btn" style="width:24px;height:24px;font-size:11px" data-action="logout" title="Çıkış">⏻</button>`
      : `<div class="avatar" style="background:var(--blue-soft);color:var(--blue)">👤</div><div class="u-info"><button class="u-login" data-action="openAuth">Giriş Yap / Kayıt Ol</button><div class="u-sub">Sistemlerini kaydet</div></div>`;
    document.querySelectorAll('.nav-item').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
    document.getElementById('systemsCount').textContent = state.systems.length;
    const list = document.getElementById('mySystemsList');
    list.innerHTML = state.systems.length ? state.systems.map(s => {
      const sy = Engine.getSystem(s.parts, hwMap);
      const perf = Engine.computeAllFPS(s.parts, hwMap, state.games, opts());
      return `<div class="sys-item ${state.view === 'systemDetail' && state.detailId === s.id ? 'active' : ''}" data-action="openSystem" data-id="${esc(s.id)}">
        <img class="sys-thumb" src="${sy.items.gpu ? Art.hardware(sy.items.gpu) : emptyImg}" alt="" />
        <div class="sys-info"><div class="sys-name">${esc(s.name)}</div><div class="sys-meta">${money(sy.price)} • ${Object.values(s.parts).filter(Boolean).length}/8</div></div>
        <span class="sys-fps">${perf.avg || '—'}</span>
      </div>`;
    }).join('') : '<div class="empty-sys">Henüz kayıtlı sistem yok.<br>＋ ile yeni oluştur.</div>';
  }
  function renderTopbar() {
    document.getElementById('topKicker').textContent = state.view === 'builder' ? `SİSTEM KUR • ADIM ${state.step}/3` : state.view === 'systemDetail' ? 'SİSTEMLERİM / DETAY' : 'KASA//LAB';
    document.getElementById('topTitle').textContent = state.view === 'builder' ? ['Bütçe & Hedef', 'Parça Seçimi', 'Performans'][state.step - 1] : state.view === 'games' ? 'Oyun Kütüphanesi' : 'Sistem Detayı';
    const stepper = document.getElementById('stepper');
    stepper.classList.toggle('hidden', state.view !== 'builder');
    stepper.querySelectorAll('.step').forEach(b => {
      const n = Number(b.dataset.step);
      b.classList.toggle('active', n === state.step);
      b.classList.toggle('done', n < state.step);
    });
    document.getElementById('topBudget').innerHTML = `Bütçe: <b>${money(state.budget)}</b>`;
    const u = currentUser();
    document.getElementById('authBtn').innerHTML = u ? `${esc(u.name.split(' ')[0])} ▾` : 'Giriş Yap';
  }
  function renderView() {
    const v = document.getElementById('view');
    if (state.view === 'games') v.innerHTML = viewGames();
    else if (state.view === 'systemDetail') v.innerHTML = viewSystemDetail();
    else if (state.step === 1) v.innerHTML = viewStep1();
    else if (state.step === 2) v.innerHTML = viewStep2();
    else v.innerHTML = viewStep3();
    requestAnimationFrame(() => document.querySelectorAll('.fill[data-target]').forEach(b => b.style.width = Math.min(100, Number(b.dataset.target)) + '%'));
  }

  /* ---------- Adım 1: Bütçe & Hedef ---------- */
  function viewStep1() {
    return `<div class="step-anim">
      <section class="hero">
        <div class="hero-copy">
          <span class="hero-tag">BÜTÇENE UYGUN OYUN BİLGİSAYARI</span>
          <h2>Parçaları sen seç, <em>FPS'i önceden gör.</em></h2>
          <p>3 kolay adımda kasanı kur: bütçeni belirle, uyumlu parçaları seç, 19 oyundaki performansını anında incele.</p>
          <div class="hero-actions">
            <button class="btn btn-primary btn-lg" data-action="autoBuild">⚡ Bütçeme Uygun Sistemi Kur</button>
            <button class="btn btn-outline btn-lg" style="color:#fff;border-color:rgba(255,255,255,.25);background:rgba(255,255,255,.06)" data-action="setStep" data-step="2">Kendim Seçerek Başla →</button>
          </div>
        </div>
        <div class="hero-visual">${caseStage(true)}</div>
      </section>

      <div class="step-head">
        <div class="step-kicker">ADIM 1 / 3</div>
        <h2>Bütçeni ve oyun hedefini belirle</h2>
        <p>Otomatik kurulum için tercihlerini ayarla ya da doğrudan parça seçmeye geç.</p>
      </div>

      <div class="step1-grid">
        <div class="card pad">
          <div class="field">
            <div class="field-title"><span>Bütçe</span><span class="budget-display" id="budgetDisplay">${money(state.budget)}</span></div>
            <input type="range" id="budgetRange" min="15000" max="150000" step="1000" value="${state.budget}" />
            <div class="quick-pills">
              ${[25000, 40000, 60000, 90000, 120000].map(v => `<button class="quick-pill ${state.budget === v ? 'on' : ''}" data-action="setBudget" data-v="${v}">${money(v)}</button>`).join('')}
            </div>
          </div>

          <div class="field">
            <div class="field-title"><span>Çözünürlük</span><small>Oyun monitorün</small></div>
            <div class="seg full">${Object.entries(Engine.RESOLUTIONS).map(([k, r]) => `<button class="${state.resolution === k ? 'active' : ''}" data-action="setResolution" data-res="${k}">${r.label}</button>`).join('')}</div>
          </div>

          <div class="field">
            <div class="field-title"><span>Görsel Kalite</span></div>
            <div class="seg full">${Object.entries(Engine.QUALITIES).map(([k, q]) => `<button class="${state.quality === k ? 'active' : ''}" data-action="setQuality" data-q="${k}">${q.label}</button>`).join('')}</div>
          </div>

          <div class="field">
            <div class="field-title"><span>Hedef FPS</span><small>Her seçili oyunda en az</small></div>
            <div class="quick-pills">${[30, 60, 100, 144, 240].map(v => `<button class="quick-pill ${state.targetFps === v ? 'on' : ''}" data-action="setTargetFps" data-v="${v}">${v}+ FPS</button>`).join('')}</div>
          </div>

          <div class="field">
            <div class="field-title"><span>Oyun Odağı</span><small>Otomatik kurulumda dikkate alınır</small></div>
            <select class="select-input" id="focusGame" style="width:100%">
              <option value="all" ${state.focusGame === 'all' ? 'selected' : ''}>Tüm oyunlar (${state.games.length} oyun)</option>
              ${state.games.map(g => `<option value="${esc(g.id)}" ${state.focusGame === g.id ? 'selected' : ''}>${esc(g.title)}</option>`).join('')}
            </select>
          </div>

          <div class="step-actions">
            <button class="btn btn-primary btn-lg" data-action="autoBuild">⚡ Bütçeme Uygun Sistemi Kur</button>
            <button class="btn btn-outline btn-lg" data-action="setStep" data-step="2">Kendim Seçeyim →</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="card pad">
            <h3 style="margin:0 0 12px;font-size:15px;font-weight:800">Nasıl çalışır?</h3>
            ${[
              ['01', 'Bütçeni ayarla', 'Hedef FPS ve çözünürlüğünü seç.'],
              ['02', 'Parçalarını seç', 'Uyumlu CPU, GPU, RAM ve kasa seçenekleri.'],
              ['03', 'FPS’i gör', '19 oyunun performansını ve darboğazı incele.']
            ].map(([n, t, d]) => `<div style="display:flex;gap:11px;margin-bottom:12px"><span class="chip chip-blue" style="height:24px">${n}</span><div><b style="font-size:12.5px">${t}</b><div class="muted" style="font-size:11px;margin-top:2px">${d}</div></div></div>`).join('')}
          </div>
          <div class="card pad">
            <div class="kpi" style="margin:0 0 10px"><b>${state.hw.length} parça</b><span>Seçilebilir donanım</span></div>
            <div class="kpi" style="margin:0"><b>${state.games.length} oyun</b><span>FPS hesaplama verisi</span></div>
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------- Adım 2: Parçalar ---------- */
  function viewStep2() {
    const sys = ensureSystem();
    const sy = Engine.getSystem(sys.parts, hwMap);
    const cat = CATEGORIES.find(c => c.id === state.category) || CATEGORIES[0];
    const q = state.search.trim().toLocaleLowerCase('tr-TR');
    const list = state.hw.filter(i => i.category === cat.id)
      .filter(i => !q || (i.brand + ' ' + i.model).toLocaleLowerCase('tr-TR').includes(q))
      .sort((a, b) => a.price - b.price);
    const pct = Math.min(100, Math.round(sy.price / Math.max(state.budget, 1) * 100));
    const selectedCount = CATEGORIES.filter(c => sy.items[c.id]).length;

    return `<div class="step-anim">
      <div class="step-head">
        <div class="step-kicker">ADIM 2 / 3</div>
        <h2>Parçalarını seç</h2>
        <p>Uyumlu parçaları kategori kategori seç; sağdaki kasa ve bütçe anlık güncellenir.</p>
      </div>

      <div class="cat-strip">
        ${CATEGORIES.map(c => `<button class="cat-tab ${cat.id === c.id ? 'active' : ''} ${sy.items[c.id] ? 'filled' : ''}" data-action="setCategory" data-cat="${c.id}">
          <span class="dot"></span><span>${c.name}</span>
        </button>`).join('')}
      </div>

      <div class="builder-grid">
        <div>
          <div class="part-tools">
            <input class="input" id="catSearch" placeholder="${esc(cat.name)} ara (marka veya model)..." value="${esc(state.search)}" />
            <span class="chip chip-blue">${list.length} seçenek</span>
          </div>
          <div class="part-list stagger">
            ${list.length ? list.map((item, idx) => {
              const chosen = sys.parts[item.category] === item.id;
              const bad = Engine.checkCompatibility({ ...sys.parts, [item.category]: item.id }, hwMap).errors.length > 0;
              const specs = [item.socket, item.ramType, item.type, item.gb && item.gb + 'GB', item.mhz && item.mhz + 'MHz', item.vram && item.vram + 'GB VRAM', item.score && 'Skor ' + item.score, item.wattage && item.wattage + 'W', item.capacity, item.cores, item.chipset, item.tdp && item.tdp + 'W'].filter(Boolean);
              return `<div class="part-row ${chosen ? 'chosen' : ''} ${bad ? 'incompat' : ''}" style="--i:${Math.min(idx, 8)}">
                <img src="${Art.hardware(item)}" alt="${esc(item.model)}" loading="lazy" />
                <div>
                  <div class="part-brand">${esc(item.brand)} ${item.year ? '• ' + item.year : ''}${item.tag ? ' • ' + esc(item.tag) : ''}</div>
                  <div class="part-name">${esc(item.model)}</div>
                  <div class="part-specs">${specs.slice(0, 4).map(s => `<span class="spec">${esc(s)}</span>`).join('')}</div>
                  ${bad ? '<div class="part-warn">⚠ Mevcut parçalarla uyuşmuyor</div>' : ''}
                </div>
                <div class="part-buy">
                  <div class="part-price">${item.price ? money(item.price) : 'Dahil'}</div>
                  <button class="btn ${chosen ? 'btn-outline' : 'btn-primary'} btn-sm" data-action="pickPart" data-cat="${item.category}" data-id="${esc(item.id)}">${chosen ? '✓ Seçili' : 'Seç'}</button>
                </div>
              </div>`;
            }).join('') : '<div class="card pad muted">Aramaya uygun parça bulunamadı.</div>'}
          </div>
        </div>

        <aside class="summary">
          <div class="card summary-card">
            <div class="summary-title"><h3>Canlı Sonuç</h3><span class="chip ${selectedCount === 8 ? 'chip-green' : 'chip-blue'}">${selectedCount}/8 parça</span></div>
            ${fpsPreviewHtml(sys.parts)}
            <div class="summary-title" style="margin-top:14px"><h3>Kasa Önizleme</h3></div>
            ${caseStage()}
            <div class="total-row"><span>Toplam Tutar</span><div class="total-price">${money(sy.price)}</div></div>
            <div class="progress"><div class="progress-fill ${sy.price > state.budget ? 'over' : ''}" style="width:${pct}%"></div></div>
            <div class="budget-note"><span>${sy.price <= state.budget ? money(state.budget - sy.price) + ' bütçe kaldı' : money(sy.price - state.budget) + ' aşım'}</span><span>${money(state.budget)}</span></div>
            <div class="mini-parts">
              ${CATEGORIES.map(c => {
                const it = sy.items[c.id];
                return `<div class="mini-part"><b>${c.short}</b><span>${it ? esc(it.model) : 'Seçilmedi'}</span><i>${it ? (it.price ? money(it.price) : 'Dahil') : '—'}</i></div>`;
              }).join('')}
            </div>
            <div class="compat-box">${compatHtml(sys.parts)}</div>
            <div style="display:flex;gap:8px;margin-top:14px">
              <button class="btn btn-ghost btn-sm" data-action="setStep" data-step="1">← Geri</button>
              <button class="btn btn-primary" style="flex:1" data-action="setStep" data-step="3">Performansı Gör →</button>
            </div>
          </div>
        </aside>
      </div>
    </div>`;
  }

  /* ---------- Adım 3: Performans ---------- */
  function viewStep3() {
    const sys = ensureSystem();
    const sy = Engine.getSystem(sys.parts, hwMap);
    const perf = Engine.computeAllFPS(sys.parts, hwMap, state.games, opts());
    return `<div class="step-anim">
      <div class="step-head">
        <div class="step-kicker">ADIM 3 / 3</div>
        <h2>Kasanın performansı</h2>
        <p>${Engine.RESOLUTIONS[state.resolution].label} • ${Engine.QUALITIES[state.quality].label}${state.rt ? ' + Ray Tracing' : ''} tahmini oyun performansı</p>
      </div>

      <div class="card pad" style="margin-bottom:18px">
        <div class="section-head" style="margin-bottom:12px">
          <div><h2>Oyun Başına FPS</h2><p>Sonuçlar en başta — aşağı kaydırman gerekmez</p></div>
          <div>${qualityControls()}</div>
        </div>
        <div class="result-kpis" style="margin:0 0 16px">
          <div class="kpi"><b>${perf.avg || '—'}</b><span>Ortalama FPS</span></div>
          <div class="kpi"><b>${perf.min || '—'}</b><span>En Düşük FPS</span></div>
          <div class="kpi"><b>${perf.list.filter(x => x.fps >= 60).length}/${state.games.length}</b><span>60+ FPS Oyun</span></div>
          <div class="kpi"><b>${money(sy.price)}</b><span>Toplam Maliyet</span></div>
        </div>
        ${fpsChart(sys.parts)}
        <div style="display:flex;gap:9px;flex-wrap:wrap;margin-top:20px;padding-top:16px;border-top:1px solid var(--line-soft)">
          <input class="input" id="sysNameInput" value="${esc(sys.name)}" maxlength="40" placeholder="Sistemine bir ad ver" style="font-size:14px;font-weight:700;flex:1;min-width:200px;max-width:340px" />
          <button class="btn btn-primary btn-lg" data-action="saveSystem">💾 Sistemi Kaydet</button>
          <button class="btn btn-outline btn-lg" data-action="setStep" data-step="2">← Parçaları Düzenle</button>
        </div>
      </div>

      <div class="step1-grid">
        <div class="card pad">
          <div class="section-head"><div><h2 style="font-size:16px">Bileşenler</h2></div></div>
          <table class="parts-table">
            ${CATEGORIES.map(c => {
              const it = sy.items[c.id];
              return `<tr><td>${c.name}</td><td>${it ? `<img src="${Art.hardware(it)}" alt="">${esc(it.brand)} ${esc(it.model)}` : '<span class="dim">Seçilmedi</span>'}</td></tr>`;
            }).join('')}
          </table>
          <div class="compat-box">${compatHtml(sys.parts)}</div>
        </div>
        <div class="card pad">${caseStage(true)}<p class="muted" style="text-align:center;font-size:11px;margin:10px 0 0">Seçtiğin parçalarla animasyonlu kasa önizlemesi</p></div>
      </div>
    </div>`;
  }

  /* ---------- Sistem Detayı (Sol panel) ---------- */
  function viewSystemDetail() {
    const sys = state.systems.find(s => s.id === state.detailId) || activeSystem();
    if (!sys) return '<div class="card pad">Sistem bulunamadı.</div>';
    state.activeSystemId = sys.id;
    const sy = Engine.getSystem(sys.parts, hwMap);
    const perf = Engine.computeAllFPS(sys.parts, hwMap, state.games, opts());
    return `<div class="step-anim">
      <div class="step-head">
        <div class="step-kicker">SİSTEMLERİM</div>
        <h2>${esc(sys.name)}</h2>
        <p>${money(sy.price)} • ${Engine.RESOLUTIONS[state.resolution].label} • ${Engine.QUALITIES[state.quality].label}</p>
      </div>
      <div class="card result-hero">
        ${caseStage(true)}
        <div>
          <div class="result-kpis">
            <div class="kpi"><b>${money(sy.price)}</b><span>Toplam Maliyet</span></div>
            <div class="kpi"><b>${perf.avg || '—'}</b><span>Ortalama FPS</span></div>
            <div class="kpi"><b>${perf.min || '—'}</b><span>En Düşük FPS</span></div>
          </div>
          <div style="margin-bottom:14px">${qualityControls()}</div>
          <div style="display:flex;gap:9px;flex-wrap:wrap">
            <button class="btn btn-primary" data-action="editSystem" data-id="${esc(sys.id)}">🛠 Kurucuda Düzenle</button>
            <button class="btn btn-outline" data-action="renameSystem" data-id="${esc(sys.id)}">Adını Değiştir</button>
            <button class="btn btn-outline" data-action="exportSystem" data-id="${esc(sys.id)}">JSON İndir</button>
            <button class="btn btn-danger" data-action="deleteSystem" data-id="${esc(sys.id)}">Sil</button>
          </div>
        </div>
      </div>
      <div class="step1-grid">
        <div class="card pad"><div class="section-head"><div><h2>Oyun Performansı</h2><p>Tüm oyunlarda tahmini FPS</p></div></div>${fpsChart(sys.parts)}</div>
        <div style="display:flex;flex-direction:column;gap:16px">
          <div class="card pad"><h2 style="font-size:16px;margin:0 0 10px">Bileşenler</h2>
            <table class="parts-table">${CATEGORIES.map(c => { const it = sy.items[c.id]; return `<tr><td>${c.name}</td><td>${it ? `<img src="${Art.hardware(it)}" alt="">${esc(it.brand)} ${esc(it.model)}` : '<span class="dim">Seçilmedi</span>'}</td></tr>`; }).join('')}</table>
          </div>
          <div class="card pad"><h2 style="font-size:16px;margin:0 0 10px">Uyumluluk & Güç</h2>
            <div class="compat-box"><div class="compat ok"><span>⚡</span><span>Önerilen PSU: ${Engine.requiredWattage(sy.items.cpu, sy.items.gpu)}W</span></div>${compatHtml(sys.parts)}</div>
          </div>
        </div>
      </div>
    </div>`;
  }

  /* ---------- Oyunlar ---------- */
  function viewGames() {
    const sys = activeSystem();
    const fpsMap = Object.fromEntries(Engine.computeAllFPS(sys ? sys.parts : {}, hwMap, state.games, opts()).list.map(x => [x.gameId, x.fps]));
    return `<div class="step-anim">
      <div class="section-head"><div><h2>Oyun Kütüphanesi</h2><p>${esc(sys ? sys.name : 'Aktif sistem')} ile ${Engine.RESOLUTIONS[state.resolution].label} tahmini FPS</p></div>
        <button class="btn btn-outline btn-sm" data-action="goBuilder">Sistem Kurucuya Dön</button></div>
      <div class="game-grid stagger">
        ${state.games.map((g, i) => `<div class="game-card" style="--i:${Math.min(i, 10)}" data-action="gameDetail" data-id="${esc(g.id)}">
          <div class="game-cover"><img src="${Art.game(g)}" alt="${esc(g.title)}" loading="lazy" />
            ${fpsMap[g.id] ? `<span class="game-badge">${fpsMap[g.id]} FPS</span>` : ''}
          </div>
          <div class="game-body"><h3 class="game-title">${esc(g.title)}</h3>
            <div class="game-meta"><span>${esc(g.genre)}</span><span>${g.year}</span><span>${g.vramNeed}GB VRAM</span></div>
          </div>
        </div>`).join('')}
      </div>
    </div>`;
  }

  function openGameDetail(id) {
    const g = state.games.find(x => x.id === id);
    if (!g) return;
    const sys = activeSystem();
    const rows = Object.keys(Engine.RESOLUTIONS).map(res => {
      const p = sys ? Engine.estimateFPS(sys.parts, hwMap, g, { ...opts(), resolution: res }) : null;
      return `<tr><td style="padding:9px 8px;border-bottom:1px solid var(--line-soft)">${Engine.RESOLUTIONS[res].label}</td>
        <td style="padding:9px 8px;border-bottom:1px solid var(--line-soft);font-weight:700;color:var(--blue)">${p ? p.fps + ' FPS' : '—'}</td>
        <td style="padding:9px 8px;border-bottom:1px solid var(--line-soft)">${p ? p.bottleneck + ' darboğaz' : '—'}</td></tr>`;
    }).join('');
    modal(`
      <button class="icon-btn modal-close" data-action="closeModal">✕</button>
      <img src="${Art.game(g)}" alt="${esc(g.title)}" style="width:100%;border-radius:10px;margin-bottom:14px" />
      <h2>${esc(g.title)}</h2>
      <p class="modal-sub">${esc(g.genre)} • ${g.year}${g.description ? ' • ' + esc(g.description) : ''}</p>
      <div class="game-meta" style="margin-bottom:16px"><span>Min: ${esc(g.minSpec)}</span><span>Önerilen: ${esc(g.recSpec)}</span></div>
      <h3 style="font-size:13px;margin:0 0 8px">${esc(sys ? sys.name : 'Aktif Sistem')} — Çözünürlük Karşılaştırması</h3>
      <table style="width:100%;font-size:12.5px"><tbody>${rows}</tbody></table>
    `, true);
  }

  /* ---------- İşlemler ---------- */
  function ensureSystem() {
    if (activeSystem()) return activeSystem();
    const s = { id: uid('sys'), name: 'Yeni Sistemim', createdAt: new Date().toISOString(), parts: {} };
    state.systems.unshift(s); state.activeSystemId = s.id; save(); return s;
  }
  function setView(view) { state.view = view; state.detailId = null; save(); renderAll(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function setStep(n) { state.view = 'builder'; state.step = Math.max(1, Math.min(3, n)); save(); renderAll(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  function download(name, content) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([content], { type: 'application/json' })); a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function autoBuild() {
    const gameIds = state.focusGame === 'all' ? [] : [state.focusGame];
    const r = Engine.optimizeBuy({
      budget: state.budget, resolution: state.resolution, quality: state.quality, rt: state.rt,
      mode: 'cheapest-target', targetFps: state.targetFps, gameIds, hwMap, hw: state.hw, games: state.games
    });
    if (!r.results.length) return toast('Bu bütçe ve hedefle uyumlu sistem bulunamadı; bütçeyi artır veya hedefi düşür', 'err');
    const best = r.results[0];
    const sys = ensureSystem();
    sys.parts = { ...best.parts };
    sys.name = `Otomatik Kasa (${money(best.price)})`;
    toast(r.achieved ? `${money(best.price)} ile hedef FPS yakalandı` : 'Bütçendeki en yüksek performanslı kasa kuruldu');
    setStep(3);
  }

  const actions = {
    closeModal,
    openAuth: () => openAuthModal('login'),
    authTab: (el) => openAuthModal(el.dataset.tab),
    googleLogin: () => openGoogleModal(),
    googleSettings: () => { closeModal(); openGoogleModal(); },
    googlePick: (el) => googleUser({ name: el.dataset.name, email: el.dataset.email }),
    saveOauth: () => {
      const v = document.getElementById('oauthInput').value.trim();
      state.oauthClientId = v; save(); initGoogleGIS();
      toast(v ? 'Google Client ID kaydedildi' : 'Client ID kaldırıldı'); closeModal();
    },
    authSubmit: (el) => {
      const email = document.getElementById('authEmail').value.trim().toLowerCase();
      const pass = document.getElementById('authPass').value;
      const nameEl = document.getElementById('authName');
      const name = nameEl ? nameEl.value.trim() : '';
      if (!email.includes('@')) return toast('Geçerli e-posta gir', 'err');
      if (pass.length < 6) return toast('Şifre en az 6 karakter', 'err');
      if (el.dataset.tab === 'register') {
        if (!name) return toast('Adını yaz', 'err');
        if (state.users.some(u => u.email === email)) return toast('Bu e-posta zaten kayıtlı', 'err');
        const u = { id: uid('usr'), name, email, passwordHash: hashPass(pass), provider: 'local', createdAt: new Date().toISOString() };
        state.users.push(u); loginUser(u);
      } else {
        const u = state.users.find(x => x.email === email && x.passwordHash === hashPass(pass));
        if (!u) return toast('E-posta veya şifre hatalı', 'err');
        loginUser(u);
      }
    },
    logout: () => { state.currentUserId = null; save(); renderAll(); toast('Çıkış yapıldı'); },
    setTheme: (el) => { state.theme = el.dataset.theme; save(); applyTheme(); toast(`${THEMES[state.theme]} tema seçildi`); },
    setStep: (el) => setStep(Number(el.dataset.step)),
    setBudget: (el) => { state.budget = Number(el.dataset.v); save(); renderView(); renderTopbar(); },
    setTargetFps: (el) => { state.targetFps = Number(el.dataset.v); save(); renderView(); },
    setResolution: (el) => { state.resolution = el.dataset.res; save(); renderAll(); },
    setQuality: (el) => { state.quality = el.dataset.q; save(); renderAll(); },
    setCategory: (el) => { state.category = el.dataset.cat; state.search = ''; save(); renderView(); },
    pickPart: (el) => {
      const sys = ensureSystem();
      const cat = el.dataset.cat, id = el.dataset.id;
      if (sys.parts[cat] === id) delete sys.parts[cat]; else sys.parts[cat] = id;
      save(); renderAll();
    },
    saveSystem: () => {
      const sys = ensureSystem();
      toast(`"${sys.name}" Sistemlerim'e kaydedildi`);
      save(); renderSidebar();
    },
    openSystem: (el) => { state.detailId = el.dataset.id; state.activeSystemId = el.dataset.id; state.view = 'systemDetail'; save(); renderAll(); window.scrollTo({ top: 0, behavior: 'smooth' }); },
    addSystem: () => {
      const s = { id: uid('sys'), name: 'Yeni Sistem ' + (state.systems.length + 1), createdAt: new Date().toISOString(), parts: {} };
      state.systems.unshift(s); state.activeSystemId = s.id; state.view = 'builder'; state.step = 1;
      save(); renderAll(); toast('Yeni sistem oluşturuldu');
    },
    goBuilder: () => setView('builder'),
    editSystem: (el) => { state.activeSystemId = el.dataset.id; setStep(2); },
    renameSystem: (el) => {
      const s = state.systems.find(x => x.id === el.dataset.id);
      if (!s) return;
      const n = prompt('Sistem adı:', s.name);
      if (n && n.trim()) { s.name = n.trim(); save(); renderAll(); }
    },
    deleteSystem: (el) => {
      if (!confirm('Bu sistem silinsin mi?')) return;
      state.systems = state.systems.filter(x => x.id !== el.dataset.id);
      state.activeSystemId = state.systems[0]?.id || null;
      state.view = 'builder'; state.detailId = null; save(); renderAll(); toast('Sistem silindi');
    },
    exportSystem: (el) => {
      const s = state.systems.find(x => x.id === el.dataset.id);
      if (s) download(s.name.replace(/[^a-z0-9ğüşöçı]/gi, '_') + '.json', JSON.stringify(s, null, 2));
    },
    gameDetail: (el) => openGameDetail(el.dataset.id),
    autoBuild
  };

  function bind() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-modal]') && !e.target.closest('[data-stop]')) { closeModal(); return; }
      const el = e.target.closest('[data-action]');
      if (el && actions[el.dataset.action]) { e.preventDefault(); actions[el.dataset.action](el); return; }
      const nav = e.target.closest('.nav-item[data-view]');
      if (nav) setView(nav.dataset.view);
      const st = e.target.closest('.step[data-step]');
      if (st) setStep(Number(st.dataset.step));
    });
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'budgetRange') { state.budget = Number(t.value); save(); renderView(); renderTopbar(); }
      if (t.id === 'focusGame') { state.focusGame = t.value; save(); }
      if (t.id === 'sysNameInput') { ensureSystem().name = t.value.trim() || 'İsimsiz Sistem'; save(); renderSidebar(); }
    });
    let timer;
    document.addEventListener('input', (e) => {
      if (e.target.id === 'catSearch') {
        state.search = e.target.value;
        const pos = e.target.selectionStart;
        clearTimeout(timer);
        timer = setTimeout(() => { renderView(); const inp = document.getElementById('catSearch'); if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); } }, 170);
      }
    });
    document.getElementById('menuToggle').addEventListener('click', () => document.getElementById('sidebar').classList.add('open'));
    document.getElementById('sidebarClose').addEventListener('click', () => document.getElementById('sidebar').classList.remove('open'));
    document.getElementById('authBtn').addEventListener('click', openAccountModal);
    document.getElementById('addSystemBtn').addEventListener('click', actions.addSystem);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
  }

  return { boot: () => { bind(); initGoogleGIS(); renderAll(); } };
})();
document.addEventListener('DOMContentLoaded', App.boot);
