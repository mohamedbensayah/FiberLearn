import { describe, expect, it } from 'vitest';
import { calculateLinkBudget, calculateNetworkBudget, faultLossDb, hasDesignShape, isDesign, validateDesign, type CalculatorInput, type Design } from './optical';
import cases from '../../../packages/design-contract/cases.json';
import { optionOrder } from './quizOrder';
import { decodeDesign, encodeDesign } from './share';

const design: Design = {
  name: 'test', lengthKm: 10, attenuationDbKm: 0.25, txPowerDbm: -2, rxSensitivityDbm: -27, requiredMarginDb: 3,
  nodes: [{ id: 's', kind: 'splitter', label: 'split', lossDb: 0, splitRatio: 8, excessLossDb: 1.5 }],
};

const input: CalculatorInput = {
  txPowerDbm: 3, distanceKm: 12, attenuationDbKm: 0.25, connectors: 2, connectorLossDb: 0.3,
  splices: 4, spliceLossDb: 0.1, splitterRatio: 8, splitterExcessDb: 1.2, otherLossDb: 0,
  receiverSensitivityDbm: -27, requiredMarginDb: 3,
};

describe('link budget', () => {
  it('matches the 12 km academy example', () => {
    const result = calculateLinkBudget(input);
    if (!result.ok) throw new Error('expected a result');
    expect(result.total).toBeCloseTo(14.23, 2);
    expect(result.receive).toBeCloseTo(-11.23, 2);
  });

  it('separates passive components from splitter loss in the breakdown', () => {
    const result = calculateNetworkBudget({
      ...design,
      nodes: [
        { id: 'odf', kind: 'odf', label: 'ODF', lossDb: 0.5 },
        { id: 'splitter', kind: 'splitter', label: '1:8', lossDb: 0, splitRatio: 8, excessLossDb: 1.5 },
        { id: 'connector', kind: 'connector', label: 'ONT connector', lossDb: 0.3 },
      ],
    });
    if (!result.ok) throw new Error('expected a result');
    expect(result.componentLoss).toBeCloseTo(0.8, 6);
    expect(result.splitterDivision).toBeCloseTo(10 * Math.log10(8), 6);
    expect(result.splitterExcess).toBeCloseTo(1.5, 6);
    expect(result.total).toBeCloseTo(
      result.fiberLoss + result.componentLoss + result.splitterDivision + result.splitterExcess,
      6,
    );
  });

  it('adds ideal and excess splitter loss once', () => {
    const result = calculateNetworkBudget(design);
    if (!result.ok) throw new Error('expected a result');
    expect(result.total).toBeCloseTo(2.5 + 9.03 + 1.5, 2);
    expect(result.margin).toBeCloseTo(-2 - result.total + 27, 6);
  });
});

describe('invalid input', () => {
  it.each([
    ['negative', { distanceKm: -1 }], ['blank', { txPowerDbm: Number.NaN }], ['NaN', { otherLossDb: Number.NaN }],
    ['Infinity', { attenuationDbKm: Infinity }], ['extreme', { distanceKm: 1e300 }], ['text', { txPowerDbm: '3' as unknown as number }],
    ['fractional count', { connectors: 1.5 }], ['fractional ratio', { splitterRatio: 7.6 }], ['zero ratio', { splitterRatio: 0 }],
  ])('returns errors and no verdict for %s', (_, change) => {
    const result = calculateLinkBudget({ ...input, ...change });
    expect(result.ok).toBe(false);
    expect(result).not.toHaveProperty('meets');
    if (!result.ok) expect(result.errors.map((error) => error.field)).toEqual(Object.keys(change));
  });

  it('refuses to calculate an invalid design but can still reopen it', () => {
    const broken = { ...design, lengthKm: -5 };
    expect(calculateNetworkBudget(broken).ok).toBe(false);
    expect(hasDesignShape(broken)).toBe(true);
    expect(validateDesign(broken)).toEqual([{ field: 'lengthKm', code: 'out_of_range', min: 0, max: 500 }]);
  });

  it('keeps the training fault values', () => {
    expect([faultLossDb('clean', 2), faultLossDb('dirty', 5), faultLossDb('cut', 1)]).toEqual([0, 4, Infinity]);
  });
});

describe('shared design contract', () => {
  it.each(Object.entries(cases.valid))('accepts %s', (_, value) => expect(isDesign(value)).toBe(true));
  it.each(Object.entries(cases.invalid))('rejects %s', (_, value) => expect(isDesign(value)).toBe(false));
});

describe('strict property validation', () => {
  it.each(['constructor', 'toString', '__proto__'])('rejects unexpected property %s', (key) => {
    const candidate = { ...design, [key]: 'unexpected' };
    expect(validateDesign(candidate).some((error) => error.field === key)).toBe(true);
  });
});

describe('untrusted data', () => {
  it('accepts a valid design and rejects malformed ones', () => {
    expect(isDesign(design)).toBe(true);
    expect(isDesign({ ...design, nodes: [null] })).toBe(false);
    expect(isDesign({ ...design, txPowerDbm: '-2' })).toBe(false);
  });
});

describe('quiz order', () => {
  it('is a stable permutation that puts answers in every position', () => {
    const first = new Set<number>();
    for (let i = 0; i < 9; i += 1) {
      for (let q = 0; q < 2; q += 1) {
        const order = optionOrder(`lesson${i}-${q}`, 3);
        expect([...order].sort()).toEqual([0, 1, 2]);
        expect(optionOrder(`lesson${i}-${q}`, 3)).toEqual(order);
        first.add(order.indexOf(0));
      }
    }
    expect(first.size).toBe(3);
  });
});

describe('share links', () => {
  it('round-trips Arabic text and rejects damaged links', () => {
    const shared = { ...design, name: 'وصلة FTTH — é' };
    expect(decodeDesign(encodeDesign(shared)!)).toEqual(shared);
    expect(decodeDesign('not-a-design')).toBeNull();
    expect(decodeDesign('')).toBeNull();
  });
});
