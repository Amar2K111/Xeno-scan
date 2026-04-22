/**
 * Redirige le port 8081 du téléphone vers le PC (adb reverse).
 * À utiliser quand l'app reste sur le splash car le bundle ne charge pas :
 * l'app en debug demande le JS à 127.0.0.1:8081 ; sur le device c'est le device, pas le PC.
 * Avec le reverse, 127.0.0.1:8081 sur le téléphone pointe vers le Metro du PC.
 * Prérequis : téléphone connecté en USB, Metro pas encore obligatoire.
 */
const path = require('path');
const { execSync } = require('child_process');

const adb = process.env.ANDROID_HOME
  ? path.join(process.env.ANDROID_HOME, 'platform-tools', 'adb')
  : process.env.LOCALAPPDATA
    ? path.join(process.env.LOCALAPPDATA, 'Android', 'Sdk', 'platform-tools', 'adb.exe')
    : 'adb';

try {
  execSync(`"${adb}" reverse tcp:8081 tcp:8081`, { stdio: 'inherit', shell: true });
  console.log('OK. Démarrez Metro (npx expo start --dev-client) puis ouvrez l\'app sur le téléphone.');
} catch (e) {
  console.error('Échec. Vérifiez qu\'un appareil est connecté en USB (adb devices).');
  process.exit(e.status || 1);
}
