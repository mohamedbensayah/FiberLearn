// FiberLearn interactive visual systems v1 — lightweight, accessible SVG/CSS diagrams.
import { useState } from 'react';
import type { Design } from './optical';

type Language = 'en' | 'fr' | 'ar';

const words = {
  en: {
    anatomy: 'Fiber cross-section', anatomyText: 'Select a layer to inspect how the optical fiber is built.',
    core: 'Core', cladding: 'Cladding', coating: 'Protective coating', coreText: 'The glass core carries the guided optical signal.',
    claddingText: 'The lower refractive index helps confine light inside the core.', coatingText: 'Polymer coating protects the glass from moisture and mechanical damage.',
    route: 'Live optical path', routeText: 'Select a component to inspect its modeled contribution.', olt: 'OLT', ont: 'ONT', noComponents: 'No intermediate components yet.',
    splitter: 'Splitter', connector: 'Connector', splice: 'Fusion splice', odf: 'ODF / panel', selected: 'Selected component',
    losses: 'Loss composition', lossesText: 'Select a contribution to inspect its share of the modeled link loss.',
    fiber: 'Fiber span', components: 'Passive components', division: 'Ideal split', excess: 'Splitter excess', total: 'Total',
    trace: 'Fault response preview', traceText: 'The signal trace changes with the selected teaching scenario and severity.',
    healthy: 'Healthy span', fault: 'Modeled fault', severity: 'Severity', modeled: 'Illustrative response — not instrument data.',
    otdr: 'Interactive OTDR explorer', otdrText: 'Move the cursor along the trace to inspect the event position and approximate distance.',
    cursor: 'Trace cursor', distance: 'Distance', event: 'Nearest event', launch: 'Launch', connectorEvent: 'Connector event', spliceEvent: 'Splice event', end: 'Fiber end',
    overview: 'Engineering snapshot', margin: 'Available margin', target: 'Required margin', loss: 'Total modeled loss', rx: 'Estimated receive power',
    within: 'Target reached', below: 'Below target', disclaimer: 'Educational visualization only. Synthetic values are not field measurements or certified engineering results.'
  },
  fr: {
    anatomy: 'Coupe de fibre', anatomyText: 'Sélectionnez une couche pour examiner la structure de la fibre.',
    core: 'Cœur', cladding: 'Gaine optique', coating: 'Revêtement protecteur', coreText: 'Le cœur en verre transporte le signal optique guidé.',
    claddingText: 'Son indice plus faible contribue au confinement de la lumière dans le cœur.', coatingText: 'Le revêtement polymère protège le verre contre l’humidité et les contraintes mécaniques.',
    route: 'Chemin optique actif', routeText: 'Sélectionnez un composant pour examiner sa contribution modélisée.', olt: 'OLT', ont: 'ONT', noComponents: 'Aucun composant intermédiaire.',
    splitter: 'Diviseur', connector: 'Connecteur', splice: 'Épissure', odf: 'ODF / panneau', selected: 'Composant sélectionné',
    losses: 'Composition des pertes', lossesText: 'Sélectionnez une contribution pour examiner sa part des pertes.',
    fiber: 'Fibre', components: 'Composants passifs', division: 'Division idéale', excess: 'Perte excédentaire', total: 'Total',
    trace: 'Réponse à un défaut', traceText: 'La trace évolue selon le scénario pédagogique et son intensité.',
    healthy: 'Liaison saine', fault: 'Défaut modélisé', severity: 'Intensité', modeled: 'Réponse illustrative — pas une mesure instrumentale.',
    otdr: 'Explorateur OTDR interactif', otdrText: 'Déplacez le curseur pour inspecter la position et la distance approximative des événements.',
    cursor: 'Curseur', distance: 'Distance', event: 'Événement proche', launch: 'Lancement', connectorEvent: 'Événement connecteur', spliceEvent: 'Événement épissure', end: 'Fin de fibre',
    overview: 'Synthèse technique', margin: 'Marge disponible', target: 'Marge requise', loss: 'Perte totale modélisée', rx: 'Puissance reçue estimée',
    within: 'Objectif atteint', below: 'Sous l’objectif', disclaimer: 'Visualisation pédagogique uniquement. Les valeurs synthétiques ne sont pas des mesures terrain ni des résultats certifiés.'
  },
  ar: {
    anatomy: 'مقطع عرضي لليف البصري', anatomyText: 'اختر طبقة لعرض دورها في بنية الليف.',
    core: 'القلب الزجاجي', cladding: 'الغلاف البصري', coating: 'الطبقة الواقية', coreText: 'القلب الزجاجي هو المسار الذي يحمل الإشارة الضوئية الموجّهة.',
    claddingText: 'يساعد معامل الانكسار الأقل على حصر الضوء داخل القلب.', coatingText: 'تحمي الطبقة البوليمرية الزجاج من الرطوبة والأضرار الميكانيكية.',
    route: 'المسار الضوئي التفاعلي', routeText: 'اختر مكوّناً لمراجعة مساهمته في الفقد المحسوب.', olt: 'OLT', ont: 'ONT', noComponents: 'لا توجد مكونات وسيطة حالياً.',
    splitter: 'مقسم', connector: 'موصل', splice: 'لحام اندماجي', odf: 'لوحة ODF', selected: 'المكوّن المحدد',
    losses: 'توزيع الخسائر', lossesText: 'اختر بنداً لمراجعة حصته من إجمالي خسائر الوصلة.',
    fiber: 'فقد الليف', components: 'المكونات السلبية', division: 'فقد التقسيم المثالي', excess: 'الفقد الزائد للمقسم', total: 'الإجمالي',
    trace: 'استجابة العطل', traceText: 'يتغير شكل الإشارة بحسب سيناريو العطل وشدته المحددين.',
    healthy: 'وصلة سليمة', fault: 'عطل افتراضي', severity: 'الشدة', modeled: 'استجابة توضيحية وليست بيانات جهاز قياس.',
    otdr: 'مستكشف OTDR تفاعلي', otdrText: 'حرّك المؤشر على الأثر لفحص موضع الحدث والمسافة التقريبية.',
    cursor: 'مؤشر الأثر', distance: 'المسافة', event: 'أقرب حدث', launch: 'بداية القياس', connectorEvent: 'حدث موصل', spliceEvent: 'حدث لحام', end: 'نهاية الليف',
    overview: 'ملخص هندسي', margin: 'الهامش المتاح', target: 'الهامش المطلوب', loss: 'إجمالي الفقد المحسوب', rx: 'قدرة الاستقبال المقدرة',
    within: 'تم بلوغ الهدف', below: 'أقل من الهدف', disclaimer: 'تصور تعليمي فقط. القيم الاصطناعية ليست قياسات ميدانية ولا نتائج هندسية معتمدة.'
  }
} as const;

