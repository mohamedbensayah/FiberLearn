/** Passive optical network as a tree rooted at the OLT. Pure logic, no React. */
export type PonKind = 'olt' | 'odf' | 'connector' | 'splice' | 'fibre' | 'splitter' | 'ont';
export type Segment = 'feeder' | 'distribution' | 'drop';

export type PonNode = {
  id: string;
  parentId: string | null;
  kind: PonKind;
  label: string;
  lossDb?: number;
  segment?: Segment;
  lengthKm?: number;
  attenuationDbKm?: number;
  splitRatio?: number;
  excessLossDb?: number;
};

export type Topology = {
  name: string;
  txPowerDbm: number;
  rxSensitivityDbm: number;
  requiredMarginDb: number;
  nodes: PonNode[];
};

export type PonError = {
  code: 'invalid' | 'not_number' | 'out_of_range' | 'not_integer' | 'one_olt' | 'disconnected' | 'ont_not_leaf' | 'branching' | 'splitter_full';
  field?: string;
  nodeId?: string;
  min?: number;
  max?: number;
};

export const MAX_PON_NODES = 200;

type Rule = { min: number; max: number; integer?: boolean };
const TOPOLOGY_RULES = {
  txPowerDbm: { min: -60, max: 30 },
  rxSensitivityDbm: { min: -60, max: 10 },
  requiredMarginDb: { min: 0, max: 30 },
} satisfies Record<string, Rule>;
const NODE_RULES: Record<PonKind, Record<string, Rule>> = {
  olt: {},
  ont: {},
  odf: { lossDb: { min: 0, max: 50 } },
  connector: { lossDb: { min: 0, max: 50 } },
  splice: { lossDb: { min: 0, max: 50 } },
  fibre: { lengthKm: { min: 0, max: 500 }, attenuationDbKm: { min: 0, max: 10 } },
  splitter: { splitRatio: { min: 2, max: 128, integer: true }, excessLossDb: { min: 0, max: 30 } },
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);
const isText = (value: unknown, max: number): value is string => typeof value === 'string' && value.length <= max;

function checkNumber(value: unknown, rule: Rule, field: string, nodeId?: string): PonError[] {
  const base = { field, nodeId, min: rule.min, max: rule.max };
  if (typeof value !== 'number' || !Number.isFinite(value)) return [{ ...base, code: 'not_number' }];
  if (value < rule.min || value > rule.max) return [{ ...base, code: 'out_of_range' }];
  if (rule.integer && !Number.isInteger(value)) return [{ ...base, code: 'not_integer' }];
  return [];
}

export function childrenOf(nodes: PonNode[], id: string): PonNode[] {
  return nodes.filter((node) => node.parentId === id);
}

