import { useEffect, useMemo, useState, type ChangeEvent } from 'react';
import CloudProjectsPanel from './CloudProjectsPanel';
import {
  MAX_PON_NODES, calculateTopology, childrenOf, exampleTopology, hasTopologyShape, insertNode, isTopology, removeSubtree, walk,
  type PonError, type PonKind, type PonNode, type Segment, type Topology,
} from './pon';
import './pon.css';

type Language = 'en' | 'fr' | 'ar';
const STORAGE_KEY = 'fiberlearn.pon.v1';
const ADDABLE = ['fibre', 'splitter', 'connector', 'splice', 'odf', 'ont'] as const;

const words = {
  en: {
    eyebrow: 'FIBERLEARN WORKSPACE', title: 'PON Topology', subtitle: 'Build a branched passive optical network and get a budget for every ONT.',
    name: 'Project name', tx: 'OLT transmit power (dBm)', sensitivity: 'ONT sensitivity (dBm)', margin: 'Required margin (dB)', tree: 'Network tree', results: 'Budget per ONT',
    kinds: { olt: 'OLT', odf: 'ODF / patch panel', connector: 'Connector', splice: 'Fusion splice', fibre: 'Fibre', splitter: 'Splitter', ont: 'ONT' },
    segments: { feeder: 'Feeder', distribution: 'Distribution', drop: 'Drop' }, label: 'Label', loss: 'Loss (dB)', length: 'Length (km)', attenuation: 'dB/km', ratio: 'Ratio 1:N', excess: 'Excess (dB)', segment: 'Segment',
    add: 'Add after', addBranch: 'Add branch', remove: 'Remove with its branch', confirmRemove: 'Remove this component and everything after it?', power: 'Power out',
    fix: 'Correct these points. No budget is calculated until the network is valid.', noOnt: 'Add at least one ONT to get a budget.', dangling: 'Branches not ending at an ONT:',
    cols: { ont: 'ONT', distance: 'km', fibre: 'Fibre', connectors: 'Connectors + ODF', splices: 'Splices', splitDivision: 'Ideal split', splitExcess: 'Split excess', total: 'Total dB', receive: 'Rx dBm', margin: 'Margin dB', status: 'Status' },
    pass: 'OK', fail: 'Below target', assumptions: 'Each path adds length × attenuation, component losses and 10·log10(N) plus excess loss per splitter. Attenuation is the value you enter; wavelength, ageing and uncertainty are not modelled. Educational estimate only.',
    save: 'Save locally', reset: 'Load example', confirmReset: 'Replace the current network with the example?', saved: 'Saved in this browser.', exportJson: 'Export JSON', importJson: 'Import JSON', exportCsv: 'Results CSV', badFile: 'Invalid topology file.', loaded: 'Network loaded.',
    errors: { invalid: 'invalid value', not_number: 'enter a number', out_of_range: 'allowed range', not_integer: 'must be a whole number', one_olt: 'the network needs exactly one OLT at its start', disconnected: 'not connected to the OLT', ont_not_leaf: 'an ONT cannot feed other components', branching: 'only a splitter can have several branches', splitter_full: 'more branches than splitter outputs' },
  },
  fr: {
    eyebrow: 'ESPACE FIBERLEARN', title: 'Topologie PON', subtitle: 'Construisez un réseau optique passif à branches et obtenez un bilan par ONT.',
    name: 'Nom du projet', tx: 'Puissance émise OLT (dBm)', sensitivity: 'Sensibilité ONT (dBm)', margin: 'Marge requise (dB)', tree: 'Arbre du réseau', results: 'Bilan par ONT',
    kinds: { olt: 'OLT', odf: 'ODF / panneau', connector: 'Connecteur', splice: 'Épissure fusion', fibre: 'Fibre', splitter: 'Diviseur', ont: 'ONT' },
    segments: { feeder: 'Transport', distribution: 'Distribution', drop: 'Branchement' }, label: 'Libellé', loss: 'Perte (dB)', length: 'Longueur (km)', attenuation: 'dB/km', ratio: 'Rapport 1:N', excess: 'Excédent (dB)', segment: 'Segment',
    add: 'Ajouter après', addBranch: 'Ajouter une branche', remove: 'Supprimer avec sa branche', confirmRemove: 'Supprimer ce composant et tout ce qui suit ?', power: 'Puissance en sortie',
    fix: 'Corrigez ces points. Aucun bilan n’est calculé tant que le réseau est invalide.', noOnt: 'Ajoutez au moins un ONT pour obtenir un bilan.', dangling: 'Branches sans ONT à l’extrémité :',
    cols: { ont: 'ONT', distance: 'km', fibre: 'Fibre', connectors: 'Connecteurs + ODF', splices: 'Épissures', splitDivision: 'Division idéale', splitExcess: 'Excédent', total: 'Total dB', receive: 'Rx dBm', margin: 'Marge dB', status: 'État' },
    pass: 'OK', fail: 'Sous l’objectif', assumptions: 'Chaque chemin additionne longueur × atténuation, les pertes des composants et 10·log10(N) plus la perte excédentaire par diviseur. L’atténuation est la valeur saisie ; longueur d’onde, vieillissement et incertitude ne sont pas modélisés. Estimation pédagogique.',
    save: 'Enregistrer localement', reset: 'Charger l’exemple', confirmReset: 'Remplacer le réseau actuel par l’exemple ?', saved: 'Enregistré dans ce navigateur.', exportJson: 'Exporter JSON', importJson: 'Importer JSON', exportCsv: 'Résultats CSV', badFile: 'Fichier de topologie invalide.', loaded: 'Réseau chargé.',
    errors: { invalid: 'valeur invalide', not_number: 'saisissez un nombre', out_of_range: 'plage autorisée', not_integer: 'doit être un nombre entier', one_olt: 'le réseau doit commencer par un seul OLT', disconnected: 'non relié à l’OLT', ont_not_leaf: 'un ONT ne peut alimenter aucun composant', branching: 'seul un diviseur peut avoir plusieurs branches', splitter_full: 'plus de branches que de sorties du diviseur' },
  },
  ar: {
    eyebrow: 'مساحة FIBERLEARN', title: 'مخطط شبكة PON', subtitle: 'أنشئ شبكة ضوئية سلبية متفرعة واحصل على ميزانية لكل ONT.',
    name: 'اسم المشروع', tx: 'قدرة إرسال OLT (dBm)', sensitivity: 'حساسية ONT (dBm)', margin: 'الهامش المطلوب (dB)', tree: 'شجرة الشبكة', results: 'الميزانية لكل ONT',
    kinds: { olt: 'OLT', odf: 'لوحة توزيع ODF', connector: 'موصل', splice: 'لحام اندماجي', fibre: 'ليف', splitter: 'مقسم', ont: 'ONT' },
    segments: { feeder: 'ليف التغذية', distribution: 'ليف التوزيع', drop: 'ليف المشترك' }, label: 'التسمية', loss: 'الفقد (dB)', length: 'الطول (km)', attenuation: 'dB/km', ratio: 'النسبة 1:N', excess: 'الفقد الزائد (dB)', segment: 'المقطع',
    add: 'أضف بعده', addBranch: 'أضف فرعاً', remove: 'حذف مع فرعه', confirmRemove: 'هل تريد حذف هذا المكوّن وكل ما بعده؟', power: 'القدرة الخارجة',
    fix: 'صحّح هذه النقاط. لا تُحسب أي ميزانية قبل أن تصبح الشبكة صالحة.', noOnt: 'أضف ONT واحداً على الأقل للحصول على ميزانية.', dangling: 'فروع لا تنتهي بـ ONT:',
    cols: { ont: 'ONT', distance: 'km', fibre: 'الليف', connectors: 'الموصلات و ODF', splices: 'اللحامات', splitDivision: 'التقسيم المثالي', splitExcess: 'زائد المقسم', total: 'الإجمالي dB', receive: 'الاستقبال dBm', margin: 'الهامش dB', status: 'الحالة' },
    pass: 'محقق', fail: 'أقل من الهدف', assumptions: 'يجمع كل مسار: الطول × التوهين، وفقد المكونات، و10·log10(N) مع الفقد الزائد لكل مقسم. التوهين هو القيمة التي تدخلها، ولا يُنمذج الطول الموجي ولا التقادم ولا عدم اليقين. تقدير تعليمي فقط.',
    save: 'حفظ محلي', reset: 'تحميل المثال', confirmReset: 'هل تريد استبدال الشبكة الحالية بالمثال؟', saved: 'تم الحفظ في هذا المتصفح.', exportJson: 'تصدير JSON', importJson: 'استيراد JSON', exportCsv: 'النتائج CSV', badFile: 'ملف المخطط غير صالح.', loaded: 'تم تحميل الشبكة.',
    errors: { invalid: 'قيمة غير صالحة', not_number: 'أدخل عدداً', out_of_range: 'المجال المسموح', not_integer: 'يجب أن يكون عدداً صحيحاً', one_olt: 'يجب أن تبدأ الشبكة بـ OLT واحد فقط', disconnected: 'غير موصول بـ OLT', ont_not_leaf: 'لا يمكن لـ ONT تغذية مكونات أخرى', branching: 'المقسم وحده يقبل عدة فروع', splitter_full: 'عدد الفروع أكبر من مخارج المقسم' },
  },
};

