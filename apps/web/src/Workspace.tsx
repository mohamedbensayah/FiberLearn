import { lazy, Suspense, useEffect, useMemo, useState, type ChangeEvent } from 'react';
import {
  CALCULATOR_RULES, MAX_NAME_LENGTH, MAX_NODES, calculateLinkBudget, calculateNetworkBudget, faultLossDb, hasDesignShape,
  isDesign, nodeLossDb, validateCalculator, type CalculatorInput, type Design, type Fault, type NodeKind, type ValidationError,
} from './optical';
import { FiberAnatomy, FaultTrace, LossWaterfall, NetworkTopology, OtdrExplorer, ReportOverview } from './InteractiveVisuals';
import { decodeDesign, encodeDesign } from './share';
import CloudProjectsPanel from './CloudProjectsPanel';
import PonDesigner, { initialPonDesign } from './PonDesigner';
import PonCloudProjectsPanel from './PonCloudProjectsPanel';
import type { PonDesign } from './pon';

const LearningAcademy = lazy(() => import('./LearningAcademy'));

type Language = 'en' | 'fr' | 'ar';
export type WorkspacePage = 'learning' | 'network' | 'calculator' | 'simulator' | 'measurements' | 'reports';

const defaultDesign: Design = {
  name: 'FTTH access link',
  lengthKm: 10,
  attenuationDbKm: 0.25,
  txPowerDbm: -2,
  rxSensitivityDbm: -27,
  requiredMarginDb: 3,
  nodes: [
    { id: 'n1', kind: 'odf', label: 'ODF', lossDb: 0.5 },
    { id: 'n2', kind: 'splitter', label: 'Passive splitter', lossDb: 0, splitRatio: 8, excessLossDb: 1.5 },
    { id: 'n3', kind: 'connector', label: 'ONT connector', lossDb: 0.3 },
  ],
};

const defaultCalculator: CalculatorInput = {
  txPowerDbm: -2,
  distanceKm: 10,
  attenuationDbKm: 0.25,
  connectors: 4,
  connectorLossDb: 0.3,
  splices: 6,
  spliceLossDb: 0.1,
  splitterRatio: 8,
  splitterExcessDb: 1.5,
  otherLossDb: 0.5,
  receiverSensitivityDbm: -27,
  requiredMarginDb: 3,
};

