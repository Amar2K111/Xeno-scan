/**
 * Installe l'APK sur le device connecté en copiant d'abord vers un chemin sans espaces.
 * Utile quand "npx expo run:android" échoue à l'étape adb install (ex: chemin avec espaces sous Windows).
 * Usage: node scripts/install-android-apk.js
 * Ou: npm run android:install
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execSync } = require('child_process');

const projectRoot = path.resolve(__dirname, '..');
const apkPath = path.join(projectRoot, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');

if (!fs.existsSync(apkPath)) {
  console.error('APK non trouvé. Lancez d\'abord: npx expo run:android --no-bundler');
  process.exit(1);
}

const tmpApk = path.join(os.tmpdir(), 'app-debug.apk');
fs.copyFileSync(apkPath, tmpApk);

const adb = process.env.ANDROID_HOME
  ? path.join(process.env.ANDROID_HOME, 'platform-tools', 'adb')
  : process.env.LOCALAPPDATA
    ? path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk', 'platform-tools', 'adb.exe')
    : 'adb';

try {
  execSync(`"${adb}" install -r -d "${tmpApk}"`, { stdio: 'inherit', shell: true });
  console.log('Installation réussie.');

  // Rediriger le port 8081 du téléphone vers le PC pour que l'app puisse charger le bundle Metro.
  // Sans ça, l'app en debug demande 127.0.0.1:8081 sur le device = le device lui-même → bundle ne charge pas.
  try {
    execSync(`"${adb}" reverse tcp:8081 tcp:8081`, { stdio: 'inherit', shell: true });
    console.log('Port 8081 redirigé (adb reverse). Démarrez Metro puis ouvrez l\'app sur le téléphone.');
  } catch (reverseErr) {
    console.warn('Installation OK mais adb reverse a échoué. Connectez le téléphone en USB et lancez: npm run android:reverse');
  }
} catch (e) {
  process.exit(e.status || 1);
} finally {
  try { fs.unlinkSync(tmpApk); } catch (_) {}
}
