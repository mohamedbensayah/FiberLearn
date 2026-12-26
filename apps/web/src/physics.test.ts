import { describe, expect, it } from 'vitest';
import { chromaticBroadeningPs, criticalAngleDeg, numericalAperture, refract, waveguide } from './physics';

describe('step-index fibre relations', () => {
  it('matches the academy reference example', () => {
    expect(numericalAperture(1.4682, 1.4628)!.na).toBeCloseTo(0.126, 3);
    expect(criticalAngleDeg(1.4682, 1.4628)!).toBeCloseTo(85.1, 1);
    expect(chromaticBroadeningPs(17, 0.1, 40)).toBeCloseTo(68, 6);
  });

  it('switches from refraction to total internal reflection at the critical angle', () => {
    const critical = criticalAngleDeg(1.5, 1)!;
    expect(refract(1.5, 1, critical - 0.1)!.total).toBe(false);
    expect(refract(1.5, 1, critical + 0.1)).toEqual({ total: true, refractedDeg: null });
    expect(refract(1, 1.5, 30)!.refractedDeg!).toBeCloseTo(19.47, 2);
  });

  it('computes V and the cutoff wavelength consistently', () => {
    const fibre = waveguide(1.4682, 1.4635, 4.1, 1310)!;
    expect(fibre.singleMode).toBe(true);
    expect(waveguide(1.4682, 1.4635, 4.1, fibre.cutoffNm)!.v).toBeCloseTo(2.405, 6);
    expect(fibre.modeFieldUm!).toBeGreaterThan(8.2);
  });

  it('rejects non-finite dispersion inputs and overflowed results', () => {
    expect(chromaticBroadeningPs(17, Infinity, 40)).toBeNull();
    expect(chromaticBroadeningPs(17, 0.1, Infinity)).toBeNull();
    expect(chromaticBroadeningPs(17, Number.NaN, 40)).toBeNull();
    expect(chromaticBroadeningPs(Number.MAX_VALUE, Number.MAX_VALUE, 40)).toBeNull();
  });

  it('refuses impossible inputs', () => {
    expect(criticalAngleDeg(1, 1.5)).toBeNull();
    expect(numericalAperture(1.4, 1.4)).toBeNull();
    expect(waveguide(1.47, 1.46, 0, 1310)).toBeNull();
    expect(refract(1.5, 1, 90)).toBeNull();
  });
});
