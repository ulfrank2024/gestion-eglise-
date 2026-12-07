// Adresse publique du serveur (backend), utilisée dans les QR codes et les liens.
//
// Un QR code est scanné par un téléphone : il doit contenir une adresse joignable
// depuis internet. On utilise BACKEND_BASE_URL si elle est définie ET n'est pas
// une adresse locale ; sinon on reprend l'adresse par laquelle la requête est
// arrivée (sur Vercel : https://gestion-eglise-yg6t.vercel.app), qui est forcément
// joignable puisque l'admin vient de l'utiliser.
//
// Bug corrigé le 2026-12-06 : BACKEND_BASE_URL absente sur Vercel → les QR codes
// de pointage contenaient http://localhost:5001 (« connexion au serveur impossible »).
const LOCAL_HOST = /^(localhost|127\.0\.0\.1|0\.0\.0\.0|\[::1\])(:\d+)?$/i;

function isLocalUrl(url) {
  try {
    return LOCAL_HOST.test(new URL(url).host);
  } catch {
    return true;
  }
}

function getPublicBackendUrl(req) {
  const fromEnv = (process.env.BACKEND_BASE_URL || '').trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '');
  const host = (req.get('x-forwarded-host') || req.get('host') || '').split(',')[0].trim();
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'https').split(',')[0].trim();
  const fromRequest = host ? `${proto}://${host}` : '';

  // Variable valide et publique → on la garde
  if (fromEnv && !isLocalUrl(fromEnv)) return fromEnv;
  // Sinon, l'adresse réelle de la requête (sauf si elle-même est locale : dev)
  if (fromRequest && !LOCAL_HOST.test(host)) return fromRequest;
  // Développement local
  return fromEnv || fromRequest || 'http://localhost:5001';
}

module.exports = { getPublicBackendUrl, isLocalUrl };