const copy = {
  en: {
    pages: { learning: 'Learning Center', network: 'Network Designer', calculator: 'Optical Calculator', simulator: 'Fault Simulator', measurements: 'Measurement Lab', reports: 'Engineering Reports' },
    subtitles: { learning: 'Structured lessons and quick knowledge checks.', network: 'Build a passive optical path and keep a local project copy.', calculator: 'Estimate an optical link budget with each loss shown separately.', simulator: 'Explore how common faults affect a modeled optical path.', measurements: 'Practice interpreting synthetic OTDR events and power readings.', reports: 'Export a transparent calculation and project summary.' },
    labels: {
      share: 'Copy share link', copied: 'Link copied. Anyone with it can see this design.', openShared: 'Replace your current draft with this shared design?', tooLarge: 'This design is too large for a link. Export it as a file.', formulaText: 'Total loss = fiber + connectors + splices + ideal splitter division + splitter excess + other losses. Received power = Tx power − total loss.', low: 'Low', high: 'High', endMark: 'End', back: 'Back to overview', lessons: 'Lessons', quiz: 'Knowledge check', choose: 'Choose an answer', check: 'Check answer', correct: 'Correct.', incorrect: 'Not quite. Review the explanation.', search: 'Search lessons', basics: 'Fiber fundamentals', components: 'Components', access: 'Access networks', measurement: 'Measurements', formula: 'Model and assumptions', tx: 'Transmitter power', distance: 'Fiber length', attenuation: 'Fiber attenuation', connectors: 'Connector count', connectorLoss: 'Loss per connector', splices: 'Splice count', spliceLoss: 'Loss per splice', splitter: 'Splitter ratio (N)', splitterExcess: 'Splitter excess loss', other: 'Other losses', sensitivity: 'Receiver sensitivity', margin: 'Required design margin', fiberLoss: 'Fiber loss', connectorTotal: 'Connector loss', spliceTotal: 'Splice loss', splitDivision: 'Ideal split loss', splitExcess: 'Splitter excess loss', totalLoss: 'Total path loss', rx: 'Estimated receive power', availableMargin: 'Available margin', result: 'Assessment', pass: 'Margin target met', fail: 'Margin target not met', power: 'Power converter', dbm: 'Power (dBm)', mw: 'Power (mW)', network: 'Network path', projectName: 'Project name', add: 'Add component', connector: 'Connector', splice: 'Fusion splice', odf: 'ODF / patch panel', splitterNode: 'Passive splitter', component: 'Component', loss: 'Insertion loss (dB)', remove: 'Remove', save: 'Save locally', load: 'Load local project', export: 'Export project JSON', import: 'Import project JSON', saved: 'Project saved in this browser.', loaded: 'Project loaded.', invalid: 'Invalid project file.', linkBudget: 'Calculated link budget', noNodes: 'No components added yet.', scenario: 'Fault scenario', severity: 'Fault severity', clean: 'Healthy link', bend: 'Macrobend', dirty: 'Contaminated connector', spliceFault: 'Poor splice', cut: 'Fiber cut', faultImpact: 'Added fault loss', modeledRx: 'Modeled receive power', signalLost: 'Signal interrupted', synthetic: 'Synthetic educational data — not a field measurement.', trace: 'Illustrative OTDR event map', event: 'Event', distanceAt: 'Distance (km)', reflectance: 'Reflectance', eventLoss: 'Event loss (dB)', start: 'Launch', connectorEvent: 'Connector', spliceEvent: 'Splice', end: 'End of fiber', exportJson: 'Download JSON', exportCsv: 'Download CSV', print: 'Print / save as PDF', generated: 'Generated from the current local project and calculator values.', empty: 'No saved project found in this browser.', reportBudget: 'Optical calculation', reportNetwork: 'Designed network', note: 'Engineering note', disclaimer: 'Educational estimate only. Validate component data, wavelength, equipment limits, standards, and measurement uncertainty before field use.', localOnly: 'Saved in this browser. Use Cloud Projects to keep a copy in your account.', select: 'Select', all: 'All', lessonsCount: 'Lessons', quizQ: 'What happens to received optical power when path loss increases?', option1: 'It decreases', option2: 'It increases', option3: 'It stays the same', reason: 'Received power in dBm equals transmitter power minus the sum of path losses.', reset: 'Reset defaults', totalNodes: 'Components in path', designMargin: 'Margin target', statusGood: 'Within target', statusBad: 'Below target', file: 'Choose project file', invalidInputs: 'Correct these values. No result is calculated until they are valid.', notNumber: 'enter a number', outOfRange: 'allowed range', notInteger: 'must be a whole number', badValue: 'invalid value'
    },
    lessons: [
      ['Fiber fundamentals', 'Light travels through the fiber core by total internal reflection. The refractive-index profile and wavelength influence propagation.'],
      ['Attenuation and dB', 'Attenuation is optical power reduction per unit length. For a uniform span, fiber loss is distance (km) multiplied by attenuation (dB/km).'],
      ['Connectors and splices', 'Connector insertion loss and splice loss are separate contributions. Keep connector count and splice count explicit in a link budget.'],
      ['Passive splitters', 'An ideal 1:N splitter divides power between N outputs. Its theoretical division loss is 10 log10(N); excess loss is additional and must be modeled separately.'],
      ['PON architecture', 'A passive optical network shares feeder fiber through passive splitters. OLT, ODN and ONT roles should be understood before selecting a split plan.'],
      ['OTDR basics', 'An OTDR estimates event location from returned light versus time. Event signatures are affected by wavelength, pulse width, dead zones and fiber characteristics.']
    ],
  },
  fr: {
    pages: { learning: 'Centre d’apprentissage', network: 'Conception réseau', calculator: 'Calculateur optique', simulator: 'Simulateur de pannes', measurements: 'Laboratoire de mesure', reports: 'Rapports techniques' },
    subtitles: { learning: 'Leçons structurées et vérification des connaissances.', network: 'Construisez un chemin optique passif et conservez un projet local.', calculator: 'Estimez un bilan optique en séparant chaque perte.', simulator: 'Étudiez l’effet des défauts sur une liaison modélisée.', measurements: 'Interprétez des événements OTDR et des mesures synthétiques.', reports: 'Exportez un résumé de projet et des calculs transparents.' },
    labels: {
      share: 'Copier le lien de partage', copied: 'Lien copié. Toute personne qui l’a peut voir cette conception.', openShared: 'Remplacer votre brouillon par cette conception partagée ?', tooLarge: 'Conception trop grande pour un lien. Exportez-la en fichier.', formulaText: 'Perte totale = fibre + connecteurs + épissures + division idéale + perte excédentaire du diviseur + autres pertes. Puissance reçue = puissance émise − perte totale.', low: 'Faible', high: 'Élevée', endMark: 'Fin', back: 'Retour à l’accueil', lessons: 'Leçons', quiz: 'Vérification', choose: 'Choisir une réponse', check: 'Vérifier', correct: 'Correct.', incorrect: 'Pas tout à fait. Consultez l’explication.', search: 'Rechercher', basics: 'Fondamentaux', components: 'Composants', access: 'Réseaux d’accès', measurement: 'Mesures', formula: 'Modèle et hypothèses', tx: 'Puissance émise', distance: 'Longueur de fibre', attenuation: 'Atténuation de la fibre', connectors: 'Nombre de connecteurs', connectorLoss: 'Perte par connecteur', splices: 'Nombre d’épissures', spliceLoss: 'Perte par épissure', splitter: 'Rapport du diviseur (N)', splitterExcess: 'Perte excédentaire du diviseur', other: 'Autres pertes', sensitivity: 'Sensibilité du récepteur', margin: 'Marge requise', fiberLoss: 'Perte fibre', connectorTotal: 'Perte connecteurs', spliceTotal: 'Perte épissures', splitDivision: 'Perte idéale de division', splitExcess: 'Perte excédentaire', totalLoss: 'Perte totale', rx: 'Puissance reçue estimée', availableMargin: 'Marge disponible', result: 'Évaluation', pass: 'Marge suffisante', fail: 'Marge insuffisante', power: 'Convertisseur de puissance', dbm: 'Puissance (dBm)', mw: 'Puissance (mW)', network: 'Chemin réseau', projectName: 'Nom du projet', add: 'Ajouter un composant', connector: 'Connecteur', splice: 'Épissure fusion', odf: 'ODF / panneau', splitterNode: 'Diviseur passif', component: 'Composant', loss: 'Perte d’insertion (dB)', remove: 'Supprimer', save: 'Enregistrer localement', load: 'Charger le projet local', export: 'Exporter JSON', import: 'Importer JSON', saved: 'Projet enregistré dans ce navigateur.', loaded: 'Projet chargé.', invalid: 'Fichier de projet invalide.', scenario: 'Scénario de panne', severity: 'Intensité', clean: 'Liaison saine', bend: 'Courbure excessive', dirty: 'Connecteur contaminé', spliceFault: 'Épissure défectueuse', cut: 'Fibre coupée', faultImpact: 'Perte ajoutée', modeledRx: 'Puissance reçue modélisée', signalLost: 'Signal interrompu', synthetic: 'Données synthétiques pédagogiques — pas une mesure terrain.', trace: 'Carte OTDR illustrative', event: 'Événement', distanceAt: 'Distance (km)', reflectance: 'Réflectance', eventLoss: 'Perte événement (dB)', start: 'Lancement', connectorEvent: 'Connecteur', spliceEvent: 'Épissure', end: 'Fin de fibre', exportJson: 'Télécharger JSON', exportCsv: 'Télécharger CSV', print: 'Imprimer / enregistrer en PDF', generated: 'Généré à partir du projet local et des valeurs du calculateur.', empty: 'Aucun projet enregistré dans ce navigateur.', reportBudget: 'Calcul optique', reportNetwork: 'Réseau conçu', note: 'Note technique', disclaimer: 'Estimation pédagogique uniquement. Vérifiez les données, longueurs d’onde, limites des équipements, normes et incertitudes avant toute utilisation terrain.', localOnly: 'Enregistré dans ce navigateur. Utilisez les projets cloud pour une copie dans votre compte.', select: 'Choisir', all: 'Tout', lessonsCount: 'Leçons', quizQ: 'Que devient la puissance reçue lorsque les pertes augmentent ?', option1: 'Elle diminue', option2: 'Elle augmente', option3: 'Elle reste identique', reason: 'La puissance reçue en dBm est égale à la puissance émise moins la somme des pertes.', reset: 'Valeurs par défaut', totalNodes: 'Composants', designMargin: 'Marge cible', statusGood: 'Dans la cible', statusBad: 'Sous la cible', file: 'Choisir un fichier', invalidInputs: 'Corrigez ces valeurs. Aucun résultat n’est calculé tant qu’elles sont invalides.', notNumber: 'saisissez un nombre', outOfRange: 'plage autorisée', notInteger: 'doit être un nombre entier', badValue: 'valeur invalide'
    },
    lessons: [
      ['Fondamentaux de la fibre', 'La lumière se propage dans le cœur par réflexion totale interne. Le profil d’indice et la longueur d’onde influencent la propagation.'],
      ['Atténuation et dB', 'L’atténuation décrit la réduction de puissance par unité de longueur. Pour une fibre uniforme, la perte est la distance multipliée par l’atténuation.'],
      ['Connecteurs et épissures', 'La perte des connecteurs et celle des épissures sont des contributions distinctes. Indiquez leurs nombres séparément.'],
      ['Diviseurs passifs', 'Un diviseur idéal 1:N répartit la puissance entre N sorties. La perte théorique vaut 10 log10(N), à laquelle s’ajoute la perte excédentaire.'],
      ['Architecture PON', 'Un réseau optique passif partage la fibre via des diviseurs passifs. Comprenez les rôles OLT, ODN et ONT.'],
      ['Principes OTDR', 'Un OTDR estime la position des événements à partir de la lumière rétrodiffusée. Les résultats dépendent notamment de la longueur d’onde et de la largeur d’impulsion.']
    ],
  },
  ar: {
    pages: { learning: 'مركز التعلم', network: 'مصمم الشبكات', calculator: 'الحاسبة الضوئية', simulator: 'محاكي الأعطال', measurements: 'مختبر القياسات', reports: 'التقارير الهندسية' },
    subtitles: { learning: 'دروس منظمة واختبار سريع للمعرفة.', network: 'أنشئ مساراً ضوئياً واحفظ نسخة محلية من المشروع.', calculator: 'احسب ميزانية الوصلة مع فصل جميع مصادر الفقد.', simulator: 'اختبر تأثير الأعطال الشائعة على وصلة ضوئية افتراضية.', measurements: 'تدرب على تفسير أحداث OTDR وقراءات ضوئية اصطناعية.', reports: 'صدّر تقرير المشروع والحسابات مع توضيح الفرضيات.' },
    labels: {
      share: 'نسخ رابط المشاركة', copied: 'تم نسخ الرابط. كل من يملكه يمكنه رؤية هذا التصميم.', openShared: 'هل تريد استبدال مسودتك الحالية بهذا التصميم المشترك؟', tooLarge: 'التصميم أكبر من أن يوضع في رابط. صدّره كملف.', formulaText: 'إجمالي الفقد = الليف + الموصلات + اللحامات + التقسيم المثالي + الفقد الزائد للمقسم + فواقد أخرى. قدرة الاستقبال = قدرة الإرسال − إجمالي الفقد.', low: 'منخفضة', high: 'عالية', endMark: 'النهاية', back: 'العودة إلى الرئيسية', lessons: 'الدروس', quiz: 'اختبر معرفتك', choose: 'اختر إجابة', check: 'تحقق من الإجابة', correct: 'إجابة صحيحة.', incorrect: 'ليست صحيحة. راجع التفسير.', search: 'ابحث في الدروس', basics: 'أساسيات الألياف', components: 'المكونات', access: 'شبكات النفاذ', measurement: 'القياسات', formula: 'النموذج والافتراضات', tx: 'قدرة الإرسال', distance: 'طول الليف', attenuation: 'توهين الليف', connectors: 'عدد الموصلات', connectorLoss: 'فقد الموصل الواحد', splices: 'عدد اللحامات', spliceLoss: 'فقد اللحام الواحد', splitter: 'نسبة المقسم (N)', splitterExcess: 'الفقد الزائد للمقسم', other: 'فواقد أخرى', sensitivity: 'حساسية المستقبل', margin: 'هامش التصميم المطلوب', fiberLoss: 'فقد الليف', connectorTotal: 'فقد الموصلات', spliceTotal: 'فقد اللحامات', splitDivision: 'فقد التقسيم المثالي', splitExcess: 'الفقد الزائد للمقسم', totalLoss: 'إجمالي فقد المسار', rx: 'قدرة الاستقبال المقدرة', availableMargin: 'الهامش المتاح', result: 'التقييم', pass: 'الهامش يحقق الهدف', fail: 'الهامش أقل من الهدف', power: 'محول القدرة', dbm: 'القدرة (dBm)', mw: 'القدرة (mW)', network: 'مسار الشبكة', projectName: 'اسم المشروع', add: 'إضافة مكوّن', connector: 'موصل', splice: 'لحام اندماجي', odf: 'لوحة توزيع ODF', splitterNode: 'مقسم سلبي', component: 'المكوّن', loss: 'فقد الإدخال (dB)', remove: 'حذف', save: 'حفظ محلي', load: 'تحميل المشروع المحلي', export: 'تصدير JSON', import: 'استيراد JSON', saved: 'تم حفظ المشروع في هذا المتصفح.', loaded: 'تم تحميل المشروع.', invalid: 'ملف المشروع غير صالح.', scenario: 'سيناريو العطل', severity: 'شدة العطل', clean: 'وصلة سليمة', bend: 'انحناء زائد', dirty: 'موصل متسخ', spliceFault: 'لحام ضعيف', cut: 'قطع في الليف', faultImpact: 'الفقد المضاف', modeledRx: 'قدرة الاستقبال بعد العطل', signalLost: 'الإشارة منقطعة', synthetic: 'بيانات تعليمية اصطناعية وليست قياساً ميدانياً.', trace: 'مخطط OTDR توضيحي', event: 'الحدث', distanceAt: 'المسافة (كم)', reflectance: 'الانعكاسية', eventLoss: 'فقد الحدث (dB)', start: 'بداية القياس', connectorEvent: 'موصل', spliceEvent: 'لحام', end: 'نهاية الليف', exportJson: 'تنزيل JSON', exportCsv: 'تنزيل CSV', print: 'طباعة / حفظ PDF', generated: 'تم إنشاؤه من المشروع المحلي وقيم الحاسبة الحالية.', empty: 'لا يوجد مشروع محفوظ في هذا المتصفح.', reportBudget: 'الحسابات الضوئية', reportNetwork: 'الشبكة المصممة', note: 'ملاحظة هندسية', disclaimer: 'تقدير تعليمي فقط. تحقق من بيانات المكونات والطول الموجي وحدود الأجهزة والمعايير وعدم اليقين قبل الاستخدام الميداني.', localOnly: 'محفوظ في هذا المتصفح. استخدم المشاريع السحابية للاحتفاظ بنسخة في حسابك.', select: 'اختر', all: 'الكل', lessonsCount: 'الدروس', quizQ: 'ماذا يحدث لقدرة الاستقبال عندما تزداد خسائر المسار؟', option1: 'تنخفض', option2: 'ترتفع', option3: 'تبقى ثابتة', reason: 'قدرة الاستقبال بالديسيبل ملي تساوي قدرة الإرسال مطروحاً منها مجموع خسائر المسار.', reset: 'إعادة القيم الافتراضية', totalNodes: 'المكونات في المسار', designMargin: 'الهامش المستهدف', statusGood: 'ضمن الهدف', statusBad: 'أقل من الهدف', file: 'اختر ملف المشروع', invalidInputs: 'صحّح هذه القيم. لا تُحسب أي نتيجة قبل أن تصبح صالحة.', notNumber: 'أدخل عدداً', outOfRange: 'المجال المسموح', notInteger: 'يجب أن يكون عدداً صحيحاً', badValue: 'قيمة غير صالحة'
    },
    lessons: [
      ['أساسيات الألياف البصرية', 'ينتقل الضوء داخل قلب الليف بفضل الانعكاس الكلي الداخلي. يؤثر معامل الانكسار والطول الموجي في خصائص الانتشار.'],
      ['التوهين والديسيبل', 'التوهين هو انخفاض القدرة الضوئية لكل وحدة طول. في ليف متجانس يساوي فقد الليف المسافة بالكيلومتر مضروبة في التوهين dB/km.'],
      ['الموصلات واللحامات', 'يجب فصل فقد إدخال الموصلات عن فقد اللحامات. أدخل عدد كل نوع وقيمته بصورة مستقلة.'],
      ['المقسمات السلبية', 'يقسم المقسم المثالي 1:N القدرة على N مخارج. الفقد النظري يساوي 10 log10(N)، ويضاف إليه الفقد الزائد للمقسم.'],
      ['بنية شبكات PON', 'تشارك الشبكة الضوئية السلبية الليف عبر مقسمات غير مزودة بالطاقة. افهم أدوار OLT وODN وONT قبل اختيار نسبة التقسيم.'],
      ['مبادئ OTDR', 'يقدر جهاز OTDR مواقع الأحداث من الضوء المرتد مع الزمن. وتتأثر النتيجة بالطول الموجي وعرض النبضة والمناطق العمياء وخصائص الليف.']
    ],
  },
} as const;

