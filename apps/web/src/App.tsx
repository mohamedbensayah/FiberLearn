import { lazy, Suspense, useEffect, useState } from 'react';
import AuthPanel from './AuthPanel';
import Workspace, { type WorkspacePage } from './Workspace';
import { Link, useLocation } from 'react-router-dom';

const OpticsLab = lazy(() => import('./OpticsLab'));
const PonDesigner = lazy(() => import('./PonDesigner'));

type Language = 'en' | 'fr' | 'ar';

const translations = {
  en: {
    subtitle: 'FIBER OPTICS LEARNING PLATFORM',
    overview: 'Overview',
    learning: 'Learning Center',
    network: 'Network Designer',
    calculator: 'Optical Calculator',
    simulator: 'Fault Simulator',
    reports: 'Engineering Reports',
    welcome: 'Explore the world of',
    fiber: 'Fiber Optics.',
    description: 'Learn, design and simulate optical networks through one interactive engineering platform.',
    start: 'Start learning',
    explore: 'Explore technologies',
    modules: 'Learning modules',
    modulesText: 'Explore the main areas of fiber optic technology.',
    fundamentals: 'Fiber Fundamentals',
    fundamentalsText: 'Understand optical fiber, light propagation, attenuation and dispersion.',
    access: 'Access Networks',
    accessText: 'Explore FTTH, FTTx, GPON, XG-PON and XGS-PON architectures.',
    components: 'Optical Components',
    componentsText: 'Learn about OLT, ONT, ODF, splitters, connectors and splices.',
    measurements: 'Measurements',
    measurementsText: 'Understand OTDR, optical power meters and insertion loss.',
    design: 'Network Design',
    designText: 'Build optical topologies and explore link parameters.',
    simulation: 'Simulation Lab',
    simulationText: 'Study network behavior through educational scenarios.',
    status: 'System status',
    api: 'API connection',
    connected: 'Connected',
    disconnected: 'Unavailable',
    loading: 'Checking...',
    version: 'Platform version',
    local: 'Local learning environment',
    footer: 'Open knowledge. Practical engineering. Shared learning.',
    language: 'Language'
  },
  fr: {
    subtitle: 'PLATEFORME D’APPRENTISSAGE DE LA FIBRE OPTIQUE',
    overview: 'Vue générale',
    learning: 'Centre d’apprentissage',
    network: 'Conception réseau',
    calculator: 'Calculateur optique',
    simulator: 'Simulateur de pannes',
    reports: 'Rapports techniques',
    welcome: 'Explorez le monde de la',
    fiber: 'fibre optique.',
    description: 'Apprenez, concevez et simulez des réseaux optiques dans une plateforme technique interactive.',
    start: 'Commencer',
    explore: 'Explorer les technologies',
    modules: 'Modules d’apprentissage',
    modulesText: 'Explorez les principaux domaines de la fibre optique.',
    fundamentals: 'Fondamentaux',
    fundamentalsText: 'Fibre optique, propagation de la lumière, atténuation et dispersion.',
    access: 'Réseaux d’accès',
    accessText: 'Découvrez FTTH, FTTx, GPON, XG-PON et XGS-PON.',
    components: 'Composants optiques',
    componentsText: 'OLT, ONT, ODF, répartiteurs, connecteurs et épissures.',
    measurements: 'Mesures',
    measurementsText: 'OTDR, photomètres optiques et pertes d’insertion.',
    design: 'Conception réseau',
    designText: 'Créez des topologies optiques et étudiez leurs paramètres.',
    simulation: 'Laboratoire de simulation',
    simulationText: 'Étudiez le comportement du réseau avec des scénarios pédagogiques.',
    status: 'État du système',
    api: 'Connexion API',
    connected: 'Connecté',
    disconnected: 'Indisponible',
    loading: 'Vérification...',
    version: 'Version plateforme',
    local: 'Environnement local',
    footer: 'Connaissance ouverte. Ingénierie pratique. Apprentissage partagé.',
    language: 'Langue'
  },
  ar: {
    subtitle: 'منصة تعلم الألياف البصرية',
    overview: 'الرئيسية',
    learning: 'مركز التعلم',
    network: 'تصميم الشبكات',
    calculator: 'الحسابات الضوئية',
    simulator: 'محاكي الأعطال',
    reports: 'التقارير الهندسية',
    welcome: 'اكتشف عالم',
    fiber: 'الألياف البصرية.',
    description: 'تعلّم وصمّم وحاكِ الشبكات الضوئية من خلال منصة هندسية تفاعلية واحدة.',
    start: 'ابدأ التعلم',
    explore: 'استكشف التقنيات',
    modules: 'الوحدات التعليمية',
    modulesText: 'استكشف أهم مجالات وتقنيات الألياف البصرية.',
    fundamentals: 'أساسيات الألياف البصرية',
    fundamentalsText: 'افهم الألياف الضوئية وانتشار الضوء والتوهين والتشتت.',
    access: 'شبكات النفاذ',
    accessText: 'اكتشف FTTH وFTTx وGPON وXG-PON وXGS-PON.',
    components: 'المكونات الضوئية',
    componentsText: 'تعرف على OLT وONT وODF والمقسمات والموصلات واللحام.',
    measurements: 'القياسات الضوئية',
    measurementsText: 'افهم OTDR ومقياس القدرة الضوئية وخسائر الإدخال.',
    design: 'تصميم الشبكات',
    designText: 'أنشئ مخططات الشبكات الضوئية واستكشف معلماتها.',
    simulation: 'مختبر المحاكاة',
    simulationText: 'ادرس سلوك الشبكات من خلال سيناريوهات تعليمية.',
    status: 'حالة النظام',
    api: 'اتصال API',
    connected: 'متصل',
    disconnected: 'غير متاح',
    loading: 'جارٍ الفحص...',
    version: 'إصدار المنصة',
    local: 'بيئة تعلم محلية',
    footer: 'معرفة مفتوحة. هندسة تطبيقية. تعلم مشترك.',
    language: 'اللغة'
  }
};

