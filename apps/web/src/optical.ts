/** Pure optical link-budget calculations. Units are explicit in names and results. */
export type NodeKind = 'connector' | 'splice' | 'odf' | 'splitter';

export type NetworkNode = {
  id: string;
  kind: NodeKind;
  label: string;
  lossDb: number;
  splitRatio?: number;
  excessLossDb?: number;
};

export type Design = {
  name: string;
  lengthKm: number;
  attenuationDbKm: number;
  txPowerDbm: number;
  rxSensitivityDbm: number;
  requiredMarginDb: number;
  nodes: NetworkNode[];
};

export type CalculatorInput = {
  txPowerDbm: number;
  distanceKm: number;
  attenuationDbKm: number;
  connectors: number;
  connectorLossDb: number;
  splices: number;
  spliceLossDb: number;
  splitterRatio: number;
  splitterExcessDb: number;
  otherLossDb: number;
  receiverSensitivityDbm: number;
  requiredMarginDb: number;
};

/** Accepted input ranges. services/api/app/documents.py mirrors the design limits. */
type Rule = { min: number; max: number; integer?: boolean };
const POWER_TX: Rule = { min: -60, max: 30 };
const SENSITIVITY: Rule = { min: -60, max: 10 };
const DISTANCE: Rule = { min: 0, max: 500 };
const ATTENUATION: Rule = { min: 0, max: 10 };
const MARGIN: Rule = { min: 0, max: 30 };
const RATIO: Rule = { min: 1, max: 128, integer: true };
const EXCESS: Rule = { min: 0, max: 30 };
const NODE_LOSS: Rule = { min: 0, max: 50 };
export const MAX_NODES = 200;
export const MAX_NAME_LENGTH = 160;
const MAX_TEXT_LENGTH = 100;

export const CALCULATOR_RULES: Record<keyof CalculatorInput, Rule> = {
  txPowerDbm: POWER_TX,
  distanceKm: DISTANCE,
  attenuationDbKm: ATTENUATION,
  connectors: { min: 0, max: 500, integer: true },
  connectorLossDb: { min: 0, max: 20 },
  splices: { min: 0, max: 1000, integer: true },
  spliceLossDb: { min: 0, max: 20 },
  splitterRatio: RATIO,
  splitterExcessDb: EXCESS,
  otherLossDb: { min: 0, max: 50 },
  receiverSensitivityDbm: SENSITIVITY,
  requiredMarginDb: MARGIN,
};

const DESIGN_RULES = {
  lengthKm: DISTANCE,
  attenuationDbKm: ATTENUATION,
  txPowerDbm: POWER_TX,
  rxSensitivityDbm: SENSITIVITY,
  requiredMarginDb: MARGIN,
} satisfies Record<string, Rule>;

export type ValidationError = {
  field: string;
  code: 'not_number' | 'out_of_range' | 'not_integer' | 'invalid';
  min?: number;
  max?: number;
};

function checkNumber(field: string, value: unknown, rule: Rule): ValidationError[] {
  const { min, max } = rule;
  if (typeof value !== 'number' || !Number.isFinite(value)) return [{ field, code: 'not_number', min, max }];
  if (value < min || value > max) return [{ field, code: 'out_of_range', min, max }];
  if (rule.integer && !Number.isInteger(value)) return [{ field, code: 'not_integer', min, max }];
  return [];
}

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.length <= max;

export function validateCalculator(input: unknown): ValidationError[] {
  if (!isObject(input)) return [{ field: 'calculator', code: 'invalid' }];
  return Object.entries(CALCULATOR_RULES).flatMap(([key, rule]) => checkNumber(key, input[key], rule));
}

/** The one design contract used for imports, cloud documents, share links and calculations. */
export function validateDesign(value: unknown): ValidationError[] {
  const invalid = (field: string): ValidationError => ({ field, code: 'invalid' });
  if (!isObject(value)) return [invalid('design')];
  const errors: ValidationError[] = Object.keys(value)
    .filter((key) => key !== 'name' && key !== 'nodes' && !Object.hasOwn(DESIGN_RULES, key))
    .map(invalid);
  if (!isText(value.name, MAX_NAME_LENGTH)) errors.push(invalid('name'));
  for (const [key, rule] of Object.entries(DESIGN_RULES)) errors.push(...checkNumber(key, value[key], rule));
  const { nodes } = value;
  if (!Array.isArray(nodes) || nodes.length > MAX_NODES) return [...errors, invalid('nodes')];
  const ids = new Set<string>();
  nodes.forEach((node: unknown, index) => {
    const at = `nodes.${index}`;
    if (!isObject(node) || !['connector', 'splice', 'odf', 'splitter'].includes(node.kind as string)) {
      errors.push(invalid(at));
      return;
    }
    const splitter = node.kind === 'splitter';
    const allowed = ['id', 'kind', 'label', 'lossDb', ...(splitter ? ['splitRatio', 'excessLossDb'] : [])];
    errors.push(...Object.keys(node).filter((key) => !allowed.includes(key)).map((key) => invalid(`${at}.${key}`)));
    if (!isText(node.id, MAX_TEXT_LENGTH) || !node.id || ids.has(node.id)) errors.push(invalid(`${at}.id`));
    else ids.add(node.id);
    if (!isText(node.label, MAX_TEXT_LENGTH)) errors.push(invalid(`${at}.label`));
    errors.push(...checkNumber(`${at}.lossDb`, node.lossDb, NODE_LOSS));
    if (splitter) {
      errors.push(...checkNumber(`${at}.splitRatio`, node.splitRatio, RATIO));
      errors.push(...checkNumber(`${at}.excessLossDb`, node.excessLossDb, EXCESS));
    }
  });
  return errors;
}