const PROJECT_KEY = 'fiberlearn.project.v1';
const DRAFT_KEY = 'fiberlearn.draft.v1';

// Stored drafts may hold out-of-range values; they are reopened so the user can correct them.
function readDesign(key: string): Design | null {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) || 'null');
    return hasDesignShape(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function readSavedCalculator(): CalculatorInput {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem('fiberlearn.calculator.v1') || 'null');
    const errors = validateCalculator(parsed);
    if (errors.every((error) => error.code === 'out_of_range' || error.code === 'not_integer')) return parsed as CalculatorInput;
  } catch {
    // Use the example inputs when local storage is unavailable.
  }
  return defaultCalculator;
}

// A blank field stays blank (NaN) so validation reports it instead of reading it as zero.
const parseNumber = (text: string): number => (text.trim() === '' ? Number.NaN : Number(text));
const inputValue = (value: number | undefined): number | string => (value === undefined || Number.isNaN(value) ? '' : value);

function downloadFile(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

const designerNames = {
  en: { pon: 'Branched PON', link: 'Single link' },
  fr: { pon: 'PON arborescent', link: 'Liaison simple' },
  ar: { pon: 'شبكة PON متشعبة', link: 'وصلة واحدة' },
};

type Props = { page: WorkspacePage; language: Language };

export default function Workspace({ page, language }: Props) {
  const t = copy[language];
  const [calculator, setCalculator] = useState<CalculatorInput>(readSavedCalculator);
  const [design, setDesign] = useState<Design>(() => readDesign(DRAFT_KEY) ?? readDesign(PROJECT_KEY) ?? defaultDesign);
  const [ponDesign, setPonDesign] = useState<PonDesign>(initialPonDesign);
  const [message, setMessage] = useState('');
  const [designer, setDesigner] = useState<'pon' | 'link'>(() => (window.location.hash.startsWith('#d=') ? 'link' : 'pon'));
  const [powerDbm, setPowerDbm] = useState(-10);
  const [fault, setFault] = useState<Fault>('clean');
  const [severity, setSeverity] = useState(1);
  const [newNode, setNewNode] = useState<NodeKind>('connector');
  const calc = useMemo(() => calculateLinkBudget(calculator), [calculator]);
  const network = useMemo(() => calculateNetworkBudget(design), [design]);
  const mw = Math.pow(10, powerDbm / 10);

  const fieldLabels: Record<string, string> = {
    txPowerDbm: t.labels.tx, distanceKm: t.labels.distance, lengthKm: t.labels.distance, attenuationDbKm: t.labels.attenuation,
    connectors: t.labels.connectors, connectorLossDb: t.labels.connectorLoss, splices: t.labels.splices, spliceLossDb: t.labels.spliceLoss,
    splitterRatio: t.labels.splitter, splitterExcessDb: t.labels.splitterExcess, otherLossDb: t.labels.other,
    receiverSensitivityDbm: t.labels.sensitivity, rxSensitivityDbm: t.labels.sensitivity, requiredMarginDb: t.labels.margin,
    name: t.labels.projectName, nodes: t.labels.totalNodes, lossDb: t.labels.loss, splitRatio: t.labels.splitter, excessLossDb: t.labels.splitterExcess,
  };
  const describeError = (error: ValidationError): string => {
    const [root, index, key] = error.field.split('.');
    const label = root === 'nodes' && index !== undefined
      ? `${t.labels.component} ${Number(index) + 1}${key ? ` — ${fieldLabels[key] ?? key}` : ''}`
      : fieldLabels[root] ?? root;
    const reason = error.code === 'not_number' ? t.labels.notNumber : error.code === 'not_integer' ? t.labels.notInteger : error.code === 'out_of_range' ? t.labels.outOfRange : t.labels.badValue;
    const range = error.min === undefined ? '' : ` (${error.min} … ${error.max})`;
    return `${label}: ${reason}${range}`;
  };
  const errorPanel = (errors: ValidationError[]) => (
    <div className="workspace-panel" role="alert"><p className="workspace-warning">{t.labels.invalidInputs}</p><ul className="workspace-warning">{errors.map((error) => <li key={`${error.field}-${error.code}`}>{describeError(error)}</li>)}</ul></div>
  );

  useEffect(() => {
    if (!calc.ok) return;
    try { localStorage.setItem('fiberlearn.calculator.v1', JSON.stringify(calculator)); } catch { /* Storage is optional. */ }
  }, [calculator]);

  useEffect(() => {
    if (!hasDesignShape(design)) return;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(design)); } catch { /* Storage is optional. */ }
  }, [design]);

  // A shared link never replaces the current draft without the user agreeing.
  useEffect(() => {
    if (page !== 'network' || !window.location.hash.startsWith('#d=')) return;
    const shared = decodeDesign(window.location.hash.slice(3));
    window.history.replaceState(window.history.state, '', window.location.pathname);
    if (!shared) setMessage(t.labels.invalid);
    else if (window.confirm(`${t.labels.openShared}
${shared.name}`)) {
      setDesign(shared);
      setMessage(t.labels.loaded);
    }
  }, [page]);

  async function shareDesign() {
    const encoded = encodeDesign(design);
    if (!encoded) { setMessage(t.labels.tooLarge); return; }
    const link = `${window.location.origin}/network#d=${encoded}`;
    try {
      await navigator.clipboard.writeText(link);
      setMessage(t.labels.copied);
    } catch {
      window.prompt(t.labels.share, link);
    }
  }

  function updateCalculator(key: keyof CalculatorInput, value: number) {
    setCalculator((current) => ({ ...current, [key]: value }));
  }

  function updateDesign(key: keyof Omit<Design, 'nodes'>, value: string | number) {
    setDesign((current) => ({ ...current, [key]: value } as Design));
  }

  function addNode() {
    const defaults: Record<NodeKind, { label: string; loss: number }> = {
      connector: { label: t.labels.connector, loss: 0.3 },
      splice: { label: t.labels.splice, loss: 0.1 },
      odf: { label: t.labels.odf, loss: 0.5 },
      splitter: { label: t.labels.splitterNode, loss: 0 },
    };
    const selected = defaults[newNode];
    setDesign((current) => ({ ...current, nodes: [...current.nodes, { id: `${Date.now()}-${current.nodes.length}`, kind: newNode, label: selected.label, lossDb: selected.loss, ...(newNode === 'splitter' ? { splitRatio: 8, excessLossDb: 1.5 } : {}) }] }));
  }

  function saveDesign() {
    try {
      localStorage.setItem('fiberlearn.project.v1', JSON.stringify(design));
      setMessage(t.labels.saved);
    } catch {
      setMessage(t.labels.invalid);
    }
  }

  function loadDesign() {
    const loaded = readDesign(PROJECT_KEY);
    if (loaded) setDesign(loaded);
    setMessage(loaded ? t.labels.loaded : t.labels.empty);
  }

  function exportDesign() {
    downloadFile('fiberlearn-project.json', JSON.stringify({ schemaVersion: 1, application: 'FiberLearn', design, calculator }, null, 2), 'application/json');
  }

  async function importDesign(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw new Error('too large');
      const parsed = JSON.parse(await file.text()) as { schemaVersion?: number; design?: Design; calculator?: CalculatorInput };
      const candidate = parsed.design;
      if (parsed.schemaVersion !== 1 || !isDesign(candidate)) throw new Error('invalid');
      setDesign(candidate);
      if (parsed.calculator && validateCalculator(parsed.calculator).length === 0) setCalculator(parsed.calculator);
      localStorage.setItem('fiberlearn.project.v1', JSON.stringify(candidate));
      setMessage(t.labels.loaded);
    } catch {
      setMessage(t.labels.invalid);
    }
    event.target.value = '';
  }

  const pageTitle = t.pages[page];
  const heading = <header className="workspace-heading"><div className="eyebrow">FIBERLEARN WORKSPACE</div><h1>{pageTitle}</h1><p>{t.subtitles[page]}</p></header>;
  const field = (label: string, key: keyof CalculatorInput, step = '0.1') => (
    <label className="workspace-field" key={key}><span>{label}</span><input type="number" value={inputValue(calculator[key])} min={CALCULATOR_RULES[key].min} max={CALCULATOR_RULES[key].max} step={step} aria-invalid={!calc.ok && calc.errors.some((error) => error.field === key)} onChange={(event) => updateCalculator(key, parseNumber(event.target.value))} /></label>
  );

  return (
    <section className="workspace-page">
      {heading}

      {page === 'learning' && (
        <>
          <FiberAnatomy language={language} />
          <Suspense fallback={<p className="workspace-note">…</p>}><LearningAcademy language={language} /></Suspense>
        </>
      )}

      {page === 'calculator' && (
        <>
          <div className="workspace-panel"><div className="eyebrow">{t.labels.formula}</div><p className="workspace-note">{t.labels.formulaText}</p>
            <div className="workspace-fields">
              {field(t.labels.tx, 'txPowerDbm', '0.1')}
              {field(t.labels.distance, 'distanceKm', '0.1')}
              {field(t.labels.attenuation, 'attenuationDbKm', '0.01')}
              {field(t.labels.connectors, 'connectors', '1')}
              {field(t.labels.connectorLoss, 'connectorLossDb', '0.01')}
              {field(t.labels.splices, 'splices', '1')}
              {field(t.labels.spliceLoss, 'spliceLossDb', '0.01')}
              {field(t.labels.splitter, 'splitterRatio', '1')}
              {field(t.labels.splitterExcess, 'splitterExcessDb', '0.1')}
              {field(t.labels.other, 'otherLossDb', '0.1')}
              {field(t.labels.sensitivity, 'receiverSensitivityDbm', '0.1')}
              {field(t.labels.margin, 'requiredMarginDb', '0.1')}
            </div>
            <button type="button" className="workspace-button secondary" onClick={() => setCalculator(defaultCalculator)}>{t.labels.reset}</button>
          </div>
          {calc.ok ? <>
          <LossWaterfall language={language} items={[{ key: 'fiber', label: t.labels.fiberLoss, value: calc.fiber }, { key: 'connectors', label: t.labels.connectorTotal, value: calc.connectors }, { key: 'splices', label: t.labels.spliceTotal, value: calc.splices }, { key: 'split', label: t.labels.splitDivision, value: calc.idealSplitter }, { key: 'excess', label: t.labels.splitExcess, value: calc.splitterExcess }, { key: 'other', label: t.labels.other, value: calc.other }]} />
          <div className="results-grid">
            {[[t.labels.fiberLoss, calc.fiber, 'dB'], [t.labels.connectorTotal, calc.connectors, 'dB'], [t.labels.spliceTotal, calc.splices, 'dB'], [t.labels.splitDivision, calc.idealSplitter, 'dB'], [t.labels.splitExcess, calc.splitterExcess, 'dB'], [t.labels.other, calc.other, 'dB'], [t.labels.totalLoss, calc.total, 'dB'], [t.labels.rx, calc.receive, 'dBm'], [t.labels.availableMargin, calc.margin, 'dB']].map(([label, value, unit]) => <div className="result-tile" key={String(label)}><small>{label}</small><strong>{Number(value).toFixed(2)} {unit}</strong></div>)}
          </div>
          <div className={`workspace-panel assessment ${calc.meets ? 'good' : 'bad'}`}><strong>{t.labels.result}: {calc.meets ? t.labels.pass : t.labels.fail}</strong><p>{t.labels.rx}: {calc.receive.toFixed(2)} dBm · {t.labels.availableMargin}: {calc.margin.toFixed(2)} dB</p><small>{t.labels.disclaimer}</small></div>
          </> : errorPanel(calc.errors)}
          <div className="workspace-panel power-panel"><h2>{t.labels.power}</h2><label className="workspace-field"><span>{t.labels.dbm}</span><input type="number" step="0.1" value={inputValue(powerDbm)} onChange={(event) => setPowerDbm(parseNumber(event.target.value))} /></label><strong>{Number.isFinite(mw) ? `${mw.toFixed(6)} mW` : '—'}</strong></div>
        </>
      )}

      {page === 'network' && (
        <>
          <div className="design-tabs" role="group">
            {(['pon', 'link'] as const).map((key) => <button type="button" key={key} className={`workspace-button ${designer === key ? 'primary' : 'secondary'}`} aria-pressed={designer === key} onClick={() => setDesigner(key)}>{designerNames[language][key]}</button>)}
          </div>
          <div className="design-view" hidden={designer !== 'pon'}>
          <PonDesigner language={language} value={ponDesign} onChange={setPonDesign} />
          <PonCloudProjectsPanel language={language} design={ponDesign} onLoad={setPonDesign} />
          </div>
          <div className="design-view" hidden={designer !== 'link'}>
          <div className="workspace-panel"><label className="workspace-field"><span>{t.labels.projectName}</span><input value={design.name} maxLength={MAX_NAME_LENGTH} onChange={(event) => updateDesign('name', event.target.value)} /></label>
            <div className="workspace-fields three"><label className="workspace-field"><span>{t.labels.distance}</span><input type="number" min="0" step="0.1" value={inputValue(design.lengthKm)} onChange={(event) => updateDesign('lengthKm', parseNumber(event.target.value))} /></label><label className="workspace-field"><span>{t.labels.attenuation}</span><input type="number" min="0" step="0.01" value={inputValue(design.attenuationDbKm)} onChange={(event) => updateDesign('attenuationDbKm', parseNumber(event.target.value))} /></label><label className="workspace-field"><span>{t.labels.tx}</span><input type="number" step="0.1" value={inputValue(design.txPowerDbm)} onChange={(event) => updateDesign('txPowerDbm', parseNumber(event.target.value))} /></label><label className="workspace-field"><span>{t.labels.sensitivity}</span><input type="number" step="0.1" value={inputValue(design.rxSensitivityDbm)} onChange={(event) => updateDesign('rxSensitivityDbm', parseNumber(event.target.value))} /></label><label className="workspace-field"><span>{t.labels.designMargin}</span><input type="number" min="0" step="0.1" value={inputValue(design.requiredMarginDb)} onChange={(event) => updateDesign('requiredMarginDb', parseNumber(event.target.value))} /></label></div>
          </div>
          {network.ok ? <NetworkTopology design={design} language={language} /> : errorPanel(network.errors)}
          <div className="workspace-panel"><div className="eyebrow">{t.labels.network}</div><div className="node-flow"><div className="network-endpoint">OLT</div>{design.nodes.map((node) => <div className="network-node" key={node.id}><strong>{node.kind === 'splitter' ? `${t.labels.splitterNode} 1:${node.splitRatio ?? 1}` : node.label || node.kind}</strong><span>{Number.isFinite(nodeLossDb(node)) ? `${nodeLossDb(node).toFixed(2)} dB` : '—'}</span><button type="button" aria-label={t.labels.remove} onClick={() => setDesign((current) => ({ ...current, nodes: current.nodes.filter((item) => item.id !== node.id) }))}>×</button></div>)}<div className="network-endpoint">ONT</div></div>
            <div className="add-node-row"><select value={newNode} onChange={(event) => setNewNode(event.target.value as NodeKind)}><option value="connector">{t.labels.connector}</option><option value="splice">{t.labels.splice}</option><option value="odf">{t.labels.odf}</option><option value="splitter">{t.labels.splitterNode}</option></select><button type="button" className="workspace-button primary" onClick={addNode} disabled={design.nodes.length >= MAX_NODES}>{t.labels.add}</button></div>
            {design.nodes.map((node) => node.kind === 'splitter' ? <div className="node-edit-row splitter-edit-row" key={`edit-${node.id}`}><span>{t.labels.splitter}</span><input aria-label={t.labels.splitter} type="number" min="1" max="128" step="1" value={inputValue(node.splitRatio)} onChange={(event) => setDesign((current) => ({ ...current, nodes: current.nodes.map((item) => item.id === node.id ? { ...item, splitRatio: parseNumber(event.target.value) } : item) }))} /><span>{t.labels.splitterExcess}</span><input aria-label={t.labels.splitterExcess} type="number" min="0" step="0.1" value={inputValue(node.excessLossDb)} onChange={(event) => setDesign((current) => ({ ...current, nodes: current.nodes.map((item) => item.id === node.id ? { ...item, excessLossDb: parseNumber(event.target.value) } : item) }))} /><small>dB</small></div> : <div className="node-edit-row" key={`edit-${node.id}`}><span>{node.label}</span><input aria-label={t.labels.loss} type="number" min="0" step="0.01" value={inputValue(node.lossDb)} onChange={(event) => setDesign((current) => ({ ...current, nodes: current.nodes.map((item) => item.id === node.id ? { ...item, lossDb: parseNumber(event.target.value) } : item) }))} /><small>dB</small></div>)}
          </div>
          {network.ok && <div className="results-grid"><div className="result-tile"><small>{t.labels.fiberLoss}</small><strong>{network.fiberLoss.toFixed(2)} dB</strong></div><div className="result-tile"><small>{t.labels.component}</small><strong>{network.componentLoss.toFixed(2)} dB</strong></div><div className="result-tile"><small>{t.labels.splitDivision}</small><strong>{network.splitterDivision.toFixed(2)} dB</strong></div><div className="result-tile"><small>{t.labels.splitExcess}</small><strong>{network.splitterExcess.toFixed(2)} dB</strong></div><div className="result-tile"><small>{t.labels.totalLoss}</small><strong>{network.total.toFixed(2)} dB</strong></div><div className="result-tile"><small>{t.labels.rx}</small><strong>{network.receive.toFixed(2)} dBm</strong></div><div className="result-tile"><small>{t.labels.availableMargin}</small><strong>{network.margin.toFixed(2)} dB</strong></div></div>}
          <div className="workspace-panel"><div className="workspace-actions"><button type="button" className="workspace-button primary" onClick={saveDesign} disabled={!network.ok}>{t.labels.save}</button><button type="button" className="workspace-button secondary" onClick={loadDesign}>{t.labels.load}</button><button type="button" className="workspace-button secondary" onClick={exportDesign} disabled={!network.ok}>{t.labels.export}</button><button type="button" className="workspace-button secondary" onClick={() => void shareDesign()} disabled={!network.ok}>{t.labels.share}</button><label className="workspace-button secondary file-button">{t.labels.import}<input type="file" accept="application/json,.json" onChange={importDesign} /></label></div><p className="workspace-note">{t.labels.localOnly}</p>{message && <p className="workspace-success">{message}</p>}</div>
          <CloudProjectsPanel language={language} design={design} canSave={network.ok} onLoad={setDesign} />
          </div>
        </>
      )}

      {page === 'simulator' && (
        <>
          <div className="workspace-panel"><label className="workspace-field"><span>{t.labels.scenario}</span><select value={fault} onChange={(event) => setFault(event.target.value as typeof fault)}><option value="clean">{t.labels.clean}</option><option value="bend">{t.labels.bend}</option><option value="dirty">{t.labels.dirty}</option><option value="spliceFault">{t.labels.spliceFault}</option><option value="cut">{t.labels.cut}</option></select></label><label className="workspace-field"><span>{t.labels.severity}: {severity.toFixed(1)}</span><input type="range" min="0.5" max="5" step="0.5" value={severity} onChange={(event) => setSeverity(Number(event.target.value))} /></label><p className="workspace-note">{t.labels.synthetic}</p></div>
          <FaultTrace language={language} fault={fault} severity={severity} />
          {!network.ok ? errorPanel(network.errors) : (() => { const extra = faultLossDb(fault, severity); const received = network.receive - extra; const margin = received - design.rxSensitivityDbm; const meets = Number.isFinite(received) && margin >= network.requiredMargin; return <div className={`workspace-panel assessment ${meets ? 'good' : 'bad'}`}><h2>{fault === 'cut' ? t.labels.signalLost : meets ? t.labels.statusGood : t.labels.statusBad}</h2><div className="results-grid"><div className="result-tile"><small>{t.labels.faultImpact}</small><strong>{Number.isFinite(extra) ? `${extra.toFixed(2)} dB` : '∞'}</strong></div><div className="result-tile"><small>{t.labels.modeledRx}</small><strong>{Number.isFinite(received) ? `${received.toFixed(2)} dBm` : '—'}</strong></div><div className="result-tile"><small>{t.labels.availableMargin}</small><strong>{Number.isFinite(received) ? `${margin.toFixed(2)} dB` : '—'}</strong></div></div><p>{t.labels.note}: {t.labels.synthetic}</p></div>; })()}
        </>
      )}

      {page === 'measurements' && (
        <>
          {!network.ok ? errorPanel(network.errors) : <>
          <OtdrExplorer language={language} lengthKm={design.lengthKm} />
          <div className="workspace-panel"><h2>{t.labels.event}</h2><div className="event-table"><div className="event-row header"><span>{t.labels.event}</span><span>{t.labels.distanceAt}</span><span>{t.labels.eventLoss}</span><span>{t.labels.reflectance}</span></div>{[[t.labels.start, '0.00', '0.00', t.labels.low], [t.labels.connectorEvent, (design.lengthKm * 0.2).toFixed(2), '0.30', t.labels.high], [t.labels.spliceEvent, (design.lengthKm * 0.55).toFixed(2), '0.10', t.labels.low], [t.labels.end, design.lengthKm.toFixed(2), '—', t.labels.endMark]].map((row) => <div className="event-row" key={row[0]}>{row.map((item, column) => <span key={column}>{item}</span>)}</div>)}</div></div>
          </>}
        </>
      )}

      {page === 'reports' && (
        <>
          {!network.ok ? errorPanel(network.errors) : !calc.ok ? errorPanel(calc.errors) : <>
          <ReportOverview language={language} loss={network.total} receive={network.receive} margin={network.margin} target={network.requiredMargin} />
          <div className="workspace-panel report-preview"><div className="eyebrow">FIBERLEARN · 0.1.0</div><h2>{design.name}</h2><p>{t.labels.generated}</p><h3>{t.labels.reportNetwork}</h3><p>{design.lengthKm.toFixed(2)} km · {design.nodes.length} {t.labels.totalNodes}</p><h3>{t.labels.reportBudget} — {t.pages.network}</h3><div className="report-lines"><span>{t.labels.fiberLoss}</span><strong>{network.fiberLoss.toFixed(2)} dB</strong><span>{t.labels.component}</span><strong>{network.componentLoss.toFixed(2)} dB</strong><span>{t.labels.splitDivision}</span><strong>{network.splitterDivision.toFixed(2)} dB</strong><span>{t.labels.splitExcess}</span><strong>{network.splitterExcess.toFixed(2)} dB</strong><span>{t.labels.totalLoss}</span><strong>{network.total.toFixed(2)} dB</strong><span>{t.labels.rx}</span><strong>{network.receive.toFixed(2)} dBm</strong><span>{t.labels.availableMargin}</span><strong>{network.margin.toFixed(2)} dB</strong></div><h3>{t.labels.reportBudget} — {t.pages.calculator}</h3><div className="report-lines"><span>{t.labels.totalLoss}</span><strong>{calc.total.toFixed(2)} dB</strong><span>{t.labels.rx}</span><strong>{calc.receive.toFixed(2)} dBm</strong><span>{t.labels.availableMargin}</span><strong>{calc.margin.toFixed(2)} dB</strong></div><p className="workspace-note">{t.labels.disclaimer}</p></div>
          <div className="workspace-panel"><div className="workspace-actions"><button type="button" className="workspace-button primary" onClick={() => downloadFile('fiberlearn-report.json', JSON.stringify({ schemaVersion: 1, application: 'FiberLearn', generatedAt: new Date().toISOString(), design, networkResults: network, calculator, calculatorResults: calc }, null, 2), 'application/json')}>{t.labels.exportJson}</button><button type="button" className="workspace-button secondary" onClick={() => downloadFile('fiberlearn-report.csv', [['metric', 'value', 'unit'], ['fiber_loss', network.fiberLoss, 'dB'], ['component_loss', network.componentLoss, 'dB'], ['total_loss', network.total, 'dB'], ['receive_power', network.receive, 'dBm'], ['available_margin', network.margin, 'dB']].map((row) => row.join(',')).join('\n'), 'text/csv')}>{t.labels.exportCsv}</button><button type="button" className="workspace-button secondary" onClick={() => window.print()}>{t.labels.print}</button></div></div>
          </>}
        </>
      )}

      <p className="workspace-disclaimer">{t.labels.disclaimer}</p>
    </section>
  );
}
