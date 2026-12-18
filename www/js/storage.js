(function () {
  const MEDIA_ROOT = 'file:///storage/emulated/0/Android/media/com.appvault.app/AppVault';
  const DATA_PREFIX = 'AppVault';
  const BACKUP_SUBFOLDER = 'AppVault_Backups';
  const EXPORT_SUBFOLDER = 'AppVault_Exports';
  const WEB_DB_KEY = 'appvault_web_db_v4';

  const state = {
    mode: 'web', // 'media' | 'data' | 'web'
    displayPath: 'Browser Local Storage (Preview Mode)',
    webBlobs: {}
  };

  function getPlugins() {
    const cap = window.Capacitor;
    const isNative = Boolean(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
    const plugins = (cap && cap.Plugins) ? cap.Plugins : {};
    return {
      isNative,
      Filesystem: plugins.Filesystem || null,
      Share: plugins.Share || null,
      FileOpener: plugins.FileOpener || null,
      Clipboard: plugins.Clipboard || null
    };
  }

  function cleanRel(relPath) {
    return String(relPath || '').replace(/^\/+/, '');
  }

  function buildFsParams(relPath) {
    const clean = cleanRel(relPath);
    if (state.mode === 'media') {
      return { path: `${MEDIA_ROOT}/${clean}` };
    }
    return {
      path: `${DATA_PREFIX}/${clean}`,
      directory: 'DATA'
    };
  }

  function defaultDb() {
    return {
      schemaVersion: 3,
      lastUpdated: new Date().toISOString(),
      applications: [],
      logins: [],
      masterDocs: []
    };
  }

  function guessMime(fileName) {
    const ext = (fileName.split('.').pop() || '').toLowerCase();
    const map = {
      pdf: 'application/pdf',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      png: 'image/png',
      webp: 'image/webp',
      doc: 'application/msword',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      txt: 'text/plain',
      zip: 'application/zip'
    };
    return map[ext] || 'application/octet-stream';
  }

  function fileToBase64(fileObj) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const res = String(reader.result || '');
        const idx = res.indexOf(',');
        resolve(idx >= 0 ? res.substring(idx + 1) : res);
      };
      reader.onerror = () => reject(new Error('Could not read selected file.'));
      reader.readAsDataURL(fileObj);
    });
  }

  function sanitizeFileName(str) {
    return String(str || 'Document')
      .trim()
      .replace(/[^a-zA-Z0-9._-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 60) || 'Document';
  }

  // Test storage without ever crashing startup on .nomedia or Scoped Storage EACCES
  async function init() {
    const { isNative, Filesystem } = getPlugins();
    if (!isNative || !Filesystem) {
      state.mode = 'web';
      state.displayPath = 'Browser Storage (Install APK for Android Storage)';
      return state;
    }

    // Tier 1: Try Android/media/com.appvault.app/AppVault using a normal non-dot probe file
    try {
      try {
        await Filesystem.mkdir({ path: MEDIA_ROOT, recursive: true });
      } catch {
        // Directory may already exist
      }
      const probePath = `${MEDIA_ROOT}/_vault_probe.tmp`;
      await Filesystem.writeFile({
        path: probePath,
        data: 'ok',
        encoding: 'utf8',
        recursive: true
      });
      try {
        await Filesystem.deleteFile({ path: probePath });
      } catch {
        // Ignore probe cleanup failure
      }

      // Best-effort .nomedia (never blocks startup if Android rejects dotfiles)
      try {
        await Filesystem.writeFile({
          path: `${MEDIA_ROOT}/.nomedia`,
          data: '',
          encoding: 'utf8',
          recursive: true
        });
      } catch {
        // Ignore .nomedia restriction
      }

      state.mode = 'media';
      state.displayPath = 'Internal storage/Android/media/com.appvault.app/AppVault';
      return state;
    } catch {
      // Tier 2 (Bulletproof Permanent Storage — NOT cache, zero permissions, immune to EACCES)
      try {
        await Filesystem.mkdir({
          path: DATA_PREFIX,
          directory: 'DATA',
          recursive: true
        });
      } catch {
        // Directory may already exist
      }

      state.mode = 'data';
      state.displayPath = 'Private App Storage (Permanent • Use Export ZIP for backups)';

      // Keep top-bar badge accurate without requiring any change to app.js
      setTimeout(() => {
        const badge = document.getElementById('storage-badge');
        if (badge) badge.textContent = 'Offline • Device Vault';
      }, 30);

      return state;
    }
  }

  async function writeText(relPath, text) {
    const { Filesystem } = getPlugins();
    await Filesystem.writeFile({
      ...buildFsParams(relPath),
      data: text,
      encoding: 'utf8',
      recursive: true
    });
  }

  async function readText(relPath) {
    const { Filesystem } = getPlugins();
    const res = await Filesystem.readFile({
      ...buildFsParams(relPath),
      encoding: 'utf8'
    });
    return res.data;
  }

  async function writeBase64(relPath, base64) {
    const { Filesystem } = getPlugins();
    await Filesystem.writeFile({
      ...buildFsParams(relPath),
      data: base64,
      recursive: true
    });
  }

  async function readBase64(relPath) {
    const { Filesystem } = getPlugins();
    const res = await Filesystem.readFile(buildFsParams(relPath));
    return res.data;
  }

  async function getNativeUri(relPath) {
    const { Filesystem } = getPlugins();
    const clean = cleanRel(relPath);
    if (state.mode === 'media') {
      return `${MEDIA_ROOT}/${clean}`;
    }
    const res = await Filesystem.getUri({
      path: `${DATA_PREFIX}/${clean}`,
      directory: 'DATA'
    });
    return res.uri;
  }

  // Fallback helper: copy to temp cache ONLY if a strict Android ROM rejects direct FileProvider URI
  async function copyToTempCacheUri(relPath, fallbackName) {
    const { Filesystem } = getPlugins();
    const base64 = await readBase64(relPath);
    const safeName = sanitizeFileName(fallbackName || relPath.split('/').pop() || 'document.pdf');
    const cacheRel = `temp_share/${safeName}`;
    await Filesystem.writeFile({
      path: cacheRel,
      directory: 'CACHE',
      data: base64,
      recursive: true
    });
    const res = await Filesystem.getUri({
      path: cacheRel,
      directory: 'CACHE'
    });
    return res.uri;
  }

  async function loadDb() {
    if (state.mode === 'web') {
      try {
        const raw = localStorage.getItem(WEB_DB_KEY);
        return raw ? JSON.parse(raw) : defaultDb();
      } catch {
        return defaultDb();
      }
    }

    try {
      const raw = await readText('vault_db.json');
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return defaultDb();
      return parsed;
    } catch {
      const fresh = defaultDb();
      await saveDb(fresh);
      return fresh;
    }
  }

  async function saveDb(db) {
    db.schemaVersion = 3;
    db.lastUpdated = new Date().toISOString();
    const json = JSON.stringify(db, null, 2);

    if (state.mode === 'web') {
      localStorage.setItem(WEB_DB_KEY, json);
      return;
    }
    await writeText('vault_db.json', json);
  }

  async function saveDocumentAt(relDir, storedName, fileObj) {
    const cleanDir = cleanRel(relDir).replace(/\/+$/, '');
    const relPath = `${cleanDir}/${storedName}`;
    const mimeType = fileObj.type || guessMime(storedName);
    const base64 = await fileToBase64(fileObj);

    if (state.mode === 'web') {
      state.webBlobs[relPath] = { base64, mimeType };
    } else {
      await writeBase64(relPath, base64);
    }

    return {
      relativePath: relPath,
      mimeType,
      sizeBytes: fileObj.size || 0
    };
  }

  async function deleteDocument(relPath) {
    if (!relPath) return;
    if (state.mode === 'web') {
      delete state.webBlobs[relPath];
      return;
    }
    try {
      const { Filesystem } = getPlugins();
      await Filesystem.deleteFile(buildFsParams(relPath));
    } catch {
      // Ignore if already removed
    }
  }

  async function deleteFolder(relDir) {
    if (!relDir || state.mode === 'web') return;
    try {
      const { Filesystem } = getPlugins();
      await Filesystem.rmdir({
        ...buildFsParams(relDir),
        recursive: true
      });
    } catch {
      // Ignore if folder does not exist
    }
  }

  async function openDocument(doc) {
    const mimeType = doc.mimeType || guessMime(doc.storedName || doc.relativePath || '');

    if (state.mode === 'web') {
      const blobEntry = state.webBlobs[doc.relativePath];
      if (!blobEntry) throw new Error('Preview file is not cached in browser memory.');
      const url = `data:${mimeType};base64,${blobEntry.base64}`;
      window.open(url, '_blank');
      return;
    }

    const { FileOpener } = getPlugins();
    if (!FileOpener) throw new Error('FileOpener plugin is not available.');

    const uri = await getNativeUri(doc.relativePath);
    try {
      await FileOpener.open({
        filePath: uri,
        contentType: mimeType,
        openWithDefault: true
      });
    } catch {
      try {
        await FileOpener.open({
          filePath: uri,
          contentType: mimeType,
          openWithDefault: false
        });
      } catch {
        const cacheUri = await copyToTempCacheUri(doc.relativePath, doc.storedName);
        await FileOpener.open({
          filePath: cacheUri,
          contentType: mimeType,
          openWithDefault: false
        });
      }
    }
  }

  async function shareDocument(doc, contextTitle) {
    if (state.mode === 'web') {
      throw new Error('Native Share works inside the installed Android APK.');
    }
    const { Share } = getPlugins();
    if (!Share) throw new Error('Share plugin is not available.');

    const title = contextTitle ? `${contextTitle} - ${doc.label}` : doc.label;
    const uri = await getNativeUri(doc.relativePath);
    try {
      await Share.share({
        title,
        files: [uri]
      });
    } catch {
      const cacheUri = await copyToTempCacheUri(doc.relativePath, doc.storedName);
      await Share.share({
        title,
        files: [cacheUri]
      });
    }
  }

  async function downloadDocument(doc, contextTitle) {
    const ext = ((doc.storedName || 'file.pdf').split('.').pop() || 'pdf').toLowerCase();
    const prefix = contextTitle ? `${sanitizeFileName(contextTitle)}_` : '';
    const stamp = Date.now().toString(36).slice(-4);
    const cleanName = `${prefix}${sanitizeFileName(doc.label)}_${stamp}.${ext}`;

    if (state.mode === 'web') {
      const entry = state.webBlobs[doc.relativePath];
      if (!entry) throw new Error('File not found in browser preview.');
      const a = document.createElement('a');
      a.href = `data:${entry.mimeType};base64,${entry.base64}`;
      a.download = cleanName;
      a.click();
      return cleanName;
    }

    const { Filesystem, Share } = getPlugins();
    const base64 = await readBase64(doc.relativePath);
    const exportPath = `${EXPORT_SUBFOLDER}/${cleanName}`;

    try {
      await Filesystem.writeFile({
        path: exportPath,
        directory: 'DOCUMENTS',
        data: base64,
        recursive: true
      });
      return `Documents/${exportPath}`;
    } catch {
      // Fallback if Documents is restricted on this Android build: open Share sheet to save anywhere
      const cacheUri = await copyToTempCacheUri(doc.relativePath, cleanName);
      if (Share) {
        await Share.share({ title: cleanName, files: [cacheUri] });
        return 'Share sheet (choose Save to Files / Drive)';
      }
      throw new Error('Could not write to Documents folder.');
    }
  }

  async function collectDocsRecursive(relDir) {
    const { Filesystem } = getPlugins();
    const results = [];
    let files = [];

    try {
      const res = await Filesystem.readdir(buildFsParams(relDir));
      files = res.files || [];
    } catch {
      return results;
    }

    for (const entry of files) {
      if (entry.name === '.nomedia' || entry.name === '_vault_probe.tmp') continue;
      const childRel = `${relDir}/${entry.name}`;
      if (entry.type === 'directory') {
        const nested = await collectDocsRecursive(childRel);
        results.push(...nested);
      } else {
        results.push(childRel);
      }
    }
    return results;
  }

  async function exportBackupZip({ shareAfterSave = false } = {}) {
    if (!window.JSZip) throw new Error('JSZip library failed to load.');
    const zip = new window.JSZip();
    const db = await loadDb();
    zip.file('vault_db.json', JSON.stringify(db, null, 2));

    let docCount = 0;

    if (state.mode === 'web') {
      for (const [relPath, entry] of Object.entries(state.webBlobs)) {
        zip.file(relPath, entry.base64, { base64: true });
        docCount++;
      }
      const blob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
      const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 16);
      const fileName = `AppVault_Backup_${stamp}.zip`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      return { fileName, savedLocation: fileName, docCount };
    }

    const { Filesystem, Share } = getPlugins();
    const docPaths = await collectDocsRecursive('docs');
    for (const relPath of docPaths) {
      const base64 = await readBase64(relPath);
      zip.file(relPath, base64, { base64: true });
      docCount++;
    }

    const zipBase64 = await zip.generateAsync({
      type: 'base64',
      compression: 'STORE'
    });

    const stamp = new Date().toISOString().replace(/[:T]/g, '-').slice(0, 19);
    const fileName = `AppVault_Backup_${stamp}.zip`;
    const exportRelPath = `${BACKUP_SUBFOLDER}/${fileName}`;

    try {
      await Filesystem.writeFile({
        path: exportRelPath,
        directory: 'DOCUMENTS',
        data: zipBase64,
        recursive: true
      });

      if (shareAfterSave && Share) {
        const { uri } = await Filesystem.getUri({
          path: exportRelPath,
          directory: 'DOCUMENTS'
        });
        await Share.share({
          title: 'AppVault Backup',
          files: [uri]
        });
      }

      return {
        fileName,
        savedLocation: `Documents/${exportRelPath}`,
        docCount
      };
    } catch {
      // Fallback: write to Cache and open Share sheet so the backup is never lost
      const cacheRel = `temp_share/${fileName}`;
      await Filesystem.writeFile({
        path: cacheRel,
        directory: 'CACHE',
        data: zipBase64,
        recursive: true
      });
      if (Share) {
        const { uri } = await Filesystem.getUri({
          path: cacheRel,
          directory: 'CACHE'
        });
        await Share.share({
          title: 'AppVault Backup',
          files: [uri]
        });
      }
      return {
        fileName,
        savedLocation: 'Share sheet (save to My Files or Drive)',
        docCount
      };
    }
  }

  async function restoreBackupZip(fileObj) {
    if (!window.JSZip) throw new Error('JSZip library failed to load.');
    const zip = await window.JSZip.loadAsync(fileObj);

    const dbEntry = zip.file('vault_db.json');
    if (!dbEntry) {
      throw new Error('Invalid backup ZIP: vault_db.json not found.');
    }

    const dbText = await dbEntry.async('string');
    let parsed;
    try {
      parsed = JSON.parse(dbText);
      if (!parsed || typeof parsed !== 'object') throw new Error('Bad schema');
    } catch {
      throw new Error('Invalid backup ZIP: vault_db.json is corrupted.');
    }

    await saveDb(parsed);

    if (state.mode === 'media') {
      try {
        await writeText('.nomedia', '');
      } catch {
        // Ignore .nomedia restriction
      }
    }

    let restoredDocs = 0;
    const entries = Object.values(zip.files);

    for (const entry of entries) {
      if (entry.dir) continue;
      const cleanPath = cleanRel(entry.name);
      if (!cleanPath.startsWith('docs/') || cleanPath.includes('..')) continue;

      const base64 = await entry.async('base64');
      if (state.mode === 'web') {
        state.webBlobs[cleanPath] = { base64, mimeType: guessMime(cleanPath) };
      } else {
        await writeBase64(cleanPath, base64);
      }
      restoredDocs++;
    }

    return {
      restoredApps: Array.isArray(parsed.applications) ? parsed.applications.length : 0,
      restoredLogins: Array.isArray(parsed.logins) ? parsed.logins.length : 0,
      restoredDocs,
      db: parsed
    };
  }

  async function copyText(text) {
    const val = String(text || '');
    const { isNative, Clipboard } = getPlugins();

    if (isNative && Clipboard) {
      await Clipboard.write({ string: val });
      return;
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(val);
      return;
    }

    const ta = document.createElement('textarea');
    ta.value = val;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }

  window.VaultStorage = {
    init,
    getState: () => ({ ...state }),
    loadDb,
    saveDb,
    saveDocumentAt,
    deleteDocument,
    deleteFolder,
    openDocument,
    shareDocument,
    downloadDocument,
    exportBackupZip,
    restoreBackupZip,
    copyText
  };
})();
