import { useState } from 'react';
import './interactive-explainers.css';

type Language = 'en' | 'fr' | 'ar';
type Topic = 'architecture' | 'signal' | 'splitter';
type NodeId = 'olt' | 'odf' | 'splitter' | 'ont';

const copy = {
  en: {
    kicker: 'VISUAL FIELD GUIDE', title: 'See how fiber networks work',
    intro: 'Explore the path from the optical line terminal to the subscriber. Select a stage or switch the lesson.',
    architecture: 'GPON architecture', signal: 'Signal journey', splitter: 'Inside a splitter',
    stages: {
      olt: ['OLT · Central office', 'The OLT sends and receives optical signals and manages the passive optical access network.'],
      odf: ['ODF · Fiber distribution', 'The optical distribution frame organizes and cross-connects feeder and distribution fibers.'],
      splitter: ['Passive splitter · 1:N', 'A passive optical splitter divides downstream optical power among multiple branches. It does not create power.'],
      ont: ['ONT · Subscriber premises', 'The ONT terminates the optical access link and presents service interfaces to the subscriber.']
    },
    select: 'Select a network element', path: 'Typical downstream path',
    note: 'Conceptual GPON topology. Actual deployments vary by operator, split stages, class and optical budget.',
    journeyTitle: 'Follow the downstream signal',
    journey: ['OLT launches the downstream optical signal.', 'The feeder fiber carries the signal to the distribution point.', 'The passive splitter distributes optical power to branches.', 'The selected ONT receives the optical signal.'],
    step: 'Step', previous: 'Previous', next: 'Next', splitterTitle: 'How a 1:8 splitter distributes a signal',
    splitterIntro: 'Choose a branch to inspect the distribution concept. The diagram is illustrative, not a measured power result.',
    branch: 'Branch', equal: 'Ideal equal division', ideal: 'Ideal division loss', journeyLabels: ['OLT', 'Feeder / ODF', 'Passive splitter', 'ONT'], elementActions: ['TRANSMIT', 'PATCH / DISTRIBUTE', 'PASSIVE 1:N', 'RECEIVE'], elementsCount: '4 ELEMENTS', branchName: 'Branch', disclaimer: 'Educational diagram only · Not a field measurement or certified network design.'
  },
  fr: {
    kicker: 'GUIDE VISUEL', title: 'Comprendre les réseaux fibre',
    intro: 'Suivez le trajet du terminal optique jusqu’à l’abonné. Sélectionnez un élément ou changez de leçon.',
    architecture: 'Architecture GPON', signal: 'Parcours du signal', splitter: 'Dans un répartiteur',
    stages: {
      olt: ['OLT · Central', 'L’OLT émet et reçoit les signaux optiques et gère le réseau d’accès passif.'],
      odf: ['ODF · Répartition fibre', 'Le répartiteur optique organise les fibres feeder et distribution et leurs interconnexions.'],
      splitter: ['Répartiteur passif · 1:N', 'Le répartiteur optique passif distribue la puissance optique descendante entre plusieurs branches. Il ne crée pas de puissance.'],
      ont: ['ONT · Abonné', 'L’ONT termine la liaison optique et fournit les interfaces de service à l’abonné.']
    },
    select: 'Sélectionner un élément', path: 'Parcours descendant typique',
    note: 'Topologie GPON conceptuelle. Les déploiements réels varient selon l’opérateur, les étages de division, la classe et le budget optique.',
    journeyTitle: 'Suivre le signal descendant',
    journey: ['L’OLT émet le signal optique descendant.', 'La fibre feeder transporte le signal vers le point de distribution.', 'Le répartiteur passif distribue la puissance optique aux branches.', 'L’ONT sélectionné reçoit le signal optique.'],
    step: 'Étape', previous: 'Précédent', next: 'Suivant', splitterTitle: 'Répartition d’un signal avec un 1:8',
    splitterIntro: 'Choisissez une branche pour examiner le principe. Le schéma est illustratif et ne représente pas une mesure de puissance.',
    branch: 'Branche', equal: 'Division idéale égale', ideal: 'Perte idéale de division', journeyLabels: ['OLT', 'Fibre feeder / ODF', 'Répartiteur passif', 'ONT'], elementActions: ['ÉMISSION', 'RÉPARTITION', 'PASSIF 1:N', 'RÉCEPTION'], elementsCount: '4 ÉLÉMENTS', branchName: 'Branche', disclaimer: 'Schéma pédagogique uniquement · Pas une mesure terrain ni une conception certifiée.'
  },
  ar: {
    kicker: 'دليل بصري تفاعلي', title: 'اكتشف كيف تعمل شبكات الألياف',
    intro: 'تتبّع المسار من محطة OLT إلى المشترك. اختر مرحلة من الشبكة أو انتقل بين الدروس.',
    architecture: 'بنية GPON', signal: 'رحلة الإشارة', splitter: 'داخل المقسم',
    stages: {
      olt: ['OLT · المحطة المركزية', 'يرسل جهاز OLT الإشارات الضوئية ويستقبلها، كما يدير شبكة النفاذ الضوئية السلبية.'],
      odf: ['ODF · توزيع الألياف', 'تنظم لوحة التوزيع الضوئي ألياف التغذية والتوزيع وتسمح بربطها المتبادل.'],
      splitter: ['المقسم السلبي · 1:N', 'يوزع المقسم الضوئي السلبي قدرة الإشارة الهابطة على عدة فروع، ولا ينشئ قدرة ضوئية جديدة.'],
      ont: ['ONT · مقر المشترك', 'ينهي جهاز ONT الوصلة الضوئية ويقدم واجهات الخدمة للمشترك.']
    },
    select: 'اختر عنصراً من الشبكة', path: 'مسار هابط نموذجي',
    note: 'مخطط GPON مفاهيمي. تختلف الشبكات الحقيقية حسب المشغل ومراحل التقسيم وفئة الشبكة والميزانية الضوئية.',
    journeyTitle: 'تابع مسار الإشارة الهابطة',
    journey: ['يرسل OLT الإشارة الضوئية الهابطة.', 'ينقل ليف التغذية الإشارة إلى نقطة التوزيع.', 'يوزع المقسم السلبي القدرة الضوئية على الفروع.', 'يستقبل جهاز ONT المحدد الإشارة الضوئية.'],
    step: 'الخطوة', previous: 'السابق', next: 'التالي', splitterTitle: 'كيف يوزع مقسم 1:8 الإشارة؟',
    splitterIntro: 'اختر فرعاً لفهم مبدأ التوزيع. الرسم توضيحي وليس نتيجة قياس للقدرة.',
    branch: 'الفرع', equal: 'تقسيم مثالي متساوٍ', ideal: 'فقد التقسيم المثالي', journeyLabels: ['OLT', 'ليف التغذية / ODF', 'المقسم السلبي', 'ONT'], elementActions: ['إرسال', 'توزيع الألياف', 'تقسيم سلبي 1:N', 'استقبال'], elementsCount: '4 عناصر', branchName: 'الفرع', disclaimer: 'رسم تعليمي فقط · ليس قياساً ميدانياً ولا تصميماً هندسياً معتمداً.'
  }
} as const;