export function validateTopology(value: unknown): PonError[] {
  if (!isObject(value) || !Array.isArray(value.nodes) || value.nodes.length > MAX_PON_NODES) {
    return [{ code: 'invalid', field: 'nodes' }];
  }
  const errors: PonError[] = Object.keys(value)
    .filter((key) => key !== 'name' && key !== 'nodes' && !(key in TOPOLOGY_RULES))
    .map((field) => ({ code: 'invalid', field }));
  if (!isText(value.name, 160)) errors.push({ code: 'invalid', field: 'name' });
  for (const [field, rule] of Object.entries(TOPOLOGY_RULES)) errors.push(...checkNumber(value[field], rule, field));

  const ids = new Set<string>();
  for (const node of value.nodes as unknown[]) {
    if (!isObject(node) || typeof node.kind !== 'string' || !Object.hasOwn(NODE_RULES, node.kind)
      || !isText(node.id, 100) || !node.id || ids.has(node.id) || !isText(node.label, 100)
      || !(node.parentId === null || isText(node.parentId, 100))) {
      return [...errors, { code: 'invalid', field: 'nodes' }];
    }
    ids.add(node.id);
    const rules = NODE_RULES[node.kind as PonKind];
    const allowed = ['id', 'parentId', 'kind', 'label', ...Object.keys(rules), ...(node.kind === 'fibre' ? ['segment'] : [])];
    errors.push(...Object.keys(node).filter((key) => !allowed.includes(key)).map((field): PonError => ({ code: 'invalid', field, nodeId: node.id as string })));
    if (node.kind === 'fibre' && !['feeder', 'distribution', 'drop'].includes(node.segment as string)) {
      errors.push({ code: 'invalid', field: 'segment', nodeId: node.id });
    }
    for (const [field, rule] of Object.entries(rules)) errors.push(...checkNumber(node[field], rule, field, node.id));
  }

  const nodes = value.nodes as PonNode[];
  const roots = nodes.filter((node) => node.parentId === null);
  if (roots.length !== 1 || roots[0].kind !== 'olt' || nodes.filter((node) => node.kind === 'olt').length !== 1) {
    return [...errors, { code: 'one_olt' }];
  }
  // Whatever cannot be reached from the OLT has a missing parent or sits on a loop.
  const reached = new Set(walk(nodes).map((node) => node.id));
  for (const node of nodes) {
    if (!reached.has(node.id)) errors.push({ code: 'disconnected', nodeId: node.id });
    const children = childrenOf(nodes, node.id).length;
    if (node.kind === 'ont' && children) errors.push({ code: 'ont_not_leaf', nodeId: node.id });
    else if (node.kind === 'splitter' && children > (node.splitRatio ?? 0)) errors.push({ code: 'splitter_full', nodeId: node.id });
    else if (node.kind !== 'splitter' && node.kind !== 'ont' && children > 1) errors.push({ code: 'branching', nodeId: node.id });
  }
  return errors;
}

export function isTopology(value: unknown): value is Topology {
  return validateTopology(value).length === 0;
}

/** A stored draft may have values or connections to correct; only malformed data is dropped. */
export function hasTopologyShape(value: unknown): value is Topology {
  return validateTopology(value).every((error) => error.code !== 'invalid' && error.code !== 'not_number' && error.code !== 'one_olt');
}

/** Nodes reachable from the root, parents before children. */
export function walk(nodes: PonNode[]): PonNode[] {
  const order = nodes.filter((node) => node.parentId === null);
  for (let index = 0; index < order.length; index += 1) order.push(...childrenOf(nodes, order[index].id));
  return order;
}

export type Losses = { fibre: number; connectors: number; splices: number; splitDivision: number; splitExcess: number };

function addNode(losses: Losses, node: PonNode): Losses {
  const next = { ...losses };
  if (node.kind === 'fibre') next.fibre += node.lengthKm! * node.attenuationDbKm!;
  else if (node.kind === 'connector' || node.kind === 'odf') next.connectors += node.lossDb!;
  else if (node.kind === 'splice') next.splices += node.lossDb!;
  else if (node.kind === 'splitter') {
    next.splitDivision += 10 * Math.log10(node.splitRatio!);
    next.splitExcess += node.excessLossDb!;
  }
  return next;
}

const sum = (losses: Losses): number =>
  losses.fibre + losses.connectors + losses.splices + losses.splitDivision + losses.splitExcess;

export type OntResult = Losses & {
  id: string; label: string; distanceKm: number; total: number; receive: number; margin: number; meets: boolean;
};