export function FiberAnatomy({ language }: { language: Language }) {
  const t = words[language];
  const [layer, setLayer] = useState<'core' | 'cladding' | 'coating'>('core');
  const detail = layer === 'core' ? t.coreText : layer === 'cladding' ? t.claddingText : t.coatingText;
  return (
    <section className="visual-panel fiber-anatomy" aria-labelledby="fiber-anatomy-title">
      <div className="visual-heading"><div><span className="visual-kicker">01 / OPTICAL STRUCTURE</span><h2 id="fiber-anatomy-title">{t.anatomy}</h2><p>{t.anatomyText}</p></div><span className="visual-chip">SVG · INTERACTIVE</span></div>
      <div className="anatomy-layout">
        <div className="anatomy-art">
          <svg viewBox="0 0 440 260" role="img" aria-label={t.anatomy}>
            <defs>
              <radialGradient id="fiber-core-fill"><stop offset="0" stopColor="#b8fbff"/><stop offset=".62" stopColor="#32cde7"/><stop offset="1" stopColor="#087da8"/></radialGradient>
              <linearGradient id="fiber-shell-fill" x1="0" x2="1"><stop stopColor="#173b5b"/><stop offset=".5" stopColor="#397c9c"/><stop offset="1" stopColor="#142f4e"/></linearGradient>
              <filter id="fiber-glow"><feGaussianBlur stdDeviation="7" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
            </defs>
            <circle cx="220" cy="123" r="104" className={`anatomy-ring coating-ring ${layer === 'coating' ? 'is-selected' : ''}`}/>
            <circle cx="220" cy="123" r="76" className={`anatomy-ring cladding-ring ${layer === 'cladding' ? 'is-selected' : ''}`}/>
            <circle cx="220" cy="123" r="48" fill="url(#fiber-core-fill)" className={`anatomy-core ${layer === 'core' ? 'is-selected' : ''}`} filter="url(#fiber-glow)"/>
            <path d="M28 123 H392" className="anatomy-ray"/>
            <path d="M32 115 L56 123 L32 131 M384 115 L408 123 L384 131" className="anatomy-ray-head"/>
            <path d="M220 19 V-1 M220 227 V247" className="anatomy-axis"/>
            <circle cx="220" cy="123" r="7" fill="#e9feff"/>
            <text x="220" y="252" textAnchor="middle" className="anatomy-caption">125 μm · ILLUSTRATIVE CROSS-SECTION</text>
          </svg>
        </div>
        <div className="anatomy-details">
          <div className="visual-selector" role="group" aria-label={t.anatomy}>
            <button type="button" className={layer === 'core' ? 'selected' : ''} aria-pressed={layer === 'core'} onClick={() => setLayer('core')}>{t.core}</button>
            <button type="button" className={layer === 'cladding' ? 'selected' : ''} aria-pressed={layer === 'cladding'} onClick={() => setLayer('cladding')}>{t.cladding}</button>
            <button type="button" className={layer === 'coating' ? 'selected' : ''} aria-pressed={layer === 'coating'} onClick={() => setLayer('coating')}>{t.coating}</button>
          </div>
          <div className="visual-detail" aria-live="polite"><span className="visual-kicker">{t.selected}</span><h3>{layer === 'core' ? t.core : layer === 'cladding' ? t.cladding : t.coating}</h3><p>{detail}</p></div>
        </div>
      </div>
    </section>
  );
}

