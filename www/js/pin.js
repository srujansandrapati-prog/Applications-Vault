(function () {
  const STORAGE_KEY = 'appvault_pin_lock_v1';
  const AUTO_LOCK_MS = 30000;
  const MAX_ATTEMPTS = 5;
  const COOLDOWN_MS = 15000;

  let mode = 'unlock';
  let entry = '';
  let firstEntry = '';
  let failedAttempts = 0;
  let lockedUntil = 0;
  let backgroundedAt = 0;
  let skipNextAutoLock = false;
  let bioHardwareAvailable = false;
  let isBiometricPromptOpen = false;
  let toastFn = () => {};

  const $ = (id) => document.getElementById(id);

  function getBiometricPlugin() {
    return window.Capacitor?.Plugins?.NativeBiometric || null;
  }

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && parsed.hash && parsed.salt ? parsed : null;
    } catch {
      return null;
    }
  }

  function saveConfig(salt, hash, bioEnabled = false) {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ salt, hash, bioEnabled: Boolean(bioEnabled), updatedAt: Date.now() })
    );
  }

  function setBioEnabled(enabled) {
    const cfg = loadConfig();
    if (!cfg) return;
    cfg.bioEnabled = Boolean(enabled);
    cfg.updatedAt = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  }

  function isBioEnabled() {
    const cfg = loadConfig();
    return Boolean(cfg && cfg.bioEnabled);
  }

  function clearConfig() {
    localStorage.removeItem(STORAGE_KEY);
  }

  function hasPin() {
    return Boolean(loadConfig());
  }

  function generateSalt() {
    if (window.crypto && window.crypto.getRandomValues) {
      const bytes = new Uint8Array(12);
      window.crypto.getRandomValues(bytes);
      return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    return String(Date.now()) + '_' + Math.random().toString(36).slice(2);
  }

  async function hashPin(pin, salt) {
    const text = `${salt}:${pin}`;
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(text);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return 'fnv_' + (h >>> 0).toString(16);
  }

  async function verifyPin(pin) {
    const cfg = loadConfig();
    if (!cfg) return true;
    const candidate = await hashPin(pin, cfg.salt);
    return candidate === cfg.hash;
  }

  async function checkBiometricHardware() {
    const bio = getBiometricPlugin();
    if (!bio) return false;
    try {
      const res = await bio.isAvailable();
      return Boolean(res && res.isAvailable);
    } catch {
      return false;
    }
  }

  async function runBiometricPrompt(subtitle) {
    const bio = getBiometricPlugin();
    if (!bio || !bioHardwareAvailable || isBiometricPromptOpen) return false;

    isBiometricPromptOpen = true;
    try {
      await bio.verifyIdentity({
        title: 'Unlock AppVault',
        subtitle: subtitle || 'Confirm your fingerprint to access saved records',
        negativeButtonText: 'Use 4-Digit PIN',
        maxAttempts: 3
      });
      return true;
    } catch {
      return false;
    } finally {
      setTimeout(() => {
        isBiometricPromptOpen = false;
      }, 350);
    }
  }

  async function triggerBiometricUnlock() {
    if (mode !== 'unlock' || !isOverlayOpen() || !isBioEnabled() || !bioHardwareAvailable) {
      return;
    }
    const verified = await runBiometricPrompt('Verify your fingerprint or tap Use 4-Digit PIN');
    if (verified && isOverlayOpen() && mode === 'unlock') {
      failedAttempts = 0;
      lockedUntil = 0;
      closeOverlay();
    }
  }

  function setError(msg, shake = false) {
    const errEl = $('pin-error');
    const dotsEl = $('pin-dots');
    if (errEl) errEl.textContent = msg || '';
    if (shake && dotsEl) {
      dotsEl.classList.remove('pin-shake');
      void dotsEl.offsetWidth;
      dotsEl.classList.add('pin-shake');
    }
  }

  function renderDots() {
    const dots = document.querySelectorAll('#pin-dots .pin-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('filled', idx < entry.length);
    });
  }

  function updateControls() {
    const enabled = hasPin();
    const bioOn = enabled && isBioEnabled() && bioHardwareAvailable;

    const lockBtn = $('btn-lock-now');
    const statusText = $('pin-status-text');
    const setupBtn = $('btn-pin-setup');
    const changeBtn = $('btn-pin-change');
    const removeBtn = $('btn-pin-remove');
    const bioWrap = $('bio-toggle-wrap');
    const bioChk = $('chk-bio-unlock');
    const bioOverlayBtn = $('btn-pin-bio');

    if (lockBtn) lockBtn.classList.toggle('hidden', !enabled);
    if (statusText) {
      if (!enabled) {
        statusText.textContent = 'Disabled • Anyone with your phone can open AppVault.';
      } else if (bioOn) {
        statusText.textContent = 'PIN + Fingerprint active • Auto-locks after 30s.';
      } else {
        statusText.textContent = '4-Digit PIN active • Auto-locks after 30s.';
      }
    }

    if (setupBtn) setupBtn.classList.toggle('hidden', enabled);
    if (changeBtn) changeBtn.classList.toggle('hidden', !enabled);
    if (removeBtn) removeBtn.classList.toggle('hidden', !enabled);

    if (bioWrap) bioWrap.classList.toggle('hidden', !(enabled && bioHardwareAvailable));
    if (bioChk) bioChk.checked = bioOn;
    if (bioOverlayBtn) {
      bioOverlayBtn.classList.toggle('hidden', !(mode === 'unlock' && bioOn));
    }
  }

  function openOverlay(newMode, { autoPromptBio = false } = {}) {
    mode = newMode;
    entry = '';
    if (newMode === 'setup-1') firstEntry = '';

    const titles = {
      'unlock': ['AppVault Locked', 'Enter your 4-digit PIN'],
      'setup-1': ['Set 4-Digit PIN', 'Choose a new 4-digit PIN'],
      'setup-2': ['Confirm PIN', 'Re-enter your 4-digit PIN'],
      'change-verify': ['Change PIN', 'Enter your current 4-digit PIN'],
      'remove-verify': ['Disable PIN Lock', 'Enter your current PIN to turn off lock']
    };

    const [title, subtitle] = titles[newMode] || titles.unlock;
    $('pin-title').textContent = title;
    $('pin-subtitle').textContent = subtitle;
    $('btn-pin-cancel').classList.toggle('hidden', newMode === 'unlock');

    const showBioBtn = newMode === 'unlock' && isBioEnabled() && bioHardwareAvailable;
    $('btn-pin-bio')?.classList.toggle('hidden', !showBioBtn);

    setError('');
    renderDots();
    $('pin-overlay').classList.remove('hidden');

    if (autoPromptBio && showBioBtn) {
      setTimeout(triggerBiometricUnlock, 180);
    }
  }

  function closeOverlay() {
    entry = '';
    firstEntry = '';
    setError('');
    renderDots();
    $('pin-overlay').classList.add('hidden');
  }

  function isOverlayOpen() {
    const overlay = $('pin-overlay');
    return Boolean(overlay && !overlay.classList.contains('hidden'));
  }

  async function processCompletePin() {
    const pin = entry;

    if (mode === 'unlock' || mode === 'change-verify' || mode === 'remove-verify') {
      const now = Date.now();
      if (now < lockedUntil) {
        const secs = Math.ceil((lockedUntil - now) / 1000);
        entry = '';
        renderDots();
        setError(`Too many attempts. Wait ${secs}s.`, true);
        return;
      }

      const ok = await verifyPin(pin);
      if (!ok) {
        failedAttempts++;
        entry = '';
        renderDots();
        if (failedAttempts >= MAX_ATTEMPTS) {
          lockedUntil = Date.now() + COOLDOWN_MS;
          failedAttempts = 0;
          setError('Too many wrong PINs. Wait 15 seconds.', true);
        } else {
          const left = MAX_ATTEMPTS - failedAttempts;
          setError(`Wrong PIN (${left} ${left === 1 ? 'try' : 'tries'} left)`, true);
        }
        return;
      }

      failedAttempts = 0;
      lockedUntil = 0;

      if (mode === 'unlock') {
        closeOverlay();
      } else if (mode === 'change-verify') {
        openOverlay('setup-1');
      } else if (mode === 'remove-verify') {
        clearConfig();
        updateControls();
        closeOverlay();
        toastFn('PIN and biometric lock disabled');
      }
      return;
    }

    if (mode === 'setup-1') {
      firstEntry = pin;
      openOverlay('setup-2');
      return;
    }

    if (mode === 'setup-2') {
      if (pin !== firstEntry) {
        openOverlay('setup-1');
        setError('PINs did not match. Enter a new PIN again.', true);
        return;
      }
      const keepBio = isBioEnabled();
      const salt = generateSalt();
      const hash = await hashPin(pin, salt);
      saveConfig(salt, hash, keepBio);
      updateControls();
      closeOverlay();
      toastFn('4-digit PIN lock saved');
    }
  }

  function handleDigit(digit) {
    if (!isOverlayOpen() || entry.length >= 4) return;
    setError('');
    entry += digit;
    renderDots();
    if (entry.length === 4) {
      setTimeout(processCompletePin, 90);
    }
  }

  function handleBackspace() {
    if (!isOverlayOpen() || !entry.length) return;
    entry = entry.slice(0, -1);
    setError('');
    renderDots();
  }

  function handleClear() {
    if (!isOverlayOpen()) return;
    entry = '';
    setError('');
    renderDots();
  }

  function lockNow() {
    if (!hasPin()) return;
    openOverlay('unlock', { autoPromptBio: false });
  }

  function bindEvents() {
    const keypad = $('pin-keypad');
    if (keypad) {
      keypad.addEventListener('click', (e) => {
        const keyBtn = e.target.closest('[data-pin-key]');
        if (!keyBtn) return;
        const val = keyBtn.dataset.pinKey;
        if (val === 'back') handleBackspace();
        else if (val === 'clear') handleClear();
        else handleDigit(val);
      });
    }

    $('btn-pin-bio')?.addEventListener('click', triggerBiometricUnlock);

    $('btn-pin-cancel')?.addEventListener('click', () => {
      if (mode !== 'unlock') closeOverlay();
    });

    $('btn-lock-now')?.addEventListener('click', lockNow);

    $('btn-pin-setup')?.addEventListener('click', () => {
      $('btn-close-drawer')?.click();
      openOverlay('setup-1');
    });

    $('btn-pin-change')?.addEventListener('click', () => {
      $('btn-close-drawer')?.click();
      openOverlay('change-verify');
    });

    $('btn-pin-remove')?.addEventListener('click', () => {
      $('btn-close-drawer')?.click();
      openOverlay('remove-verify');
    });

    $('chk-bio-unlock')?.addEventListener('change', async (e) => {
      const wantEnable = e.target.checked;
      if (!wantEnable) {
        setBioEnabled(false);
        updateControls();
        toastFn('Fingerprint unlock disabled');
        return;
      }

      const ok = await runBiometricPrompt('Confirm your fingerprint to enable quick unlock');
      if (ok) {
        setBioEnabled(true);
        updateControls();
        toastFn('Fingerprint unlock enabled');
      } else {
        e.target.checked = false;
        toastFn('Fingerprint verification cancelled');
      }
    });

    // Pause auto-lock during native file picking, PDF viewing, or sharing
    document.addEventListener('click', (e) => {
      if (e.target.closest('[data-doc-replace], [data-doc-view], [data-doc-share], #btn-export-zip, #btn-restore-zip, #doc-upload-form button[type="submit"]')) {
        skipNextAutoLock = true;
      }
    }, true);

    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'doc-upload-form') {
        skipNextAutoLock = true;
      }
    }, true);

    document.addEventListener('visibilitychange', () => {
      if (!hasPin() || isBiometricPromptOpen) return;
      if (document.visibilityState === 'hidden') {
        backgroundedAt = Date.now();
      } else if (document.visibilityState === 'visible') {
        if (skipNextAutoLock) {
          skipNextAutoLock = false;
          backgroundedAt = 0;
          return;
        }
        if (backgroundedAt && Date.now() - backgroundedAt >= AUTO_LOCK_MS && !isOverlayOpen()) {
          openOverlay('unlock', { autoPromptBio: true });
        }
        backgroundedAt = 0;
      }
    });

    document.addEventListener('keydown', (e) => {
      if (!isOverlayOpen()) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape' && mode !== 'unlock') {
        e.preventDefault();
        closeOverlay();
      }
    });
  }

  function init({ onToast } = {}) {
    if (typeof onToast === 'function') toastFn = onToast;
    bindEvents();

    if (hasPin()) {
      openOverlay('unlock', { autoPromptBio: false });
    }

    updateControls();

    checkBiometricHardware().then((available) => {
      bioHardwareAvailable = available;
      updateControls();
      if (available && isOverlayOpen() && mode === 'unlock' && isBioEnabled()) {
        setTimeout(triggerBiometricUnlock, 150);
      }
    });
  }

  window.VaultPin = { init, lockNow, hasPin };
})();
