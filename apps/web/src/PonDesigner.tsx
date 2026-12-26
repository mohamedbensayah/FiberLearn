import { useMemo, useState } from 'react';
import { calculatePonBudgets, type PonDesign, type PonLink, type PonNode } from './pon';
import './pon-designer.css';

type Language = 'en' | 'fr' | 'ar';
const copy = {
  en: { title: 'BRANCHED PON DESIGNER', subtitle: 'Build a feeder, distribution and drop tree. Every ONT receives its own optical budget.', addSplitter: 'Add splitter', addOnt: 'Add ONT', parent: 'Parent splitter', ratio: 'Split ratio', excess: 'Excess loss (dB)', distance: 'Link length (km)', sensitivity: 'ONT sensitivity (dBm)', export: 'Export PON JSON', olt: 'OLT', splitter: 'Splitter', ont: 'ONT', feeder: 'Feeder', distribution: 'Distribution', drop: 'Drop', path: 'Path', total: 'Total loss', rx: 'Receive power', margin: 'Margin', status: 'Assessment', pass: 'Meets target', fail: 'Below target', invalid: 'Topology needs attention', attenuation: 'Attenuation (dB/km)', connectors: 'Connectors', connectorLoss: 'Loss / connector (dB)', splices: 'Splices', spliceLoss: 'Loss / splice (dB)', other: 'Other loss (dB)', disclaimer: 'Educational design estimate only. Values are user assumptions, not field measurements or a standards compliance certificate.' },
  fr: { title: 'CONCEPTION PON ARBORESCENTE', subtitle: 'Créez les tronçons feeder, distribution et branchement. Chaque ONT possède son propre bilan optique.', addSplitter: 'Ajouter un diviseur', addOnt: 'Ajouter une ONT', parent: 'Diviseur parent', ratio: 'Rapport', excess: 'Perte excédentaire (dB)', distance: 'Longueur (km)', sensitivity: 'Sensibilité ONT (dBm)', export: 'Exporter JSON PON', olt: 'OLT', splitter: 'Diviseur', ont: 'ONT', feeder: 'Feeder', distribution: 'Distribution', drop: 'Branchement', path: 'Parcours', total: 'Perte totale', rx: 'Puissance reçue', margin: 'Marge', status: 'Évaluation', pass: 'Objectif atteint', fail: 'Sous l’objectif', invalid: 'Topologie à corriger', attenuation: 'Atténuation (dB/km)', connectors: 'Connecteurs', connectorLoss: 'Perte / connecteur (dB)', splices: 'Épissures', spliceLoss: 'Perte / épissure (dB)', other: 'Autres pertes (dB)', disclaimer: 'Estimation pédagogique uniquement. Les valeurs sont des hypothèses, pas des mesures terrain ni une certification.' },
  ar: { title: 'مصمم شبكات PON المتشعبة', subtitle: 'أنشئ مسارات التغذية والتوزيع والتوصيل، واحسب ميزانية مستقلة لكل ONT.', addSplitter: 'إضافة مقسم', addOnt: 'إضافة ONT', parent: 'المقسم الأب', ratio: 'نسبة التقسيم', excess: 'الفقد الزائد (dB)', distance: 'طول الوصلة (كم)', sensitivity: 'حساسية ONT (dBm)', export: 'تصدير مخطط PON JSON', olt: 'OLT', splitter: 'مقسم', ont: 'ONT', feeder: 'تغذية', distribution: 'توزيع', drop: 'توصيل نهائي', path: 'المسار', total: 'إجمالي الفقد', rx: 'قدرة الاستقبال', margin: 'الهامش', status: 'التقييم', pass: 'حقق الهامش المطلوب', fail: 'أقل من الهامش المطلوب', invalid: 'يجب تصحيح المخطط', attenuation: 'التوهين (dB/كم)', connectors: 'عدد الموصلات', connectorLoss: 'فقد الموصل (dB)', splices: 'عدد اللحامات', spliceLoss: 'فقد اللحام (dB)', other: 'خسائر أخرى (dB)', disclaimer: 'تقدير تعليمي فقط. القيم افتراضات مدخلة وليست قياسات ميدانية أو شهادة مطابقة للمعايير.' },
} as const;