export function calculateTopology(topology: Topology) {
  const errors = validateTopology(topology);
  if (errors.length) return { ok: false as const, errors };
  const state = new Map<string, { losses: Losses; distanceKm: number }>();
  const powerAfter: Record<string, number> = {};
  const onts: OntResult[] = [];
  const dangling: string[] = [];
  const empty: Losses = { fibre: 0, connectors: 0, splices: 0, splitDivision: 0, splitExcess: 0 };
  for (const node of walk(topology.nodes)) {
    const parent = node.parentId === null ? { losses: empty, distanceKm: 0 } : state.get(node.parentId)!;
    const losses = addNode(parent.losses, node);
    const distanceKm = parent.distanceKm + (node.kind === 'fibre' ? node.lengthKm! : 0);
    state.set(node.id, { losses, distanceKm });
    const total = sum(losses);
    powerAfter[node.id] = topology.txPowerDbm - total;
    if (node.kind === 'ont') {
      const receive = powerAfter[node.id];
      const margin = receive - topology.rxSensitivityDbm;
      onts.push({ ...losses, id: node.id, label: node.label, distanceKm, total, receive, margin, meets: margin >= topology.requiredMarginDb });
    } else if (!childrenOf(topology.nodes, node.id).length) dangling.push(node.id);
  }
  return { ok: true as const, onts, powerAfter, dangling };
}

const DEFAULTS: Record<PonKind, Partial<PonNode>> = {
  olt: {},
  ont: {},
  odf: { lossDb: 0.5 },
  connector: { lossDb: 0.3 },
  splice: { lossDb: 0.1 },
  fibre: { segment: 'distribution', lengthKm: 1, attenuationDbKm: 0.25 },
  splitter: { splitRatio: 8, excessLossDb: 1.5 },
};

/** A splitter gains a new branch; on any other component the new one is inserted after it. */
export function insertNode(topology: Topology, parentId: string, kind: Exclude<PonKind, 'olt'>, id: string, label: string): Topology {
  const parent = topology.nodes.find((node) => node.id === parentId);
  if (!parent || parent.kind === 'ont' || topology.nodes.length >= MAX_PON_NODES) return topology;
  const branch = parent.kind === 'splitter';
  const children = childrenOf(topology.nodes, parentId);
  if (branch && children.length >= (parent.splitRatio ?? 0)) return topology;
  if (kind === 'ont' && !branch && children.length) return topology;
  const nodes = topology.nodes.map((node) => (!branch && node.parentId === parentId ? { ...node, parentId: id } : node));
  return { ...topology, nodes: [...nodes, { id, parentId, kind, label, ...DEFAULTS[kind] }] };
}

/** Removes a component and everything fed by it. The OLT stays. */
export function removeSubtree(topology: Topology, id: string): Topology {
  const doomed = new Set([id]);
  for (const node of walk(topology.nodes)) if (node.parentId !== null && doomed.has(node.parentId)) doomed.add(node.id);
  return { ...topology, nodes: topology.nodes.filter((node) => node.parentId === null || !doomed.has(node.id)) };
}

export const exampleTopology: Topology = {
  name: 'FTTH PON', txPowerDbm: 3, rxSensitivityDbm: -27, requiredMarginDb: 3,
  nodes: [
    { id: 'olt', parentId: null, kind: 'olt', label: 'OLT' },
    { id: 'odf', parentId: 'olt', kind: 'odf', label: 'ODF', lossDb: 0.5 },
    { id: 'feeder', parentId: 'odf', kind: 'fibre', label: 'F1', segment: 'feeder', lengthKm: 8, attenuationDbKm: 0.25 },
    { id: 's1', parentId: 'feeder', kind: 'splitter', label: 'S1', splitRatio: 4, excessLossDb: 0.8 },
    { id: 'd1', parentId: 's1', kind: 'fibre', label: 'D1', segment: 'distribution', lengthKm: 2, attenuationDbKm: 0.25 },
    { id: 's2', parentId: 'd1', kind: 'splitter', label: 'S2', splitRatio: 8, excessLossDb: 1.2 },
    { id: 'p1', parentId: 's2', kind: 'fibre', label: 'P1', segment: 'drop', lengthKm: 0.2, attenuationDbKm: 0.25 },
    { id: 'ont1', parentId: 'p1', kind: 'ont', label: 'ONT 1' },
    { id: 'p2', parentId: 's2', kind: 'fibre', label: 'P2', segment: 'drop', lengthKm: 1.5, attenuationDbKm: 0.25 },
    { id: 'ont2', parentId: 'p2', kind: 'ont', label: 'ONT 2' },
  ],
};
