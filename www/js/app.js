(function () {
  const THEME_KEY = 'appvault_warm_mode_v1';

  // Dropdown Options (with Custom... at end of each)
  const CRED_OPTIONS = [
    { label: 'URN', isSecret: false },
    { label: 'OTR ID', isSecret: false },
    { label: 'Enrollment ID', isSecret: false },
    { label: 'Registration No.', isSecret: false },
    { label: 'Application No.', isSecret: false },
    { label: 'Roll No.', isSecret: false },
    { label: 'Candidate ID', isSecret: false },
    { label: 'Username', isSecret: false },
    { label: 'Email', isSecret: false },
    { label: 'Registered Mobile', isSecret: false },
    { label: 'Password', isSecret: true },
    { label: 'Security PIN', isSecret: true },
    { label: 'Security Answer', isSecret: true },
    { label: '2FA / Recovery Code', isSecret: true },
    { label: 'Transaction / UTR ID', isSecret: false },
    { label: 'Fee Paid', isSecret: false },
    { label: 'Exam Center', isSecret: false }
  ];

  const DOC_OPTIONS = [
    'Application Form',
    'Admit Card / Hall Ticket',
    'Fee Receipt',
    'Scorecard / Result',
    'Response Sheet',
    'Matriculation (10th) Certificate',
    'Intermediate (12th) Certificate',
    'Degree / Provisional Certificate',
    'Marks Memo / Transcript',
    'Category / Caste / EWS Certificate',
    'ID Proof (Aadhaar / PAN)',
    'Passport Photo',
    'Signature Scan',
    'Resume / CV',
    'Offer / Call Letter',
    '2FA / Recovery Codes'
  ];

  const STAGE_OPTIONS = [
    'Paper 1',
    'Paper 2',
    'Prelims',
    'Mains',
    'Interview / Viva',
    'Skill / Physical Test',
    'Document Verification',
    'Online Assessment',
    'Technical Round',
    'HR Round'
  ];

  const KNOWN_SSO_PROVIDERS = [
    'DigiLocker',
    'Google',
    'Jan Parichay / MeriPehchaan',
    'LinkedIn',
    'GitHub',
    'Microsoft'
  ];

  const APP_STATUS_LABELS = {
    applied: 'Applied',
    upcoming: 'Active / Upcoming',
    completed: 'Completed',
    outcome: 'Result / Outcome',
    archived: 'Archived'
  };

  const STAGE_STATUS_LABELS = {
    upcoming: 'Upcoming',
    admit_card: 'Admit Card Out',
    completed: 'Completed',
    qualified: 'Qualified',
    not_qualified: 'Not Qualified'
  };

  const APP_CAT_LABELS = {
    exam: 'Exam',
    job: 'Job',
    admission: 'Admission',
    other: 'Other'
  };

  const LOGIN_CAT_LABELS = {
    govt: 'Govt / OTR',
    work: 'Work / Dev',
    finance: 'Finance',
    personal: 'Personal',
    other: 'Other'
  };

  const MDOC_CAT_LABELS = {
    education: 'Education',
    identity: 'Identity ID',
    category: 'Caste / EWS',
    photo_sign: 'Photo & Sign',
    career: 'Career',
    other: 'Other'
  };

  const ACCESS_METHOD_LABELS = {
    direct: 'Direct Credentials',
    sso: 'Third-Party / SSO',
    otp: 'OTP / Passwordless',
    linked: 'Linked Master Portal'
  };

  const ICONS = {
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3z"/></svg>',
    key: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12l9-9"/><path d="M16 7l2 2"/><path d="M19 4l2 2"/></svg>',
    layers: '<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    file: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><polyline points="14 3 14 8 19 8"/></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14l-4-3H6a2 2 0 0 1-2-2V5z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 6 15 12 9 18"/></svg>'
  };

  let db = { schemaVersion: 3, lastUpdated: '', applications: [], logins: [], masterDocs: [] };
  let activeTab = 'apps'; // 'apps' | 'logins' | 'docs'
  let activeFilters = { apps: 'all', logins: 'all', docs: 'all' };
  let searchQuery = '';

  let detailView = null; // { type: 'apps'|'logins'|'docs', id: string }
  let activeDocStageFilter = 'all';
  let revealedSecrets = new Set();

  let credModalContext = null; // { targetType: 'apps'|'logins', targetId: string }
  let docModalContext = null;  // { targetType: 'apps'|'logins', targetId: string }
  let pendingUpload = null;    // { mode: 'app'|'login'|'mdoc', targetId?, label, stageId?, replaceDocId?, mdocMeta? }
  let toastTimer = null;

  const $ = (id) => document.getElementById(id);

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function uid(prefix) {
    return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
  }

  function slugify(str) {
    return String(str || 'item')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 34) || 'item';
  }

  function fileSlug(str) {
    return String(str || 'document')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 42) || 'document';
  }

  function formatBytes(bytes) {
    if (!bytes) return '0 KB';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function formatDateShort(isoDate) {
    if (!isoDate) return '—';
    const parts = isoDate.split('-');
    if (parts.length !== 3) return isoDate;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const m = months[parseInt(parts[1], 10) - 1];
    return m ? `${parseInt(parts[2], 10)} ${m} ${parts[0]}` : isoDate;
  }

  function getCountdown(isoDate) {
    if (!isoDate) return null;
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const target = new Date(parts[0], parts[1] - 1, parts[2]);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((target - today) / 86400000);
    if (diffDays < 0) return null;
    if (diffDays === 0) return { label: 'Today', cls: 'badge-countdown-today', days: 0 };
    if (diffDays <= 7) return { label: `${diffDays}d left`, cls: 'badge-countdown-soon', days: diffDays };
    return { label: `${diffDays}d left`, cls: 'badge-countdown', days: diffDays };
  }

  function getAppEarliestCountdown(app) {
    if (app.status === 'completed' || app.status === 'outcome' || app.status === 'archived') return null;
    const candidates = [];
    (app.stages || []).forEach((s) => {
      if (s.status !== 'completed' && s.status !== 'qualified' && s.status !== 'not_qualified') {
        const cd = getCountdown(s.date);
        if (cd) candidates.push(cd);
      }
    });
    const genCd = getCountdown(app.dates?.nextEventDate);
    if (genCd) candidates.push(genCd);
    if (!candidates.length) return null;
    candidates.sort((a, b) => a.days - b.days);
    return candidates[0];
  }

  function generateStrongPassword(len = 14) {
    const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lower = 'abcdefghijkmnopqrstuvwxyz';
    const nums = '23456789';
    const syms = '@#$%&*!?';
    const all = upper + lower + nums + syms;
    const pick = (str) => {
      if (window.crypto && window.crypto.getRandomValues) {
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        return str[arr[0] % str.length];
      }
      return str[Math.floor(Math.random() * str.length)];
    };
    const chars = [pick(upper), pick(lower), pick(nums), pick(syms)];
    while (chars.length < len) chars.push(pick(all));
    for (let i = chars.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join('');
  }

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  // --- Migration & Normalization (supports v1, v2, v3) ---
  function normalizeApp(raw) {
    const app = { ...raw };
    const statusMap = { admit_card_out: 'upcoming', exam_done: 'completed', result_out: 'outcome' };
    if (statusMap[app.status]) app.status = statusMap[app.status];
    if (!APP_STATUS_LABELS[app.status]) app.status = 'applied';

    if (!app.access || typeof app.access !== 'object') {
      app.access = { method: 'direct', provider: '', linkedAccount: '', linkedLoginId: '' };
    } else {
      app.access.linkedLoginId = app.access.linkedLoginId || '';
    }

    if (!Array.isArray(app.credentials)) {
      const old = app.credentials || {};
      const migrated = [];
      if (old.username) migrated.push({ id: uid('c'), label: 'Username', value: old.username, isSecret: false });
      if (old.password) migrated.push({ id: uid('c'), label: 'Password', value: old.password, isSecret: true });
      if (old.registeredEmail) migrated.push({ id: uid('c'), label: 'Email', value: old.registeredEmail, isSecret: false });
      if (old.registeredPhone) migrated.push({ id: uid('c'), label: 'Registered Mobile', value: old.registeredPhone, isSecret: false });
      if (Array.isArray(app.customFields)) {
        app.customFields.forEach((cf) => {
          if (cf.label || cf.value) {
            migrated.push({ id: cf.id || uid('c'), label: cf.label || 'Credential', value: cf.value || '', isSecret: Boolean(cf.isSecret) });
          }
        });
      }
      app.credentials = migrated;
      delete app.customFields;
    }

    const d = app.dates || {};
    app.dates = {
      submitted: d.submitted || d.applied || '',
      nextEventLabel: d.nextEventLabel || (d.exam ? 'Exam Date' : d.result ? 'Result Date' : ''),
      nextEventDate: d.nextEventDate || d.exam || d.result || ''
    };

    app.stages = Array.isArray(app.stages) ? app.stages : [];
    app.documents = Array.isArray(app.documents) ? app.documents : [];
    app.linkedMasterDocIds = Array.isArray(app.linkedMasterDocIds) ? app.linkedMasterDocIds : [];
    return app;
  }

  function normalizeDb(loaded) {
    return {
      schemaVersion: 3,
      lastUpdated: loaded?.lastUpdated || new Date().toISOString(),
      applications: Array.isArray(loaded?.applications) ? loaded.applications.map(normalizeApp) : [],
      logins: Array.isArray(loaded?.logins) ? loaded.logins : [],
      masterDocs: Array.isArray(loaded?.masterDocs) ? loaded.masterDocs : []
    };
  }

  // --- Dropdown Builders (with Custom... Option) ---
  function buildSelectOptionsHtml(list, customLabel = 'Custom...') {
    return (
      list.map((item) => {
        const val = typeof item === 'string' ? item : item.label;
        return `<option value="${esc(val)}">${esc(val)}</option>`;
      }).join('') + `<option value="__custom__">${esc(customLabel)}</option>`
    );
  }

  function populateStaticDropdowns() {
    $('cm-select').innerHTML = buildSelectOptionsHtml(CRED_OPTIONS, 'Custom...');
    $('sm-select').innerHTML = buildSelectOptionsHtml(STAGE_OPTIONS, 'Custom...');
    $('dm-select').innerHTML = buildSelectOptionsHtml(DOC_OPTIONS, 'Custom...');
    $('mdm-select').innerHTML = buildSelectOptionsHtml(DOC_OPTIONS, 'Custom...');
  }

  function setDropdownWithCustom(selectEl, customWrapEl, customInputEl, value, knownList) {
    const knownValues = knownList.map((x) => (typeof x === 'string' ? x : x.label));
    if (!value) {
      selectEl.value = knownValues[0];
      customWrapEl.classList.add('hidden');
      customInputEl.value = '';
      return;
    }
    if (knownValues.includes(value)) {
      selectEl.value = value;
      customWrapEl.classList.add('hidden');
      customInputEl.value = '';
    } else {
      selectEl.value = '__custom__';
      customWrapEl.classList.remove('hidden');
      customInputEl.value = value;
    }
  }

  function readDropdownWithCustom(selectEl, customInputEl, fallback = 'Item') {
    if (selectEl.value === '__custom__') {
      return customInputEl.value.trim() || fallback;
    }
    return selectEl.value;
  }

  function isSecretCredName(name) {
    const match = CRED_OPTIONS.find((c) => c.label === name);
    return Boolean(match && match.isSecret);
  }

  // --- Theme ---
  function initTheme() {
    const isWarm = localStorage.getItem(THEME_KEY) === '1';
    document.body.classList.toggle('warm-mode', isWarm);
    const chk = $('chk-warm-mode');
    if (chk) chk.checked = isWarm;
  }

  function setWarmMode(enabled) {
    document.body.classList.toggle('warm-mode', Boolean(enabled));
    localStorage.setItem(THEME_KEY, enabled ? '1' : '0');
  }

  // --- Drawer ---
  function openDrawer() {
    $('drawer-backdrop').classList.remove('hidden');
    $('side-drawer').classList.add('open');
    $('side-drawer').setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    $('drawer-backdrop').classList.add('hidden');
    $('side-drawer').classList.remove('open');
    $('side-drawer').setAttribute('aria-hidden', 'true');
  }

  // --- Tabs & Overview Stats ---
  function updateTabCounts() {
    $('tab-count-apps').textContent = String(db.applications.length);
    $('tab-count-logins').textContent = String(db.logins.length);
    $('tab-count-docs').textContent = String(db.masterDocs.length);
  }

  function switchTab(tab) {
    activeTab = tab;
    searchQuery = '';
    $('search-input').value = '';
    detailView = null;
    revealedSecrets.clear();

    document.querySelectorAll('#main-tabs .tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    $('view-detail').classList.add('hidden');
    $('view-home').classList.remove('hidden');
    $('main-tabs').classList.remove('hidden');

    const addLabels = { apps: 'New App', logins: 'New Login', docs: 'Add Doc' };
    $('btn-primary-add-label').textContent = addLabels[tab] || 'New';

    renderHome();
  }

  // --- Home View Renderer (Minimalist Name-Only Cards) ---
  function renderHome() {
    updateTabCounts();

    const q = searchQuery.trim().toLowerCase();
    const filterKey = activeFilters[activeTab] || 'all';
    let filters = [];
    let items = [];

    if (activeTab === 'apps') {
      const totalAppDocs = db.applications.reduce((s, a) => s + (a.documents?.length || 0), 0);
      const upcomingCount = db.applications.filter((a) => Boolean(getAppEarliestCountdown(a))).length;

      $('stat-1-val').textContent = String(db.applications.length);
      $('stat-1-lbl').textContent = 'Applications';
      $('stat-2-val').textContent = String(totalAppDocs);
      $('stat-2-lbl').textContent = 'App Docs';
      $('stat-3-val').textContent = String(upcomingCount);
      $('stat-3-lbl').textContent = 'Upcoming';
      $('search-input').placeholder = 'Search exam, job, paper, roll no, URN, or note...';

      filters = [
        { key: 'all', label: 'All' },
        { key: 'applied', label: 'Applied' },
        { key: 'upcoming', label: 'Active / Upcoming' },
        { key: 'completed', label: 'Completed' },
        { key: 'outcome', label: 'Outcome' },
        { key: 'archived', label: 'Archived' }
      ].map((f) => ({
        ...f,
        count: f.key === 'all' ? db.applications.length : db.applications.filter((a) => a.status === f.key).length
      }));

      items = db.applications
        .filter((a) => filterKey === 'all' || a.status === filterKey)
        .filter((a) => {
          if (!q) return true;
          const credsTxt = (a.credentials || []).map((c) => `${c.label} ${c.isSecret ? '' : c.value}`).join(' ');
          const stagesTxt = (a.stages || []).map((s) => `${s.name} ${s.code} ${s.venue}`).join(' ');
          const docsTxt = (a.documents || []).map((d) => d.label).join(' ');
          return [a.title, a.category, a.access?.provider, a.notes, credsTxt, stagesTxt, docsTxt]
            .join(' ').toLowerCase().includes(q);
        })
        .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
        .map((a) => ({ id: a.id, title: a.title }));
    } else if (activeTab === 'logins') {
      const linkedLoginIds = new Set(db.applications.map((a) => a.access?.linkedLoginId).filter(Boolean));
      const ssoCount = db.logins.filter((l) => l.access?.method !== 'direct').length;

      $('stat-1-val').textContent = String(db.logins.length);
      $('stat-1-lbl').textContent = 'Saved Logins';
      $('stat-2-val').textContent = String(linkedLoginIds.size);
      $('stat-2-lbl').textContent = 'Linked to Exams';
      $('stat-3-val').textContent = String(ssoCount);
      $('stat-3-lbl').textContent = 'SSO / OTP';
      $('search-input').placeholder = 'Search website, DigiLocker, OTR, username, or note...';

      filters = [
        { key: 'all', label: 'All' },
        { key: 'govt', label: 'Govt / OTR' },
        { key: 'work', label: 'Work / Dev' },
        { key: 'finance', label: 'Finance' },
        { key: 'personal', label: 'Personal' },
        { key: 'other', label: 'Other' }
      ].map((f) => ({
        ...f,
        count: f.key === 'all' ? db.logins.length : db.logins.filter((l) => l.category === f.key).length
      }));

      items = db.logins
        .filter((l) => filterKey === 'all' || l.category === filterKey)
        .filter((l) => {
          if (!q) return true;
          const credsTxt = (l.credentials || []).map((c) => `${c.label} ${c.isSecret ? '' : c.value}`).join(' ');
          return [l.title, l.category, l.url, l.access?.provider, l.notes, credsTxt]
            .join(' ').toLowerCase().includes(q);
        })
        .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
        .map((l) => ({ id: l.id, title: l.title }));
    } else {
      const eduCount = db.masterDocs.filter((d) => d.category === 'education').length;
      const idCount = db.masterDocs.filter((d) => d.category === 'identity').length;

      $('stat-1-val').textContent = String(db.masterDocs.length);
      $('stat-1-lbl').textContent = 'Certificates';
      $('stat-2-val').textContent = String(eduCount);
      $('stat-2-lbl').textContent = 'Education';
      $('stat-3-val').textContent = String(idCount);
      $('stat-3-lbl').textContent = 'Identity IDs';
      $('search-input').placeholder = 'Search Matriculation, Degree, Aadhaar, cert number...';

      filters = [
        { key: 'all', label: 'All' },
        { key: 'education', label: 'Education' },
        { key: 'identity', label: 'Identity' },
        { key: 'category', label: 'Caste / EWS' },
        { key: 'photo_sign', label: 'Photo & Sign' },
        { key: 'career', label: 'Career' },
        { key: 'other', label: 'Other' }
      ].map((f) => ({
        ...f,
        count: f.key === 'all' ? db.masterDocs.length : db.masterDocs.filter((d) => d.category === f.key).length
      }));

      items = db.masterDocs
        .filter((d) => filterKey === 'all' || d.category === filterKey)
        .filter((d) => {
          if (!q) return true;
          return [d.label, d.category, d.docNumber, d.issuer, d.notes, d.storedName]
            .join(' ').toLowerCase().includes(q);
        })
        .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
        .map((d) => ({ id: d.id, title: d.label }));
    }

    $('filter-bar').innerHTML = filters
      .map((f) => `
        <button type="button" class="pill ${f.key === filterKey ? 'active' : ''}" data-filter="${esc(f.key)}">
          ${esc(f.label)} <span class="pill-count">${f.count}</span>
        </button>
      `)
      .join('');

    const listEl = $('items-list');
    const emptyEl = $('empty-state');

    if (items.length === 0) {
      listEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
      const isFiltering = Boolean(q || filterKey !== 'all');
      if (isFiltering) {
        $('empty-title').textContent = 'No matching records';
        $('empty-desc').textContent = 'Try clearing your search or switching back to the All filter.';
        $('btn-empty-new').classList.add('hidden');
      } else {
        const emptyCopy = {
          apps: ['No applications yet', 'Track exams (single or multi-paper like GATE EE & EC), jobs, credentials, and documents offline.', '+ Add First Application'],
          logins: ['No website logins yet', 'Save DigiLocker, UPSC OTR, GitHub, banking, and other website logins once—and link them to exams.', '+ Add First Login'],
          docs: ['No personal certificates yet', 'Store Matriculation, Intermediate, Degree certificates, ID proofs, photos, and signatures once and link them to any application.', '+ Add First Certificate']
        };
        const [title, desc, btnLbl] = emptyCopy[activeTab];
        $('empty-title').textContent = title;
        $('empty-desc').textContent = desc;
        $('btn-empty-new').textContent = btnLbl;
        $('btn-empty-new').classList.remove('hidden');
      }
      return;
    }

    emptyEl.classList.add('hidden');
    listEl.innerHTML = items
      .map((item) => `
        <article class="app-card" data-open-item="${esc(item.id)}">
          <h3 class="app-card-title">${esc(item.title)}</h3>
          <span class="card-chevron" aria-hidden="true">${ICONS.chevronRight}</span>
        </article>
      `)
      .join('');
  }

  function showHome() {
    detailView = null;
    revealedSecrets.clear();
    activeDocStageFilter = 'all';
    $('view-detail').classList.add('hidden');
    $('view-home').classList.remove('hidden');
    $('main-tabs').classList.remove('hidden');
    renderHome();
  }

  function openDetail(type, id, pushState = true) {
    activeTab = type;
    document.querySelectorAll('#main-tabs .tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === type);
    });
    const addLabels = { apps: 'New App', logins: 'New Login', docs: 'Add Doc' };
    $('btn-primary-add-label').textContent = addLabels[type] || 'New';

    detailView = { type, id };
    revealedSecrets.clear();
    activeDocStageFilter = 'all';

    $('view-home').classList.add('hidden');
    $('main-tabs').classList.add('hidden');
    $('view-detail').classList.remove('hidden');

    const backLabels = { apps: 'Applications', logins: 'Logins', docs: 'My Docs' };
    $('btn-back-label').textContent = backLabels[type] || 'Back';

    renderDetail();
    window.scrollTo(0, 0);
    if (pushState) {
      history.pushState({ view: 'detail', type, id }, '');
    }
  }

  function renderKvRow({ label, value, secretKey = null, isUrl = false, editCredId = null, delCredId = null }) {
    if (!value) return '';
    const isHidden = secretKey && !revealedSecrets.has(secretKey);
    const displayVal = isHidden ? '••••••••••' : esc(value);

    return `
      <div class="kv-row">
        <div class="kv-info">
          <div class="kv-label">${esc(label)}</div>
          <div class="kv-value">
            ${isUrl && !isHidden ? `<a href="${esc(value)}" target="_blank" rel="noopener">${displayVal}</a>` : displayVal}
          </div>
        </div>
        <div class="kv-actions">
          ${secretKey ? `<button type="button" class="btn btn-outline btn-sm" data-toggle-secret="${esc(secretKey)}">${isHidden ? 'Show' : 'Hide'}</button>` : ''}
          <button type="button" class="btn btn-outline btn-sm" data-copy="${esc(value)}">${ICONS.copy}<span>Copy</span></button>
          ${editCredId ? `<button type="button" class="btn btn-outline btn-sm" data-edit-cred="${esc(editCredId)}">Edit</button>` : ''}
          ${delCredId ? `<button type="button" class="btn btn-danger-outline btn-sm" data-del-cred="${esc(delCredId)}">Remove</button>` : ''}
        </div>
      </div>
    `;
  }

  function renderDetail() {
    if (!detailView) {
      showHome();
      return;
    }
    if (detailView.type === 'apps') renderAppDetail(detailView.id);
    else if (detailView.type === 'logins') renderLoginDetail(detailView.id);
    else renderMasterDocDetail(detailView.id);
  }

  // --- DETAIL VIEW 1: APPLICATION ---
  function renderAppDetail(appId) {
    const app = db.applications.find((a) => a.id === appId);
    if (!app) { showHome(); return; }

    const access = app.access || { method: 'direct', provider: '', linkedAccount: '', linkedLoginId: '' };
    const linkedLogin = access.linkedLoginId ? db.logins.find((l) => l.id === access.linkedLoginId) : null;
    const creds = app.credentials || [];
    const stages = app.stages || [];
    const docs = app.documents || [];
    const linkedMdocs = (app.linkedMasterDocIds || [])
      .map((mid) => db.masterDocs.find((m) => m.id === mid))
      .filter(Boolean);
    const dates = app.dates || {};
    const earliestCd = getAppEarliestCountdown(app);

    const statusOptions = Object.entries(APP_STATUS_LABELS)
      .map(([val, lbl]) => `<option value="${val}" ${app.status === val ? 'selected' : ''}>${lbl}</option>`)
      .join('');

    const accessRows = [
      renderKvRow({ label: 'Portal URL', value: app.portalUrl, isUrl: true }),
      access.method !== 'direct' && access.linkedAccount
        ? renderKvRow({ label: access.method === 'otp' ? 'OTP Contact' : 'Linked Account', value: access.linkedAccount })
        : ''
    ].filter(Boolean).join('');

    const credRows = creds.length
      ? creds.map((c) => renderKvRow({
          label: c.label,
          value: c.value,
          secretKey: c.isSecret ? c.id : null,
          editCredId: c.id,
          delCredId: c.id
        })).join('')
      : '<p class="hint-text" style="margin:0;">No credentials added yet. Tap + Add to store a URN, Enrollment ID, Password, or UTR ID.</p>';

    const stagesHtml = stages.length
      ? stages.map((st) => {
          const stCd = (st.status !== 'completed' && st.status !== 'qualified' && st.status !== 'not_qualified')
            ? getCountdown(st.date) : null;
          return `
            <div class="stage-card">
              <div class="stage-head">
                <div class="stage-name">${esc(st.name)}</div>
                <div class="badges">
                  <span class="badge badge-${esc(st.status)}">${esc(STAGE_STATUS_LABELS[st.status] || st.status)}</span>
                  ${stCd ? `<span class="badge ${stCd.cls}">${esc(stCd.label)}</span>` : ''}
                </div>
              </div>
              <div class="stage-grid">
                <div class="stage-meta-item"><strong>Date</strong>${esc(formatDateShort(st.date))}</div>
                <div class="stage-meta-item"><strong>Shift / Time</strong>${esc(st.shift || '—')}</div>
                <div class="stage-meta-item"><strong>Roll / Code</strong>${esc(st.code || '—')}</div>
                <div class="stage-meta-item"><strong>Center / Venue</strong>${esc(st.venue || '—')}</div>
              </div>
              ${st.notes ? `<div class="hint-text" style="margin:8px 0 0;">${esc(st.notes)}</div>` : ''}
              <div class="stage-actions">
                ${st.code ? `<button type="button" class="btn btn-outline btn-sm" data-copy="${esc(st.code)}">${ICONS.copy}<span>Copy Code</span></button>` : ''}
                <button type="button" class="btn btn-outline btn-sm" data-edit-stage="${esc(st.id)}">Edit</button>
                <button type="button" class="btn btn-danger-outline btn-sm" data-del-stage="${esc(st.id)}">Remove</button>
              </div>
            </div>
          `;
        }).join('')
      : '<p class="hint-text" style="margin:0;">Optional: Add multiple papers (e.g., GATE EE &amp; EC) or exam rounds (Prelims, Mains, Interview) with separate dates, shifts, and admit cards.</p>';

    // Filter direct uploaded documents by Paper/Stage when stages exist
    const filteredDocs = docs.filter((d) => {
      if (activeDocStageFilter === 'all') return true;
      if (activeDocStageFilter === 'general') return !d.stageId;
      return d.stageId === activeDocStageFilter;
    });

    const stageFilterHtml = stages.length
      ? `
        <div class="sub-filter-bar" id="doc-stage-filters">
          <button type="button" class="sub-pill ${activeDocStageFilter === 'all' ? 'active' : ''}" data-doc-stage="all">All (${docs.length})</button>
          <button type="button" class="sub-pill ${activeDocStageFilter === 'general' ? 'active' : ''}" data-doc-stage="general">General</button>
          ${stages.map((s) => `<button type="button" class="sub-pill ${activeDocStageFilter === s.id ? 'active' : ''}" data-doc-stage="${esc(s.id)}">${esc(s.name)}</button>`).join('')}
        </div>
      `
      : '';

    const directDocsHtml = filteredDocs.map((doc) => {
      const stageObj = doc.stageId ? stages.find((s) => s.id === doc.stageId) : null;
      return `
        <div class="doc-item">
          <div class="doc-item-top">
            <div class="doc-item-left">
              <span class="doc-badge-icon">${ICONS.file}</span>
              <div>
                <div class="doc-title">${esc(doc.label)}</div>
                <div class="doc-meta">${esc(doc.storedName)} • ${formatBytes(doc.sizeBytes)}</div>
              </div>
            </div>
            ${stageObj ? `<span class="badge badge-cat">${esc(stageObj.name)}</span>` : ''}
          </div>
          <div class="doc-actions">
            <button type="button" class="btn btn-primary btn-sm" data-doc-view="${esc(doc.id)}">${ICONS.eye}<span>View</span></button>
            <button type="button" class="btn btn-outline btn-sm" data-doc-share="${esc(doc.id)}">${ICONS.share}<span>Share</span></button>
            <button type="button" class="btn btn-outline btn-sm" data-doc-download="${esc(doc.id)}">${ICONS.download}<span>Download</span></button>
            <button type="button" class="btn btn-outline btn-sm" data-doc-edit="${esc(doc.id)}">Edit</button>
            <button type="button" class="btn btn-outline btn-sm" data-doc-replace="${esc(doc.id)}">Replace</button>
            <button type="button" class="btn btn-danger-outline btn-sm" data-doc-delete="${esc(doc.id)}">Remove</button>
          </div>
        </div>
      `;
    }).join('');

    const linkedMdocsHtml = (activeDocStageFilter === 'all' || activeDocStageFilter === 'general')
      ? linkedMdocs.map((m) => `
          <div class="doc-item doc-master-linked">
            <div class="doc-item-top">
              <div class="doc-item-left">
                <span class="doc-badge-icon">${ICONS.file}</span>
                <div>
                  <div class="doc-title">${esc(m.label)}</div>
                  <div class="doc-meta">From My Docs • ${esc(m.storedName)} • ${formatBytes(m.sizeBytes)}</div>
                </div>
              </div>
              <span class="badge badge-master">My Docs</span>
            </div>
            <div class="doc-actions">
              <button type="button" class="btn btn-primary btn-sm" data-mdoc-view="${esc(m.id)}">${ICONS.eye}<span>View</span></button>
              <button type="button" class="btn btn-outline btn-sm" data-mdoc-share="${esc(m.id)}">${ICONS.share}<span>Share</span></button>
              <button type="button" class="btn btn-outline btn-sm" data-mdoc-download="${esc(m.id)}">${ICONS.download}<span>Download</span></button>
              <button type="button" class="btn btn-outline btn-sm" data-jump-mdoc="${esc(m.id)}">Open Info</button>
              <button type="button" class="btn btn-danger-outline btn-sm" data-unlink-mdoc="${esc(m.id)}">Unlink</button>
            </div>
          </div>
        `).join('')
      : '';

    const combinedDocsHtml = (directDocsHtml || linkedMdocsHtml)
      ? directDocsHtml + linkedMdocsHtml
      : '<p class="hint-text" style="margin:0;">Upload application forms, admit cards, or link personal certificates (Matriculation, Degree, ID Proof) from My Docs.</p>';

    const genCd = getCountdown(dates.nextEventDate);

    $('detail-content').innerHTML = `
      <div class="section-card">
        <div class="detail-hero-top">
          <h2 class="detail-hero-title">${esc(app.title)}</h2>
          <div class="badges">
            <span class="badge badge-cat">${esc(APP_CAT_LABELS[app.category] || 'Other')}</span>
            ${earliestCd ? `<span class="badge ${earliestCd.cls}">${esc(earliestCd.label)}</span>` : ''}
          </div>
        </div>
        <div class="detail-hero-footer">
          <div class="mono-path" style="margin:0;">docs/apps/${esc(app.folderSlug)}/</div>
          <label class="inline-status-wrap">
            <span>Status</span>
            <select id="detail-status-select" class="inline-status-select">${statusOptions}</select>
          </label>
        </div>
      </div>

      <div class="section-card">
        <div class="section-head"><h3>${ICONS.shield}<span>Access &amp; Sign-In</span></h3></div>
        <div class="access-banner">
          <span class="access-method-tag">${esc(ACCESS_METHOD_LABELS[access.method] || 'Direct Credentials')}</span>
          ${access.method !== 'direct' && access.provider ? `<span class="access-provider-pill">${esc(access.provider)}</span>` : ''}
        </div>
        ${linkedLogin ? `
          <div class="linked-jump-row">
            <div>
              <div class="linked-jump-title">${esc(linkedLogin.title)}</div>
              <div class="linked-jump-sub">Linked master login from Logins tab</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-jump-login="${esc(linkedLogin.id)}">Open Login →</button>
          </div>
        ` : ''}
        ${accessRows}
      </div>

      <div class="section-card">
        <div class="section-head">
          <h3>${ICONS.key}<span>Credentials &amp; Identifiers</span></h3>
          <button type="button" class="btn btn-outline btn-sm" id="btn-open-add-cred">+ Add</button>
        </div>
        ${credRows}
      </div>

      <div class="section-card">
        <div class="section-head">
          <h3>${ICONS.layers}<span>Papers / Stages (${stages.length})</span></h3>
          <button type="button" class="btn btn-outline btn-sm" id="btn-open-add-stage">+ Add Paper / Stage</button>
        </div>
        ${stagesHtml}
      </div>

      <div class="section-card">
        <div class="section-head">
          <h3>${ICONS.file}<span>Documents (${docs.length + linkedMdocs.length})</span></h3>
          <div class="head-actions">
            <button type="button" class="btn btn-outline btn-sm" id="btn-open-link-mdoc">${ICONS.link}<span>Link My Doc</span></button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-open-upload-doc">+ Upload</button>
          </div>
        </div>
        ${stageFilterHtml}
        ${combinedDocsHtml}
      </div>

      <div class="section-card">
        <div class="section-head"><h3>${ICONS.calendar}<span>Dates &amp; Notes</span></h3></div>
        <div class="dates-grid-2">
          <div class="date-tile">
            <div class="kv-label">Submitted</div>
            <div class="kv-value">${esc(formatDateShort(dates.submitted))}</div>
          </div>
          <div class="date-tile">
            <div class="date-tile-head">
              <div class="kv-label">${esc(dates.nextEventLabel || 'Milestone')}</div>
              ${genCd ? `<span class="badge ${genCd.cls}">${esc(genCd.label)}</span>` : ''}
            </div>
            <div class="kv-value">${esc(formatDateShort(dates.nextEventDate))}</div>
          </div>
        </div>
        ${app.notes ? `<div class="kv-value" style="white-space:pre-wrap; margin-top:12px; padding-top:12px; border-top:1px solid var(--border-subtle);">${esc(app.notes)}</div>` : ''}
      </div>
    `;

    $('detail-status-select')?.addEventListener('change', async (e) => {
      app.status = e.target.value;
      app.updatedAt = new Date().toISOString();
      await window.VaultStorage.saveDb(db);
      renderDetail();
      showToast(`Status updated to ${APP_STATUS_LABELS[app.status] || app.status}`);
    });
  }

  // --- DETAIL VIEW 2: WEBSITE LOGIN ---
  function renderLoginDetail(loginId) {
    const login = db.logins.find((l) => l.id === loginId);
    if (!login) { showHome(); return; }

    const access = login.access || { method: 'direct', provider: '', linkedAccount: '' };
    const creds = login.credentials || [];
    const docs = login.documents || [];
    const linkedApps = db.applications.filter((a) => a.access?.linkedLoginId === login.id);

    const credRows = creds.length
      ? creds.map((c) => renderKvRow({
          label: c.label,
          value: c.value,
          secretKey: c.isSecret ? c.id : null,
          editCredId: c.id,
          delCredId: c.id
        })).join('')
      : '<p class="hint-text" style="margin:0;">No credentials saved yet. Tap + Add to store username, email, password, or PIN.</p>';

    const docsHtml = docs.length
      ? docs.map((doc) => `
          <div class="doc-item">
            <div class="doc-item-top">
              <div class="doc-item-left">
                <span class="doc-badge-icon">${ICONS.file}</span>
                <div>
                  <div class="doc-title">${esc(doc.label)}</div>
                  <div class="doc-meta">${esc(doc.storedName)} • ${formatBytes(doc.sizeBytes)}</div>
                </div>
              </div>
            </div>
            <div class="doc-actions">
              <button type="button" class="btn btn-primary btn-sm" data-doc-view="${esc(doc.id)}">${ICONS.eye}<span>View</span></button>
              <button type="button" class="btn btn-outline btn-sm" data-doc-share="${esc(doc.id)}">${ICONS.share}<span>Share</span></button>
              <button type="button" class="btn btn-outline btn-sm" data-doc-download="${esc(doc.id)}">${ICONS.download}<span>Download</span></button>
              <button type="button" class="btn btn-outline btn-sm" data-doc-edit="${esc(doc.id)}">Edit</button>
              <button type="button" class="btn btn-outline btn-sm" data-doc-replace="${esc(doc.id)}">Replace</button>
              <button type="button" class="btn btn-danger-outline btn-sm" data-doc-delete="${esc(doc.id)}">Remove</button>
            </div>
          </div>
        `).join('')
      : '<p class="hint-text" style="margin:0;">Optional: Store 2FA recovery code PDFs or QR backup screenshots here.</p>';

    $('detail-content').innerHTML = `
      <div class="section-card">
        <div class="detail-hero-top">
          <h2 class="detail-hero-title">${esc(login.title)}</h2>
          <span class="badge badge-cat">${esc(LOGIN_CAT_LABELS[login.category] || 'Other')}</span>
        </div>
        ${login.url ? `<div style="margin-top:10px;">${renderKvRow({ label: 'Website URL', value: login.url, isUrl: true })}</div>` : ''}
      </div>

      <div class="section-card">
        <div class="section-head"><h3>${ICONS.shield}<span>Sign-In Method</span></h3></div>
        <div class="access-banner">
          <span class="access-method-tag">${esc(ACCESS_METHOD_LABELS[access.method] || 'Direct Credentials')}</span>
          ${access.method !== 'direct' && access.provider ? `<span class="access-provider-pill">${esc(access.provider)}</span>` : ''}
        </div>
        ${access.method !== 'direct' && access.linkedAccount ? renderKvRow({ label: 'Linked Account / Contact', value: access.linkedAccount }) : ''}
      </div>

      <div class="section-card">
        <div class="section-head">
          <h3>${ICONS.key}<span>Saved Credentials</span></h3>
          <button type="button" class="btn btn-outline btn-sm" id="btn-open-add-cred">+ Add</button>
        </div>
        ${credRows}
      </div>

      ${linkedApps.length ? `
        <div class="section-card">
          <div class="section-head"><h3>${ICONS.link}<span>Used By Applications (${linkedApps.length})</span></h3></div>
          ${linkedApps.map((a) => `
            <div class="linked-jump-row">
              <div>
                <div class="linked-jump-title">${esc(a.title)}</div>
                <div class="linked-jump-sub">${esc(APP_STATUS_LABELS[a.status] || a.status)}</div>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-jump-app="${esc(a.id)}">Open →</button>
            </div>
          `).join('')}
        </div>
      ` : ''}

      <div class="section-card">
        <div class="section-head">
          <h3>${ICONS.file}<span>Attachments (${docs.length})</span></h3>
          <button type="button" class="btn btn-primary btn-sm" id="btn-open-upload-doc">+ Upload</button>
        </div>
        ${docsHtml}
      </div>

      ${login.notes ? `
        <div class="section-card">
          <div class="section-head"><h3>${ICONS.note}<span>Notes</span></h3></div>
          <div class="kv-value" style="white-space:pre-wrap;">${esc(login.notes)}</div>
        </div>
      ` : ''}
    `;
  }

  // --- DETAIL VIEW 3: MASTER DOCUMENT (MY DOCS) ---
  function renderMasterDocDetail(mdocId) {
    const doc = db.masterDocs.find((m) => m.id === mdocId);
    if (!doc) { showHome(); return; }

    const usedInApps = db.applications.filter((a) => (a.linkedMasterDocIds || []).includes(doc.id));

    $('detail-content').innerHTML = `
      <div class="section-card">
        <div class="detail-hero-top">
          <h2 class="detail-hero-title">${esc(doc.label)}</h2>
          <span class="badge badge-master">${esc(MDOC_CAT_LABELS[doc.category] || 'Other')}</span>
        </div>
        <div class="mono-path" style="margin-top:8px;">${esc(doc.relativePath)} • ${formatBytes(doc.sizeBytes)}</div>
        <div class="doc-actions">
          <button type="button" class="btn btn-primary btn-sm" data-mdoc-view="${esc(doc.id)}">${ICONS.eye}<span>View</span></button>
          <button type="button" class="btn btn-outline btn-sm" data-mdoc-share="${esc(doc.id)}">${ICONS.share}<span>Share</span></button>
          <button type="button" class="btn btn-outline btn-sm" data-mdoc-download="${esc(doc.id)}">${ICONS.download}<span>Download</span></button>
          <button type="button" class="btn btn-outline btn-sm" data-mdoc-replace="${esc(doc.id)}">Replace File</button>
        </div>
      </div>

      <div class="section-card">
        <div class="section-head"><h3>${ICONS.file}<span>Certificate Details</span></h3></div>
        ${renderKvRow({ label: 'Certificate / Document Number', value: doc.docNumber }) || ''}
        ${renderKvRow({ label: 'Issued By / Board', value: doc.issuer }) || ''}
        ${doc.issueDate ? `<div class="kv-row"><div class="kv-info"><div class="kv-label">Issue Date</div><div class="kv-value">${esc(formatDateShort(doc.issueDate))}</div></div></div>` : ''}
        ${(!doc.docNumber && !doc.issuer && !doc.issueDate) ? '<p class="hint-text" style="margin:0;">Tap Edit above to record certificate number, issuing board, or issue date.</p>' : ''}
      </div>

      ${usedInApps.length ? `
        <div class="section-card">
          <div class="section-head"><h3>${ICONS.link}<span>Uploaded To Applications (${usedInApps.length})</span></h3></div>
          ${usedInApps.map((a) => `
            <div class="linked-jump-row">
              <div>
                <div class="linked-jump-title">${esc(a.title)}</div>
                <div class="linked-jump-sub">${esc(APP_STATUS_LABELS[a.status] || a.status)}</div>
              </div>
              <button type="button" class="btn btn-outline btn-sm" data-jump-app="${esc(a.id)}">Open →</button>
            </div>
          `).join('')}
        </div>
      ` : ''}

      ${doc.notes ? `
        <div class="section-card">
          <div class="section-head"><h3>${ICONS.note}<span>Notes</span></h3></div>
          <div class="kv-value" style="white-space:pre-wrap;">${esc(doc.notes)}</div>
        </div>
      ` : ''}
    `;
  }

  // --- INLINE DROPDOWN CREDENTIAL ROW BUILDER (Used inside App & Login Modals) ---
  function appendCredFormRow(containerEl, cred = {}) {
    const row = document.createElement('div');
    row.className = 'cred-row-card';
    row.innerHTML = `
      <div class="cred-row-top">
        <select class="cr-select">${buildSelectOptionsHtml(CRED_OPTIONS, 'Custom...')}</select>
        <input type="text" class="cr-value" placeholder="Value" value="${esc(cred.value || '')}" />
      </div>
      <div class="cred-row-custom hidden">
        <input type="text" class="cr-custom-label" placeholder="Enter custom credential name" />
      </div>
      <div class="cred-row-bar">
        <label class="checkbox-row" style="margin:0;">
          <input type="checkbox" class="cr-secret" ${cred.isSecret ? 'checked' : ''} />
          <span>Mask</span>
        </label>
        <div class="cred-row-actions">
          <button type="button" class="btn btn-outline btn-sm cr-gen-btn">Gen Pass</button>
          <button type="button" class="btn btn-danger-outline btn-sm cr-remove-btn">Remove</button>
        </div>
      </div>
    `;

    const sel = row.querySelector('.cr-select');
    const customWrap = row.querySelector('.cred-row-custom');
    const customInput = row.querySelector('.cr-custom-label');
    const secretChk = row.querySelector('.cr-secret');
    const valInput = row.querySelector('.cr-value');

    setDropdownWithCustom(sel, customWrap, customInput, cred.label || CRED_OPTIONS[0].label, CRED_OPTIONS);
    if (!cred.label && isSecretCredName(sel.value)) secretChk.checked = true;

    sel.addEventListener('change', () => {
      const isCustom = sel.value === '__custom__';
      customWrap.classList.toggle('hidden', !isCustom);
      if (isCustom) {
        customInput.focus();
      } else {
        secretChk.checked = isSecretCredName(sel.value);
      }
    });

    row.querySelector('.cr-gen-btn').addEventListener('click', () => {
      valInput.value = generateStrongPassword(14);
      secretChk.checked = true;
      showToast('Strong password generated');
    });

    row.querySelector('.cr-remove-btn').addEventListener('click', () => row.remove());
    containerEl.appendChild(row);
  }

  function readCredFormRows(containerEl) {
    const out = [];
    containerEl.querySelectorAll('.cred-row-card').forEach((row) => {
      const label = readDropdownWithCustom(row.querySelector('.cr-select'), row.querySelector('.cr-custom-label'), 'Credential');
      const value = row.querySelector('.cr-value').value.trim();
      const isSecret = row.querySelector('.cr-secret').checked;
      if (value) {
        out.push({ id: uid('c'), label, value, isSecret });
      }
    });
    return out;
  }

  // --- MODAL 1: ADD / EDIT APPLICATION ---
  function syncAppAccessVisibility() {
    const method = $('app-access-method').value;
    const extra = $('app-access-extra');
    const linkedGrp = $('app-linked-login-group');
    const ssoGrp = $('app-sso-provider-group');
    const customGrp = $('app-custom-provider-group');
    const otpGrp = $('app-otp-channel-group');
    const accGrp = $('app-linked-account-group');
    const accLbl = $('app-linked-account-label');

    if (method === 'direct') {
      extra.classList.add('hidden');
      return;
    }

    extra.classList.remove('hidden');
    linkedGrp.classList.toggle('hidden', method === 'otp');
    ssoGrp.classList.toggle('hidden', method !== 'sso');
    otpGrp.classList.toggle('hidden', method !== 'otp');
    customGrp.classList.toggle('hidden', !(method === 'sso' && $('app-access-provider').value === 'Custom'));
    accGrp.classList.remove('hidden');
    accLbl.textContent = method === 'otp' ? 'Registered Mobile / Email for OTP' : 'Linked Account / Hint (Optional)';
  }

  function populateLinkedLoginDropdown(selectedId = '') {
    const sel = $('app-linked-login-select');
    const opts = ['<option value="">None (Do not link)</option>'].concat(
      db.logins.map((l) => `<option value="${esc(l.id)}">${esc(l.title)}</option>`)
    );
    sel.innerHTML = opts.join('');
    sel.value = selectedId || '';
  }

  function openAppModal(app = null) {
    $('app-form').reset();
    $('app-cred-rows').innerHTML = '';
    populateLinkedLoginDropdown(app?.access?.linkedLoginId || '');

    if (app) {
      const access = app.access || { method: 'direct', provider: '', linkedAccount: '', linkedLoginId: '' };
      $('app-modal-title').textContent = 'Edit Application';
      $('app-field-id').value = app.id;
      $('app-field-title').value = app.title || '';
      $('app-field-category').value = app.category || 'exam';
      $('app-field-status').value = app.status || 'applied';
      $('app-field-portal').value = app.portalUrl || '';
      $('app-access-method').value = access.method || 'direct';

      if (access.method === 'sso') {
        if (KNOWN_SSO_PROVIDERS.includes(access.provider)) {
          $('app-access-provider').value = access.provider;
          $('app-custom-provider').value = '';
        } else {
          $('app-access-provider').value = 'Custom';
          $('app-custom-provider').value = access.provider || '';
        }
      } else if (access.method === 'otp') {
        $('app-otp-channel').value = access.provider || 'Mobile OTP';
      }
      $('app-access-linked').value = access.linkedAccount || '';

      $('app-date-submitted').value = app.dates?.submitted || '';
      $('app-event-label').value = app.dates?.nextEventLabel || '';
      $('app-event-date').value = app.dates?.nextEventDate || '';
      $('app-field-notes').value = app.notes || '';

      (app.credentials || []).forEach((c) => appendCredFormRow($('app-cred-rows'), c));
    } else {
      $('app-modal-title').textContent = 'New Application';
      $('app-field-id').value = '';
      $('app-access-method').value = 'direct';
      $('app-date-submitted').value = new Date().toISOString().slice(0, 10);
    }

    syncAppAccessVisibility();
    $('app-modal').classList.remove('hidden');
  }

  function closeAppModal() { $('app-modal').classList.add('hidden'); }

  async function handleSaveApp(e) {
    e.preventDefault();
    const id = $('app-field-id').value;
    const title = $('app-field-title').value.trim();
    if (!title) return;

    const method = $('app-access-method').value;
    let provider = '';
    let linkedLoginId = '';
    if (method === 'sso') {
      const sel = $('app-access-provider').value;
      provider = sel === 'Custom' ? ($('app-custom-provider').value.trim() || 'Custom') : sel;
      linkedLoginId = $('app-linked-login-select').value;
    } else if (method === 'otp') {
      provider = $('app-otp-channel').value;
    } else if (method === 'linked') {
      linkedLoginId = $('app-linked-login-select').value;
      const found = db.logins.find((l) => l.id === linkedLoginId);
      provider = found ? found.title : 'Master Login';
    }

    const now = new Date().toISOString();
    const payload = {
      title,
      category: $('app-field-category').value,
      status: $('app-field-status').value,
      portalUrl: $('app-field-portal').value.trim(),
      access: {
        method,
        provider,
        linkedAccount: method === 'direct' ? '' : $('app-access-linked').value.trim(),
        linkedLoginId
      },
      credentials: readCredFormRows($('app-cred-rows')),
      dates: {
        submitted: $('app-date-submitted').value,
        nextEventLabel: $('app-event-label').value.trim(),
        nextEventDate: $('app-event-date').value
      },
      notes: $('app-field-notes').value.trim(),
      updatedAt: now
    };

    try {
      let targetId = id;
      if (id) {
        const existing = db.applications.find((a) => a.id === id);
        if (existing) Object.assign(existing, payload);
      } else {
        const shortRand = Math.random().toString(36).slice(2, 6);
        const newApp = {
          id: uid('app'),
          folderSlug: `${slugify(title)}_${shortRand}`,
          stages: [],
          documents: [],
          linkedMasterDocIds: [],
          createdAt: now,
          ...payload
        };
        db.applications.unshift(newApp);
        targetId = newApp.id;
      }

      await window.VaultStorage.saveDb(db);
      closeAppModal();
      showToast(id ? 'Application updated' : 'Application saved');
      openDetail('apps', targetId, !id);
    } catch (err) {
      showToast(`Save failed: ${err.message}`);
    }
  }

  // --- MODAL 2: ADD / EDIT WEBSITE LOGIN ---
  function syncLoginAccessVisibility() {
    const method = $('login-access-method').value;
    const extra = $('login-access-extra');
    const ssoGrp = $('login-sso-group');
    const customGrp = $('login-custom-provider-group');

    if (method === 'direct') {
      extra.classList.add('hidden');
      return;
    }
    extra.classList.remove('hidden');
    ssoGrp.classList.toggle('hidden', method !== 'sso');
    customGrp.classList.toggle('hidden', !(method === 'sso' && $('login-access-provider').value === 'Custom'));
  }

  function openLoginModal(login = null) {
    $('login-form').reset();
    $('login-cred-rows').innerHTML = '';

    if (login) {
      const access = login.access || { method: 'direct', provider: '', linkedAccount: '' };
      $('login-modal-title').textContent = 'Edit Website Login';
      $('login-field-id').value = login.id;
      $('login-field-title').value = login.title || '';
      $('login-field-category').value = login.category || 'govt';
      $('login-field-url').value = login.url || '';
      $('login-access-method').value = access.method || 'direct';

      if (access.method === 'sso') {
        const known = ['Google', 'DigiLocker', 'GitHub', 'Microsoft', 'LinkedIn'];
        if (known.includes(access.provider)) {
          $('login-access-provider').value = access.provider;
          $('login-custom-provider').value = '';
        } else {
          $('login-access-provider').value = 'Custom';
          $('login-custom-provider').value = access.provider || '';
        }
      }
      $('login-access-linked').value = access.linkedAccount || '';
      $('login-field-notes').value = login.notes || '';
      (login.credentials || []).forEach((c) => appendCredFormRow($('login-cred-rows'), c));
    } else {
      $('login-modal-title').textContent = 'New Website Login';
      $('login-field-id').value = '';
      $('login-access-method').value = 'direct';
      appendCredFormRow($('login-cred-rows'), { label: 'Username', value: '', isSecret: false });
      appendCredFormRow($('login-cred-rows'), { label: 'Password', value: '', isSecret: true });
    }

    syncLoginAccessVisibility();
    $('login-modal').classList.remove('hidden');
  }

  function closeLoginModal() { $('login-modal').classList.add('hidden'); }

  async function handleSaveLogin(e) {
    e.preventDefault();
    const id = $('login-field-id').value;
    const title = $('login-field-title').value.trim();
    if (!title) return;

    const method = $('login-access-method').value;
    let provider = '';
    if (method === 'sso') {
      const sel = $('login-access-provider').value;
      provider = sel === 'Custom' ? ($('login-custom-provider').value.trim() || 'Custom') : sel;
    } else if (method === 'otp') {
      provider = 'OTP / Passkey';
    }

    const now = new Date().toISOString();
    const payload = {
      title,
      category: $('login-field-category').value,
      url: $('login-field-url').value.trim(),
      access: {
        method,
        provider,
        linkedAccount: method === 'direct' ? '' : $('login-access-linked').value.trim()
      },
      credentials: readCredFormRows($('login-cred-rows')),
      notes: $('login-field-notes').value.trim(),
      updatedAt: now
    };

    try {
      let targetId = id;
      if (id) {
        const existing = db.logins.find((l) => l.id === id);
        if (existing) Object.assign(existing, payload);
      } else {
        const shortRand = Math.random().toString(36).slice(2, 6);
        const newLogin = {
          id: uid('lgn'),
          folderSlug: `${slugify(title)}_${shortRand}`,
          documents: [],
          createdAt: now,
          ...payload
        };
        db.logins.unshift(newLogin);
        targetId = newLogin.id;
      }

      await window.VaultStorage.saveDb(db);
      closeLoginModal();
      showToast(id ? 'Login updated' : 'Login saved');
      openDetail('logins', targetId, !id);
    } catch (err) {
      showToast(`Save failed: ${err.message}`);
    }
  }

  // --- MODAL 3: QUICK ADD / EDIT SINGLE CREDENTIAL ---
  function openCredModal(targetType, targetId, existingCred = null) {
    credModalContext = { targetType, targetId };
    $('cred-form').reset();

    if (existingCred) {
      $('cred-modal-title').textContent = 'Edit Credential';
      $('cm-id').value = existingCred.id;
      setDropdownWithCustom($('cm-select'), $('cm-custom-wrap'), $('cm-custom-label'), existingCred.label, CRED_OPTIONS);
      $('cm-value').value = existingCred.value || '';
      $('cm-secret').checked = Boolean(existingCred.isSecret);
    } else {
      $('cred-modal-title').textContent = 'Add Credential';
      $('cm-id').value = '';
      setDropdownWithCustom($('cm-select'), $('cm-custom-wrap'), $('cm-custom-label'), CRED_OPTIONS[0].label, CRED_OPTIONS);
      $('cm-secret').checked = isSecretCredName($('cm-select').value);
    }

    $('cred-modal').classList.remove('hidden');
  }

  function closeCredModal() { $('cred-modal').classList.add('hidden'); }

  async function handleSaveCred(e) {
    e.preventDefault();
    if (!credModalContext) return;

    const list = credModalContext.targetType === 'apps' ? db.applications : db.logins;
    const owner = list.find((x) => x.id === credModalContext.targetId);
    if (!owner) return;

    const label = readDropdownWithCustom($('cm-select'), $('cm-custom-label'), 'Credential');
    const value = $('cm-value').value.trim();
    const isSecret = $('cm-secret').checked;
    const credId = $('cm-id').value;

    owner.credentials = owner.credentials || [];
    if (credId) {
      const target = owner.credentials.find((c) => c.id === credId);
      if (target) {
        target.label = label;
        target.value = value;
        target.isSecret = isSecret;
      }
    } else {
      owner.credentials.push({ id: uid('c'), label, value, isSecret });
    }
    owner.updatedAt = new Date().toISOString();

    await window.VaultStorage.saveDb(db);
    closeCredModal();
    renderDetail();
    showToast(credId ? 'Credential updated' : 'Credential added');
  }

  // --- MODAL 4: ADD / EDIT PAPER OR STAGE ---
  function openStageModal(existingStage = null) {
    $('stage-form').reset();
    if (existingStage) {
      $('stage-modal-title').textContent = 'Edit Paper / Stage';
      $('sm-id').value = existingStage.id;
      setDropdownWithCustom($('sm-select'), $('sm-custom-wrap'), $('sm-custom-name'), existingStage.name, STAGE_OPTIONS);
      $('sm-code').value = existingStage.code || '';
      $('sm-status').value = existingStage.status || 'upcoming';
      $('sm-date').value = existingStage.date || '';
      $('sm-shift').value = existingStage.shift || '';
      $('sm-venue').value = existingStage.venue || '';
      $('sm-notes').value = existingStage.notes || '';
    } else {
      $('stage-modal-title').textContent = 'Add Paper / Stage';
      $('sm-id').value = '';
      setDropdownWithCustom($('sm-select'), $('sm-custom-wrap'), $('sm-custom-name'), STAGE_OPTIONS[0], STAGE_OPTIONS);
      $('sm-status').value = 'upcoming';
    }
    $('stage-modal').classList.remove('hidden');
  }

  function closeStageModal() { $('stage-modal').classList.add('hidden'); }

  async function handleSaveStage(e) {
    e.preventDefault();
    if (!detailView || detailView.type !== 'apps') return;
    const app = db.applications.find((a) => a.id === detailView.id);
    if (!app) return;

    const stageId = $('sm-id').value;
    const payload = {
      name: readDropdownWithCustom($('sm-select'), $('sm-custom-name'), 'Stage'),
      code: $('sm-code').value.trim(),
      status: $('sm-status').value,
      date: $('sm-date').value,
      shift: $('sm-shift').value.trim(),
      venue: $('sm-venue').value.trim(),
      notes: $('sm-notes').value.trim()
    };

    app.stages = app.stages || [];
    if (stageId) {
      const target = app.stages.find((s) => s.id === stageId);
      if (target) Object.assign(target, payload);
    } else {
      app.stages.push({ id: uid('stg'), ...payload });
    }
    app.updatedAt = new Date().toISOString();

    await window.VaultStorage.saveDb(db);
    closeStageModal();
    renderDetail();
    showToast(stageId ? 'Paper / Stage updated' : 'Paper / Stage added');
  }

  // --- MODAL 5: UPLOAD / EDIT DOCUMENT (APP & LOGIN) ---
  function openDocModal(targetType, targetId, existingDoc = null) {
    docModalContext = { targetType, targetId };
    $('doc-form').reset();

    const stageGroup = $('dm-stage-group');
    const stageSelect = $('dm-stage-select');

    if (targetType === 'apps') {
      const app = db.applications.find((a) => a.id === targetId);
      const stages = app?.stages || [];
      stageGroup.classList.toggle('hidden', stages.length === 0);
      stageSelect.innerHTML = ['<option value="">General (Whole Application)</option>'].concat(
        stages.map((s) => `<option value="${esc(s.id)}">${esc(s.name)}</option>`)
      ).join('');
      stageSelect.value = existingDoc?.stageId || '';
    } else {
      stageGroup.classList.add('hidden');
    }

    if (existingDoc) {
      $('doc-modal-title').textContent = 'Edit Document Details';
      $('dm-id').value = existingDoc.id;
      setDropdownWithCustom($('dm-select'), $('dm-custom-wrap'), $('dm-custom-label'), existingDoc.label, DOC_OPTIONS);
      $('dm-hint').classList.add('hidden');
      $('dm-submit-btn').textContent = 'Save Changes';
    } else {
      $('doc-modal-title').textContent = 'Upload Document';
      $('dm-id').value = '';
      setDropdownWithCustom($('dm-select'), $('dm-custom-wrap'), $('dm-custom-label'), DOC_OPTIONS[0], DOC_OPTIONS);
      $('dm-hint').classList.remove('hidden');
      $('dm-submit-btn').textContent = 'Choose File';
    }

    $('doc-modal').classList.remove('hidden');
  }

  function closeDocModal() { $('doc-modal').classList.add('hidden'); }

  async function handleDocModalSubmit(e) {
    e.preventDefault();
    if (!docModalContext) return;

    const label = readDropdownWithCustom($('dm-select'), $('dm-custom-label'), 'Document');
    const stageId = docModalContext.targetType === 'apps' ? ($('dm-stage-select').value || '') : '';
    const existingDocId = $('dm-id').value;

    if (existingDocId) {
      const list = docModalContext.targetType === 'apps' ? db.applications : db.logins;
      const owner = list.find((x) => x.id === docModalContext.targetId);
      const doc = owner?.documents?.find((d) => d.id === existingDocId);
      if (doc) {
        doc.label = label;
        if (docModalContext.targetType === 'apps') doc.stageId = stageId;
        owner.updatedAt = new Date().toISOString();
        await window.VaultStorage.saveDb(db);
      }
      closeDocModal();
      renderDetail();
      showToast('Document updated');
      return;
    }

    closeDocModal();
    triggerFilePicker({
      mode: docModalContext.targetType === 'apps' ? 'app' : 'login',
      targetId: docModalContext.targetId,
      label,
      stageId
    });
  }

  // --- MODAL 6: UPLOAD / EDIT PERSONAL CERTIFICATE (MY DOCS) ---
  function openMasterDocModal(existingDoc = null) {
    $('mdoc-form').reset();
    if (existingDoc) {
      $('mdoc-modal-title').textContent = 'Edit Personal Document';
      $('mdm-id').value = existingDoc.id;
      setDropdownWithCustom($('mdm-select'), $('mdm-custom-wrap'), $('mdm-custom-label'), existingDoc.label, DOC_OPTIONS);
      $('mdm-category').value = existingDoc.category || 'education';
      $('mdm-doc-no').value = existingDoc.docNumber || '';
      $('mdm-issuer').value = existingDoc.issuer || '';
      $('mdm-date').value = existingDoc.issueDate || '';
      $('mdm-notes').value = existingDoc.notes || '';
      $('mdm-hint').classList.add('hidden');
      $('mdm-submit-btn').textContent = 'Save Changes';
    } else {
      $('mdoc-modal-title').textContent = 'Add Personal Document';
      $('mdm-id').value = '';
      setDropdownWithCustom($('mdm-select'), $('mdm-custom-wrap'), $('mdm-custom-label'), 'Matriculation (10th) Certificate', DOC_OPTIONS);
      $('mdm-category').value = 'education';
      $('mdm-hint').classList.remove('hidden');
      $('mdm-submit-btn').textContent = 'Choose File';
    }
    $('mdoc-modal').classList.remove('hidden');
  }

  function closeMasterDocModal() { $('mdoc-modal').classList.add('hidden'); }

  async function handleMasterDocSubmit(e) {
    e.preventDefault();
    const mdocId = $('mdm-id').value;
    const meta = {
      label: readDropdownWithCustom($('mdm-select'), $('mdm-custom-label'), 'Certificate'),
      category: $('mdm-category').value,
      docNumber: $('mdm-doc-no').value.trim(),
      issuer: $('mdm-issuer').value.trim(),
      issueDate: $('mdm-date').value,
      notes: $('mdm-notes').value.trim()
    };

    if (mdocId) {
      const target = db.masterDocs.find((m) => m.id === mdocId);
      if (target) {
        Object.assign(target, meta, { updatedAt: new Date().toISOString() });
        await window.VaultStorage.saveDb(db);
      }
      closeMasterDocModal();
      renderDetail();
      showToast('Document details updated');
      return;
    }

    closeMasterDocModal();
    triggerFilePicker({
      mode: 'mdoc',
      label: meta.label,
      mdocMeta: meta
    });
  }

  // --- MODAL 7: LINK PERSONAL CERTIFICATES TO AN APPLICATION ---
  function openLinkMasterDocModal(app) {
    const listEl = $('link-mdoc-list');
    const selected = new Set(app.linkedMasterDocIds || []);

    if (!db.masterDocs.length) {
      listEl.innerHTML = '<p class="hint-text" style="margin:0;">You have not added any certificates in <strong>My Docs</strong> yet. Switch to the My Docs tab first to store Matriculation, Degree, or ID documents.</p>';
    } else {
      listEl.innerHTML = db.masterDocs.map((m) => `
        <label class="link-check-card">
          <input type="checkbox" class="link-mdoc-chk" value="${esc(m.id)}" ${selected.has(m.id) ? 'checked' : ''} />
          <div>
            <div class="doc-title" style="font-size:0.88rem;">${esc(m.label)}</div>
            <div class="doc-meta">${esc(MDOC_CAT_LABELS[m.category] || 'Other')}${m.docNumber ? ` • ${esc(m.docNumber)}` : ''}</div>
          </div>
        </label>
      `).join('');
    }
    $('link-mdoc-modal').classList.remove('hidden');
  }

  function closeLinkMasterDocModal() { $('link-mdoc-modal').classList.add('hidden'); }

  async function handleSaveLinkedMdocs(e) {
    e.preventDefault();
    if (!detailView || detailView.type !== 'apps') return;
    const app = db.applications.find((a) => a.id === detailView.id);
    if (!app) return;

    const ids = [];
    document.querySelectorAll('#link-mdoc-list .link-mdoc-chk:checked').forEach((chk) => ids.push(chk.value));
    app.linkedMasterDocIds = ids;
    app.updatedAt = new Date().toISOString();

    await window.VaultStorage.saveDb(db);
    closeLinkMasterDocModal();
    renderDetail();
    showToast('Linked certificates updated');
  }

  // --- UNIFIED FILE PICKER & STRICT AUTO-NAMING ---
  function triggerFilePicker(payload) {
    pendingUpload = payload;
    const input = $('doc-file-input');
    input.value = '';
    input.click();
  }

  function buildUniqueFileName(existingDocs, label, ext, ignoreId = null) {
    const base = fileSlug(label);
    const used = new Set(
      (existingDocs || [])
        .filter((d) => d.id !== ignoreId)
        .map((d) => (d.storedName || '').toLowerCase())
    );
    let candidate = `${base}.${ext}`;
    let counter = 2;
    while (used.has(candidate.toLowerCase())) {
      candidate = `${base}_${counter}.${ext}`;
      counter++;
    }
    return candidate;
  }

  async function handleFilePicked(e) {
    const file = e.target.files?.[0];
    if (!file || !pendingUpload) return;

    const ext = (file.name.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '') || 'pdf';
    const now = new Date().toISOString();

    try {
      showToast('Saving document...');

      if (pendingUpload.mode === 'mdoc') {
        const replaceId = pendingUpload.replaceDocId || null;
        const storedName = buildUniqueFileName(db.masterDocs, pendingUpload.label, ext, replaceId);
        const saved = await window.VaultStorage.saveDocumentAt('docs/my_docs', storedName, file);

        if (replaceId) {
          const existing = db.masterDocs.find((m) => m.id === replaceId);
          if (existing) {
            if (existing.relativePath !== saved.relativePath) {
              await window.VaultStorage.deleteDocument(existing.relativePath);
            }
            existing.storedName = storedName;
            existing.relativePath = saved.relativePath;
            existing.mimeType = saved.mimeType;
            existing.sizeBytes = saved.sizeBytes;
            existing.updatedAt = now;
          }
          await window.VaultStorage.saveDb(db);
          renderDetail();
          showToast('File replaced');
        } else {
          const newDoc = {
            id: uid('mdoc'),
            ...pendingUpload.mdocMeta,
            storedName,
            relativePath: saved.relativePath,
            mimeType: saved.mimeType,
            sizeBytes: saved.sizeBytes,
            createdAt: now,
            updatedAt: now
          };
          db.masterDocs.unshift(newDoc);
          await window.VaultStorage.saveDb(db);
          showToast(`Saved ${newDoc.label}`);
          openDetail('docs', newDoc.id);
        }
        return;
      }

      const isApp = pendingUpload.mode === 'app';
      const ownerList = isApp ? db.applications : db.logins;
      const owner = ownerList.find((x) => x.id === pendingUpload.targetId);
      if (!owner) return;

      const folderPrefix = isApp ? `docs/apps/${owner.folderSlug}` : `docs/logins/${owner.folderSlug}`;
      const replaceId = pendingUpload.replaceDocId || null;
      const storedName = buildUniqueFileName(owner.documents, pendingUpload.label, ext, replaceId);
      const saved = await window.VaultStorage.saveDocumentAt(folderPrefix, storedName, file);

      owner.documents = owner.documents || [];
      if (replaceId) {
        const existing = owner.documents.find((d) => d.id === replaceId);
        if (existing) {
          if (existing.relativePath !== saved.relativePath) {
            await window.VaultStorage.deleteDocument(existing.relativePath);
          }
          existing.storedName = storedName;
          existing.relativePath = saved.relativePath;
          existing.mimeType = saved.mimeType;
          existing.sizeBytes = saved.sizeBytes;
          existing.addedAt = now;
        }
      } else {
        owner.documents.push({
          id: uid('doc'),
          label: pendingUpload.label,
          stageId: pendingUpload.stageId || '',
          storedName,
          relativePath: saved.relativePath,
          mimeType: saved.mimeType,
          sizeBytes: saved.sizeBytes,
          addedAt: now
        });
      }
      owner.updatedAt = now;

      await window.VaultStorage.saveDb(db);
      renderDetail();
      showToast(replaceId ? 'Document replaced' : `Saved ${pendingUpload.label}`);
    } catch (err) {
      showToast(`Upload failed: ${err.message}`);
    } finally {
      pendingUpload = null;
    }
  }

  // --- EVENT BINDING ---
  function bindEvents() {
    $('btn-menu').addEventListener('click', openDrawer);
    $('btn-close-drawer').addEventListener('click', closeDrawer);
    $('drawer-backdrop').addEventListener('click', closeDrawer);

    $('chk-warm-mode')?.addEventListener('change', (e) => {
      setWarmMode(e.target.checked);
      showToast(e.target.checked ? 'Warm Paper Eye-Care enabled' : 'Cool Alabaster theme restored');
    });

    // Main 3-Tab Switcher
    $('main-tabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-tab]');
      if (btn) switchTab(btn.dataset.tab);
    });

    // Context-aware "+ New" button
    const triggerNewForCurrentTab = () => {
      if (activeTab === 'apps') openAppModal(null);
      else if (activeTab === 'logins') openLoginModal(null);
      else openMasterDocModal(null);
    };
    $('btn-primary-add').addEventListener('click', triggerNewForCurrentTab);
    $('btn-empty-new').addEventListener('click', triggerNewForCurrentTab);

    // Search & Filters
    $('search-input').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderHome();
    });

    $('filter-bar').addEventListener('click', (e) => {
      const pill = e.target.closest('[data-filter]');
      if (!pill) return;
      activeFilters[activeTab] = pill.dataset.filter;
      renderHome();
    });

    // Open item from Home cards
    $('items-list').addEventListener('click', (e) => {
      const card = e.target.closest('[data-open-item]');
      if (card) openDetail(activeTab, card.dataset.openItem);
    });

    // Detail bar actions
    $('btn-back-home').addEventListener('click', showHome);

    $('btn-detail-edit').addEventListener('click', () => {
      if (!detailView) return;
      if (detailView.type === 'apps') {
        const app = db.applications.find((a) => a.id === detailView.id);
        if (app) openAppModal(app);
      } else if (detailView.type === 'logins') {
        const lgn = db.logins.find((l) => l.id === detailView.id);
        if (lgn) openLoginModal(lgn);
      } else {
        const mdoc = db.masterDocs.find((m) => m.id === detailView.id);
        if (mdoc) openMasterDocModal(mdoc);
      }
    });

    $('btn-detail-delete').addEventListener('click', async () => {
      if (!detailView) return;
      if (detailView.type === 'apps') {
        const app = db.applications.find((a) => a.id === detailView.id);
        if (!app || !confirm(`Delete "${app.title}" and all its uploaded documents?`)) return;
        await window.VaultStorage.deleteFolder(`docs/apps/${app.folderSlug}`);
        await window.VaultStorage.deleteFolder(`docs/${app.folderSlug}`);
        db.applications = db.applications.filter((a) => a.id !== app.id);
      } else if (detailView.type === 'logins') {
        const lgn = db.logins.find((l) => l.id === detailView.id);
        if (!lgn || !confirm(`Delete website login "${lgn.title}"?`)) return;
        await window.VaultStorage.deleteFolder(`docs/logins/${lgn.folderSlug}`);
        db.logins = db.logins.filter((l) => l.id !== lgn.id);
        db.applications.forEach((a) => {
          if (a.access?.linkedLoginId === lgn.id) a.access.linkedLoginId = '';
        });
      } else {
        const mdoc = db.masterDocs.find((m) => m.id === detailView.id);
        if (!mdoc || !confirm(`Delete personal certificate "${mdoc.label}" from storage?`)) return;
        await window.VaultStorage.deleteDocument(mdoc.relativePath);
        db.masterDocs = db.masterDocs.filter((m) => m.id !== mdoc.id);
        db.applications.forEach((a) => {
          a.linkedMasterDocIds = (a.linkedMasterDocIds || []).filter((id) => id !== mdoc.id);
        });
      }
      await window.VaultStorage.saveDb(db);
      showToast('Deleted');
      showHome();
    });

    // Delegated clicks inside Detail Content
    $('detail-content').addEventListener('click', async (e) => {
      if (!detailView) return;

      const copyBtn = e.target.closest('[data-copy]');
      if (copyBtn) {
        await window.VaultStorage.copyText(copyBtn.dataset.copy);
        showToast('Copied to clipboard');
        return;
      }

      const secretBtn = e.target.closest('[data-toggle-secret]');
      if (secretBtn) {
        const key = secretBtn.dataset.toggleSecret;
        if (revealedSecrets.has(key)) revealedSecrets.delete(key);
        else revealedSecrets.add(key);
        renderDetail();
        return;
      }

      const jumpLogin = e.target.closest('[data-jump-login]');
      if (jumpLogin) { openDetail('logins', jumpLogin.dataset.jumpLogin); return; }

      const jumpApp = e.target.closest('[data-jump-app]');
      if (jumpApp) { openDetail('apps', jumpApp.dataset.jumpApp); return; }

      const jumpMdoc = e.target.closest('[data-jump-mdoc]');
      if (jumpMdoc) { openDetail('docs', jumpMdoc.dataset.jumpMdoc); return; }

      // Master Doc direct View / Share / Download / Replace (works inside both My Docs and App Detail)
      const mdocView = e.target.closest('[data-mdoc-view]');
      if (mdocView) {
        const m = db.masterDocs.find((x) => x.id === mdocView.dataset.mdocView);
        if (m) {
          try { await window.VaultStorage.openDocument(m); }
          catch (err) { showToast(`Open failed: ${err.message}`); }
        }
        return;
      }

      const mdocShare = e.target.closest('[data-mdoc-share]');
      if (mdocShare) {
        const m = db.masterDocs.find((x) => x.id === mdocShare.dataset.mdocShare);
        if (m) {
          try { await window.VaultStorage.shareDocument(m, 'My Docs'); }
          catch (err) { showToast(`Share failed: ${err.message}`); }
        }
        return;
      }

      const mdocDl = e.target.closest('[data-mdoc-download]');
      if (mdocDl) {
        const m = db.masterDocs.find((x) => x.id === mdocDl.dataset.mdocDownload);
        if (m) {
          try {
            const loc = await window.VaultStorage.downloadDocument(m, '');
            showToast(`Saved to ${loc}`);
          } catch (err) {
            showToast(`Download failed: ${err.message}`);
          }
        }
        return;
      }

      const mdocRep = e.target.closest('[data-mdoc-replace]');
      if (mdocRep) {
        const m = db.masterDocs.find((x) => x.id === mdocRep.dataset.mdocReplace);
        if (m) triggerFilePicker({ mode: 'mdoc', label: m.label, replaceDocId: m.id });
        return;
      }

      // App & Login shared handlers
      if (detailView.type !== 'apps' && detailView.type !== 'logins') return;
      const ownerList = detailView.type === 'apps' ? db.applications : db.logins;
      const owner = ownerList.find((x) => x.id === detailView.id);
      if (!owner) return;

      if (e.target.closest('#btn-open-add-cred')) {
        openCredModal(detailView.type, owner.id, null);
        return;
      }

      const editCredBtn = e.target.closest('[data-edit-cred]');
      if (editCredBtn) {
        const c = (owner.credentials || []).find((x) => x.id === editCredBtn.dataset.editCred);
        if (c) openCredModal(detailView.type, owner.id, c);
        return;
      }

      const delCredBtn = e.target.closest('[data-del-cred]');
      if (delCredBtn) {
        if (!confirm('Remove this credential?')) return;
        owner.credentials = (owner.credentials || []).filter((c) => c.id !== delCredBtn.dataset.delCred);
        owner.updatedAt = new Date().toISOString();
        await window.VaultStorage.saveDb(db);
        renderDetail();
        showToast('Credential removed');
        return;
      }

      if (e.target.closest('#btn-open-add-stage')) {
        openStageModal(null);
        return;
      }

      const editStageBtn = e.target.closest('[data-edit-stage]');
      if (editStageBtn) {
        const st = (owner.stages || []).find((s) => s.id === editStageBtn.dataset.editStage);
        if (st) openStageModal(st);
        return;
      }

      const delStageBtn = e.target.closest('[data-del-stage]');
      if (delStageBtn) {
        const stId = delStageBtn.dataset.delStage;
        if (!confirm('Remove this Paper / Stage? Documents tagged to it will move to General.')) return;
        owner.stages = (owner.stages || []).filter((s) => s.id !== stId);
        (owner.documents || []).forEach((d) => { if (d.stageId === stId) d.stageId = ''; });
        if (activeDocStageFilter === stId) activeDocStageFilter = 'all';
        owner.updatedAt = new Date().toISOString();
        await window.VaultStorage.saveDb(db);
        renderDetail();
        showToast('Paper / Stage removed');
        return;
      }

      const stageFilterBtn = e.target.closest('[data-doc-stage]');
      if (stageFilterBtn) {
        activeDocStageFilter = stageFilterBtn.dataset.docStage;
        renderDetail();
        return;
      }

      if (e.target.closest('#btn-open-upload-doc')) {
        openDocModal(detailView.type, owner.id, null);
        return;
      }

      if (e.target.closest('#btn-open-link-mdoc')) {
        openLinkMasterDocModal(owner);
        return;
      }

      const unlinkMdoc = e.target.closest('[data-unlink-mdoc]');
      if (unlinkMdoc) {
        owner.linkedMasterDocIds = (owner.linkedMasterDocIds || []).filter((id) => id !== unlinkMdoc.dataset.unlinkMdoc);
        owner.updatedAt = new Date().toISOString();
        await window.VaultStorage.saveDb(db);
        renderDetail();
        showToast('Certificate unlinked');
        return;
      }

      const docView = e.target.closest('[data-doc-view]');
      if (docView) {
        const doc = (owner.documents || []).find((d) => d.id === docView.dataset.docView);
        if (doc) {
          try { await window.VaultStorage.openDocument(doc); }
          catch (err) { showToast(`Open failed: ${err.message}`); }
        }
        return;
      }

      const docShare = e.target.closest('[data-doc-share]');
      if (docShare) {
        const doc = (owner.documents || []).find((d) => d.id === docShare.dataset.docShare);
        if (doc) {
          try { await window.VaultStorage.shareDocument(doc, owner.title); }
          catch (err) { showToast(`Share failed: ${err.message}`); }
        }
        return;
      }

      const docDl = e.target.closest('[data-doc-download]');
      if (docDl) {
        const doc = (owner.documents || []).find((d) => d.id === docDl.dataset.docDownload);
        if (doc) {
          try {
            const loc = await window.VaultStorage.downloadDocument(doc, owner.title);
            showToast(`Saved to ${loc}`);
          } catch (err) {
            showToast(`Download failed: ${err.message}`);
          }
        }
        return;
      }

      const docEdit = e.target.closest('[data-doc-edit]');
      if (docEdit) {
        const doc = (owner.documents || []).find((d) => d.id === docEdit.dataset.docEdit);
        if (doc) openDocModal(detailView.type, owner.id, doc);
        return;
      }

      const docRep = e.target.closest('[data-doc-replace]');
      if (docRep) {
        const doc = (owner.documents || []).find((d) => d.id === docRep.dataset.docReplace);
        if (doc) {
          triggerFilePicker({
            mode: detailView.type === 'apps' ? 'app' : 'login',
            targetId: owner.id,
            label: doc.label,
            stageId: doc.stageId || '',
            replaceDocId: doc.id
          });
        }
        return;
      }

      const docDel = e.target.closest('[data-doc-delete]');
      if (docDel) {
        const doc = (owner.documents || []).find((d) => d.id === docDel.dataset.docDelete);
        if (!doc || !confirm(`Remove "${doc.label}" from storage?`)) return;
        await window.VaultStorage.deleteDocument(doc.relativePath);
        owner.documents = (owner.documents || []).filter((d) => d.id !== doc.id);
        owner.updatedAt = new Date().toISOString();
        await window.VaultStorage.saveDb(db);
        renderDetail();
        showToast('Document removed');
      }
    });

    // App Modal Bindings
    $('btn-close-app-modal').addEventListener('click', closeAppModal);
    $('btn-cancel-app-modal').addEventListener('click', closeAppModal);
    $('app-form').addEventListener('submit', handleSaveApp);
    $('app-access-method').addEventListener('change', syncAppAccessVisibility);
    $('app-access-provider').addEventListener('change', syncAppAccessVisibility);
    $('btn-app-add-cred-row').addEventListener('click', () => appendCredFormRow($('app-cred-rows')));

    // Login Modal Bindings
    $('btn-close-login-modal').addEventListener('click', closeLoginModal);
    $('btn-cancel-login-modal').addEventListener('click', closeLoginModal);
    $('login-form').addEventListener('submit', handleSaveLogin);
    $('login-access-method').addEventListener('change', syncLoginAccessVisibility);
    $('login-access-provider').addEventListener('change', syncLoginAccessVisibility);
    $('btn-login-add-cred-row').addEventListener('click', () => appendCredFormRow($('login-cred-rows')));

    // Quick Credential Modal Bindings (Dropdown + Custom)
    $('btn-close-cred-modal').addEventListener('click', closeCredModal);
    $('btn-cancel-cred-modal').addEventListener('click', closeCredModal);
    $('cred-form').addEventListener('submit', handleSaveCred);
    $('cm-select').addEventListener('change', () => {
      const isCustom = $('cm-select').value === '__custom__';
      $('cm-custom-wrap').classList.toggle('hidden', !isCustom);
      if (isCustom) $('cm-custom-label').focus();
      else $('cm-secret').checked = isSecretCredName($('cm-select').value);
    });
    $('btn-cm-genpass').addEventListener('click', () => {
      $('cm-value').value = generateStrongPassword(14);
      $('cm-secret').checked = true;
      showToast('Strong password generated');
    });

    // Stage Modal Bindings (Dropdown + Custom)
    $('btn-close-stage-modal').addEventListener('click', closeStageModal);
    $('btn-cancel-stage-modal').addEventListener('click', closeStageModal);
    $('stage-form').addEventListener('submit', handleSaveStage);
    $('sm-select').addEventListener('change', () => {
      const isCustom = $('sm-select').value === '__custom__';
      $('sm-custom-wrap').classList.toggle('hidden', !isCustom);
      if (isCustom) $('sm-custom-name').focus();
    });

    // Doc Modal Bindings (Dropdown + Custom)
    $('btn-close-doc-modal').addEventListener('click', closeDocModal);
    $('btn-cancel-doc-modal').addEventListener('click', closeDocModal);
    $('doc-form').addEventListener('submit', handleDocModalSubmit);
    $('dm-select').addEventListener('change', () => {
      const isCustom = $('dm-select').value === '__custom__';
      $('dm-custom-wrap').classList.toggle('hidden', !isCustom);
      if (isCustom) $('dm-custom-label').focus();
    });

    // Master Doc Modal Bindings (Dropdown + Custom)
    $('btn-close-mdoc-modal').addEventListener('click', closeMasterDocModal);
    $('btn-cancel-mdoc-modal').addEventListener('click', closeMasterDocModal);
    $('mdoc-form').addEventListener('submit', handleMasterDocSubmit);
    $('mdm-select').addEventListener('change', () => {
      const isCustom = $('mdm-select').value === '__custom__';
      $('mdm-custom-wrap').classList.toggle('hidden', !isCustom);
      if (isCustom) $('mdm-custom-label').focus();
    });

    // Link Master Docs Modal Bindings
    $('btn-close-link-mdoc').addEventListener('click', closeLinkMasterDocModal);
    $('btn-cancel-link-mdoc').addEventListener('click', closeLinkMasterDocModal);
    $('link-mdoc-form').addEventListener('submit', handleSaveLinkedMdocs);

    // Unified file picker change
    $('doc-file-input').addEventListener('change', handleFilePicked);

    // Export & Restore ZIP
    $('btn-export-zip').addEventListener('click', async () => {
      try {
        showToast('Building backup ZIP...');
        const shareAfterSave = $('chk-share-zip').checked;
        const res = await window.VaultStorage.exportBackupZip({ shareAfterSave });
        showToast(`Saved ${res.savedLocation} (${res.docCount} docs)`);
      } catch (err) {
        showToast(`Export failed: ${err.message}`);
      }
    });

    const restoreInput = $('restore-zip-input');
    $('btn-restore-zip').addEventListener('click', () => {
      restoreInput.value = '';
      restoreInput.click();
    });

    restoreInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!confirm('Restore this ZIP backup? Existing records will be replaced with the backup.')) return;

      try {
        showToast('Restoring vault...');
        const res = await window.VaultStorage.restoreBackupZip(file);
        db = normalizeDb(res.db);
        await window.VaultStorage.saveDb(db);
        closeDrawer();
        showHome();
        showToast(`Restored ${res.restoredApps} apps, ${res.restoredLogins} logins & ${res.restoredDocs} docs`);
      } catch (err) {
        showToast(`Restore failed: ${err.message}`);
      }
    });

    // Android Back Button
    window.addEventListener('popstate', () => {
      const modals = [
        ['app-modal', closeAppModal],
        ['login-modal', closeLoginModal],
        ['cred-modal', closeCredModal],
        ['stage-modal', closeStageModal],
        ['doc-modal', closeDocModal],
        ['mdoc-modal', closeMasterDocModal],
        ['link-mdoc-modal', closeLinkMasterDocModal]
      ];
      for (const [id, fn] of modals) {
        if (!$(id).classList.contains('hidden')) {
          fn();
          return;
        }
      }
      if ($('side-drawer').classList.contains('open')) {
        closeDrawer();
      } else if (detailView) {
        showHome();
      }
    });
  }

  async function start() {
    initTheme();
    if (window.VaultPin) {
      window.VaultPin.init({ onToast: showToast });
    }
    populateStaticDropdowns();
    bindEvents();
    try {
      const storageInfo = await window.VaultStorage.init();
      $('drawer-storage-path').textContent = storageInfo.displayPath;
      $('storage-badge').textContent =
        storageInfo.mode === 'media' ? 'Offline • Android/media' :
        storageInfo.mode === 'documents' ? 'Offline • Documents' : 'Browser Preview';

      const loaded = await window.VaultStorage.loadDb();
      db = normalizeDb(loaded);
      renderHome();
    } catch (err) {
      showToast(`Startup error: ${err.message}`);
    }
  }

  document.addEventListener('DOMContentLoaded', start);
})();
