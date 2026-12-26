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
  if (!value || typeof value !== 'object' || Array.isArray(value)) return [{ field: 'design', message: 'Design must be an object.' }];
  const d = value as Partial<PonDesign>;
  const issues: PonIssue[] = [];
  if (typeof d.name !== 'string' || !d.name.trim() || d.name.length > 160) issues.push({ field: 'name', message: 'Name is required and must be at most 160 characters.' });
  if (!inRange(d.txPowerDbm, -60, 30)) issues.push({ field: 'txPowerDbm', message: 'OLT power must be between -60 and 30 dBm.' });
  if (!inRange(d.requiredMarginDb, 0, 30)) issues.push({ field: 'requiredMarginDb', message: 'Required margin must be between 0 and 30 dB.' });
  if (!Array.isArray(d.nodes) || d.nodes.length < 2 || d.nodes.length > 200) return [...issues, { field: 'nodes', message: 'A design needs 2–200 nodes.' }];
  if (!Array.isArray(d.links) || d.links.length < 1 || d.links.length > 400) return [...issues, { field: 'links', message: 'A design needs 1–400 links.' }];
  const ids = new Set<string>();
  for (const [i, node] of d.nodes.entries()) {
    if (!node || typeof node !== 'object' || !['olt', 'splitter', 'ont'].includes((node as PonNode).kind)) {
      issues.push({ field: `nodes.${i}`, message: 'Unknown node type.' }); continue;
    }
    if (!node.id || ids.has(node.id)) issues.push({ field: `nodes.${i}.id`, message: 'Node IDs must be unique and non-empty.' });
    ids.add(node.id);
    if (typeof node.label !== 'string' || !node.label.trim() || node.label.length > 80) issues.push({ field: `nodes.${i}.label`, message: 'Node label is required.' });
    if (node.kind === 'splitter' && (!Number.isInteger(node.ratio) || node.ratio < 2 || node.ratio > 128 || !inRange(node.excessLossDb, 0, 30))) {
      issues.push({ field: `nodes.${i}`, message: 'Splitter ratio must be an integer from 2 to 128 and excess loss 0–30 dB.' });
    }
    if (node.kind === 'ont' && !inRange(node.sensitivityDbm, -60, 10)) issues.push({ field: `nodes.${i}.sensitivityDbm`, message: 'ONT sensitivity must be between -60 and 10 dBm.' });
  }
  const validNodes = d.nodes.filter((node): node is PonNode => Boolean(node && typeof node === 'object' && ['olt', 'splitter', 'ont'].includes((node as PonNode).kind)));
  const olts = validNodes.filter((n) => n.kind === 'olt');
  if (olts.length !== 1) issues.push({ field: 'nodes', message: 'Exactly one OLT is required.' });
  const byId = new Map(validNodes.map((n) => [n.id, n]));
  const parents = new Map<string, number>();
  const children = new Map<string, PonLink[]>();
  const edgeIds = new Set<string>();
  for (const [i, link] of d.links.entries()) {
    if (!link || !byId.has(link.from) || !byId.has(link.to) || link.from === link.to) {
      issues.push({ field: `links.${i}`, message: 'Each link must connect two different existing nodes.' }); continue;
    }
    if (!link.id || edgeIds.has(link.id)) issues.push({ field: `links.${i}.id`, message: 'Link IDs must be unique.' });
    edgeIds.add(link.id);
    parents.set(link.to, (parents.get(link.to) ?? 0) + 1);
    const from = byId.get(link.from)!;
    const to = byId.get(link.to)!;
    if (from.kind === 'ont' || to.kind === 'olt') issues.push({ field: `links.${i}`, message: 'Links must flow from OLT through splitters toward ONTs.' });
    if (!['feeder', 'distribution', 'drop'].includes(link.segment)) issues.push({ field: `links.${i}.segment`, message: 'Unknown fibre segment.' });
    if (link.segment === 'feeder' && from.kind !== 'olt') issues.push({ field: `links.${i}.segment`, message: 'Feeder links must start at the OLT.' });
    if (link.segment === 'distribution' && from.kind !== 'splitter') issues.push({ field: `links.${i}.segment`, message: 'Distribution links must start at a splitter.' });
    if (link.segment === 'drop' && to.kind !== 'ont') issues.push({ field: `links.${i}.segment`, message: 'Drop links must terminate at an ONT.' });
    if (to.kind === 'ont' && link.segment !== 'drop') issues.push({ field: `links.${i}.segment`, message: 'Every ONT must be reached through a drop segment.' });
    if (to.kind === 'splitter' && link.segment === 'drop') issues.push({ field: `links.${i}.segment`, message: 'Drop segments cannot feed another splitter.' });
    if (from.kind === 'olt' && to.kind === 'ont') issues.push({ field: `links.${i}`, message: 'PON ONTs must be reached through at least one passive splitter.' });
    const numeric = [
      ['lengthKm', link.lengthKm, 0, 500], ['attenuationDbKm', link.attenuationDbKm, 0, 10],
      ['connectorCount', link.connectorCount, 0, 500], ['connectorLossDb', link.connectorLossDb, 0, 20],
      ['spliceCount', link.spliceCount, 0, 1000], ['spliceLossDb', link.spliceLossDb, 0, 20],
      ['otherLossDb', link.otherLossDb, 0, 50],
    ] as const;
    for (const [key, val, min, max] of numeric) {
      if (!inRange(val, min, max) || (key.endsWith('Count') && !Number.isInteger(val))) issues.push({ field: `links.${i}.${key}`, message: `Invalid ${key}.` });
    }
    const list = children.get(link.from) ?? [];
    list.push(link); children.set(link.from, list);
  }
  for (const node of validNodes) {
    if (node.kind === 'splitter' && (children.get(node.id)?.length ?? 0) > node.ratio) {
      issues.push({ field: node.id, message: 'Splitter capacity exceeded: 1:' + node.ratio + ' supports at most ' + node.ratio + ' directly connected outputs.' });
    }
    if (node.kind === 'olt' && (parents.get(node.id) ?? 0) !== 0) issues.push({ field: node.id, message: 'OLT cannot have a parent.' });
    if (node.kind !== 'olt' && (parents.get(node.id) ?? 0) !== 1) issues.push({ field: node.id, message: 'Every splitter and ONT must have exactly one parent.' });
    if (node.kind === 'ont' && (children.get(node.id)?.length ?? 0) !== 0) issues.push({ field: node.id, message: 'ONT cannot have children.' });
    if (node.kind === 'splitter' && (children.get(node.id)?.length ?? 0) === 0) issues.push({ field: node.id, message: 'Splitter must feed at least one downstream node.' });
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
