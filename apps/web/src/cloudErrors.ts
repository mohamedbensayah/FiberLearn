export type Language = 'en' | 'fr' | 'ar';
export type CloudErrorKind =
  | 'session' | 'limit' | 'missing' | 'conflict' | 'duplicate' | 'invalid' | 'tooLarge' | 'busy' | 'unavailable' | 'network';

export class ApiError extends Error {
  constructor(readonly status: number, readonly currentRevision?: number) {
    super(`HTTP ${status}`);
  }
}

const byStatus: Record<number, CloudErrorKind> = {
  401: 'session', 403: 'limit', 404: 'missing', 413: 'tooLarge', 422: 'invalid', 429: 'busy',
};

export function cloudErrorKind(error: unknown): CloudErrorKind {
  if (!(error instanceof ApiError)) return 'network';
  if (error.status === 409) return error.currentRevision === undefined ? 'duplicate' : 'conflict';
  return byStatus[error.status] ?? 'unavailable';
}

export const cloudErrorMessages: Record<Language, Record<CloudErrorKind, string>> = {
  en: {
    session: 'Your session has expired. Sign in again; your design is still here.',
    limit: 'Project limit reached (100). Delete a project before creating another.',
    missing: 'This project or revision no longer exists. Refresh the list.',
    conflict: 'This project changed elsewhere. Refresh and load the latest version before saving.',
    duplicate: 'A project with this identifier already exists.',
    invalid: 'The server rejected the data as invalid. Check the values of the design.',
    tooLarge: 'This design is too large to save.',
    busy: 'Too many requests. Wait a minute and try again.',
    unavailable: 'The cloud service is unavailable. Your design is still here; try again later.',
    network: 'Connection failed. Check your network; your design is still here.',
  },
  fr: {
    session: 'Votre session a expiré. Reconnectez-vous ; votre conception est conservée.',
    limit: 'Limite de projets atteinte (100). Supprimez un projet avant d’en créer un autre.',
    missing: 'Ce projet ou cette révision n’existe plus. Actualisez la liste.',
    conflict: 'Ce projet a changé ailleurs. Actualisez et chargez la dernière version avant d’enregistrer.',
    duplicate: 'Un projet avec cet identifiant existe déjà.',
    invalid: 'Le serveur a refusé des données invalides. Vérifiez les valeurs de la conception.',
    tooLarge: 'Cette conception est trop volumineuse pour être enregistrée.',
    busy: 'Trop de requêtes. Patientez une minute puis réessayez.',
    unavailable: 'Service cloud indisponible. Votre conception est conservée ; réessayez plus tard.',
    network: 'Échec de connexion. Vérifiez le réseau ; votre conception est conservée.',
  },
  ar: {
    session: 'انتهت الجلسة. سجّل الدخول من جديد، وتصميمك ما زال محفوظاً هنا.',
    limit: 'بلغت الحد الأقصى للمشاريع (100). احذف مشروعاً قبل إنشاء آخر.',
    missing: 'هذا المشروع أو هذه النسخة لم تعد موجودة. حدّث القائمة.',
    conflict: 'تغير المشروع في مكان آخر. حدّث القائمة وحمّل آخر نسخة قبل الحفظ.',
    duplicate: 'يوجد مشروع بالمعرّف نفسه.',
    invalid: 'رفض الخادم البيانات لأنها غير صالحة. راجع قيم التصميم.',
    tooLarge: 'التصميم أكبر من أن يُحفظ.',
    busy: 'طلبات كثيرة. انتظر دقيقة ثم حاول مجدداً.',
    unavailable: 'الخدمة السحابية غير متاحة. تصميمك ما زال هنا، حاول لاحقاً.',
    network: 'فشل الاتصال. تحقق من الشبكة، وتصميمك ما زال هنا.',
  },
};

export type AuthFailure = 'credentials' | 'exists' | 'busy' | 'failed';

/** Maps provider errors to a translated category instead of showing its raw text. */
export function authFailureKind(status: number | undefined, code: string | undefined): AuthFailure {
  if (status === 429) return 'busy';
  if (code?.includes('ALREADY_EXISTS')) return 'exists';
  if (status === 401 || code?.includes('INVALID_EMAIL_OR_PASSWORD')) return 'credentials';
  return 'failed';
}
