(function () {
  const THEME_KEY = 'appvault_warm_mode_v1';

  const FIXED_SLOTS = [
    { slot: 'application_form', label: 'Application Form' },
    { slot: 'fee_receipt', label: 'Fee Receipt' },
    { slot: 'admit_card', label: 'Admit Card' },
    { slot: 'scorecard', label: 'Scorecard' }
  ];

  const STATUS_LABELS = {
    applied: 'Applied',
    admit_card_out: 'Admit Card Out',
    exam_done: 'Exam Done',
    result_out: 'Result Out',
    archived: 'Archived'
  };

  const CATEGORY_LABELS = {
    exam: 'Exam',
    job: 'Job',
    account: 'Account',
    other: 'Other'
  };

  const ICONS = {
    key: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="7.5" cy="15.5" r="4.5"/><path d="M11 12l9-9"/><path d="M16 7l2 2"/><path d="M19 4l2 2"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="2"/><line x1="16" y1="3" x2="16" y2="7"/><line x1="8" y1="3" x2="8" y2="7"/><line x1="3" y1="10" x2="21" y2="10"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" aria-hidden="true"><line x1="4" y1="7" x2="20" y2="7"/><circle cx="9" cy="7" r="2"/><line x1="4" y1="17" x2="20" y2="17"/><circle cx="15" cy="17" r="2"/></svg>',
    file: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><polyline points="14 3 14 8 19 8"/></svg>',
    note: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14l-4-3H6a2 2 0 0 1-2-2V5z"/></svg>',
    copy: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    eye: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>',
    download: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>'
  };

  let db = { schemaVersion: 1, lastUpdated: '', applications: [] };
  let activeFilter = 'all';
  let searchQuery = '';
  let currentAppId = null;
  let pendingDocTarget = null;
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

  function getExamCountdown(isoDate) {
    if (!isoDate) return null;
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const target = new Date(parts[0], parts[1] - 1, parts[2]);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffDays = Math.round((target - today) / 86400000);
    if (diffDays < 0) return null;
    if (diffDays === 0) return { label: 'Exam Today', cls: 'badge-countdown-today', days: 0 };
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

  // --- Stats & Filter Counts ---
  function updateStatsAndCounts() {
    const apps = db.applications || [];
    const totalDocs = apps.reduce((sum, a) => sum + (a.documents?.length || 0), 0);
    const upcomingCount = apps.filter((a) => {
      if (a.status === 'exam_done' || a.status === 'result_out' || a.status === 'archived') return false;
      return Boolean(getExamCountdown(a.dates?.exam));
    }).length;

    $('stat-apps').textContent = String(apps.length);
    $('stat-docs').textContent = String(totalDocs);
    $('stat-upcoming').textContent = String(upcomingCount);

    const counts = {
      all: apps.length,
      applied: 0,
      admit_card_out: 0,
      exam_done: 0,
      result_out: 0,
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

  // --- Home View ---
  function renderHome() {
    const listEl = $('apps-list');
    const emptyEl = $('empty-state');
    const q = searchQuery.trim().toLowerCase();

    updateStatsAndCounts();

    const filtered = db.applications
      .filter((app) => activeFilter === 'all' || app.status === activeFilter)
      .filter((app) => {
        if (!q) return true;
        const fieldsText = (app.customFields || [])
          .map((f) => `${f.label} ${f.value}`)
          .join(' ');
        const haystack = [
          app.title,
          app.category,
          app.status,
          app.credentials?.username,
          app.credentials?.registeredEmail,
          app.notes,
          fieldsText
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
      $('empty-title').textContent = isFiltering ? 'No matching applications' : 'Your vault is ready';
      $('empty-desc').textContent = isFiltering
        ? 'Try clearing your search or switching back to the All filter.'
        : 'Store your exam and job applications, login credentials, custom fields, and documents strictly offline on your device.';
      $('btn-empty-new').classList.toggle('hidden', isFiltering);
      return;
    }

    emptyEl.classList.add('hidden');
    listEl.innerHTML = filtered
      .map((app) => {
        const docs = app.documents || [];
        const username = app.credentials?.username || '';
        const showCountdown = app.status !== 'exam_done' && app.status !== 'result_out' && app.status !== 'archived';
        const countdown = showCountdown ? getExamCountdown(app.dates?.exam) : null;

        const filledSlotCount = FIXED_SLOTS.filter((s) => docs.some((d) => d.slot === s.slot)).length;
        const dotsHtml = FIXED_SLOTS.map((s) => {
          const isFilled = docs.some((d) => d.slot === s.slot);
          return `<span class="slot-dot ${isFilled ? 'filled' : ''}" title="${esc(s.label)}"></span>`;
        }).join('');

        return `
          <article class="app-card" data-open-app="${esc(app.id)}">
            <div class="app-card-top">
              <h3 class="app-card-title">${esc(app.title)}</h3>
              <div class="badges">
                <span class="badge badge-cat">${esc(CATEGORY_LABELS[app.category] || 'Other')}</span>
                <span class="badge badge-${esc(app.status)}">${esc(STATUS_LABELS[app.status] || app.status)}</span>
                ${countdown ? `<span class="badge ${countdown.cls}">${esc(countdown.label)}</span>` : ''}
              </div>
            </div>

            ${username ? `
              <div class="app-card-id-row">
                <span class="card-id-text">ID: <strong>${esc(username)}</strong></span>
                <button type="button" class="btn btn-outline btn-xs" data-card-copy="${esc(username)}">
                  ${ICONS.copy}
                  <span>Copy ID</span>
                </button>
              </div>
            ` : ''}

            <div class="app-card-footer">
              <span class="slot-progress">
                <span class="slot-dots">${dotsHtml}</span>
                <span>${filledSlotCount}/4 core docs${docs.length > filledSlotCount ? ` +${docs.length - filledSlotCount}` : ''}</span>
              </span>
              <span>${app.dates?.exam ? `Exam: ${esc(formatDateShort(app.dates.exam))}` : `Applied: ${esc(formatDateShort(app.dates?.applied))}`}</span>
            </div>
          </article>
        `;
      })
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

  function renderKvRow({ label, value, secretKey = null, isUrl = false }) {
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
        </div>
      </div>
    `;
  }

  function renderDocSlotHtml(slotMeta, existingDoc) {
    if (!existingDoc) {
      return `
        <div class="doc-slot">
          <div class="doc-slot-top">
            <div class="doc-slot-title-wrap">
              <span class="doc-badge-icon">${ICONS.file}</span>
              <div>
                <div class="doc-title">${esc(slotMeta.label)}</div>
                <div class="doc-meta">Not attached yet</div>
              </div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-attach-slot="${esc(slotMeta.slot)}" data-attach-label="${esc(slotMeta.label)}">
              + Attach
            </button>
          </div>
        </div>
      `;
    }

    return `
      <div class="doc-slot filled">
        <div class="doc-slot-top">
          <div class="doc-slot-title-wrap">
            <span class="doc-badge-icon">${ICONS.file}</span>
            <div>
              <div class="doc-title">${esc(existingDoc.label)}</div>
              <div class="doc-meta">${esc(existingDoc.storedName)} • ${formatBytes(existingDoc.sizeBytes)}</div>
            </div>
          </div>
        </div>
        <div class="doc-actions">
          <button type="button" class="btn btn-primary btn-sm" data-doc-view="${esc(existingDoc.id)}">${ICONS.eye}<span>View</span></button>
          <button type="button" class="btn btn-outline btn-sm" data-doc-share="${esc(existingDoc.id)}">${ICONS.share}<span>Share</span></button>
          <button type="button" class="btn btn-outline btn-sm" data-doc-download="${esc(existingDoc.id)}">${ICONS.download}<span>Download</span></button>
          <button type="button" class="btn btn-outline btn-sm" data-doc-replace="${esc(existingDoc.id)}">Replace</button>
          <button type="button" class="btn btn-danger-outline btn-sm" data-doc-delete="${esc(existingDoc.id)}">Remove</button>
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

    const creds = app.credentials || {};
    const dates = app.dates || {};
    const customFields = app.customFields || [];
    const docs = app.documents || [];
    const showCountdown = app.status !== 'exam_done' && app.status !== 'result_out' && app.status !== 'archived';
    const countdown = showCountdown ? getExamCountdown(dates.exam) : null;

    const fixedHtml = FIXED_SLOTS.map((slotMeta) => {
      const found = docs.find((d) => d.slot === slotMeta.slot);
      return renderDocSlotHtml(slotMeta, found);
    }).join('');

    const extraDocs = docs.filter((d) => d.slot === 'extra');
    const extraHtml = extraDocs.length
      ? extraDocs.map((d) => renderDocSlotHtml({ slot: 'extra', label: d.label }, d)).join('')
      : '<p class="hint-text" style="margin:6px 0 0;">No extra documents attached.</p>';

    const credRows = [
      renderKvRow({ label: 'Portal URL', value: app.portalUrl, isUrl: true }),
      renderKvRow({ label: 'Username / Reg ID', value: creds.username }),
      renderKvRow({ label: 'Password', value: creds.password, secretKey: 'main_pass' }),
      renderKvRow({ label: 'Registered Email', value: creds.registeredEmail }),
      renderKvRow({ label: 'Registered Phone', value: creds.registeredPhone })
    ]
      .filter(Boolean)
      .join('');

    const customRows = customFields.length
      ? customFields
          .map((cf) => `
            <div class="kv-row">
              <div class="kv-info">
                <div class="kv-label">${esc(cf.label)}</div>
                <div class="kv-value">${cf.isSecret && !revealedSecrets.has(cf.id) ? '••••••••••' : esc(cf.value)}</div>
              </div>
              <div class="kv-actions">
                ${cf.isSecret ? `<button type="button" class="btn btn-outline btn-sm" data-toggle-secret="${esc(cf.id)}">${revealedSecrets.has(cf.id) ? 'Hide' : 'Show'}</button>` : ''}
                <button type="button" class="btn btn-outline btn-sm" data-copy="${esc(cf.value)}">${ICONS.copy}<span>Copy</span></button>
                <button type="button" class="btn btn-danger-outline btn-sm" data-del-cf="${esc(cf.id)}">Remove</button>
              </div>
            </div>
          `)
          .join('')
      : '<p class="hint-text" style="margin:0;">Add OTR IDs, Roll Numbers, Exam Centers, or Security Answers right here.</p>';

    const statusOptions = Object.entries(STATUS_LABELS)
      .map(([val, lbl]) => `<option value="${val}" ${app.status === val ? 'selected' : ''}>${lbl}</option>`)
      .join('');

    $('detail-content').innerHTML = `
      <div class="section-card">
        <div class="app-card-top" style="margin-bottom:4px;">
          <h2 class="app-card-title" style="font-size:1.18rem;">${esc(app.title)}</h2>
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
        <div class="section-head"><h3>${ICONS.key}<span>Login &amp; Portal Details</span></h3></div>
        ${credRows || '<p class="hint-text" style="margin:0;">No credentials saved yet. Tap Edit to add them.</p>'}
      </div>

      <div class="section-card">
        <div class="section-head"><h3>${ICONS.calendar}<span>Key Dates</span></h3></div>
        <div class="dates-grid">
          <div class="date-tile">
            <div class="kv-label">Applied</div>
            <div class="kv-value">${esc(formatDateShort(dates.applied))}</div>
          </div>
          <div class="date-tile">
            <div class="kv-label">Exam / Date</div>
            <div class="kv-value">${esc(formatDateShort(dates.exam))}</div>
          </div>
          <div class="date-tile">
            <div class="kv-label">Result</div>
            <div class="kv-value">${esc(formatDateShort(dates.result))}</div>
          </div>
        </div>
      </div>

      <div class="section-card">
        <div class="section-head">
          <h3>${ICONS.sliders}<span>Custom Fields</span></h3>
          <button type="button" class="btn btn-outline btn-sm" id="btn-open-qf">+ Add Field</button>
        </div>
        ${customRows}
      </div>

      <div class="section-card">
        <div class="section-head">
          <h3>${ICONS.file}<span>Saved Documents</span></h3>
          <button type="button" class="btn btn-outline btn-sm" id="btn-open-ed">+ Extra Doc</button>
        </div>
        ${fixedHtml}
        <div class="form-divider" style="margin-top:14px;">Extra Documents</div>
        ${extraHtml}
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

  // --- Add / Edit Modal ---
  function addCustomFieldRow(field = {}) {
    const row = document.createElement('div');
    row.className = 'custom-field-row';
    row.innerHTML = `
      <div class="custom-field-inputs">
        <input type="text" class="cf-label-input" placeholder="Field name (e.g. OTR ID)" value="${esc(field.label || '')}" />
        <input type="text" class="cf-value-input" placeholder="Value" value="${esc(field.value || '')}" />
      </div>
      <div class="custom-field-bar">
        <label class="checkbox-row" style="margin:0;">
          <input type="checkbox" class="cf-secret-input" ${field.isSecret ? 'checked' : ''} />
          <span>Mask as secret</span>
        </label>
        <button type="button" class="btn btn-danger-outline btn-sm cf-remove-btn">Remove</button>
      </div>
    `;
    row.querySelector('.cf-remove-btn').addEventListener('click', () => row.remove());
    $('custom-fields-container').appendChild(row);
  }

  function openAppModal(app = null) {
    $('app-form').reset();
    $('custom-fields-container').innerHTML = '';
    $('field-password').type = 'password';
    $('btn-toggle-form-pass').textContent = 'Show';

    if (app) {
      $('modal-title').textContent = 'Edit Application';
      $('field-id').value = app.id;
      $('field-title').value = app.title || '';
      $('field-category').value = app.category || 'exam';
      $('field-status').value = app.status || 'applied';
      $('field-portal').value = app.portalUrl || '';
      $('field-username').value = app.credentials?.username || '';
      $('field-password').value = app.credentials?.password || '';
      $('field-email').value = app.credentials?.registeredEmail || '';
      $('field-phone').value = app.credentials?.registeredPhone || '';
      $('field-date-applied').value = app.dates?.applied || '';
      $('field-date-exam').value = app.dates?.exam || '';
      $('field-date-result').value = app.dates?.result || '';
      $('field-notes').value = app.notes || '';
      (app.customFields || []).forEach((cf) => addCustomFieldRow(cf));
    } else {
      $('modal-title').textContent = 'New Application';
      $('field-id').value = '';
      $('field-date-applied').value = new Date().toISOString().slice(0, 10);
    }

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

    const customFields = [];
    document.querySelectorAll('#custom-fields-container .custom-field-row').forEach((row) => {
      const label = row.querySelector('.cf-label-input').value.trim();
      const value = row.querySelector('.cf-value-input').value.trim();
      const isSecret = row.querySelector('.cf-secret-input').checked;
      if (label || value) {
        customFields.push({ id: uid('cf'), label: label || 'Field', value, isSecret });
      }
    });

    const now = new Date().toISOString();
    const payload = {
      title,
      category: $('field-category').value,
      status: $('field-status').value,
      portalUrl: $('field-portal').value.trim(),
      credentials: {
        username: $('field-username').value.trim(),
        password: $('field-password').value,
        registeredEmail: $('field-email').value.trim(),
        registeredPhone: $('field-phone').value.trim()
      },
      dates: {
        applied: $('field-date-applied').value,
        exam: $('field-date-exam').value,
        result: $('field-date-result').value
      },
      customFields,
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
      showToast(id ? 'Application updated' : 'Application saved');

      if (!$('view-detail').classList.contains('hidden')) {
        renderDetail();
      } else {
        openDetail(currentAppId);
      }
    } catch (err) {
      showToast(`Save failed: ${err.message}`);
    }
  }

  // --- Document Attachment ---
  function triggerFilePicker(target) {
    pendingDocTarget = target;
    const input = $('doc-file-input');
    input.value = '';
    input.click();
  }

  async function handleFilePicked(e) {
    const file = e.target.files?.[0];
    if (!file || !pendingDocTarget) return;

    const app = db.applications.find((a) => a.id === pendingDocTarget.appId);
    if (!app) return;

    const ext = (file.name.split('.').pop() || 'pdf').toLowerCase().replace(/[^a-z0-9]/g, '') || 'pdf';
    let storedName;
    if (pendingDocTarget.slot === 'extra') {
      storedName = `extra_${slugify(pendingDocTarget.label)}_${Date.now().toString(36).slice(-3)}.${ext}`;
    } else {
      storedName = `${pendingDocTarget.slot}.${ext}`;
    }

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
      } else if (pendingDocTarget.slot !== 'extra') {
        const idx = app.documents.findIndex((d) => d.slot === pendingDocTarget.slot);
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
        slot: pendingDocTarget.slot,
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
    $('btn-add-custom-row').addEventListener('click', () => addCustomFieldRow());

    $('btn-toggle-form-pass').addEventListener('click', () => {
      const inp = $('field-password');
      const isPwd = inp.type === 'password';
      inp.type = isPwd ? 'text' : 'password';
      $('btn-toggle-form-pass').textContent = isPwd ? 'Hide' : 'Show';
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

    $('apps-list').addEventListener('click', async (e) => {
      const copyIdBtn = e.target.closest('[data-card-copy]');
      if (copyIdBtn) {
        e.stopPropagation();
        await window.VaultStorage.copyText(copyIdBtn.dataset.cardCopy);
        showToast('Registration ID copied');
        return;
      }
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
      showToast('Application deleted');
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

      const delCfBtn = e.target.closest('[data-del-cf]');
      if (delCfBtn) {
        if (!confirm('Remove this custom field?')) return;
        app.customFields = (app.customFields || []).filter((f) => f.id !== delCfBtn.dataset.delCf);
        app.updatedAt = new Date().toISOString();
        await window.VaultStorage.saveDb(db);
        renderDetail();
        showToast('Field removed');
        return;
      }

      if (e.target.closest('#btn-open-qf')) {
        $('quick-field-form').reset();
        $('quick-field-modal').classList.remove('hidden');
        return;
      }

      if (e.target.closest('#btn-open-ed')) {
        $('extra-doc-form').reset();
        $('extra-doc-modal').classList.remove('hidden');
        return;
      }

      const attachBtn = e.target.closest('[data-attach-slot]');
      if (attachBtn) {
        triggerFilePicker({
          appId: app.id,
          slot: attachBtn.dataset.attachSlot,
          label: attachBtn.dataset.attachLabel
        });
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
            slot: doc.slot,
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

    // Quick Add Custom Field Modal
    const closeQf = () => $('quick-field-modal').classList.add('hidden');
    $('btn-close-qf').addEventListener('click', closeQf);
    $('btn-cancel-qf').addEventListener('click', closeQf);
    $('quick-field-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const app = getCurrentApp();
      if (!app) return;
      app.customFields = app.customFields || [];
      app.customFields.push({
        id: uid('cf'),
        label: $('qf-label').value.trim(),
        value: $('qf-value').value.trim(),
        isSecret: $('qf-secret').checked
      });
      app.updatedAt = new Date().toISOString();
      await window.VaultStorage.saveDb(db);
      closeQf();
      renderDetail();
      showToast('Custom field added');
    });

    // Extra Document Modal
    const closeEd = () => $('extra-doc-modal').classList.add('hidden');
    $('btn-close-ed').addEventListener('click', closeEd);
    $('btn-cancel-ed').addEventListener('click', closeEd);
    $('extra-doc-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const app = getCurrentApp();
      const label = $('ed-label').value.trim();
      if (!app || !label) return;
      closeEd();
      triggerFilePicker({ appId: app.id, slot: 'extra', label });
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
        db = res.db;
        closeDrawer();
        showHome();
        showToast(`Restored ${res.restoredApps} apps & ${res.restoredDocs} docs`);
      } catch (err) {
        showToast(`Restore failed: ${err.message}`);
      }
    });

    // Android Back Button support
    window.addEventListener('popstate', () => {
      if (!$('app-modal').classList.contains('hidden')) {
        closeAppModal();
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
    bindEvents();
    try {
      const storageInfo = await window.VaultStorage.init();
      $('drawer-storage-path').textContent = storageInfo.displayPath;
      $('storage-badge').textContent =
        storageInfo.mode === 'media' ? 'Offline • Android/media' :
        storageInfo.mode === 'documents' ? 'Offline • Documents' : 'Browser Preview';

      db = await window.VaultStorage.loadDb();
      renderHome();
    } catch (err) {
      showToast(`Startup error: ${err.message}`);
    }
  }

  document.addEventListener('DOMContentLoaded', start);
})();
