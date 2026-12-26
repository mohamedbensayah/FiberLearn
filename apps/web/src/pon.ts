export type PonNode =
  | { id: string; kind: 'olt'; label: string }
  | { id: string; kind: 'splitter'; label: string; ratio: number; excessLossDb: number }
  | { id: string; kind: 'ont'; label: string; sensitivityDbm: number };

export type PonSegment = 'feeder' | 'distribution' | 'drop';
export type PonLink = {
  id: string;
  from: string;
  to: string;
  segment: PonSegment;
  lengthKm: number;
  attenuationDbKm: number;
  connectorCount: number;
  connectorLossDb: number;
  spliceCount: number;
  spliceLossDb: number;
  otherLossDb: number;
};

export type PonDesign = {
  name: string;
  txPowerDbm: number;
  requiredMarginDb: number;
  nodes: PonNode[];
  links: PonLink[];
};

export type PonIssue = { field: string; message: string };
export type PonOntBudget = {
  ontId: string;
  ontLabel: string;
  path: string[];
  feederLossDb: number;
  distributionLossDb: number;
  dropLossDb: number;
  connectorLossDb: number;
  spliceLossDb: number;
  splitterDivisionLossDb: number;
  splitterExcessLossDb: number;
  otherLossDb: number;
  totalLossDb: number;
  receivePowerDbm: number;
  marginDb: number;
  requiredMarginDb: number;
  meets: boolean;
};

const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);
const inRange = (n: unknown, min: number, max: number) => finite(n) && n >= min && n <= max;

