import { describe, expect, it } from 'vitest';
import ponCases from '../../../packages/design-contract/pon-cases.json';
import { calculatePonBudgets, validatePonDesign, type PonDesign } from './pon';

const design: PonDesign = {
  name: 'GPON training tree', txPowerDbm: 3, requiredMarginDb: 3,
  nodes: [
    { id: 'olt', kind: 'olt', label: 'OLT' },
    { id: 's1', kind: 'splitter', label: '1:4', ratio: 4, excessLossDb: 1.2 },
    { id: 's2', kind: 'splitter', label: '1:8', ratio: 8, excessLossDb: 1.5 },
    { id: 'ont1', kind: 'ont', label: 'ONT 1', sensitivityDbm: -27 },
    { id: 'ont2', kind: 'ont', label: 'ONT 2', sensitivityDbm: -27 },
    { id: 'ont3', kind: 'ont', label: 'ONT 3', sensitivityDbm: -28 },
  ],
  links: [
    { id: 'l1', from: 'olt', to: 's1', segment: 'feeder', lengthKm: 5, attenuationDbKm: 0.25, connectorCount: 2, connectorLossDb: 0.3, spliceCount: 4, spliceLossDb: 0.1, otherLossDb: 0 },
    { id: 'l2', from: 's1', to: 's2', segment: 'distribution', lengthKm: 3, attenuationDbKm: 0.25, connectorCount: 1, connectorLossDb: 0.3, spliceCount: 2, spliceLossDb: 0.1, otherLossDb: 0.1 },
    { id: 'l3', from: 's2', to: 'ont1', segment: 'drop', lengthKm: 0.5, attenuationDbKm: 0.25, connectorCount: 2, connectorLossDb: 0.3, spliceCount: 1, spliceLossDb: 0.1, otherLossDb: 0 },
    { id: 'l4', from: 's2', to: 'ont2', segment: 'drop', lengthKm: 0.8, attenuationDbKm: 0.25, connectorCount: 2, connectorLossDb: 0.3, spliceCount: 1, spliceLossDb: 0.1, otherLossDb: 0.2 },
    { id: 'l5', from: 's1', to: 'ont3', segment: 'drop', lengthKm: 1.2, attenuationDbKm: 0.25, connectorCount: 2, connectorLossDb: 0.3, spliceCount: 2, spliceLossDb: 0.1, otherLossDb: 0 },
  ],
};

describe('branched PON calculations', () => {
  it('calculates separate budgets for each reachable ONT and splitter stage', () => {
    const result = calculatePonBudgets(design);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.budgets).toHaveLength(3);
    const ont1 = result.budgets.find((b) => b.ontId === 'ont1')!;
    const ont3 = result.budgets.find((b) => b.ontId === 'ont3')!;
    expect(ont1.splitterDivisionLossDb).toBeCloseTo(10 * Math.log10(32), 6);
    expect(ont3.splitterDivisionLossDb).toBeCloseTo(10 * Math.log10(4), 6);
    expect(ont1.feederLossDb).toBeCloseTo(1.25, 6);
    expect(ont1.distributionLossDb).toBeCloseTo(0.75, 6);
    expect(ont1.dropLossDb).toBeCloseTo(0.125, 6);
    expect(ont1.totalLossDb).toBeGreaterThan(ont3.totalLossDb);
    expect(ont1.path).toContain('1:8');
  });

  it('rejects invalid ratios and orphan nodes', () => {
    expect(validatePonDesign({ ...design, nodes: design.nodes.map((n) => n.id === 's1' ? { ...n, ratio: 1 } : n) }).length).toBeGreaterThan(0);
    const orphan = { ...design, links: design.links.slice(0, 4) };
    const result = calculatePonBudgets(orphan);
    expect(result.ok).toBe(false);
  });

  it('accepts a splitter at its exact output capacity and rejects overflow', () => {
    const extraNodes = [1, 2, 3].map((n) => ({ id: 'extra' + n, kind: 'ont' as const, label: 'Extra ONT ' + n, sensitivityDbm: -27 }));
    const extraLinks = extraNodes.map((node, index) => ({
      ...design.links[2], id: 'extra-link-' + (index + 1), from: 's1', to: node.id,
    }));
    const atCapacity = {
      ...design,
      nodes: [...design.nodes, ...extraNodes.slice(0, 2)],
      links: [...design.links, ...extraLinks.slice(0, 2)],
    };
    expect(validatePonDesign(atCapacity)).toEqual([]);
    const overCapacity = { ...design, nodes: [...design.nodes, ...extraNodes], links: [...design.links, ...extraLinks] };
    expect(validatePonDesign(overCapacity).some((issue) => issue.message.includes('Splitter capacity exceeded'))).toBe(true);
    expect(calculatePonBudgets(overCapacity).ok).toBe(false);
  });

  it('rejects malformed imported nodes without throwing', () => {
    const malformed = { ...design, nodes: [...design.nodes, null] } as unknown as PonDesign;
    expect(calculatePonBudgets(malformed).ok).toBe(false);
  });

  it('rejects loops and multiple parents', () => {
    const loop = { ...design, links: [...design.links, { ...design.links[1], id: 'loop', from: 's2', to: 's1', segment: 'distribution' as const }] };
    expect(validatePonDesign(loop).length).toBeGreaterThan(0);
    const multiParent = { ...design, links: [...design.links, { ...design.links[2], id: 'extra', from: 's1', to: 'ont1' }] };
    expect(validatePonDesign(multiParent).length).toBeGreaterThan(0);
  });
});

describe('shared PON document contract', () => {
  it('accepts every shared valid case', () => {
    for (const value of Object.values(ponCases.valid)) {
      expect(validatePonDesign(value.design)).toEqual([]);
    }
  });

  it('rejects every shared invalid case', () => {
    for (const [name, value] of Object.entries(ponCases.invalid)) {
      expect(validatePonDesign(value.design), name).not.toEqual([]);
    }
  });
});
