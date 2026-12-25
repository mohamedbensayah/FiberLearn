import { useEffect, useState } from 'react';
import AuthPanel from './AuthPanel';
import { Link, useLocation } from 'react-router-dom';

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

const pageContent = {
  en: {
    learning: ["Learning Center", "Explore structured lessons covering fiber fundamentals, access networks, optical components and measurements."],
    network: ["Network Designer", "The network design workspace is being prepared. Topology design tools will be available here."],
    calculator: ["Optical Calculator", "Optical link-budget and attenuation calculation tools are being prepared."],
    simulator: ["Fault Simulator", "Educational fault scenarios and optical network simulation are coming soon."],
    reports: ["Engineering Reports", "Technical reports and project documentation tools are being prepared."],
    soon: "UNDER DEVELOPMENT", back: "Back to overview", missing: "Page not found"
  },
  fr: {
    learning: ["Centre d’apprentissage", "Découvrez les bases de la fibre, les réseaux d’accès, les composants optiques et les mesures."],
    network: ["Conception réseau", "L’espace de conception des réseaux est en préparation."],
    calculator: ["Calculateur optique", "Les outils de calcul du bilan optique et de l’atténuation sont en préparation."],
    simulator: ["Simulateur de pannes", "Les scénarios pédagogiques et la simulation arrivent bientôt."],
    reports: ["Rapports techniques", "Les outils de rapports techniques sont en préparation."],
    soon: "EN DÉVELOPPEMENT", back: "Retour à l’accueil", missing: "Page introuvable"
  },
  ar: {
    learning: ["مركز التعلم", "دروس منظمة حول أساسيات الألياف البصرية وشبكات النفاذ والمكونات والقياسات الضوئية."],
    network: ["تصميم الشبكات", "مساحة تصميم الشبكات قيد الإعداد، وستتوفر أدوات بناء المخططات قريباً."],
    calculator: ["الحاسبة الضوئية", "نعمل على تجهيز أدوات حساب ميزانية الوصلة والتوهين الضوئي."],
    simulator: ["محاكي الأعطال", "سيناريوهات تعليمية ومحاكاة أعطال الشبكات الضوئية قيد التطوير."],
    reports: ["التقارير الهندسية", "نعمل على تجهيز أدوات التقارير التقنية وتوثيق المشاريع."],
    soon: "قيد التطوير", back: "العودة إلى الرئيسية", missing: "الصفحة غير موجودة"
  }
};

function SectionPage({ path, language }: { path: string; language: Language }) {
  const pages = pageContent[language];
  const key = path.split("/").filter(Boolean).join("/") as keyof typeof pages;
  const page = ["learning", "network", "calculator", "simulator", "reports"].includes(key)
    ? pages[key as "learning" | "network" | "calculator" | "simulator" | "reports"]
    : null;

  return (
    <section className="modules-section route-page">
      <div className="eyebrow">{page ? pages.soon : "404"}</div>
      <h1>{page ? page[0] : pages.missing}</h1>
      <p>{page ? page[1] : pages.missing}</p>
      <Link className="button primary" to="/">{pages.back} ↗</Link>
    </section>
  );
}

export default function App() {
  const location = useLocation();
  const [language, setLanguage] = useState<Language>('en');
  const [apiStatus, setApiStatus] = useState<'loading' | 'connected' | 'disconnected'>('loading');
  const t = translations[language];
  const rtl = language === 'ar';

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

        <nav className="main-nav">
          <Link to="/">{t.overview}</Link>
          <Link to="/learning">{t.learning}</Link>
          <Link to="/network">{t.network}</Link>
          <Link to="/calculator">{t.calculator}</Link>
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

      {location.pathname === "/" ? (
        <>
      <section className="hero" id="home">
        <div className="hero-content">
          <div className="eyebrow"><span className="pulse"></span>{t.subtitle}</div>
          <h1>{t.welcome}<br /><span>{t.fiber}</span></h1>
          <p>{t.description}</p>
          <div className="hero-actions">
            <Link className="button primary" to="/learning">{t.start} <span>↗</span></Link>
            <Link className="button secondary" to="/learning">{t.explore}</Link>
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
              <a href="#status" className="card-link" aria-label={t[module.title]}>↗</a>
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