const modules = [
  { icon: '◈', title: 'fundamentals', description: 'fundamentalsText', tag: 'FIBER BASICS' },
  { icon: '⌘', title: 'access', description: 'accessText', tag: 'FTTH / GPON' },
  { icon: '◇', title: 'components', description: 'componentsText', tag: 'HARDWARE' },
  { icon: '⌁', title: 'measurements', description: 'measurementsText', tag: 'OTDR / POWER' },
  { icon: '▦', title: 'design', description: 'designText', tag: 'TOPOLOGY' },
  { icon: '◎', title: 'simulation', description: 'simulationText', tag: 'LABORATORY' }
] as const;

const moduleRoutes: Record<(typeof modules)[number]['title'], string> = {
  fundamentals: '/learning', access: '/learning', components: '/learning',
  measurements: '/measurements', design: '/network', simulation: '/simulator',
};

const validWorkspacePages: WorkspacePage[] = [
  'learning', 'network', 'calculator', 'simulator', 'measurements', 'reports'
];

function SectionPage({ path, language }: { path: string; language: Language }) {
  const normalizedPath = path.replace(/\/+$/, '') || '/';
  const routePages: Record<string, WorkspacePage> = {
    '/learning': 'learning', '/network': 'network', '/calculator': 'calculator',
    '/simulator': 'simulator', '/measurements': 'measurements', '/reports': 'reports'
  };
  if (normalizedPath === '/lab') {
    return <Suspense fallback={<section className="workspace-page">…</section>}><OpticsLab language={language} /></Suspense>;
  }
  if (normalizedPath === '/topology') {
    return <Suspense fallback={<section className="workspace-page">…</section>}><PonDesigner language={language} /></Suspense>;
  }
  const page = routePages[normalizedPath];
  if (page && validWorkspacePages.includes(page)) {
    return <Workspace page={page} language={language} />;
  }
  const missing = {
    en: { title: 'Page not found', back: 'Back to overview' },
    fr: { title: 'Page introuvable', back: 'Retour à l’accueil' },
    ar: { title: 'الصفحة غير موجودة', back: 'العودة إلى الرئيسية' },
  }[language];
  return <section className="modules-section route-page"><div className="eyebrow">404</div><h1>{missing.title}</h1><Link className="button primary" to="/">{missing.back}</Link></section>;
}