export function NetworkTopology({ design, language }: { design: Design; language: Language }) {
  const t = words[language];
  const [selectedId, setSelectedId] = useState<string | null>(design.nodes[0]?.id ?? null);
  const selected = design.nodes.find((node) => node.id === selectedId) ?? design.nodes[0] ?? null;
  const nodeLabel = (kind: string) => kind === 'splitter' ? t.splitter : kind === 'splice' ? t.splice : kind === 'odf' ? t.odf : t.connector;
  const nodeLoss = (kind: string, loss: number, ratio?: number, excess?: number) => kind === 'splitter'
    ? 10 * Math.log10(Math.max(1, ratio ?? 1)) + (excess ?? 0)
    : loss;
  return (
    <section className="visual-panel topology-panel" aria-labelledby="topology-title">
      <div className="visual-heading"><div><span className="visual-kicker">02 / ODN ARCHITECTURE</span><h2 id="topology-title">{t.route}</h2><p>{t.routeText}</p></div><span className="visual-chip">{design.nodes.length} NODES</span></div>
      <div className="topology-scroll">
        <div className="topology-track">
          <div className="topology-endpoint"><span className="endpoint-icon">⌁</span><strong>{t.olt}</strong><small>TRANSMIT</small></div>
          <span className="topology-link" aria-hidden="true"/>
          {design.nodes.map((node, index) => (
            <div className="topology-step" key={node.id}>
              <button type="button" className={`topology-node ${selectedId === node.id ? 'selected' : ''}`} aria-pressed={selectedId === node.id} onClick={() => setSelectedId(node.id)}>
                <span className={`topology-symbol ${node.kind}`}>{node.kind === 'splitter' ? '⑂' : node.kind === 'splice' ? '⌁' : node.kind === 'odf' ? '▤' : '◇'}</span>
                <strong>{nodeLabel(node.kind)}</strong>
                <small>{nodeLoss(node.kind, node.lossDb, node.splitRatio, node.excessLossDb).toFixed(2)} dB</small>
                {node.kind === 'splitter' && <em>1:{node.splitRatio ?? 1}</em>}
              </button>
              {index < design.nodes.length - 1 && <span className="topology-link" aria-hidden="true"/>}
            </div>
          ))}
          <span className="topology-link" aria-hidden="true"/>
          <div className="topology-endpoint receiver"><span className="endpoint-icon">◎</span><strong>{t.ont}</strong><small>RECEIVE</small></div>
        </div>
      </div>
      <div className="topology-inspector" aria-live="polite">
        <span className="visual-kicker">{t.selected}</span>
        {selected ? <><strong>{selected.label || nodeLabel(selected.kind)}</strong><span>{nodeLabel(selected.kind)} · {nodeLoss(selected.kind, selected.lossDb, selected.splitRatio, selected.excessLossDb).toFixed(2)} dB</span></> : <p>{t.noComponents}</p>}
      </div>
    </section>
  );
}

