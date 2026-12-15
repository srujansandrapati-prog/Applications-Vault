(function () {
  const THEME_KEY = 'appvault_warm_mode_v1';

  const CRED_PRESETS = [
    { label: 'URN', isSecret: false },
    { label: 'OTR ID', isSecret: false },
    { label: 'Enrollment ID', isSecret: false },
    { label: 'Registration No.', isSecret: false },
    { label: 'Application No.', isSecret: false },
    { label: 'Roll No.', isSecret: false },
    { label: 'Username', isSecret: false },
    { label: 'Password', isSecret: true },
    { label: 'Security PIN', isSecret: true },
    { label: 'Security Answer', isSecret: true },
    { label: 'Registered Email', isSecret: false },
    { label: 'Registered Mobile', isSecret: false },
    { label: 'Exam Center', isSecret: false },
    { label: '+ Custom', isSecret: false, custom: true }
  ];

  const DOC_PRESETS = [
    'Application Form',
    'Admit Card',
    'Fee Receipt',
    'Scorecard',
    'Response Sheet',
    'Resume / CV',
    'Offer Letter',
    'Certificate',
    'ID Proof'
  ];

  const KNOWN_SSO_PROVIDERS = [
    'DigiLocker',
    'Google',
    'Jan Parichay / MeriPehchaan',
    'LinkedIn',
    'GitHub',
    'Microsoft'
  ];

  const STATUS_LABELS = {
    applied: 'Applied',
    upcoming: 'Active / Upcoming',
    completed: 'Completed',
    outcome: 'Result / Outcome',
    archived: 'Archived'
  };

  const CATEGORY_LABELS = {
    exam: 'Exam',
    job: 'Job',
    account: 'Portal / Account',
    other: 'Other'
  };

  const ACCESS_METHOD_LABELS = {
    direct: 'Direct Credentials',
    sso: 'Third-Party / SSO',
    otp: 'OTP / Passwordless'
  };

  const ICONS = {
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6l7-3z"/></svg>',
    key: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12l9-9"/><path d="M16 7l2 2"/><path d="M19 4l2 2"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    file: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><polyline points="14 3 14 8 19 8"/></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14l-4-3H6a2 2 0 0 1-2-2V5z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>',
    chevronRight: '<svg viewBox="0 0 24 24" aria-hidden="true"><polyline points="9 6 15 12 9 18"/></svg>'
  };

  let db = { schemaVersion: 2, lastUpdated: '', applications: [] };
  let activeFilter = 'all';
  let searchQuery = '';
  let currentAppId = null;
  let pendingDocTarget = null; // { appId, label, replaceDocId? }
  let revealedSecrets = new Set();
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

  function getEventCountdown(isoDate) {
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

  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function getCurrentApp() {
    return db.applications.find((a) => a.id === currentAppId) || null;
  }

  // Seamlessly migrate any v1 records to the v2 generic schema
  function normalizeApp(raw) {
    const app = { ...raw };

    const statusMap = {
      admit_card_out: 'upcoming',
      exam_done: 'completed',
      result_out: 'outcome'
    };
    if (statusMap[app.status]) app.status = statusMap[app.status];
    if (!STATUS_LABELS[app.status]) app.status = 'applied';

    if (!app.access || typeof app.access !== 'object') {
      app.access = { method: 'direct', provider: '', linkedAccount: '' };
    }

    if (!Array.isArray(app.credentials)) {
      const old = app.credentials || {};
      const migrated = [];
      if (old.username) migrated.push({ id: uid('c'), label: 'Username / Reg ID', value: old.username, isSecret: false });
      if (old.password) migrated.push({ id: uid('c'), label: 'Password', value: old.password, isSecret: true });
      if (old.registeredEmail) migrated.push({ id: uid('c'), label: 'Registered Email', value: old.registeredEmail, isSecret: false });
      if (old.registeredPhone) migrated.push({ id: uid('c'), label: 'Registered Mobile', value: old.registeredPhone, isSecret: false });
      if (Array.isArray(app.customFields)) {
        app.customFields.forEach((cf) => {
          if (cf.label || cf.value) {
            migrated.push({
              id: cf.id || uid('c'),
              label: cf.label || 'Field',
              value: cf.value || '',
              isSecret: Boolean(cf.isSecret)
            });
          }
        });
      }
      app.credentials = migrated;
      delete app.customFields;
    }

    const d = app.dates || {};
    if (d.applied !== undefined || d.exam !== undefined || d.result !== undefined) {
      app.dates = {
        submitted: d.submitted || d.applied || '',
        nextEventLabel: d.nextEventLabel || (d.exam ? 'Exam Date' : d.result ? 'Result Date' : ''),
        nextEventDate: d.nextEventDate || d.exam || d.result || ''
      };
    } else {
      app.dates = {
        submitted: d.submitted || '',
        nextEventLabel: d.nextEventLabel || '',
        nextEventDate: d.nextEventDate || ''
      };
    }

    app.documents = Array.isArray(app.documents) ? app.documents : [];
    return app;
  }

  function normalizeDb(loaded) {
    return {
      schemaVersion: 2,
      lastUpdated: loaded?.lastUpdated || new Date().toISOString(),
      applications: Array.isArray(loaded?.applications)
        ? loaded.applications.map(normalizeApp)
        : []
    };
  }

  // --- Warm Paper Eye-Care Mode ---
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

  // --- Preset Chip Builders ---
  function renderPresetChips() {
    const modalChips = $('cred-preset-chips');
    const quickChips = $('qc-preset-chips');
    const docChips = $('doc-preset-chips');

    const credHtml = CRED_PRESETS.map((p, idx) => `
      <button type="button" class="chip ${p.isSecret ? 'chip-secret' : ''}" data-cred-preset="${idx}">
        ${esc(p.label)}
      </button>
    `).join('');

    if (modalChips) modalChips.innerHTML = credHtml;
    if (quickChips) {
      quickChips.innerHTML = CRED_PRESETS.filter((p) => !p.custom)
        .map((p) => `
          <button type="button" class="chip ${p.isSecret ? 'chip-secret' : ''}" data-qc-label="${esc(p.label)}" data-qc-secret="${p.isSecret ? '1' : '0'}">
            ${esc(p.label)}
          </button>
        `)
        .join('');
    }
    if (docChips) {
      docChips.innerHTML = DOC_PRESETS.map((lbl) => `
        <button type="button" class="chip" data-doc-preset="${esc(lbl)}">${esc(lbl)}</button>
      `).join('');
    }
  }

  // --- Stats & Filter Counts ---
  function updateStatsAndCounts() {
    const apps = db.applications || [];
    const totalDocs = apps.reduce((sum, a) => sum + (a.documents?.length || 0), 0);
    const upcomingCount = apps.filter((a) => {
      if (a.status === 'completed' || a.status === 'outcome' || a.status === 'archived') return false;
      return Boolean(getEventCountdown(a.dates?.nextEventDate));
    }).length;

    $('stat-apps').textContent = String(apps.length);
    $('stat-docs').textContent = String(totalDocs);
    $('stat-upcoming').textContent = String(upcomingCount);

    const counts = {
      all: apps.length,
      applied: 0,
      upcoming: 0,
      completed: 0,
      outcome: 0,
      archived: 0
    };
    apps.forEach((a) => {
      if (Object.prototype.hasOwnProperty.call(counts, a.status)) {
        counts[a.status]++;
      }
    });

    document.querySelectorAll('[data-count-for]').forEach((el) => {
      const key = el.dataset.countFor;
      el.textContent = String(counts[key] || 0);
    });
  }

  // --- Drawer ---
  function openDrawer() {
    updateStatsAndCounts();
    $('drawer-backdrop').classList.remove('hidden');
    $('side-drawer').classList.add('open');
    $('side-drawer').setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    $('drawer-backdrop').classList.add('hidden');
    $('side-drawer').classList.remove('open');
    $('side-drawer').setAttribute('aria-hidden', 'true');
  }

  // --- Home View (Minimalist Name-Only Cards) ---
  function renderHome() {
    const listEl = $('apps-list');
    const emptyEl = $('empty-state');
    const q = searchQuery.trim().toLowerCase();

    updateStatsAndCounts();

    const filtered = db.applications
      .filter((app) => activeFilter === 'all' || app.status === activeFilter)
      .filter((app) => {
        if (!q) return true;
        const credsText = (app.credentials || [])
          .map((c) => `${c.label} ${c.isSecret ? '' : c.value}`)
          .join(' ');
        const docsText = (app.documents || []).map((d) => d.label).join(' ');
        const haystack = [
          app.title,
          app.category,
          app.status,
          app.access?.provider,
          app.access?.linkedAccount,
          app.dates?.nextEventLabel,
          app.notes,
          credsText,
          docsText
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));

    if (filtered.length === 0) {
      listEl.innerHTML = '';
      emptyEl.classList.remove('hidden');
      const isFiltering = Boolean(q || activeFilter !== 'all');
      $('empty-title').textContent = isFiltering ? 'No matching records' : 'Your vault is ready';
      $('empty-desc').textContent = isFiltering
        ? 'Try clearing your search or switching back to All.'
        : 'Store exams, jobs, portals, sign-in methods, custom credentials, and documents strictly offline.';
      $('btn-empty-new').classList.toggle('hidden', isFiltering);
      return;
    }

    emptyEl.classList.add('hidden');
    listEl.innerHTML = filtered
      .map((app) => `
        <article class="app-card" data-open-app="${esc(app.id)}">
          <h3 class="app-card-title">${esc(app.title)}</h3>
          <span class="card-chevron" aria-hidden="true">${ICONS.chevronRight}</span>
        </article>
      `)
      .join('');
  }

  function showHome() {
    currentAppId = null;
    revealedSecrets.clear();
    $('view-detail').classList.add('hidden');
    $('view-home').classList.remove('hidden');
    renderHome();
  }

  // --- Detail View ---
  function openDetail(appId, pushState = true) {
    currentAppId = appId;
    revealedSecrets.clear();
    $('view-home').classList.add('hidden');
    $('view-detail').classList.remove('hidden');
    renderDetail();
    window.scrollTo(0, 0);
    if (pushState) {
      history.pushState({ view: 'detail', appId }, '');
    }
  }

  function renderKvRow({ label, value, secretKey = null, isUrl = false, delId = null }) {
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
          ${delId ? `<button type="button" class="btn btn-danger-outline btn-sm" data-del-cred="${esc(delId)}">Remove</button>` : ''}
        </div>
      </div>
    `;
  }

  function renderDetail() {
    const app = getCurrentApp();
    if (!app) {
      showHome();
      return;
    }

    const access = app.access || { method: 'direct', provider: '', linkedAccount: '' };
    const creds = app.credentials || [];
    const dates = app.dates || {};
    const docs = app.documents || [];

    const showCountdown = app.status !== 'completed' && app.status !== 'outcome' && app.status !== 'archived';
    const countdown = showCountdown ? getEventCountdown(dates.nextEventDate) : null;

    const statusOptions = Object.entries(STATUS_LABELS)
      .map(([val, lbl]) => `<option value="${val}" ${app.status === val ? 'selected' : ''}>${lbl}</option>`)
      .join('');

    const accessRows = [
      renderKvRow({ label: 'Portal URL', value: app.portalUrl, isUrl: true }),
      access.method !== 'direct' && access.linkedAccount
        ? renderKvRow({
            label: access.method === 'sso' ? 'Linked Account' : 'Linked Contact',
            value: access.linkedAccount
          })
        : ''
    ].filter(Boolean).join('');

    const credRows = creds.length
      ? creds.map((c) => renderKvRow({
          label: c.label,
          value: c.value,
          secretKey: c.isSecret ? c.id : null,
          delId: c.id
        })).join('')
      : '<p class="hint-text" style="margin:0;">No credentials saved yet. Tap + Add to store a URN, OTR ID, Password, or any field.</p>';

    const docsHtml = docs.length
      ? docs.map((doc) => `
          <div class="doc-item">
            <div class="doc-item-top">
              <span class="doc-badge-icon">${ICONS.file}</span>
              <div>
                <div class="doc-title">${esc(doc.label)}</div>
                <div class="doc-meta">${esc(doc.storedName)} • ${formatBytes(doc.sizeBytes)}</div>
              </div>
            </div>
            <div class="doc-actions">
              <button type="button" class="btn btn-primary btn-sm" data-doc-view="${esc(doc.id)}">${ICONS.eye}<span>View</span></button>
              <button type="button" class="btn btn-outline btn-sm" data-doc-share="${esc(doc.id)}">${ICONS.share}<span>Share</span></button>
              <button type="button" class="btn btn-outline btn-sm" data-doc-download="${esc(doc.id)}">${ICONS.download}<span>Download</span></button>
              <button type="button" class="btn btn-outline btn-sm" data-doc-replace="${esc(doc.id)}">Replace</button>
              <button type="button" class="btn btn-danger-outline btn-sm" data-doc-delete="${esc(doc.id)}">Remove</button>
            </div>
          </div>
        `).join('')
      : '<p class="hint-text" style="margin:0;">No documents uploaded yet. Tap + Upload to store PDFs or images inside this record\'s folder.</p>';

    $('detail-content').innerHTML = `
      <div class="section-card">
        <div class="detail-hero-top">
          <h2 class="detail-hero-title">${esc(app.title)}</h2>
          <div class="badges">
            <span class="badge badge-cat">${esc(CATEGORY_LABELS[app.category] || 'Other')}</span>
            ${countdown ? `<span class="badge ${countdown.cls}">${esc(countdown.label)}</span>` : ''}
          </div>
        </div>
        <div class="detail-hero-footer">
          <div class="mono-path" style="margin:0;">docs/${esc(app.folderSlug)}/</div>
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
        ${accessRows}
      </div>

      <div class="section-card">
        <div class="section-head">
          <h3>${ICONS.key}<span>Credentials &amp; Identifiers</span></h3>
          <button type="button" class="btn btn-outline btn-sm" id="btn-open-qc">+ Add</button>
        </div>
        ${credRows}
      </div>

      <div class="section-card">
        <div class="section-head"><h3>${ICONS.calendar}<span>Dates &amp; Milestones</span></h3></div>
        <div class="dates-grid-2">
          <div class="date-tile">
            <div class="kv-label">Submitted</div>
            <div class="kv-value">${esc(formatDateShort(dates.submitted))}</div>
          </div>
          <div class="date-tile">
            <div class="date-tile-head">
              <div class="kv-label">${esc(dates.nextEventLabel || 'Upcoming Event')}</div>
              ${countdown ? `<span class="badge ${countdown.cls}">${esc(countdown.label)}</span>` : ''}
            </div>
            <div class="kv-value">${esc(formatDateShort(dates.nextEventDate))}</div>
          </div>
        </div>
      </div>

      <div class="section-card">
        <div class="section-head">
          <h3>${ICONS.file}<span>Documents (${docs.length})</span></h3>
          <button type="button" class="btn btn-primary btn-sm" id="btn-open-upload">+ Upload</button>
        </div>
        ${docsHtml}
      </div>

      ${app.notes ? `
        <div class="section-card">
          <div class="section-head"><h3>${ICONS.note}<span>Notes</span></h3></div>
          <div class="kv-value" style="white-space:pre-wrap;">${esc(app.notes)}</div>
        </div>
      ` : ''}
    `;

    $('detail-status-select')?.addEventListener('change', async (e) => {
      app.status = e.target.value;
      app.updatedAt = new Date().toISOString();
      await window.VaultStorage.saveDb(db);
      renderDetail();
      showToast(`Status updated to ${STATUS_LABELS[app.status] || app.status}`);
    });
  }

  // --- Add / Edit Record Modal ---
  function syncAccessFormVisibility() {
    const method = $('field-access-method').value;
    const extraWrap = $('access-extra-wrap');
    const ssoGroup = $('sso-provider-group');
    const customGroup = $('custom-provider-group');
    const otpGroup = $('otp-channel-group');
    const linkedLbl = $('access-linked-label');

    if (method === 'direct') {
      extraWrap.classList.add('hidden');
      return;
    }

    extraWrap.classList.remove('hidden');
    if (method === 'sso') {
      ssoGroup.classList.remove('hidden');
      otpGroup.classList.add('hidden');
      const isOther = $('field-access-provider').value === 'Other';
      customGroup.classList.toggle('hidden', !isOther);
      linkedLbl.textContent = 'Linked Account / Hint';
    } else {
      ssoGroup.classList.add('hidden');
      customGroup.classList.add('hidden');
      otpGroup.classList.remove('hidden');
      linkedLbl.textContent = 'Registered Mobile / Email for OTP';
    }
  }

  function addCredRow(cred = {}, focusValue = false) {
    const row = document.createElement('div');
    row.className = 'cred-row-card';
    row.innerHTML = `
      <div class="cred-row-inputs">
        <input type="text" class="cred-label-input" placeholder="Credential name (e.g. URN)" value="${esc(cred.label || '')}" />
        <input type="text" class="cred-value-input" placeholder="Value" value="${esc(cred.value || '')}" />
      </div>
      <div class="cred-row-bar">
        <label class="checkbox-row" style="margin:0;">
          <input type="checkbox" class="cred-secret-input" ${cred.isSecret ? 'checked' : ''} />
          <span>Mask as secret</span>
        </label>
        <button type="button" class="btn btn-danger-outline btn-sm cred-remove-btn">Remove</button>
      </div>
    `;
    row.querySelector('.cred-remove-btn').addEventListener('click', () => row.remove());
    $('cred-rows-container').appendChild(row);

    if (focusValue) {
      const target = cred.label ? row.querySelector('.cred-value-input') : row.querySelector('.cred-label-input');
      target?.focus();
    }
  }

  function openAppModal(app = null) {
    $('app-form').reset();
    $('cred-rows-container').innerHTML = '';

    if (app) {
      const access = app.access || { method: 'direct', provider: '', linkedAccount: '' };
      $('modal-title').textContent = 'Edit Record';
      $('field-id').value = app.id;
      $('field-title').value = app.title || '';
      $('field-category').value = app.category || 'exam';
      $('field-status').value = app.status || 'applied';
      $('field-portal').value = app.portalUrl || '';

      $('field-access-method').value = access.method || 'direct';
      if (access.method === 'sso') {
        if (KNOWN_SSO_PROVIDERS.includes(access.provider)) {
          $('field-access-provider').value = access.provider;
          $('field-access-custom-provider').value = '';
        } else {
          $('field-access-provider').value = 'Other';
          $('field-access-custom-provider').value = access.provider || '';
        }
      } else if (access.method === 'otp') {
        $('field-otp-channel').value = access.provider || 'Mobile OTP';
      }
      $('field-access-linked').value = access.linkedAccount || '';

      $('field-date-submitted').value = app.dates?.submitted || '';
      $('field-event-label').value = app.dates?.nextEventLabel || '';
      $('field-event-date').value = app.dates?.nextEventDate || '';
      $('field-notes').value = app.notes || '';

      (app.credentials || []).forEach((c) => addCredRow(c, false));
    } else {
      $('modal-title').textContent = 'New Record';
      $('field-id').value = '';
      $('field-access-method').value = 'direct';
      $('field-date-submitted').value = new Date().toISOString().slice(0, 10);
    }

    syncAccessFormVisibility();
    $('app-modal').classList.remove('hidden');
  }

  function closeAppModal() {
    $('app-modal').classList.add('hidden');
  }

  async function handleSaveApp(e) {
    e.preventDefault();
    const id = $('field-id').value;
    const title = $('field-title').value.trim();
    if (!title) return;

    const method = $('field-access-method').value;
    let provider = '';
    if (method === 'sso') {
      const sel = $('field-access-provider').value;
      provider = sel === 'Other' ? ($('field-access-custom-provider').value.trim() || 'Other') : sel;
    } else if (method === 'otp') {
      provider = $('field-otp-channel').value;
    }

    const credentials = [];
    document.querySelectorAll('#cred-rows-container .cred-row-card').forEach((row) => {
      const label = row.querySelector('.cred-label-input').value.trim();
      const value = row.querySelector('.cred-value-input').value.trim();
      const isSecret = row.querySelector('.cred-secret-input').checked;
      if (label || value) {
        credentials.push({ id: uid('c'), label: label || 'Credential', value, isSecret });
      }
    });

    const now = new Date().toISOString();
    const payload = {
      title,
      category: $('field-category').value,
      status: $('field-status').value,
      portalUrl: $('field-portal').value.trim(),
      access: {
        method,
        provider,
        linkedAccount: method === 'direct' ? '' : $('field-access-linked').value.trim()
      },
      credentials,
      dates: {
        submitted: $('field-date-submitted').value,
        nextEventLabel: $('field-event-label').value.trim(),
        nextEventDate: $('field-event-date').value
      },
      notes: $('field-notes').value.trim(),
      updatedAt: now
    };

    try {
      if (id) {
        const existing = db.applications.find((a) => a.id === id);
        if (existing) Object.assign(existing, payload);
      } else {
        const shortRand = Math.random().toString(36).slice(2, 6);
        const newApp = {
          id: uid('app'),
          folderSlug: `${slugify(title)}_${shortRand}`,
          documents: [],
          createdAt: now,
          ...payload
        };
        db.applications.unshift(newApp);
        currentAppId = newApp.id;
      }

      await window.VaultStorage.saveDb(db);
      closeAppModal();
      showToast(id ? 'Record updated' : 'Record saved');

      if (!$('view-detail').classList.contains('hidden')) {
        renderDetail();
      } else {
        openDetail(currentAppId);
      }
    } catch (err) {
      showToast(`Save failed: ${err.message}`);
    }
  }

  // --- Generic Document Upload ---
  function triggerFilePicker(target) {
    pendingDocTarget = target;
    const input = $('doc-file-input');
    input.value = '';
    input.click();
  }

  function buildUniqueFileName(app, label, ext, ignoreDocId = null) {
    const base = fileSlug(label);
    const used = new Set(
      (app.documents || [])
        .filter((d) => d.id !== ignoreDocId)
        .map((d) => d.storedName.toLowerCase())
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
    if (!file || !pendingDocTarget) return;

    const app = db.applications.find((a) => a.id === pendingDocTarget.appId);
    if (!app) return;

    const ext = (file.name.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '') || 'pdf';
    const storedName = buildUniqueFileName(app, pendingDocTarget.label, ext, pendingDocTarget.replaceDocId);

    try {
      showToast('Saving document...');
      const saved = await window.VaultStorage.saveDocument(app.folderSlug, storedName, file);

      app.documents = app.documents || [];
      let oldDoc = null;
      if (pendingDocTarget.replaceDocId) {
        const idx = app.documents.findIndex((d) => d.id === pendingDocTarget.replaceDocId);
        if (idx !== -1) {
          oldDoc = app.documents[idx];
          app.documents.splice(idx, 1);
        }
      }

      if (oldDoc && oldDoc.relativePath !== saved.relativePath) {
        await window.VaultStorage.deleteDocument(oldDoc.relativePath);
      }

      app.documents.push({
        id: uid('doc'),
        label: pendingDocTarget.label,
        storedName,
        relativePath: saved.relativePath,
        mimeType: saved.mimeType,
        sizeBytes: saved.sizeBytes,
        addedAt: new Date().toISOString()
      });
      app.updatedAt = new Date().toISOString();

      await window.VaultStorage.saveDb(db);
      renderDetail();
      showToast(`Saved ${pendingDocTarget.label}`);
    } catch (err) {
      showToast(`Upload failed: ${err.message}`);
    } finally {
      pendingDocTarget = null;
    }
  }

  // --- Event Binding ---
  function bindEvents() {
    $('btn-menu').addEventListener('click', openDrawer);
    $('btn-close-drawer').addEventListener('click', closeDrawer);
    $('drawer-backdrop').addEventListener('click', closeDrawer);

    $('chk-warm-mode')?.addEventListener('change', (e) => {
      setWarmMode(e.target.checked);
      showToast(e.target.checked ? 'Warm Paper Eye-Care enabled' : 'Cool Alabaster theme restored');
    });

    $('btn-new-app').addEventListener('click', () => openAppModal(null));
    $('btn-empty-new').addEventListener('click', () => openAppModal(null));
    $('btn-close-modal').addEventListener('click', closeAppModal);
    $('btn-cancel-modal').addEventListener('click', closeAppModal);
    $('app-form').addEventListener('submit', handleSaveApp);

    $('field-access-method').addEventListener('change', syncAccessFormVisibility);
    $('field-access-provider').addEventListener('change', syncAccessFormVisibility);

    // 1-tap Credential Preset Chips inside Add/Edit Modal
    $('cred-preset-chips').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cred-preset]');
      if (!btn) return;
      const preset = CRED_PRESETS[Number(btn.dataset.credPreset)];
      if (!preset) return;
      addCredRow({ label: preset.custom ? '' : preset.label, value: '', isSecret: preset.isSecret }, true);
    });

    $('search-input').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderHome();
    });

    $('status-filters').addEventListener('click', (e) => {
      const btn = e.target.closest('.pill');
      if (!btn) return;
      document.querySelectorAll('#status-filters .pill').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.status;
      renderHome();
    });

    $('apps-list').addEventListener('click', (e) => {
      const card = e.target.closest('[data-open-app]');
      if (card) openDetail(card.dataset.openApp);
    });

    $('btn-back-home').addEventListener('click', showHome);

    $('btn-edit-app').addEventListener('click', () => {
      const app = getCurrentApp();
      if (app) openAppModal(app);
    });

    $('btn-delete-app').addEventListener('click', async () => {
      const app = getCurrentApp();
      if (!app) return;
      if (!confirm(`Delete "${app.title}" and all its saved documents?`)) return;

      await window.VaultStorage.deleteApplicationFolder(app.folderSlug);
      db.applications = db.applications.filter((a) => a.id !== app.id);
      await window.VaultStorage.saveDb(db);
      showToast('Record deleted');
      showHome();
    });

    // Delegated actions inside Detail View
    $('detail-content').addEventListener('click', async (e) => {
      const app = getCurrentApp();
      if (!app) return;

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

      const delCredBtn = e.target.closest('[data-del-cred]');
      if (delCredBtn) {
        if (!confirm('Remove this credential?')) return;
        app.credentials = (app.credentials || []).filter((c) => c.id !== delCredBtn.dataset.delCred);
        app.updatedAt = new Date().toISOString();
        await window.VaultStorage.saveDb(db);
        renderDetail();
        showToast('Credential removed');
        return;
      }

      if (e.target.closest('#btn-open-qc')) {
        $('quick-cred-form').reset();
        $('quick-cred-modal').classList.remove('hidden');
        return;
      }

      if (e.target.closest('#btn-open-upload')) {
        $('doc-upload-form').reset();
        $('doc-upload-modal').classList.remove('hidden');
        return;
      }

      const viewBtn = e.target.closest('[data-doc-view]');
      if (viewBtn) {
        const doc = app.documents.find((d) => d.id === viewBtn.dataset.docView);
        if (doc) {
          try { await window.VaultStorage.openDocument(doc); }
          catch (err) { showToast(`Open failed: ${err.message}`); }
        }
        return;
      }

      const shareBtn = e.target.closest('[data-doc-share]');
      if (shareBtn) {
        const doc = app.documents.find((d) => d.id === shareBtn.dataset.docShare);
        if (doc) {
          try { await window.VaultStorage.shareDocument(doc, app.title); }
          catch (err) { showToast(`Share failed: ${err.message}`); }
        }
        return;
      }

      const dlBtn = e.target.closest('[data-doc-download]');
      if (dlBtn) {
        const doc = app.documents.find((d) => d.id === dlBtn.dataset.docDownload);
        if (doc) {
          try {
            const loc = await window.VaultStorage.downloadDocument(doc, app.title);
            showToast(`Saved to ${loc}`);
          } catch (err) {
            showToast(`Download failed: ${err.message}`);
          }
        }
        return;
      }

      const replaceBtn = e.target.closest('[data-doc-replace]');
      if (replaceBtn) {
        const doc = app.documents.find((d) => d.id === replaceBtn.dataset.docReplace);
        if (doc) {
          triggerFilePicker({
            appId: app.id,
            label: doc.label,
            replaceDocId: doc.id
          });
        }
        return;
      }

      const delDocBtn = e.target.closest('[data-doc-delete]');
      if (delDocBtn) {
        const doc = app.documents.find((d) => d.id === delDocBtn.dataset.docDelete);
        if (!doc || !confirm(`Remove "${doc.label}" from storage?`)) return;
        await window.VaultStorage.deleteDocument(doc.relativePath);
        app.documents = app.documents.filter((d) => d.id !== doc.id);
        app.updatedAt = new Date().toISOString();
        await window.VaultStorage.saveDb(db);
        renderDetail();
        showToast('Document removed');
      }
    });

    // Quick Add Credential Modal
    const closeQc = () => $('quick-cred-modal').classList.add('hidden');
    $('btn-close-qc').addEventListener('click', closeQc);
    $('btn-cancel-qc').addEventListener('click', closeQc);
    $('qc-preset-chips').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-qc-label]');
      if (!btn) return;
      $('qc-label').value = btn.dataset.qcLabel;
      $('qc-secret').checked = btn.dataset.qcSecret === '1';
      $('qc-value').focus();
    });
    $('quick-cred-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const app = getCurrentApp();
      if (!app) return;
      app.credentials = app.credentials || [];
      app.credentials.push({
        id: uid('c'),
        label: $('qc-label').value.trim(),
        value: $('qc-value').value.trim(),
        isSecret: $('qc-secret').checked
      });
      app.updatedAt = new Date().toISOString();
      await window.VaultStorage.saveDb(db);
      closeQc();
      renderDetail();
      showToast('Credential saved');
    });

    // Generic Document Upload Modal
    const closeDu = () => $('doc-upload-modal').classList.add('hidden');
    $('btn-close-du').addEventListener('click', closeDu);
    $('btn-cancel-du').addEventListener('click', closeDu);
    $('doc-preset-chips').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-doc-preset]');
      if (!btn) return;
      $('du-label').value = btn.dataset.docPreset;
    });
    $('doc-upload-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const app = getCurrentApp();
      const label = $('du-label').value.trim();
      if (!app || !label) return;
      closeDu();
      triggerFilePicker({ appId: app.id, label });
    });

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
      if (!confirm('Restore this ZIP backup? Existing data will be replaced with the backup.')) return;

      try {
        showToast('Restoring vault...');
        const res = await window.VaultStorage.restoreBackupZip(file);
        db = normalizeDb(res.db);
        await window.VaultStorage.saveDb(db);
        closeDrawer();
        showHome();
        showToast(`Restored ${res.restoredApps} records & ${res.restoredDocs} docs`);
      } catch (err) {
        showToast(`Restore failed: ${err.message}`);
      }
    });

    // Android Back Button support
    window.addEventListener('popstate', () => {
      if (!$('app-modal').classList.contains('hidden')) {
        closeAppModal();
      } else if (!$('quick-cred-modal').classList.contains('hidden')) {
        closeQc();
      } else if (!$('doc-upload-modal').classList.contains('hidden')) {
        closeDu();
      } else if ($('side-drawer').classList.contains('open')) {
        closeDrawer();
      } else if (!$('view-detail').classList.contains('hidden')) {
        showHome();
      }
    });
  }

  async function start() {
    initTheme();
    if (window.VaultPin) {
      window.VaultPin.init({ onToast: showToast });
    }
    renderPresetChips();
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
