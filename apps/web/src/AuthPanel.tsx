import { useState, type FormEvent } from 'react';
import { authClient } from './auth';
import { authFailureKind } from './cloudErrors';

type Language = 'en' | 'fr' | 'ar';
type Mode = 'signin' | 'signup';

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
    loading: 'جارٍ التحقق من الجلسة...',
    working: 'يرجى الانتظار...',
    failed: 'تعذر تسجيل الدخول. حاول مجدداً.',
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
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');

    try {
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

    try {
      const result = await authClient.signOut();
      if (result.error) setMessage(t.failed);
    } catch {
      setMessage(t.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="auth-area" aria-label={t.title}>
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
            <div className="auth-tabs">
              <button
                type="button"
                className={mode === 'signin' ? 'selected' : ''}
                onClick={() => { setMode('signin'); setMessage(''); }}
              >
                {t.signin}
              </button>
              <button
                type="button"
                className={mode === 'signup' ? 'selected' : ''}
                onClick={() => { setMode('signup'); setMessage(''); }}
              >
                {t.signup}
              </button>
            </div>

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

              {message && <p className="auth-error" role="alert">{message}</p>}

              <button className="auth-submit" type="submit" disabled={busy}>
                {busy ? t.working : mode === 'signup' ? t.signup : t.submit}
              </button>
            </form>

            <button
              className="auth-switch"
              type="button"
              onClick={() => {
                setMode(mode === 'signin' ? 'signup' : 'signin');
                setMessage('');
              }}
            >
              {mode === 'signin' ? t.switchSignup : t.switchSignin}
            </button>
          </>
        )}

        {message && session?.user && (
          <p className="auth-error" role="alert">{message}</p>
        )}
      </div>
    </section>
  );
}
