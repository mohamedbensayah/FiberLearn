import { useState } from 'react';
import { chromaticBroadeningPs, criticalAngleDeg, numericalAperture, refract, waveguide, SINGLE_MODE_CUTOFF_V } from './physics';
import './optics-lab.css';

type Language = 'en' | 'fr' | 'ar';

const words = {
  en: {
    title: 'Optics Lab', subtitle: 'Move the values and watch light behave. Ideal step-index models for learning.',
    snell: 'Refraction and total internal reflection', n1: 'Index of incident medium n₁', n2: 'Index of second medium n₂', angle: 'Incidence angle from the normal',
    presetFiber: 'Core → cladding', presetAir: 'Glass → air', critical: 'Critical angle', refracted: 'Refraction angle', state: 'Regime', tir: 'Total internal reflection', passes: 'Refraction', none: 'None (n₁ ≤ n₂)',
    fibre: 'Fibre parameters', core: 'Core index', clad: 'Cladding index', radius: 'Core radius a (µm)', wavelength: 'Wavelength λ (nm)', na: 'Numerical aperture', accept: 'Acceptance half-angle', v: 'V number', cutoff: 'Cutoff wavelength', modes: 'Approx. guided modes', mfd: 'Mode-field diameter (approx.)', single: 'Single-mode', multi: 'Multimode', invalid: 'Enter positive values with core index above cladding index.',
    dispersion: 'Chromatic dispersion', d: 'D (ps/nm·km)', width: 'Source width Δλ (nm)', length: 'Length (km)', broadening: 'Pulse broadening', badPulse: 'Enter D, and a width and length that are zero or more.',
    note: 'Educational models. Real fibres need manufacturer data and measurement.',
  },
  fr: {
    title: 'Laboratoire optique', subtitle: 'Modifiez les valeurs et observez la lumière. Modèles pédagogiques à saut d’indice.',
    snell: 'Réfraction et réflexion totale interne', n1: 'Indice du milieu incident n₁', n2: 'Indice du second milieu n₂', angle: 'Angle d’incidence par rapport à la normale',
    presetFiber: 'Cœur → gaine', presetAir: 'Verre → air', critical: 'Angle critique', refracted: 'Angle de réfraction', state: 'Régime', tir: 'Réflexion totale interne', passes: 'Réfraction', none: 'Aucun (n₁ ≤ n₂)',
    fibre: 'Paramètres de la fibre', core: 'Indice du cœur', clad: 'Indice de la gaine', radius: 'Rayon du cœur a (µm)', wavelength: 'Longueur d’onde λ (nm)', na: 'Ouverture numérique', accept: 'Demi-angle d’acceptance', v: 'Fréquence normalisée V', cutoff: 'Longueur d’onde de coupure', modes: 'Modes guidés (approx.)', mfd: 'Diamètre de mode (approx.)', single: 'Monomode', multi: 'Multimode', invalid: 'Saisissez des valeurs positives avec un indice de cœur supérieur à celui de la gaine.',
    dispersion: 'Dispersion chromatique', d: 'D (ps/nm·km)', width: 'Largeur spectrale Δλ (nm)', length: 'Longueur (km)', broadening: 'Élargissement de l’impulsion', badPulse: 'Saisissez D, puis une largeur et une longueur positives ou nulles.',
    note: 'Modèles pédagogiques. Les fibres réelles exigent les données fabricant et des mesures.',
  },
  ar: {
    title: 'مختبر البصريات', subtitle: 'غيّر القيم وشاهد سلوك الضوء. نماذج تعليمية لليف ذي معامل الانكسار السُّلَّمي (step-index).',
    snell: 'الانكسار والانعكاس الكلي الداخلي', n1: 'معامل وسط الورود n₁', n2: 'معامل الوسط الثاني n₂', angle: 'زاوية الورود بالنسبة إلى العمود',
    presetFiber: 'القلب ← الكسوة', presetAir: 'الزجاج ← الهواء', critical: 'الزاوية الحرجة', refracted: 'زاوية الانكسار', state: 'النظام', tir: 'انعكاس كلي داخلي', passes: 'انكسار', none: 'لا توجد (n₁ ≤ n₂)',
    fibre: 'معاملات الليف', core: 'معامل القلب', clad: 'معامل الكسوة', radius: 'نصف قطر القلب a (µm)', wavelength: 'الطول الموجي λ (nm)', na: 'الفتحة العددية', accept: 'نصف زاوية القبول', v: 'العدد V', cutoff: 'طول موجة القطع', modes: 'عدد الأنماط التقريبي', mfd: 'قطر مجال النمط (تقريبي)', single: 'أحادي النمط', multi: 'متعدد الأنماط', invalid: 'أدخل قيماً موجبة على أن يكون معامل القلب أكبر من معامل الكسوة.',
    dispersion: 'التشتت اللوني', d: 'D (ps/nm·km)', width: 'العرض الطيفي Δλ (nm)', length: 'الطول (km)', broadening: 'اتساع النبضة', badPulse: 'أدخل D، وعرضاً وطولاً لا يقلان عن الصفر.',
    note: 'نماذج تعليمية. الألياف الحقيقية تحتاج إلى بيانات الصانع والقياس.',
  },
};

