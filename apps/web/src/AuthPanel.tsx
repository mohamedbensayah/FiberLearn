import { useEffect, useRef, useState, type FormEvent } from 'react';
import { authClient } from './auth';
import { authFailureKind } from './cloudErrors';

type Language = 'en' | 'fr' | 'ar';
type Mode = 'signin' | 'signup' | 'forgot' | 'reset';

const labels = {
  en: {
    title: 'Your FiberLearn account',
    signin: 'Sign in',
    signup: 'Create account',
    name: 'Full name',
    email: 'Email address',
    password: 'Password',
    submit: 'Continue',
    logout: 'Sign out',
    welcome: 'Welcome',
    switchSignin: 'Already have an account? Sign in',
    switchSignup: 'New to FiberLearn? Create an account',
    forgot: 'Forgot password?',
    forgotInstruction: 'Enter your account email address to request a password-reset code.',
    sendResetCode: 'Send reset code',
    resetInstruction: 'Enter the code sent to your email and choose a new password.',
    otp: 'Email code',
    newPassword: 'New password',
    resetPassword: 'Reset password',
    resetCodeSent: 'If an account exists for this address, a reset code has been sent.',
    passwordReset: 'Password updated. Sign in with your new password.',
    backToSignin: 'Back to sign in',
    loading: 'Checking session...',
    working: 'Please wait...',
    failed: 'Authentication failed. Please try again.',
    credentials: 'Wrong email or password.', exists: 'An account with this email already exists.', busy: 'Too many attempts. Wait a minute and try again.',
    signedOut: 'You have signed out.',
  },
  fr: {
    title: 'Votre compte FiberLearn',
    signin: 'Connexion',
    signup: 'Créer un compte',
    name: 'Nom complet',
    email: 'Adresse e-mail',
    password: 'Mot de passe',
    submit: 'Continuer',
    logout: 'Déconnexion',
    welcome: 'Bienvenue',
    switchSignin: 'Déjà inscrit ? Connectez-vous',
    switchSignup: 'Nouveau sur FiberLearn ? Créez un compte',
    forgot: 'Mot de passe oublié ?',
    forgotInstruction: 'Saisissez l’adresse e-mail de votre compte pour demander un code de réinitialisation.',
    sendResetCode: 'Envoyer le code',
    resetInstruction: 'Saisissez le code reçu par e-mail et choisissez un nouveau mot de passe.',
    otp: 'Code reçu par e-mail',
    newPassword: 'Nouveau mot de passe',
    resetPassword: 'Réinitialiser le mot de passe',
    resetCodeSent: 'Si un compte existe pour cette adresse, un code de réinitialisation a été envoyé.',
    passwordReset: 'Mot de passe modifié. Connectez-vous avec le nouveau mot de passe.',
    backToSignin: 'Retour à la connexion',
    loading: 'Vérification de la session...',
    working: 'Veuillez patienter...',
    failed: 'Échec de connexion. Réessayez.',
    credentials: 'E-mail ou mot de passe incorrect.', exists: 'Un compte existe déjà avec cet e-mail.', busy: 'Trop de tentatives. Patientez une minute puis réessayez.',
    signedOut: 'Vous êtes déconnecté.',
  },
  ar: {
    title: 'حسابك في FiberLearn',
    signin: 'تسجيل الدخول',
    signup: 'إنشاء حساب',
    name: 'الاسم الكامل',
    email: 'البريد الإلكتروني',
    password: 'كلمة المرور',
    submit: 'متابعة',
    logout: 'تسجيل الخروج',
    welcome: 'مرحباً بك',
    switchSignin: 'لديك حساب بالفعل؟ سجّل الدخول',
    switchSignup: 'جديد في FiberLearn؟ أنشئ حساباً',
    forgot: 'هل نسيت كلمة المرور؟',
    forgotInstruction: 'أدخل بريد حسابك لطلب رمز استعادة كلمة المرور.',
    sendResetCode: 'إرسال رمز الاستعادة',
    resetInstruction: 'أدخل الرمز الذي وصلك عبر البريد واختر كلمة مرور جديدة.',
    otp: 'رمز البريد الإلكتروني',
    newPassword: 'كلمة المرور الجديدة',
    resetPassword: 'إعادة تعيين كلمة المرور',
    resetCodeSent: 'إذا كان هناك حساب بهذا العنوان، فقد أُرسل رمز الاستعادة.',
    passwordReset: 'تم تحديث كلمة المرور. سجّل الدخول بكلمتك الجديدة.',
    backToSignin: 'العودة إلى تسجيل الدخول',
    loading: 'جارٍ التحقق من الجلسة...',
    working: 'يرجى الانتظار...',
    failed: 'تعذر إكمال العملية. حاول مجدداً.',
    credentials: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.', exists: 'يوجد حساب بهذا البريد الإلكتروني.', busy: 'محاولات كثيرة. انتظر دقيقة ثم حاول مجدداً.',
    signedOut: 'تم تسجيل الخروج.',
  },
};

