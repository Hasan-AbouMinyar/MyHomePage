import { translations } from '../../translations';

const ar = translations.ar.admin;

export const adminText = (key) =>
  key.split('.').reduce((value, part) => (value == null ? value : value[part]), ar) ?? key;

export const getAdminErrorMessage = (error) => {
  const code = error?.code || error?.details?.code || '';
  const message = `${error?.message || ''} ${error?.details?.message || ''}`.toLowerCase();

  if (code === 'missing_config') return adminText('configMissing');
  if (code === '42P01' || code === 'PGRST205' || message.includes('relation') || message.includes('could not find the table')) {
    return message.includes('admin_projects')
      ? 'جدول المشاريع غير موجود بعد. شغّل ملف supabase/schema.sql في Supabase SQL Editor.'
      : adminText('setupMissing');
  }
  if (message.includes('bucket not found')) {
    return 'حاوية الشعارات project-logos غير موجودة. شغّل ملف supabase/schema.sql.';
  }
  if (error?.status === 404) return adminText('projectUrlError');
  if (code === '42501' || message.includes('permission denied') || message.includes('row-level security')) {
    return adminText('setupPermission');
  }
  if (code === 'invalid_credentials' || message.includes('invalid login credentials') || message.includes('invalid credentials')) {
    return adminText('invalidCredentials');
  }
  if (error instanceof TypeError || message.includes('failed to fetch')) {
    return adminText('networkError');
  }
  return adminText('actionError');
};

/** The user closed the passkey sheet (or it timed out): not worth an error. */
export const isPasskeyCancelled = (error) => {
  const text = `${error?.name || ''} ${error?.code || ''} ${error?.message || ''} ${error?.cause?.name || ''}`.toLowerCase();
  return text.includes('notallowederror') || text.includes('aborterror') || text.includes('aborted') || text.includes('cancel');
};

export const getPasskeyErrorMessage = (error) => {
  const text = `${error?.name || ''} ${error?.code || ''} ${error?.message || ''}`.toLowerCase();
  if (text.includes('invalidstateerror') || text.includes('already registered') || text.includes('excluded')) {
    return 'هذا الجهاز مسجّل عنده مفتاح مرور من قبل.';
  }
  if (text.includes('not supported') || text.includes('does not support')) {
    return 'المتصفح هذا ما يدعمش مفاتيح المرور.';
  }
  if (text.includes('session') || error?.status === 401) {
    return 'انتهت الجلسة. سجّل الدخول من جديد وبعدين أضف مفتاح المرور.';
  }
  if (text.includes('passkey') || text.includes('credential') || text.includes('webauthn') || error?.status === 400 || error?.status === 404) {
    return 'تعذّر التحقق بمفتاح المرور. جرّب مرة ثانية أو ادخل بكلمة المرور.';
  }
  return getAdminErrorMessage(error);
};
