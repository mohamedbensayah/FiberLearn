/**
 * Ideal step-index fibre relations (educational models, SI-consistent units).
 * Invalid inputs return null instead of a misleading number.
 */
const deg = 180 / Math.PI;
const positive = (...values: number[]) => values.every((v) => Number.isFinite(v) && v > 0);

export const SINGLE_MODE_CUTOFF_V = 2.405;

/** Critical angle from the normal; exists only when n1 > n2. */
export function criticalAngleDeg(n1: number, n2: number): number | null {
  return positive(n1, n2) && n1 > n2 ? Math.asin(n2 / n1) * deg : null;
}

/** Snell's law. `refractedDeg` is null under total internal reflection. */
export function refract(n1: number, n2: number, incidenceDeg: number) {
  if (!positive(n1, n2) || !(incidenceDeg >= 0 && incidenceDeg < 90)) return null;
  const sine = (n1 / n2) * Math.sin(incidenceDeg / deg);
  return { total: sine > 1, refractedDeg: sine > 1 ? null : Math.asin(sine) * deg };
}

/** NA = sqrt(n1² − n2²); acceptance half-angle is for launch from air. */
export function numericalAperture(n1: number, n2: number) {
  if (!positive(n1, n2) || n1 <= n2) return null;
  const na = Math.sqrt(n1 * n1 - n2 * n2);
  return { na, acceptanceDeg: Math.asin(Math.min(1, na)) * deg };
}

/** V = 2πa·NA/λ with core radius a in µm and wavelength in nm. */
export function waveguide(n1: number, n2: number, radiusUm: number, wavelengthNm: number) {
  const aperture = numericalAperture(n1, n2);
  if (!aperture || !positive(radiusUm, wavelengthNm)) return null;
  const v = (2 * Math.PI * radiusUm * aperture.na) / (wavelengthNm / 1000);
  const singleMode = v < SINGLE_MODE_CUTOFF_V;
  return {
    v,
    singleMode,
    cutoffNm: (2 * Math.PI * radiusUm * aperture.na * 1000) / SINGLE_MODE_CUTOFF_V,
    /** V²/2 is only meaningful for strongly multimode step-index fibre. */
    approxModes: v > 10 ? Math.round((v * v) / 2) : null,
    /** Marcuse approximation of the mode-field diameter, used only for 1.2 ≤ V ≤ 2.4. */
    modeFieldUm: v >= 1.2 && v <= 2.4 ? 2 * radiusUm * (0.65 + 1.619 / v ** 1.5 + 2.879 / v ** 6) : null,
  };
}

/** First-order chromatic broadening: |D| [ps/(nm·km)] × Δλ [nm] × L [km] = ps. */
export function chromaticBroadeningPs(d: number, widthNm: number, lengthKm: number): number | null {
  if (
    !Number.isFinite(d) ||
    !Number.isFinite(widthNm) ||
    !Number.isFinite(lengthKm) ||
    widthNm < 0 ||
    lengthKm < 0
  ) {
    return null;
  }

  const broadening = Math.abs(d) * widthNm * lengthKm;
  return Number.isFinite(broadening) ? broadening : null;
}