const parseNumber = (text: string): number => (text.trim() === '' ? Number.NaN : Number(text));
const inputValue = (value: number | undefined): number | string => (value === undefined || Number.isNaN(value) ? '' : value);

function readDraft(): Topology {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (hasTopologyShape(parsed)) return parsed;
  } catch { /* Storage is optional. */ }
  return exampleTopology;
}

function download(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

// Spreadsheet programs run cells that start with these characters as formulas.
const csvCell = (value: string | number) => {
  const text = typeof value === 'number' ? value.toFixed(3) : /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${text.replace(/"/g, '""')}"`;
};

export default function PonDesigner({ language }: { language: Language }) {
  const t = words[language];
  const [topology, setTopology] = useState<Topology>(readDraft);
  const [message, setMessage] = useState('');
  const result = useMemo(() => calculateTopology(topology), [topology]);

  useEffect(() => {
    if (!hasTopologyShape(topology)) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(topology)); } catch { /* Storage is optional. */ }
  }, [topology]);

  const update = (id: string, change: Partial<PonNode>) =>
    setTopology((current) => ({ ...current, nodes: current.nodes.map((node) => (node.id === id ? { ...node, ...change } : node)) }));

  const nameOf = (id?: string) => {
    const node = topology.nodes.find((item) => item.id === id);
    return node ? node.label || t.kinds[node.kind] : '';
  };
  const describe = (error: PonError) => {
    const fields: Record<string, string> = { txPowerDbm: t.tx, rxSensitivityDbm: t.sensitivity, requiredMarginDb: t.margin, lossDb: t.loss, lengthKm: t.length, attenuationDbKm: t.attenuation, splitRatio: t.ratio, excessLossDb: t.excess, segment: t.segment, name: t.name };
    const where = [nameOf(error.nodeId), error.field ? fields[error.field] ?? error.field : ''].filter(Boolean).join(' — ');
    const range = error.min === undefined ? '' : ` (${error.min} … ${error.max})`;
    return `${where ? `${where}: ` : ''}${t.errors[error.code]}${range}`;
  };

  const numberField = (node: PonNode, key: 'lossDb' | 'lengthKm' | 'attenuationDbKm' | 'splitRatio' | 'excessLossDb', label: string, step: string) => (
    <label><span>{label}</span><input type="number" step={step} value={inputValue(node[key])} onChange={(event) => update(node.id, { [key]: parseNumber(event.target.value) })} /></label>
  );

  const add = (parent: PonNode, kind: Exclude<PonKind, 'olt'>) => {
    const count = topology.nodes.filter((node) => node.kind === kind).length + 1;
    const label = `${t.kinds[kind]} ${count}`;
    setTopology((current) => insertNode(current, parent.id, kind, `${Date.now().toString(36)}-${current.nodes.length}`, label));
  };

  const renderNode = (node: PonNode) => {
    const children = childrenOf(topology.nodes, node.id);
    const splitter = node.kind === 'splitter';
    const full = topology.nodes.length >= MAX_PON_NODES || (splitter && children.length >= (node.splitRatio ?? 0));
    const power = result.ok ? result.powerAfter[node.id] : undefined;
    return (
      <li key={node.id}>
        <div className={`pon-node pon-${node.kind}`}>
          <strong>{t.kinds[node.kind]}</strong>
          <label><span>{t.label}</span><input value={node.label} maxLength={100} onChange={(event) => update(node.id, { label: event.target.value })} /></label>
          {node.kind === 'fibre' && <>
            <label><span>{t.segment}</span><select value={node.segment} onChange={(event) => update(node.id, { segment: event.target.value as Segment })}>{(Object.keys(t.segments) as Segment[]).map((key) => <option key={key} value={key}>{t.segments[key]}</option>)}</select></label>
            {numberField(node, 'lengthKm', t.length, '0.1')}
            {numberField(node, 'attenuationDbKm', t.attenuation, '0.01')}
          </>}
          {splitter && <>{numberField(node, 'splitRatio', t.ratio, '1')}{numberField(node, 'excessLossDb', t.excess, '0.1')}</>}
          {(node.kind === 'connector' || node.kind === 'splice' || node.kind === 'odf') && numberField(node, 'lossDb', t.loss, '0.01')}
          {power !== undefined && <span className="pon-power">{t.power}: <bdi>{power.toFixed(2)} dBm</bdi></span>}
          {node.kind !== 'ont' && (
            <select className="pon-add" value="" disabled={full} aria-label={`${splitter ? t.addBranch : t.add} — ${node.label}`} onChange={(event) => add(node, event.target.value as Exclude<PonKind, 'olt'>)}>
              <option value="" disabled>+ {splitter ? `${t.addBranch} (${children.length}/${node.splitRatio})` : t.add}</option>
              {ADDABLE.filter((kind) => kind !== 'ont' || splitter || !children.length).map((kind) => <option key={kind} value={kind}>{t.kinds[kind]}</option>)}
            </select>
          )}
          {node.kind !== 'olt' && <button type="button" aria-label={`${t.remove} — ${node.label}`} title={t.remove} onClick={() => { if (!children.length || window.confirm(t.confirmRemove)) setTopology((current) => removeSubtree(current, node.id)); }}>×</button>}
        </div>
        {children.length > 0 && <ul>{children.map(renderNode)}</ul>}
      </li>
    );
  };

  async function importFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.target;
    const file = input.files?.[0];
    if (!file) return;
    try {
      if (file.size > 1024 * 1024) throw new Error('too large');
      const parsed = JSON.parse(await file.text()) as { kind?: string; schemaVersion?: number; design?: unknown };
      if (parsed.kind !== 'fiberlearn-pon-topology' || parsed.schemaVersion !== 1 || !isTopology(parsed.design)) throw new Error('invalid');
      setTopology(parsed.design);
      setMessage(t.loaded);
    } catch {
      setMessage(t.badFile);
    }
    input.value = '';
  }

  const columns = ['distance', 'fibre', 'connectors', 'splices', 'splitDivision', 'splitExcess', 'total', 'receive', 'margin'] as const;
  const exportCsv = () => {
    if (!result.ok) return;
    const rows = [[...(['ont', ...columns, 'status'] as const).map((key) => t.cols[key])],
      ...result.onts.map((ont) => [ont.label, ont.distanceKm, ...columns.slice(1).map((key) => ont[key as Exclude<typeof key, 'distance'>]), ont.meets ? t.pass : t.fail])];
    download('fiberlearn-pon.csv', `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\n')}`, 'text/csv;charset=utf-8');
  };

  return (
    <section className="workspace-page">
      <header className="workspace-heading"><div className="eyebrow">{t.eyebrow}</div><h1>{t.title}</h1><p>{t.subtitle}</p></header>
      <CloudProjectsPanel language={language} kind="fiberlearn-pon-topology" design={topology} canSave={result.ok} accepts={hasTopologyShape} onLoad={setTopology} />
      <div className="workspace-panel">
        <label className="workspace-field"><span>{t.name}</span><input value={topology.name} maxLength={160} onChange={(event) => setTopology({ ...topology, name: event.target.value })} /></label>
        <div className="workspace-fields three">
          {([['txPowerDbm', t.tx], ['rxSensitivityDbm', t.sensitivity], ['requiredMarginDb', t.margin]] as const).map(([key, label]) => (
            <label className="workspace-field" key={key}><span>{label}</span><input type="number" step="0.1" value={inputValue(topology[key])} onChange={(event) => setTopology({ ...topology, [key]: parseNumber(event.target.value) })} /></label>
          ))}
        </div>
      </div>
      <div className="workspace-panel"><div className="eyebrow">{t.tree}</div><ul className="pon-tree">{walk(topology.nodes).filter((node) => node.parentId === null).map(renderNode)}</ul></div>
      {!result.ok ? (
        <div className="workspace-panel" role="alert"><p className="workspace-warning">{t.fix}</p><ul className="workspace-warning">{result.errors.map((error, index) => <li key={index}>{describe(error)}</li>)}</ul></div>
      ) : (
        <div className="workspace-panel"><div className="eyebrow">{t.results}</div>
          {result.dangling.length > 0 && <p className="workspace-warning">{t.dangling} {result.dangling.map(nameOf).join(', ')}</p>}
          {!result.onts.length ? <p className="workspace-note">{t.noOnt}</p> : (
            <div className="pon-table"><table>
              <thead><tr>{(['ont', ...columns, 'status'] as const).map((key) => <th key={key} scope="col">{t.cols[key]}</th>)}</tr></thead>
              <tbody>{result.onts.map((ont) => (
                <tr key={ont.id}><th scope="row">{ont.label}</th><td>{ont.distanceKm.toFixed(2)}</td>{columns.slice(1).map((key) => <td key={key}><bdi>{ont[key as Exclude<typeof key, 'distance'>].toFixed(2)}</bdi></td>)}<td className={ont.meets ? 'good' : 'bad'}>{ont.meets ? t.pass : t.fail}</td></tr>
              ))}</tbody>
            </table></div>
          )}
          <p className="workspace-note">{t.assumptions}</p>
        </div>
      )}
      <div className="workspace-panel"><div className="workspace-actions">
        <button type="button" className="workspace-button primary" onClick={() => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(topology)); setMessage(t.saved); } catch { setMessage(t.badFile); } }} disabled={!result.ok}>{t.save}</button>
        <button type="button" className="workspace-button secondary" onClick={() => { if (window.confirm(t.confirmReset)) setTopology(exampleTopology); }}>{t.reset}</button>
        <button type="button" className="workspace-button secondary" disabled={!result.ok} onClick={() => download('fiberlearn-pon.json', JSON.stringify({ kind: 'fiberlearn-pon-topology', schemaVersion: 1, design: topology }, null, 2), 'application/json')}>{t.exportJson}</button>
        <button type="button" className="workspace-button secondary" disabled={!result.ok} onClick={exportCsv}>{t.exportCsv}</button>
        <label className="workspace-button secondary file-button">{t.importJson}<input type="file" accept="application/json,.json" onChange={importFile} /></label>
      </div>{message && <p className="workspace-note" role="status">{message}</p>}</div>
    </section>
  );
}