function Field({ label, value, step, onChange }: { label: string; value: number; step: string; onChange: (value: number) => void }) {
  return <label className="workspace-field"><span>{label}</span><input type="number" step={step} value={Number.isNaN(value) ? '' : value} onChange={(e) => onChange(e.target.value === '' ? NaN : Number(e.target.value))} /></label>;
}

const Tile = ({ label, value }: { label: string; value: string }) => <div className="result-tile"><small>{label}</small><strong dir="auto">{value}</strong></div>;

function RayDiagram({ n1, n2, angle, label }: { n1: number; n2: number; angle: number; label: string }) {
  const result = refract(n1, n2, angle);
  if (!result) return null;
  const cx = 300, cy = 150, length = 135;
  const end = (degrees: number, sideX: number, sideY: number) => [cx + sideX * length * Math.sin(degrees * Math.PI / 180), cy + sideY * length * Math.cos(degrees * Math.PI / 180)];
  const [ix, iy] = end(angle, -1, 1);
  const [rx, ry] = end(angle, 1, 1);
  const out = result.refractedDeg === null ? null : end(result.refractedDeg, 1, -1);
  return (
    <svg className="lab-svg" viewBox="0 0 600 300" role="img" aria-label={label} direction="ltr">
      <rect x="0" y="0" width="600" height="150" className="lab-medium-two" />
      <rect x="0" y="150" width="600" height="150" className="lab-medium-one" />
      <line x1="0" y1={cy} x2="600" y2={cy} className="lab-boundary" />
      <line x1={cx} y1="10" x2={cx} y2="290" className="lab-normal" />
      <line x1={ix} y1={iy} x2={cx} y2={cy} className="lab-ray" />
      <line x1={cx} y1={cy} x2={rx} y2={ry} className="lab-ray" style={{ opacity: result.total ? 1 : 0.2 }} />
      {out && <line x1={cx} y1={cy} x2={out[0]} y2={out[1]} className="lab-ray refracted" />}
      <text x="14" y="24">n₂ = {n2}</text>
      <text x="14" y="286">n₁ = {n1}</text>
    </svg>
  );
}