export function isDesign(value: unknown): value is Design {
  return validateDesign(value).length === 0;
}

/** Type-level check only: lets a locally stored draft be reopened so the user can correct it. */
export function hasDesignShape(value: unknown): value is Design {
  return validateDesign(value).every((error) => error.code === 'out_of_range' || error.code === 'not_integer');
}

type Invalid = { ok: false; errors: ValidationError[] };

const splitDivisionDb = (ratio: number): number => 10 * Math.log10(ratio);

/** Loss of one component. Only meaningful for a validated node. */
export function nodeLossDb(node: NetworkNode): number {
  return node.kind === 'splitter'
    ? splitDivisionDb(node.splitRatio ?? NaN) + (node.excessLossDb ?? NaN)
    : node.lossDb;
}

export type Fault = 'clean' | 'bend' | 'dirty' | 'spliceFault' | 'cut';

/** Illustrative training values, not a physical fault model. */
export function faultLossDb(fault: Fault, severity: number): number {
  const factors = { clean: 0, bend: 1, dirty: 0.8, spliceFault: 0.5 };
  return fault === 'cut' ? Number.POSITIVE_INFINITY : factors[fault] * severity;
}

/**
 * Link budget model:
 * fiber loss = distance_km × attenuation_dB_per_km
 * ideal 1:N split loss = 10 × log10(N)
 * total loss = fiber + connector + splice + ideal split + splitter excess + other
 * receive power (dBm) = transmit power (dBm) − total loss (dB)
 * margin (dB) = receive power (dBm) − receiver sensitivity (dBm)
 *
 * The splitter's theoretical division loss and excess insertion loss are kept separate.
 * Inputs are illustrative user-entered values, not universal standards or field measurements.
 */
export function calculateLinkBudget(input: CalculatorInput) {
  const errors = validateCalculator(input);
  if (errors.length) return { ok: false, errors } as Invalid;
  const fiber = input.distanceKm * input.attenuationDbKm;
  const connectors = input.connectors * input.connectorLossDb;
  const splices = input.splices * input.spliceLossDb;
  const idealSplitter = splitDivisionDb(input.splitterRatio);
  const splitterExcess = input.splitterExcessDb;
  const total = fiber + connectors + splices + idealSplitter + splitterExcess + input.otherLossDb;
  const receive = input.txPowerDbm - total;
  const margin = receive - input.receiverSensitivityDbm;
  const { requiredMarginDb: requiredMargin, otherLossDb: other } = input;
  return {
    ok: true as const, fiber, connectors, splices, idealSplitter, splitterExcess, other, total,
    receive, margin, requiredMargin, meets: margin >= requiredMargin,
  };
}

/** Calculate a component path; splitter ratio and excess loss remain distinct terms. */
export function calculateNetworkBudget(design: Design) {
  const errors = validateDesign(design);
  if (errors.length) return { ok: false, errors } as Invalid;
  const fiberLoss = design.lengthKm * design.attenuationDbKm;
  const splitters = design.nodes.filter((node) => node.kind === 'splitter');
  const splitterDivision = splitters.reduce((sum, node) => sum + splitDivisionDb(node.splitRatio!), 0);
  const splitterExcess = splitters.reduce((sum, node) => sum + node.excessLossDb!, 0);
  // Keep non-splitter components separate from the splitter terms shown below.
  const componentLoss = design.nodes
    .filter((node) => node.kind !== 'splitter')
    .reduce((sum, node) => sum + node.lossDb, 0);
  const total = fiberLoss + componentLoss + splitterDivision + splitterExcess;
  const receive = design.txPowerDbm - total;
  const margin = receive - design.rxSensitivityDbm;
  const requiredMargin = design.requiredMarginDb;
  return {
    ok: true as const, fiberLoss, componentLoss, splitterDivision, splitterExcess, total, receive,
    margin, requiredMargin, meets: margin >= requiredMargin,
  };
}
