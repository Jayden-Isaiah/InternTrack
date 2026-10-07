import { API_URL } from '../config';

/**
 * Transforme une erreur axios en phrase lisible : ce qui s'est passé + quoi faire.
 * Le backend renvoie { message } pour les erreurs simples et { errors: { champ: message } }
 * pour les erreurs de validation.
 */
export function getErrorMessage(error, context) {
  if (error?.response) {
    const { status, data } = error.response;

    if (status === 429) return 'Trop de tentatives. Attends une minute avant de réessayer.';
    if (data?.errors && typeof data.errors === 'object') {
      return Object.values(data.errors).join('\n');
    }
    if (status === 401) {
      return context === 'login'
        ? 'Courriel ou mot de passe incorrect.'
        : 'Ta session a expiré. Reconnecte-toi.';
    }
    if (status === 404) return 'Cette candidature n’existe plus.';
    if (data?.message) return data.message;
    if (status >= 500) return 'Le serveur a rencontré un problème. Réessaie dans un instant.';
    return `Requête refusée (code ${status}).`;
  }

  if (error?.request) {
    return `Impossible de joindre le serveur (${API_URL}). Vérifie que le backend tourne et que ton téléphone est sur le même réseau Wi‑Fi que ton ordinateur.`;
  }

  return 'Une erreur inattendue est survenue.';
}