export function LossWaterfall({ language, items }: { language: Language; items: { key: string; label: string; value: number }[] }) {
  const t = words[language];
  const [selected, setSelected] = useState(items[0]?.key ?? '');
  const total = items.reduce((sum, item) => sum + Math.max(0, item.value), 0);
  const current = items.find((item) => item.key === selected) ?? items[0];
  return (
    <section className="visual-panel loss-panel" aria-labelledby="loss-title">
      <div className="visual-heading"><div><span className="visual-kicker">03 / LINK BUDGET</span><h2 id="loss-title">{t.losses}</h2><p>{t.lossesText}</p></div><strong className="visual-total">{total.toFixed(2)} <small>dB</small></strong></div>
      <div className="loss-bars">
        {items.map((item, index) => {
          const percentage = total > 0 ? Math.max(0, item.value) / total * 100 : 0;
          return <button type="button" key={item.key} className={`loss-row ${selected === item.key ? 'selected' : ''}`} aria-pressed={selected === item.key} onClick={() => setSelected(item.key)}>
            <span className="loss-label">{item.label}</span><span className="loss-track"><span className={`loss-fill loss-tone-${index % 5}`} style={{ width: `${percentage}%` }}/></span><strong>{item.value.toFixed(2)} dB</strong>
          </button>;
        })}
      </div>
      <div className="loss-selected" aria-live="polite"><span>{current?.label ?? t.total}</span><strong>{current ? `${current.value.toFixed(2)} dB · ${total > 0 ? (current.value / total * 100).toFixed(1) : '0.0'}%` : `${total.toFixed(2)} dB`}</strong></div>
    </section>
  );
}

export function FaultTrace({ language, fault, severity }: { language: Language; fault: 'clean' | 'bend' | 'dirty' | 'spliceFault' | 'cut'; severity: number }) {
  const t = words[language];
  const trace = fault === 'clean' ? 'M20 65 C95 63 150 67 220 66 S350 64 430 65 S570 66 660 65 S810 64 880 65'
    : fault === 'bend' ? `M20 65 C160 64 245 66 345 65 S${420 - severity * 9} 65 ${435 - severity * 9} ${65 + severity * 11} S500 ${65 + severity * 11} 575 66 S760 64 880 65`
    : fault === 'dirty' ? `M20 65 C80 64 130 66 190 65 L205 ${65 + severity * 12} L220 65 C360 65 520 66 660 65 S800 64 880 65`
    : fault === 'spliceFault' ? `M20 65 C180 65 275 65 405 65 L430 ${65 + severity * 9} L455 ${65 + severity * 9} C590 65 730 65 880 65`
    : 'M20 65 C120 65 210 65 320 65 L430 65 M460 65 L520 65';
  return (
    <section className="visual-panel fault-panel" aria-labelledby="fault-trace-title">
      <div className="visual-heading"><div><span className="visual-kicker">04 / SIGNAL INTEGRITY</span><h2 id="fault-trace-title">{t.trace}</h2><p>{t.traceText}</p></div><span className={`visual-status ${fault === 'clean' ? 'healthy' : 'faulted'}`}>{fault === 'clean' ? t.healthy : t.fault}</span></div>
      <svg className="fault-svg" viewBox="0 0 900 150" role="img" aria-label={t.trace}>
        <defs><linearGradient id="fault-line" x1="0" x2="1"><stop stopColor="#4de5ee"/><stop offset=".52" stopColor="#9af6ff"/><stop offset="1" stopColor="#4298e7"/></linearGradient></defs>
        {[25,65,105].map((y) => <line key={y} x1="20" x2="880" y1={y} y2={y} className="fault-gridline"/>)}
        <path d={trace} className="fault-path"/>
        {fault !== 'clean' && <circle cx={fault === 'dirty' ? 205 : fault === 'spliceFault' ? 430 : 435} cy={fault === 'dirty' ? 65 + severity * 12 : fault === 'spliceFault' ? 65 + severity * 9 : 65 + severity * 11} r="6" className="fault-point"/>}
        <text x="22" y="137">0 km</text><text x="878" y="137" textAnchor="end">{t.distance}</text>
      </svg>
      <div className="fault-footer"><span>{t.severity}</span><strong>{severity.toFixed(1)} / 5</strong><p>{t.modeled}</p></div>
    </section>
  );
}