export default function AuthPanel({ language }: { language: Language }) {
  const t = labels[language];
  const { data: session, isPending } = authClient.useSession();

  const [mode, setMode] = useState<Mode>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [messageSuccess, setMessageSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const area = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false); };
    const onPointer = (event: PointerEvent) => { if (!area.current?.contains(event.target as Node)) setOpen(false); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => { document.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onPointer); };
  }, [open]);

  function changeMode(next: Mode) {
    setMode(next);
    setMessage('');
    setMessageSuccess(false);
    setOtp('');
    setNewPassword('');
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setMessageSuccess(false);

    try {
      if (mode === 'forgot') {
        const { error } = await authClient.forgetPassword.emailOtp({ email });
        if (error) {
          setMessage(t.failed);
        } else {
          setMode('reset');
          setMessage(t.resetCodeSent);
          setMessageSuccess(true);
        }
        return;
      }

      if (mode === 'reset') {
        const { error } = await authClient.emailOtp.resetPassword({
          email,
          otp,
          password: newPassword,
        });
        if (error) {
          setMessage(t.failed);
        } else {
          setPassword('');
          setOtp('');
          setNewPassword('');
          setMode('signin');
          setMessage(t.passwordReset);
          setMessageSuccess(true);
        }
        return;
      }

      const result =
        mode === 'signup'
          ? await authClient.signUp.email({ name, email, password })
          : await authClient.signIn.email({ email, password });

      if (result.error) {
        setMessage(t[authFailureKind(result.error.status, result.error.code)]);
      } else {
        setPassword('');
        setMessage('');
      }
    } catch (error: unknown) {
      const authError = error as { code?: string; status?: number; error?: { code?: string; status?: number } };
      setMessage(t[authFailureKind(authError.status ?? authError.error?.status, authError.code ?? authError.error?.code)]);
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    setBusy(true);
    setMessage('');
    setMessageSuccess(false);

    try {
      const result = await authClient.signOut();
      if (result.error) {
        setMessage(t.failed);
      } else {
        setMessage(t.signedOut);
        setMessageSuccess(true);
      }
    } catch {
      setMessage(t.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="auth-menu" ref={area}>
      <button type="button" className="auth-toggle" aria-expanded={open} aria-controls="auth-panel" onClick={() => setOpen((current) => !current)}>
        {session?.user ? session.user.name || session.user.email : language === 'ar' ? 'دخول' : t.signin}
      </button>
    <section id="auth-panel" className="auth-area" aria-label={t.title} hidden={!open}>
      <div className="auth-card">
        <div className="auth-heading">
          <span className="eyebrow">FIBERLEARN IDENTITY</span>
          <h2>{t.title}</h2>
        </div>

        {isPending ? (
          <p className="auth-message">{t.loading}</p>
        ) : session?.user ? (
          <div className="auth-signed-in">
            <p>{t.welcome}, <strong>{session.user.name || session.user.email}</strong></p>
            <button className="auth-submit" onClick={logout} disabled={busy}>
              {busy ? t.working : t.logout}
            </button>
          </div>
        ) : (
          <>
            {(mode === 'signin' || mode === 'signup') && (
              <div className="auth-tabs">
                <button
                  type="button"
                  className={mode === 'signin' ? 'selected' : ''}
                  onClick={() => changeMode('signin')}
                >
                  {t.signin}
                </button>
                <button
                  type="button"
                  className={mode === 'signup' ? 'selected' : ''}
                  onClick={() => changeMode('signup')}
                >
                  {t.signup}
                </button>
              </div>
            )}

            <form onSubmit={submit} className="auth-form">
              {mode === 'signup' && (
                <label>
                  {t.name}
                  <input
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    required
                  />
                </label>
              )}

              {mode !== 'reset' ? (
                <label>
                  {t.email}
                  <input
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    required
                  />
                </label>
              ) : (
                <label>
                  {t.email}
                  <input type="email" value={email} disabled />
                </label>
              )}

              {(mode === 'signin' || mode === 'signup') && (
                <label>
                  {t.password}
                  <input
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    minLength={8}
                    required
                  />
                </label>
              )}

              {mode === 'forgot' && <p className="auth-message">{t.forgotInstruction}</p>}

              {mode === 'reset' && (
                <>
                  <p className="auth-message">{t.resetInstruction}</p>
                  <label>
                    {t.otp}
                    <input
                      value={otp}
                      onChange={(event) => setOtp(event.target.value)}
                      autoComplete="one-time-code"
                      inputMode="numeric"
                      required
                    />
                  </label>
                  <label>
                    {t.newPassword}
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(event) => setNewPassword(event.target.value)}
                      autoComplete="new-password"
                      minLength={8}
                      required
                    />
                  </label>
                </>
              )}

              {message && (
                <p className={messageSuccess ? 'auth-success' : 'auth-error'} role="status">
                  {message}
                </p>
              )}

              <button className="auth-submit" type="submit" disabled={busy}>
                {busy
                  ? t.working
                  : mode === 'signup'
                    ? t.signup
                    : mode === 'forgot'
                      ? t.sendResetCode
                      : mode === 'reset'
                        ? t.resetPassword
                        : t.submit}
              </button>
            </form>

            {mode === 'signin' && (
              <button className="auth-switch" type="button" onClick={() => changeMode('forgot')}>
                {t.forgot}
              </button>
            )}
            {mode === 'signup' && (
              <button className="auth-switch" type="button" onClick={() => changeMode('signin')}>
                {t.switchSignin}
              </button>
            )}
            {(mode === 'forgot' || mode === 'reset') && (
              <button className="auth-switch" type="button" onClick={() => changeMode('signin')}>
                {t.backToSignin}
              </button>
            )}
          </>
        )}

        {message && session?.user && (
          <p className={messageSuccess ? 'auth-success' : 'auth-error'} role="status">{message}</p>
        )}
      </div>
    </section>
    </div>
  );
}
