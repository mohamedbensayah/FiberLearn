import { describe, expect, it } from 'vitest';
import cases from '../../../packages/design-contract/pon-cases.json';
import { calculateTopology, exampleTopology, hasTopologyShape, insertNode, isTopology, removeSubtree, validateTopology, type Topology } from './pon';

const calculate = (topology: Topology) => {
  const result = calculateTopology(topology);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result;
};

describe('PON budgets', () => {
  it('computes each ONT along its own path', () => {
    const [first, second] = calculate(exampleTopology).onts;
    // ODF 0.5 + fibre 10.2 km × 0.25 + 10·log10(4) + 0.8 + 10·log10(8) + 1.2
    expect(first.total).toBeCloseTo(0.5 + 2.55 + 6.0206 + 0.8 + 9.0309 + 1.2, 3);
    expect(first.receive).toBeCloseTo(3 - 20.1015, 3);
    expect(first.distanceKm).toBeCloseTo(10.2, 6);
    expect(second.total - first.total).toBeCloseTo(1.3 * 0.25, 6);
    expect(second.meets).toBe(true);
  });

  it('gives the power after every component', () => {
    const { powerAfter } = calculate(exampleTopology);
    expect(powerAfter.olt).toBe(3);
    expect(powerAfter.odf).toBeCloseTo(2.5, 6);
    expect(powerAfter.feeder).toBeCloseTo(0.5, 6);
  });

  it('reports unfinished branches', () => {
    expect(calculate(removeSubtree(exampleTopology, 'ont2')).dangling).toEqual(['p2']);
  });
});

describe('PON editing', () => {
  it('inserts into a chain and branches at a splitter', () => {
    const inserted = insertNode(exampleTopology, 'odf', 'splice', 'x', 'x');
    expect(inserted.nodes.find((node) => node.id === 'feeder')!.parentId).toBe('x');
    expect(isTopology(inserted)).toBe(true);
    expect(insertNode(exampleTopology, 's2', 'ont', 'y', 'y').nodes).toHaveLength(exampleTopology.nodes.length + 1);
  });

  it('refuses impossible insertions and keeps the OLT', () => {
    expect(insertNode(exampleTopology, 'odf', 'ont', 'x', 'x')).toBe(exampleTopology);
    expect(insertNode(exampleTopology, 'ont1', 'splice', 'x', 'x')).toBe(exampleTopology);
    expect(removeSubtree(exampleTopology, 'olt').nodes.map((node) => node.id)).toEqual(['olt']);
  });
});

describe('PON topology validation', () => {
  it.each(Object.entries(cases.valid))('accepts %s', (_, value) => expect(isTopology(value)).toBe(true));
  it.each(Object.entries(cases.invalid))('rejects %s', (_, value) => expect(isTopology(value)).toBe(false));

  it('names a loop as disconnected but lets the draft reopen', () => {
    const looped = { ...exampleTopology, nodes: exampleTopology.nodes.map((node) => (node.id === 's1' ? { ...node, parentId: 'd1' } : node)) };
    expect(validateTopology(looped).map((error) => error.code)).toContain('disconnected');
    expect(hasTopologyShape(looped)).toBe(true);
  });
});
