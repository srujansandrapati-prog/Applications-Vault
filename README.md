# AppVault v2 (Offline Android Application & Document Vault)

100% offline Capacitor 8 Android app with an eye-comfort interface for tracking exams, jobs, credentials, custom fields, and documents:
- **Eye-Comfort Design:** Soft cool alabaster palette + Warm Paper Eye-Care mode for night reading, crisp inline SVG icons, live exam countdown badges, 4-dot document progress, and one-tap ID copy.
- **Strict Local Storage:** Saves `vault_db.json` and per-application folders inside `Internal storage/Android/media/com.appvault.app/AppVault` (browsable in Samsung My Files, hidden from Gallery via `.nomedia`).
- **One-Tap Document Actions:** View, Share, Download, Replace, and Remove for every attached PDF or image.
- **Security:** 4-digit PIN lock (salted SHA-256) + native Android Fingerprint/Biometric quick unlock.
- **Full ZIP Backup & Restore:** Export everything into `Documents/AppVault_Backups/` and restore on any device.

## Build APK via GitHub Actions
1. Upload all files preserving the folder structure to the `main` branch of your GitHub repository.
2. Open the **Actions** tab and wait for **Build AppVault APK** to finish.
3. Download the **AppVault-APK** artifact, extract `app-debug.apk`, and install on Android.