export const initialPonDesign: PonDesign = {
  name: 'GPON access tree', txPowerDbm: 3, requiredMarginDb: 3,
  nodes: [
    { id: 'olt', kind: 'olt', label: 'OLT' },
    { id: 's1', kind: 'splitter', label: 'Splitter 1:4', ratio: 4, excessLossDb: 1.2 },
    { id: 's2', kind: 'splitter', label: 'Splitter 1:8', ratio: 8, excessLossDb: 1.5 },
    { id: 'o1', kind: 'ont', label: 'ONT 001', sensitivityDbm: -27 },
    { id: 'o2', kind: 'ont', label: 'ONT 002', sensitivityDbm: -27 },
    { id: 'o3', kind: 'ont', label: 'ONT 003', sensitivityDbm: -27 },
  ],
  links: [
    { id: 'l1', from: 'olt', to: 's1', segment: 'feeder', lengthKm: 5, attenuationDbKm: 0.25, connectorCount: 2, connectorLossDb: 0.3, spliceCount: 4, spliceLossDb: 0.1, otherLossDb: 0 },
    { id: 'l2', from: 's1', to: 's2', segment: 'distribution', lengthKm: 3, attenuationDbKm: 0.25, connectorCount: 1, connectorLossDb: 0.3, spliceCount: 2, spliceLossDb: 0.1, otherLossDb: 0 },
    { id: 'l3', from: 's2', to: 'o1', segment: 'drop', lengthKm: 0.5, attenuationDbKm: 0.25, connectorCount: 2, connectorLossDb: 0.3, spliceCount: 1, spliceLossDb: 0.1, otherLossDb: 0 },
    { id: 'l4', from: 's2', to: 'o2', segment: 'drop', lengthKm: 0.8, attenuationDbKm: 0.25, connectorCount: 2, connectorLossDb: 0.3, spliceCount: 1, spliceLossDb: 0.1, otherLossDb: 0 },
    { id: 'l5', from: 's1', to: 'o3', segment: 'drop', lengthKm: 1.2, attenuationDbKm: 0.25, connectorCount: 2, connectorLossDb: 0.3, spliceCount: 2, spliceLossDb: 0.1, otherLossDb: 0 },
  ],
};

const makeLink = (id: string, from: string, to: string, segment: PonLink['segment'], lengthKm: number): PonLink => ({
  id, from, to, segment, lengthKm, attenuationDbKm: 0.25, connectorCount: 2, connectorLossDb: 0.3,
  spliceCount: 1, spliceLossDb: 0.1, otherLossDb: 0,
});