export function validatePonDesign(value: unknown): PonIssue[] {
  const issues: PonIssue[] = [];
  const isRecord = (candidate: unknown): candidate is Record<string, unknown> =>
    typeof candidate === 'object' && candidate !== null && !Array.isArray(candidate);
  const checkKeys = (record: Record<string, unknown>, allowed: readonly string[], field: string) => {
    for (const key of Object.keys(record)) {
      if (!allowed.includes(key)) issues.push({ field: `${field}.${key}`, message: 'Unknown field.' });
    }
  };
  const validText = (candidate: unknown, min: number, max: number): candidate is string =>
    typeof candidate === 'string' && candidate.length >= min && candidate.length <= max;

  if (!isRecord(value)) return [{ field: 'design', message: 'Design must be an object.' }];
  checkKeys(value, ['name', 'txPowerDbm', 'requiredMarginDb', 'nodes', 'links'], 'design');
  const d = value;
  if (!validText(d.name, 1, 160)) issues.push({ field: 'name', message: 'Name must contain 1–160 characters.' });
  if (!inRange(d.txPowerDbm, -60, 30)) issues.push({ field: 'txPowerDbm', message: 'OLT power must be between -60 and 30 dBm.' });
  if (!inRange(d.requiredMarginDb, 0, 30)) issues.push({ field: 'requiredMarginDb', message: 'Required margin must be between 0 and 30 dB.' });

  if (!Array.isArray(d.nodes) || d.nodes.length < 2 || d.nodes.length > 200) {
    issues.push({ field: 'nodes', message: 'A design needs 2–200 nodes.' });
    return issues;
  }
  if (!Array.isArray(d.links) || d.links.length < 1 || d.links.length > 400) {
    issues.push({ field: 'links', message: 'A design needs 1–400 links.' });
    return issues;
  }

  const nodeIds = new Set<string>();
  const validNodes: PonNode[] = [];
  for (const [index, raw] of d.nodes.entries()) {
    const field = `nodes.${index}`;
    if (!isRecord(raw) || !['olt', 'splitter', 'ont'].includes(String(raw.kind))) {
      issues.push({ field, message: 'Unknown or malformed node type.' });
      continue;
    }
    const kind = raw.kind as PonNode['kind'];
    const allowed = kind === 'olt'
      ? ['id', 'kind', 'label']
      : kind === 'splitter'
        ? ['id', 'kind', 'label', 'ratio', 'excessLossDb']
        : ['id', 'kind', 'label', 'sensitivityDbm'];
    checkKeys(raw, allowed, field);

    const idValid = validText(raw.id, 1, 100);
    if (!idValid) issues.push({ field: `${field}.id`, message: 'Node ID must contain 1–100 characters.' });
    else if (nodeIds.has(raw.id as string)) issues.push({ field: `${field}.id`, message: 'Node IDs must be unique.' });
    else nodeIds.add(raw.id as string);

    if (!validText(raw.label, 0, 100)) issues.push({ field: `${field}.label`, message: 'Node label must be at most 100 characters.' });
    if (kind === 'splitter') {
      if (!inRange(raw.ratio, 2, 128) || !Number.isInteger(raw.ratio)) {
        issues.push({ field: `${field}.ratio`, message: 'Splitter ratio must be an integer from 2 to 128.' });
      }
      if (!inRange(raw.excessLossDb, 0, 30)) issues.push({ field: `${field}.excessLossDb`, message: 'Splitter excess loss must be 0–30 dB.' });
    }
    if (kind === 'ont' && !inRange(raw.sensitivityDbm, -60, 10)) {
      issues.push({ field: `${field}.sensitivityDbm`, message: 'ONT sensitivity must be between -60 and 10 dBm.' });
    }
    if (idValid) validNodes.push(raw as unknown as PonNode);
  }

  const linkIds = new Set<string>();
  const graphLinks: Array<{ id: string; from: string; to: string; segment: string }> = [];
  for (const [index, raw] of d.links.entries()) {
    const field = `links.${index}`;
    if (!isRecord(raw)) {
      issues.push({ field, message: 'Link must be an object.' });
      continue;
    }
    checkKeys(raw, [
      'id', 'from', 'to', 'segment', 'lengthKm', 'attenuationDbKm',
      'connectorCount', 'connectorLossDb', 'spliceCount', 'spliceLossDb', 'otherLossDb',
    ], field);

    if (!validText(raw.id, 1, 100)) issues.push({ field: `${field}.id`, message: 'Link ID must contain 1–100 characters.' });
    else if (linkIds.has(raw.id)) issues.push({ field: `${field}.id`, message: 'Link IDs must be unique.' });
    else linkIds.add(raw.id);
    const fromValid = validText(raw.from, 1, 100);
    const toValid = validText(raw.to, 1, 100);
    if (!fromValid || !toValid) issues.push({ field, message: 'Link endpoints must contain 1–100 character node IDs.' });
    if (!['feeder', 'distribution', 'drop'].includes(String(raw.segment))) {
      issues.push({ field: `${field}.segment`, message: 'Unknown fibre segment.' });
    }
    const numeric = [
      ['lengthKm', raw.lengthKm, 0, 500, false],
      ['attenuationDbKm', raw.attenuationDbKm, 0, 10, false],
      ['connectorCount', raw.connectorCount, 0, 500, true],
      ['connectorLossDb', raw.connectorLossDb, 0, 20, false],
      ['spliceCount', raw.spliceCount, 0, 1000, true],
      ['spliceLossDb', raw.spliceLossDb, 0, 20, false],
      ['otherLossDb', raw.otherLossDb, 0, 50, false],
    ] as const;
    for (const [key, candidate, min, max, integer] of numeric) {
      if (!inRange(candidate, min, max) || (integer && !Number.isInteger(candidate))) {
        issues.push({ field: `${field}.${key}`, message: `Invalid ${key}.` });
      }
    }
    if (fromValid && toValid && typeof raw.segment === 'string') {
      graphLinks.push({ id: typeof raw.id === 'string' ? raw.id : `invalid-${index}`, from: raw.from as string, to: raw.to as string, segment: raw.segment });
    }
  }

  const byId = new Map(validNodes.map((node) => [node.id, node]));
  const parents = new Map<string, number>();
  const children = new Map<string, string[]>();
  for (const link of graphLinks) {
    const source = byId.get(link.from);
    const target = byId.get(link.to);
    if (!source || !target || link.from === link.to) {
      issues.push({ field: 'links', message: 'Each link must connect two different existing nodes.' });
      continue;
    }
    if (source.kind === 'ont' || target.kind === 'olt') issues.push({ field: link.id, message: 'Links must flow from OLT through splitters toward ONTs.' });
    if (link.segment === 'feeder' && source.kind !== 'olt') issues.push({ field: link.id, message: 'Feeder links must start at the OLT.' });
    if (link.segment === 'distribution' && source.kind !== 'splitter') issues.push({ field: link.id, message: 'Distribution links must start at a splitter.' });
    if (link.segment === 'drop' && target.kind !== 'ont') issues.push({ field: link.id, message: 'Drop links must terminate at an ONT.' });
    if (target.kind === 'ont' && link.segment !== 'drop') issues.push({ field: link.id, message: 'Every ONT must be reached through a drop segment.' });
    if (target.kind === 'splitter' && link.segment === 'drop') issues.push({ field: link.id, message: 'Drop segments cannot feed another splitter.' });
    if (source.kind === 'olt' && target.kind === 'ont') issues.push({ field: link.id, message: 'PON ONTs must be reached through at least one passive splitter.' });
    parents.set(link.to, (parents.get(link.to) ?? 0) + 1);
    children.set(link.from, [...(children.get(link.from) ?? []), link.to]);
  }

  for (const node of validNodes) {
    const childCount = children.get(node.id)?.length ?? 0;
    if (node.kind === 'splitter' && Number.isInteger(node.ratio) && node.ratio >= 2 && childCount > node.ratio) {
      issues.push({ field: node.id, message: `Splitter capacity exceeded: 1:${node.ratio} supports at most ${node.ratio} directly connected outputs.` });
    }
    const parentCount = parents.get(node.id) ?? 0;
    if (node.kind === 'olt' && parentCount !== 0) issues.push({ field: node.id, message: 'OLT cannot have a parent.' });
    if (node.kind !== 'olt' && parentCount !== 1) issues.push({ field: node.id, message: 'Every splitter and ONT must have exactly one parent.' });
    if (node.kind === 'ont' && childCount !== 0) issues.push({ field: node.id, message: 'ONT cannot have children.' });
    if (node.kind === 'splitter' && childCount === 0) issues.push({ field: node.id, message: 'Splitter must feed at least one downstream node.' });
  }
  const olts = validNodes.filter((node) => node.kind === 'olt');
  if (olts.length !== 1) {
    issues.push({ field: 'nodes', message: 'Exactly one OLT is required.' });
  } else {
    // Match the API contract: all nodes must be reachable from the single OLT.
    // Parent counts alone still allow a detached cycle of splitters.
    const visited = new Set<string>();
    const active = new Set<string>();
    let hasCycle = false;

    const walk = (nodeId: string) => {
      if (active.has(nodeId)) {
        hasCycle = true;
        return;
      }
      if (visited.has(nodeId)) return;

      active.add(nodeId);
      for (const child of children.get(nodeId) ?? []) walk(child);
      active.delete(nodeId);
      visited.add(nodeId);
    };

    walk(olts[0].id);
    if (hasCycle) issues.push({ field: 'links', message: 'Topology contains a loop.' });
    if (visited.size !== validNodes.length) {
      issues.push({ field: 'nodes', message: 'Topology contains disconnected or unreachable nodes.' });
    }
  }
  return issues;
}
export function calculatePonBudgets(design: PonDesign): { ok: true; budgets: PonOntBudget[] } | { ok: false; issues: PonIssue[] } {
  const issues = validatePonDesign(design);
  if (issues.length) return { ok: false, issues };
  const byId = new Map(design.nodes.map((n) => [n.id, n]));
  const children = new Map<string, PonLink[]>();
  for (const link of design.links) children.set(link.from, [...(children.get(link.from) ?? []), link]);
  const visited = new Set<string>();
  const active = new Set<string>();
  const budgets: PonOntBudget[] = [];
  const walk = (id: string, path: string[], totals: Omit<PonOntBudget, 'ontId' | 'ontLabel' | 'path' | 'totalLossDb' | 'receivePowerDbm' | 'marginDb' | 'requiredMarginDb' | 'meets'>) => {
    if (active.has(id)) throw new Error('Topology contains a loop.');
    active.add(id); visited.add(id);
    const node = byId.get(id)!;
    if (node.kind === 'ont') {
      const totalLossDb = totals.feederLossDb + totals.distributionLossDb + totals.dropLossDb + totals.connectorLossDb + totals.spliceLossDb + totals.splitterDivisionLossDb + totals.splitterExcessLossDb + totals.otherLossDb;
      const receivePowerDbm = design.txPowerDbm - totalLossDb;
      const marginDb = receivePowerDbm - node.sensitivityDbm;
      budgets.push({ ontId: node.id, ontLabel: node.label, path: [...path, node.label], ...totals, totalLossDb, receivePowerDbm, marginDb, requiredMarginDb: design.requiredMarginDb, meets: marginDb >= design.requiredMarginDb });
    }
    for (const link of children.get(id) ?? []) {
      const fiber = link.lengthKm * link.attenuationDbKm;
      const linkTotals = {
        feederLossDb: totals.feederLossDb + (link.segment === 'feeder' ? fiber : 0),
        distributionLossDb: totals.distributionLossDb + (link.segment === 'distribution' ? fiber : 0),
        dropLossDb: totals.dropLossDb + (link.segment === 'drop' ? fiber : 0),
        connectorLossDb: totals.connectorLossDb + link.connectorCount * link.connectorLossDb,
        spliceLossDb: totals.spliceLossDb + link.spliceCount * link.spliceLossDb,
        splitterDivisionLossDb: totals.splitterDivisionLossDb + (node.kind === 'splitter' ? 10 * Math.log10(node.ratio) : 0),
        splitterExcessLossDb: totals.splitterExcessLossDb + (node.kind === 'splitter' ? node.excessLossDb : 0),
        otherLossDb: totals.otherLossDb + link.otherLossDb,
      };
      walk(link.to, [...path, node.label], linkTotals);
    }
    active.delete(id);
  };
  const zero = { feederLossDb: 0, distributionLossDb: 0, dropLossDb: 0, connectorLossDb: 0, spliceLossDb: 0, splitterDivisionLossDb: 0, splitterExcessLossDb: 0, otherLossDb: 0 };
  try { walk(design.nodes.find((n) => n.kind === 'olt')!.id, [], zero); }
  catch { return { ok: false, issues: [{ field: 'links', message: 'Topology contains a loop.' }] }; }
  if (visited.size !== design.nodes.length) return { ok: false, issues: [{ field: 'nodes', message: 'Topology contains disconnected or unreachable nodes.' }] };
  return { ok: true, budgets };
}

// Removes a node with everything downstream of it. The OLT cannot be removed.
export function removePonSubtree(design: PonDesign, id: string): PonDesign {
  if (design.nodes.find((node) => node.id === id)?.kind === 'olt') return design;
  const removed = new Set([id]);
  for (let grew = true; grew;) {
    grew = false;
    for (const link of design.links) {
      if (removed.has(link.from) && !removed.has(link.to)) { removed.add(link.to); grew = true; }
    }
  }
  return {
    ...design,
    nodes: design.nodes.filter((node) => !removed.has(node.id)),
    links: design.links.filter((link) => !removed.has(link.from) && !removed.has(link.to)),
  };
}