const ids: NodeId[] = ['olt', 'odf', 'splitter', 'ont'];
const labels: Record<Language, Record<NodeId, string>> = {
  en: { olt: 'OLT', odf: 'ODF', splitter: 'Splitter 1:8', ont: 'ONT' },
  fr: { olt: 'OLT', odf: 'ODF', splitter: 'Répartiteur 1:8', ont: 'ONT' },
  ar: { olt: 'OLT', odf: 'ODF', splitter: 'مقسم 1:8', ont: 'ONT' }
};

export default function InteractiveExplainers({ language }: { language: Language }) {
  const t = copy[language];
  const [topic, setTopic] = useState<Topic>('architecture');
  const [selected, setSelected] = useState<NodeId>('splitter');
  const [step, setStep] = useState(0);
  const [branch, setBranch] = useState(1);
  const rtl = language === 'ar';
  const stage = t.stages[selected];
  const idealLoss = 10 * Math.log10(8);

  return (
    <section className="explainer-section" aria-labelledby="explainer-title" dir={rtl ? 'rtl' : 'ltr'}>
      <div className="explainer-heading">
        <div><span className="explainer-kicker">{t.kicker}</span><h2 id="explainer-title">{t.title}</h2><p>{t.intro}</p></div>
        <span className="explainer-index">01 — 03</span>
      </div>

      <div className="explainer-tabs" role="tablist" aria-label={t.kicker}>
        {(['architecture', 'signal', 'splitter'] as Topic[]).map((item) => (
          <button key={item} id={`explainer-tab-${item}`} type="button" role="tab" aria-controls="explainer-panel" aria-selected={topic === item} tabIndex={topic === item ? 0 : -1} className={topic === item ? 'active' : ''} onKeyDown={(event) => { const topics: Topic[] = ['architecture', 'signal', 'splitter']; let nextIndex = topics.indexOf(item); if (event.key === 'Home') nextIndex = 0; else if (event.key === 'End') nextIndex = topics.length - 1; else if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { const forward = (event.key === 'ArrowRight') !== rtl; nextIndex = (nextIndex + (forward ? 1 : -1) + topics.length) % topics.length; } else return; event.preventDefault(); const next = topics[nextIndex]; setTopic(next); document.getElementById(`explainer-tab-${next}`)?.focus(); }} onClick={() => setTopic(item)}>
            {t[item]}
          </button>
        ))}
      </div>

      <div id="explainer-panel" role="tabpanel" aria-labelledby={`explainer-tab-${topic}`} tabIndex={0}>
      {topic === 'architecture' && (
        <div className="explainer-card">
          <div className="explainer-card-head"><div><span className="explainer-kicker">FTTH / GPON</span><h3>{t.path}</h3></div><span className="explainer-live">{t.elementsCount}</span></div>
          <div className="gpon-diagram" role="group" aria-label={t.select}>
            <svg className="gpon-connectors" viewBox="0 0 800 170" preserveAspectRatio="none" aria-hidden="true">
              <path d="M90 82 H710" className="gpon-trunk"/>
              <path d="M535 82 V145 H710" className="gpon-branch"/>
              <path d="M535 82 V25 H710" className="gpon-branch"/>
              <circle cx="535" cy="82" r="7" className="gpon-junction"/>
            </svg>
            {ids.map((id, index) => (
              <button type="button" key={id} className={`gpon-node node-${id} ${selected === id ? 'selected' : ''}`} aria-pressed={selected === id} onClick={() => setSelected(id)}>
                <span className="gpon-node-icon">{['⌁', '▤', '⑂', '◎'][index]}</span>
                <strong>{labels[language][id]}</strong>
                <small>{t.elementActions[index]}</small>
              </button>
            ))}
          </div>
          <div className="explainer-detail" aria-live="polite"><span className="explainer-kicker">{t.select}</span><h4>{stage[0]}</h4><p>{stage[1]}</p></div>
          <p className="explainer-note">{t.note}</p>
        </div>
      )}

      {topic === 'signal' && (
        <div className="explainer-card">
          <div className="explainer-card-head"><div><span className="explainer-kicker">DOWNSTREAM / OLT → ONT</span><h3>{t.journeyTitle}</h3></div><span className="explainer-live">{t.step} {step + 1}/4</span></div>
          <div className="signal-journey">
            <div className={`signal-beam beam-step-${step}`} aria-hidden="true"><span/></div>
            {ids.map((id, index) => <button key={id} type="button" className={`journey-node ${index <= step ? 'reached' : ''} ${index === step ? 'current' : ''}`} aria-current={index === step ? 'step' : undefined} onClick={() => setStep(index)}>
              <span>{index + 1}</span><strong>{t.journeyLabels[index]}</strong>
            </button>)}
          </div>
          <div className="explainer-detail" aria-live="polite"><span className="explainer-kicker">{t.step} {step + 1}</span><p>{t.journey[step]}</p></div>
          <div className="explainer-controls">
            <button type="button" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}>{t.previous}</button>
            <button type="button" disabled={step === 3} onClick={() => setStep((value) => Math.min(3, value + 1))}>{t.next}</button>
          </div>
        </div>
      )}

      {topic === 'splitter' && (
        <div className="explainer-card">
          <div className="explainer-card-head"><div><span className="explainer-kicker">PASSIVE OPTICAL DEVICE</span><h3>{t.splitterTitle}</h3><p>{t.splitterIntro}</p></div><span className="explainer-live">1:8</span></div>
          <div className="splitter-layout">
            <div className="splitter-art" role="img" aria-label={t.splitterTitle}>
              <svg viewBox="0 0 620 260">
                <path d="M28 130 H185" className="splitter-input"/>
                <rect x="185" y="92" width="110" height="76" rx="13" className="splitter-body"/>
                <text x="240" y="136" textAnchor="middle" className="splitter-label">1 : 8</text>
                {Array.from({ length: 8 }, (_, index) => {
                  const y = 28 + index * 29;
                  return <g key={index}>
                    <path d={`M295 130 C355 130 350 ${y} 410 ${y} H580`} className={`splitter-output ${branch === index + 1 ? 'chosen' : ''}`}/>
                    <circle cx="410" cy={y} r="4" className={`splitter-dot ${branch === index + 1 ? 'chosen' : ''}`}/>
                    <text x="594" y={y + 4} className="splitter-branch-label">{index + 1}</text>
                  </g>;
                })}
              </svg>
            </div>
            <div className="splitter-info">
              <span className="explainer-kicker">{t.branch}</span>
              <strong>0{branch}</strong>
              <div className="branch-picker">{Array.from({ length: 8 }, (_, index) => <button key={index} type="button" aria-label={`${t.branchName} ${index + 1}`} aria-pressed={branch === index + 1} className={branch === index + 1 ? 'active' : ''} onClick={() => setBranch(index + 1)}>{index + 1}</button>)}</div>
              <p>{t.equal}: <strong>1/8 = 12.5%</strong></p>
              <p>{t.ideal}: <strong>{idealLoss.toFixed(2)} dB</strong></p>
            </div>
          </div>
          <p className="explainer-note">{t.disclaimer}</p>
        </div>
      )}
      </div>
    </section>
  );
}