export default function PonDesigner({ language, value, onChange }: { language: Language; value?: PonDesign; onChange?: (design: PonDesign) => void }) {
  const t = copy[language];
  const [internalDesign, setInternalDesign] = useState<PonDesign>(initialPonDesign);\n  const design = value ?? internalDesign;\n  const setDesign = (update: PonDesign | ((current: PonDesign) => PonDesign)) => {\n    const next = typeof update === 'function' ? update(design) : update;\n    if (value === undefined) setInternalDesign(next);\n    onChange?.(next);\n  };
  const [parent, setParent] = useState('s1');
  const [ratio, setRatio] = useState(8);
  const [length, setLength] = useState(1);
  const result = useMemo(() => calculatePonBudgets(design), [design]);
  const splitters = design.nodes.filter((node): node is Extract<PonNode, { kind: 'splitter' }> => node.kind === 'splitter');
  const updateLink = (id: string, patch: Partial<PonLink>) => setDesign((d) => ({ ...d, links: d.links.map((link) => link.id === id ? { ...link, ...patch } : link) }));
  const addNode = (kind: 'splitter' | 'ont') => {
    const id = `${kind}-${crypto.randomUUID()}`;
    const label = kind === 'splitter' ? `Splitter 1:${ratio}` : `ONT ${String(design.nodes.filter((n) => n.kind === 'ont').length + 1).padStart(3, '0')}`;
    const node: PonNode = kind === 'splitter'
      ? { id, kind, label, ratio, excessLossDb: 1.5 }
      : { id, kind, label, sensitivityDbm: -27 };
    setDesign((d) => ({ ...d, nodes: [...d.nodes, node], links: [...d.links, makeLink(`link-${crypto.randomUUID()}`, parent, id, kind === 'ont' ? 'drop' : 'distribution', length)] }));
  };
  const saveLocal = () => localStorage.setItem('fiberlearn.pon.v1', JSON.stringify(design));
  const loadLocal = () => { try { const raw = localStorage.getItem('fiberlearn.pon.v1'); if (raw) { const parsed = JSON.parse(raw) as PonDesign; if (calculatePonBudgets(parsed).ok) setDesign(parsed); } } catch { /* keep the current draft */ } };
  const importFile = async (file?: File) => { if (!file || file.size > 1024 * 1024) return; try { const parsed = JSON.parse(await file.text()) as { schemaVersion?: number; kind?: string; design?: PonDesign }; if (parsed.schemaVersion === 1 && parsed.kind === 'branched-pon' && parsed.design && calculatePonBudgets(parsed.design).ok) setDesign(parsed.design); } catch { /* invalid import leaves current design unchanged */ } };
  const download = () => {
    const blob = new Blob([JSON.stringify({ schemaVersion: 1, application: 'FiberLearn', kind: 'branched-pon', design }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const anchor = document.createElement('a');
    anchor.href = url; anchor.download = 'fiberlearn-pon-design.json'; anchor.click(); URL.revokeObjectURL(url);
  };
  return (
    <section className="workspace-panel pon-designer" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <div className="eyebrow">{t.title}</div><p className="workspace-note">{t.subtitle}</p>
      <div className="pon-toolbar">
        <label className="workspace-field"><span>{t.parent}</span><select value={parent} onChange={(e) => setParent(e.target.value)}>{splitters.map((n) => <option key={n.id} value={n.id}>{n.label}</option>)}</select></label>
        <label className="workspace-field"><span>{t.ratio}</span><select value={ratio} onChange={(e) => setRatio(Number(e.target.value))}>{[2,4,8,16,32,64,128].map((n) => <option key={n} value={n}>1:{n}</option>)}</select></label>
        <label className="workspace-field"><span>{t.distance}</span><input type="number" min="0" max="500" step="0.1" value={length} onChange={(e) => setLength(Number(e.target.value))}/></label>
        <button type="button" className="workspace-button secondary" onClick={() => addNode('splitter')}>{t.addSplitter}</button>
        <button type="button" className="workspace-button primary" onClick={() => addNode('ont')}>{t.addOnt}</button>
      </div>
      <div className="pon-toolbar">
        <label className="workspace-field"><span>OLT Tx (dBm)</span><input type="number" min="-60" max="30" step="0.1" value={design.txPowerDbm} onChange={(e) => setDesign((d) => ({ ...d, txPowerDbm: Number(e.target.value) }))}/></label>
        <label className="workspace-field"><span>Required margin (dB)</span><input type="number" min="0" max="30" step="0.1" value={design.requiredMarginDb} onChange={(e) => setDesign((d) => ({ ...d, requiredMarginDb: Number(e.target.value) }))}/></label>
      </div>
      <div className="pon-tree">
        {design.nodes.map((node) => <div className={`pon-node pon-${node.kind}`} key={node.id}>
          <strong>{node.kind === 'olt' ? t.olt : node.kind === 'splitter' ? `1:${node.ratio}` : node.label}</strong><small>{node.label}</small>
          {node.kind === 'splitter' && <div className="pon-node-fields">
            <label>1:<select value={node.ratio} onChange={(e) => setDesign((d) => ({ ...d, nodes: d.nodes.map((n) => n.id === node.id && n.kind === 'splitter' ? { ...n, ratio: Number(e.target.value), label: `Splitter 1:${e.target.value}` } : n) }))}>{[2,4,8,16,32,64,128].map((v) => <option key={v} value={v}>{v}</option>)}</select></label>
            <label>{t.excess}<input type="number" min="0" max="30" step="0.1" value={node.excessLossDb} onChange={(e) => setDesign((d) => ({ ...d, nodes: d.nodes.map((n) => n.id === node.id && n.kind === 'splitter' ? { ...n, excessLossDb: Number(e.target.value) } : n) }))}/></label>
          </div>}
          {node.kind === 'ont' && <label>{t.sensitivity}<input type="number" min="-60" max="10" step="0.1" value={node.sensitivityDbm} onChange={(e) => setDesign((d) => ({ ...d, nodes: d.nodes.map((n) => n.id === node.id && n.kind === 'ont' ? { ...n, sensitivityDbm: Number(e.target.value) } : n) }))}/></label>}
        </div>)}
      </div>
      <div className="pon-links">
        {design.links.map((link) => <div className="pon-link-row" key={link.id}>
          <strong>{design.nodes.find((n) => n.id === link.from)?.label} → {design.nodes.find((n) => n.id === link.to)?.label}</strong>
          <span>{t[link.segment]}</span>
          <label className="workspace-field"><span>{t.distance}</span><input type="number" min="0" max="500" step="0.1" value={link.lengthKm} onChange={(e) => updateLink(link.id, { lengthKm: Number(e.target.value) })}/></label>
          <div className="pon-link-settings">
            <label>{t.attenuation}<input type="number" min="0" max="10" step="0.01" value={link.attenuationDbKm} onChange={(e) => updateLink(link.id, { attenuationDbKm: Number(e.target.value) })}/></label>
            <label>{t.connectors}<input type="number" min="0" max="500" step="1" value={link.connectorCount} onChange={(e) => updateLink(link.id, { connectorCount: Number(e.target.value) })}/></label>
            <label>{t.connectorLoss}<input type="number" min="0" max="20" step="0.01" value={link.connectorLossDb} onChange={(e) => updateLink(link.id, { connectorLossDb: Number(e.target.value) })}/></label>
            <label>{t.splices}<input type="number" min="0" max="1000" step="1" value={link.spliceCount} onChange={(e) => updateLink(link.id, { spliceCount: Number(e.target.value) })}/></label>
            <label>{t.spliceLoss}<input type="number" min="0" max="20" step="0.01" value={link.spliceLossDb} onChange={(e) => updateLink(link.id, { spliceLossDb: Number(e.target.value) })}/></label>
            <label>{t.other}<input type="number" min="0" max="50" step="0.1" value={link.otherLossDb} onChange={(e) => updateLink(link.id, { otherLossDb: Number(e.target.value) })}/></label>
          </div>
        </div>)}
      </div>
      {result.ok ? <div className="pon-budget-grid">{result.budgets.map((b) => <article className={`pon-budget ${b.meets ? 'good' : 'bad'}`} key={b.ontId}>
        <h3>{b.ontLabel}</h3><p>{t.path}: {b.path.join(' / ')}</p>
        <dl><dt>{t.feeder}</dt><dd>{b.feederLossDb.toFixed(2)} dB</dd><dt>{t.distribution}</dt><dd>{b.distributionLossDb.toFixed(2)} dB</dd><dt>{t.drop}</dt><dd>{b.dropLossDb.toFixed(2)} dB</dd><dt>{t.total}</dt><dd>{b.totalLossDb.toFixed(2)} dB</dd><dt>{t.rx}</dt><dd>{b.receivePowerDbm.toFixed(2)} dBm</dd><dt>{t.margin}</dt><dd>{b.marginDb.toFixed(2)} dB</dd></dl>
        <strong>{t.status}: {b.meets ? t.pass : t.fail}</strong>
      </article>)}</div> : <div className="workspace-warning"><strong>{t.invalid}</strong><ul>{result.issues.map((issue, i) => <li key={i}>{issue.message}</li>)}</ul></div>}
      <div className="workspace-actions"><button type="button" className="workspace-button primary" onClick={saveLocal}>Save locally</button><button type="button" className="workspace-button secondary" onClick={loadLocal}>Load local</button><label className="workspace-button secondary file-button">Import JSON<input type="file" accept="application/json,.json" onChange={(e) => { void importFile(e.target.files?.[0]); e.target.value = ''; }}/></label><button type="button" className="workspace-button secondary" onClick={download}>{t.export}</button></div>
      <p className="workspace-note">{t.disclaimer}</p>
    </section>
  );
}