export default function OpticsLab({ language }: { language: Language }) {
  const t = words[language];
  const [ray, setRay] = useState({ n1: 1.4682, n2: 1.4635, angle: 80 });
  const [fibre, setFibre] = useState({ n1: 1.4682, n2: 1.4635, radius: 4.1, wavelength: 1310 });
  const [pulse, setPulse] = useState({ d: 17, width: 0.1, length: 40 });
  const critical = criticalAngleDeg(ray.n1, ray.n2);
  const bent = refract(ray.n1, ray.n2, ray.angle);
  const aperture = numericalAperture(fibre.n1, fibre.n2);
  const guide = waveguide(fibre.n1, fibre.n2, fibre.radius, fibre.wavelength);
  const spread = chromaticBroadeningPs(pulse.d, pulse.width, pulse.length);

  return (
    <section className="workspace-page">
      <header className="workspace-heading"><div className="eyebrow">FIBERLEARN LAB</div><h1>{t.title}</h1><p>{t.subtitle}</p></header>

      <div className="workspace-panel">
        <h2>{t.snell}</h2>
        <div className="workspace-actions">
          <button type="button" className="workspace-button secondary" onClick={() => setRay({ n1: 1.4682, n2: 1.4635, angle: 80 })}>{t.presetFiber}</button>
          <button type="button" className="workspace-button secondary" onClick={() => setRay({ n1: 1.468, n2: 1, angle: 30 })}>{t.presetAir}</button>
        </div>
        <div className="workspace-fields">
          <Field label={t.n1} step="0.0001" value={ray.n1} onChange={(n1) => setRay({ ...ray, n1 })} />
          <Field label={t.n2} step="0.0001" value={ray.n2} onChange={(n2) => setRay({ ...ray, n2 })} />
          <label className="workspace-field"><span>{t.angle}: {ray.angle.toFixed(1)}°</span><input type="range" min="0" max="89.5" step="0.5" value={ray.angle} onChange={(e) => setRay({ ...ray, angle: Number(e.target.value) })} /></label>
        </div>
        <RayDiagram n1={ray.n1} n2={ray.n2} angle={ray.angle} label={t.snell} />
        <div className="results-grid" aria-live="polite">
          <Tile label={t.critical} value={critical === null ? t.none : `${critical.toFixed(2)}°`} />
          <Tile label={t.refracted} value={bent?.refractedDeg == null ? '—' : `${bent.refractedDeg.toFixed(2)}°`} />
          <Tile label={t.state} value={!bent ? '—' : bent.total ? t.tir : t.passes} />
        </div>
      </div>

      <div className="workspace-panel">
        <h2>{t.fibre}</h2>
        <div className="workspace-fields">
          <Field label={t.core} step="0.0001" value={fibre.n1} onChange={(n1) => setFibre({ ...fibre, n1 })} />
          <Field label={t.clad} step="0.0001" value={fibre.n2} onChange={(n2) => setFibre({ ...fibre, n2 })} />
          <Field label={t.radius} step="0.1" value={fibre.radius} onChange={(radius) => setFibre({ ...fibre, radius })} />
          <Field label={t.wavelength} step="10" value={fibre.wavelength} onChange={(wavelength) => setFibre({ ...fibre, wavelength })} />
        </div>
        {aperture && guide ? (
          <div className="results-grid" aria-live="polite">
            <Tile label={t.na} value={aperture.na.toFixed(4)} />
            <Tile label={t.accept} value={`${aperture.acceptanceDeg.toFixed(2)}°`} />
            <Tile label={`${t.v} (${SINGLE_MODE_CUTOFF_V})`} value={`${guide.v.toFixed(3)} · ${guide.singleMode ? t.single : t.multi}`} />
            <Tile label={t.cutoff} value={`${guide.cutoffNm.toFixed(0)} nm`} />
            <Tile label={t.modes} value={guide.approxModes === null ? '—' : String(guide.approxModes)} />
            <Tile label={t.mfd} value={guide.modeFieldUm === null ? '—' : `${guide.modeFieldUm.toFixed(2)} µm`} />
          </div>
        ) : <p className="workspace-warning">{t.invalid}</p>}
      </div>

      <div className="workspace-panel">
        <h2>{t.dispersion}</h2>
        <div className="workspace-fields">
          <Field label={t.d} step="0.5" value={pulse.d} onChange={(d) => setPulse({ ...pulse, d })} />
          <Field label={t.width} step="0.01" value={pulse.width} onChange={(width) => setPulse({ ...pulse, width })} />
          <Field label={t.length} step="1" value={pulse.length} onChange={(length) => setPulse({ ...pulse, length })} />
        </div>
        <div className="results-grid"><Tile label={t.broadening} value={spread === null ? '—' : `${spread.toFixed(1)} ps`} /></div>
        {spread === null && <p className="workspace-warning" role="alert">{t.badPulse}</p>}
      </div>

      <p className="workspace-disclaimer">{t.note}</p>
    </section>
  );
}