export function OtdrExplorer({ language, lengthKm }: { language: Language; lengthKm: number }) {
  const t = words[language];
  const [cursor, setCursor] = useState(20);
  const events = [
    { at: 0, name: t.launch, loss: '0.00 dB' },
    { at: 20, name: t.connectorEvent, loss: '0.30 dB' },
    { at: 55, name: t.spliceEvent, loss: '0.10 dB' },
    { at: 100, name: t.end, loss: '—' }
  ];
  const nearest = events.reduce((best, item) => Math.abs(item.at - cursor) < Math.abs(best.at - cursor) ? item : best, events[0]);
  const distance = Math.max(0, lengthKm) * cursor / 100;
  const x = cursor * 8.6 + 20;
  const points = [[20,40],[80,44],[150,48],[190,53],[205,112],[235,115],[360,119],[480,126],[495,161],[525,164],[660,170],[790,177],[810,194],[880,197]];
  const next = Math.max(1, points.findIndex(([px]) => px >= x));
  const [[x0, y0], [x1, y1]] = [points[next - 1], points[next]];
  const y = y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  return (
    <section className="visual-panel otdr-panel" aria-labelledby="otdr-title">
      <div className="visual-heading"><div><span className="visual-kicker">05 / MEASUREMENT LAB</span><h2 id="otdr-title">{t.otdr}</h2><p>{t.otdrText}</p></div><span className="visual-chip">SYNTHETIC TRACE</span></div>
      <svg className="otdr-svg" viewBox="0 0 900 230" role="img" aria-label={t.otdr}>
        <defs><linearGradient id="otdr-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#39d5e8" stopOpacity=".22"/><stop offset="1" stopColor="#39d5e8" stopOpacity="0"/></linearGradient></defs>
        {[35,85,135,185].map((y) => <line key={y} x1="20" x2="880" y1={y} y2={y} className="otdr-gridline"/>)}
        {[20,192,493,880].map((px) => <line key={px} x1={px} x2={px} y1="20" y2="190" className="otdr-event-line"/>)}
        <path d="M20 40 L80 44 L150 48 L190 53 L205 112 L235 115 L360 119 L480 126 L495 161 L525 164 L660 170 L790 177 L810 194 L880 197 L880 210 L20 210 Z" fill="url(#otdr-area)"/>
        <polyline points="20,40 80,44 150,48 190,53 205,112 235,115 360,119 480,126 495,161 525,164 660,170 790,177 810,194 880,197" className="otdr-line"/>
        <line x1={x} x2={x} y1="18" y2="205" className="otdr-cursor"/>
        <circle cx={x} cy={y} r="7" className="otdr-cursor-dot"/>
        <text x="20" y="224">0 km</text><text x="880" y="224" textAnchor="end">{lengthKm.toFixed(1)} km</text>
      </svg>
      <div className="otdr-controls"><label htmlFor="otdr-cursor">{t.cursor}</label><input id="otdr-cursor" type="range" min="0" max="100" value={cursor} onChange={(event) => setCursor(Number(event.target.value))}/><strong>{distance.toFixed(2)} km</strong></div>
      <div className="otdr-readout" aria-live="polite"><div><span>{t.event}</span><strong>{nearest.name}</strong></div><div><span>{t.distance}</span><strong>{distance.toFixed(2)} km</strong></div><div><span>{language === 'ar' ? 'خسارة الحدث' : language === 'fr' ? 'Perte événement' : 'Event loss'}</span><strong>{nearest.loss}</strong></div></div>
    </section>
  );
}

export function ReportOverview({ language, loss, receive, margin, target }: { language: Language; loss: number; receive: number; margin: number; target: number }) {
  const t = words[language];
  const ratio = target > 0 ? Math.max(0, Math.min(1, margin / target)) : margin >= 0 ? 1 : 0;
  const circumference = 2 * Math.PI * 48;
  const meets = margin >= target;
  return (
    <section className="visual-panel report-visual" aria-labelledby="report-visual-title">
      <div className="visual-heading"><div><span className="visual-kicker">06 / PROJECT REVIEW</span><h2 id="report-visual-title">{t.overview}</h2><p>{t.disclaimer}</p></div><span className={`visual-status ${meets ? 'healthy' : 'faulted'}`}>{meets ? t.within : t.below}</span></div>
      <div className="report-visual-grid">
        <div className="report-gauge"><svg viewBox="0 0 120 120" role="img" aria-label={`${t.margin}: ${margin.toFixed(2)} dB`}><circle cx="60" cy="60" r="48" className="gauge-track"/><circle cx="60" cy="60" r="48" className="gauge-value" strokeDasharray={`${circumference * ratio} ${circumference}`} transform="rotate(-90 60 60)"/><text x="60" y="57" textAnchor="middle" className="gauge-number">{margin.toFixed(1)}</text><text x="60" y="73" textAnchor="middle" className="gauge-unit">dB</text></svg><span>{t.margin}</span></div>
        <div className="report-stat"><span>{t.loss}</span><strong>{loss.toFixed(2)} dB</strong><small>{t.target}: {target.toFixed(2)} dB</small></div>
        <div className="report-stat"><span>{t.rx}</span><strong>{receive.toFixed(2)} dBm</strong><small>{meets ? t.within : t.below}</small></div>
      </div>
    </section>
  );
}
