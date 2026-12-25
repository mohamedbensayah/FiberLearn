import { describe, expect, it } from 'vitest';
import { calculateLinkBudget, calculateNetworkBudget, isDesign, type Design } from './optical';
import { optionOrder } from './quizOrder';
import { decodeDesign, encodeDesign } from './share';

const design: Design = {
  name: 'test', lengthKm: 10, attenuationDbKm: 0.25, txPowerDbm: -2, rxSensitivityDbm: -27, requiredMarginDb: 3,
  nodes: [{ id: 's', kind: 'splitter', label: 'split', lossDb: 0, splitRatio: 8, excessLossDb: 1.5 }],
};

describe('link budget', () => {
  it('matches the 12 km academy example', () => {
    const result = calculateLinkBudget({
      txPowerDbm: 3, distanceKm: 12, attenuationDbKm: 0.25, connectors: 2, connectorLossDb: 0.3,
      splices: 4, spliceLossDb: 0.1, splitterRatio: 8, splitterExcessDb: 1.2, otherLossDb: 0,
      receiverSensitivityDbm: -27, requiredMarginDb: 3,
    });
    expect(result.total).toBeCloseTo(14.23, 2);
    expect(result.receive).toBeCloseTo(-11.23, 2);
  });

  it('adds ideal and excess splitter loss once', () => {
    const result = calculateNetworkBudget(design);
    expect(result.total).toBeCloseTo(2.5 + 9.03 + 1.5, 2);
    expect(result.margin).toBeCloseTo(-2 - result.total + 27, 6);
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
