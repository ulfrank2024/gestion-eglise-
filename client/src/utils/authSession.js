import { api } from '../api/api';
import { supabase } from '../supabaseClient';

/**
 * Connexion via NOTRE serveur (Vercel) plutôt que directement via Supabase.
 *
 * Pourquoi : certains appareils / réseaux n'arrivent pas à joindre
 * `*.supabase.co` depuis le navigateur (Safari affiche alors « Load failed »),
 * alors que notre serveur, lui, est joignable. Le serveur fait la connexion
 * Supabase à leur place et renvoie la session.
 *
 * - Stocke le token dans localStorage (lu par l'intercepteur Axios)
 * - Donne aussi la session au client Supabase du navigateur, sans bloquer :
 *   elle ne sert qu'aux envois d'images directs vers Supabase Storage.
 */
export async function loginThroughServer(email, password) {
  const response = await api.auth.login({ email, password });
  const session = response?.session;

  if (!session?.access_token) {
    throw new Error('error_login_failed');
  }

  localStorage.setItem('supabase.auth.token', JSON.stringify({
    access_token: session.access_token,
    user: response.user || session.user,
  }));

  // Non bloquant : si Supabase est injoignable depuis cet appareil,
  // la connexion à l'application fonctionne quand même.
  supabase.auth
    .setSession({ access_token: session.access_token, refresh_token: session.refresh_token })
    .catch(() => {});

  return response;
}

/**
 * Déconnexion locale du client Supabase du navigateur, sans appel réseau
 * (ne peut donc pas bloquer si Supabase est injoignable).
 */
export function localSupabaseSignOut() {
  return supabase.auth.signOut({ scope: 'local' }).catch(() => {});
}