export default function App() {
  const location = useLocation();
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('fiberlearn.language');
      if (saved === 'en' || saved === 'fr' || saved === 'ar') return saved;
    } catch { /* Storage is optional. */ }
    return 'en';
  });
  const [apiStatus, setApiStatus] = useState<'loading' | 'connected' | 'disconnected'>('loading');
  const [menuOpen, setMenuOpen] = useState(false);
  const activePath = location.pathname.replace(/\/+$/, '') || '/';
  const t = translations[language];
  const rtl = language === 'ar';

  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem('fiberlearn.language', language); } catch { /* Storage is optional. */ }
  }, [language]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let active = true;

    const checkApi = async () => {
      try {
        const response = await fetch('/api/v1/health');
        if (!response.ok) throw new Error('API unavailable');
        if (active) setApiStatus('connected');
      } catch {
        if (active) setApiStatus('disconnected');
      }
    };

    checkApi();
    const interval = window.setInterval(checkApi, 15000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  return (
    <main className={rtl ? 'app rtl' : 'app'} dir={rtl ? 'rtl' : 'ltr'}>
      <header className="topbar">
        <Link className="brand" to="/">
          <span className="brand-mark">F</span>
          <span>Fiber<span className="brand-light">Learn</span></span>
        </Link>

        <button type="button" className="menu-toggle" aria-label={language === 'ar' ? 'فتح القائمة' : language === 'fr' ? 'Ouvrir le menu' : 'Open navigation'} aria-expanded={menuOpen} aria-controls="primary-navigation" onClick={() => setMenuOpen((open) => !open)}>
          <span></span><span></span><span></span>
        </button>
        <nav id="primary-navigation" className={`main-nav ${menuOpen ? 'open' : ''}`} aria-label="Primary navigation">
          <Link to="/" className={activePath === '/' ? 'active' : undefined} aria-current={activePath === '/' ? 'page' : undefined}>{t.overview}</Link>
          <Link to="/learning" className={activePath === '/learning' ? 'active' : undefined} aria-current={activePath === '/learning' ? 'page' : undefined}>{t.learning}</Link>
          <Link to="/lab" className={activePath === '/lab' ? 'active' : undefined} aria-current={activePath === '/lab' ? 'page' : undefined}>{language === 'ar' ? 'المختبر' : language === 'fr' ? 'Laboratoire' : 'Optics Lab'}</Link>
          <Link to="/network" className={activePath === '/network' ? 'active' : undefined} aria-current={activePath === '/network' ? 'page' : undefined}>{t.network}</Link>
          <Link to="/topology" className={activePath === '/topology' ? 'active' : undefined} aria-current={activePath === '/topology' ? 'page' : undefined}>PON</Link>
          <Link to="/calculator" className={activePath === '/calculator' ? 'active' : undefined} aria-current={activePath === '/calculator' ? 'page' : undefined}>{t.calculator}</Link>
          <Link to="/simulator" className={activePath === '/simulator' ? 'active' : undefined} aria-current={activePath === '/simulator' ? 'page' : undefined}>{t.simulator}</Link>
          <Link to="/measurements" className={activePath === '/measurements' ? 'active' : undefined} aria-current={activePath === '/measurements' ? 'page' : undefined}>{language === 'ar' ? 'القياسات' : language === 'fr' ? 'Mesures' : 'Measurements'}</Link>
          <Link to="/reports" className={activePath === '/reports' ? 'active' : undefined} aria-current={activePath === '/reports' ? 'page' : undefined}>{t.reports}</Link>
        </nav>

        <div className="header-actions">
          <label className="language-label" htmlFor="language">{t.language}</label>
          <select
            id="language"
            value={language}
            onChange={(event) => setLanguage(event.target.value as Language)}
            aria-label={t.language}
          >
            <option value="en">EN</option>
            <option value="fr">FR</option>
            <option value="ar">AR</option>
          </select>
        </div>
      </header>

      <AuthPanel language={language} />

      {activePath === "/" ? (
        <>
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="eyebrow"><span className="pulse"></span>{t.subtitle}</div>
          <h1>{t.welcome}<br /><span>{t.fiber}</span></h1>
          <p>{t.description}</p>
          <div className="hero-actions">
            <Link className="button primary" to="/learning">{t.start} <span>↗</span></Link>
            <Link className="button secondary" to="/lab">{t.explore}</Link>
          </div>
          <div className="hero-meta">
            <span>✦ {t.local}</span>
            <span>•</span>
            <span>OPEN SOURCE</span>
          </div>
        </div>

        <div className="hero-visual" aria-label="Optical fiber illustration">
          <div className="orbit orbit-one"></div>
          <div className="orbit orbit-two"></div>
          <div className="fiber-core">
            <div className="fiber-light"></div>
            <div className="fiber-line"></div>
          </div>
          <div className="visual-label label-top">OPTICAL SIGNAL</div>
          <div className="visual-label label-bottom">LIGHT TRANSMISSION</div>
          <div className="visual-dot dot-one"></div>
          <div className="visual-dot dot-two"></div>
          <div className="visual-dot dot-three"></div>
        </div>
      </section>

      <section className="modules-section" id="modules">
        <div className="section-heading">
          <div>
            <div className="eyebrow">LEARN · DESIGN · SIMULATE</div>
            <h2>{t.modules}</h2>
            <p>{t.modulesText}</p>
          </div>
          <span className="module-count">06 MODULES</span>
        </div>

        <div className="module-grid">
          {modules.map((module, index) => (
            <article className="module-card" key={module.title}>
              <div className="card-top">
                <span className="module-icon">{module.icon}</span>
                <span className="module-number">0{index + 1}</span>
              </div>
              <div className="module-tag">{module.tag}</div>
              <h3>{t[module.title]}</h3>
              <p>{t[module.description]}</p>
              <Link to={moduleRoutes[module.title]} className="card-link" aria-label={t[module.title]}>↗</Link>
            </article>
          ))}
        </div>
      </section>

      <section className="status-section" id="status">
        <div>
          <div className="eyebrow">{t.status}</div>
          <h2>FiberLearn <span>0.1.0</span></h2>
        </div>
        <div className="status-items">
          <div className="status-item">
            <span className="status-indicator"></span>
            <div><small>{t.api}</small><strong>{apiStatus === 'loading' ? t.loading : apiStatus === 'connected' ? t.connected : t.disconnected}</strong></div>
          </div>
          <div className="status-item">
            <span className="status-icon">⌘</span>
            <div><small>{t.version}</small><strong>0.1.0 · Web</strong></div>
          </div>
        </div>
      </section>

        </>
      ) : (
        <SectionPage path={location.pathname} language={language} />
      )}

      <footer>
        <Link className="brand footer-brand" to="/"><span className="brand-mark">F</span>FiberLearn</Link>
        <span>{t.footer}</span>
        <span>Apache License 2.0</span>
      </footer>
    </main>
  );
}
