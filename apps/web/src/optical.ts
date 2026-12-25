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

const nonnegative = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, value) : 0;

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
  const fiber = nonnegative(input.distanceKm) * nonnegative(input.attenuationDbKm);
  const connectors = nonnegative(input.connectors) * nonnegative(input.connectorLossDb);
  const splices = nonnegative(input.splices) * nonnegative(input.spliceLossDb);
  const ratio = Math.max(1, Math.round(nonnegative(input.splitterRatio)));
  const idealSplitter = ratio > 1 ? 10 * Math.log10(ratio) : 0;
  const splitterExcess = nonnegative(input.splitterExcessDb);
  const total = fiber + connectors + splices + idealSplitter + splitterExcess + nonnegative(input.otherLossDb);
  const txPower = Number.isFinite(input.txPowerDbm) ? input.txPowerDbm : 0;
  const sensitivity = Number.isFinite(input.receiverSensitivityDbm) ? input.receiverSensitivityDbm : 0;
  const receive = txPower - total;
  const margin = receive - sensitivity;
  const requiredMargin = nonnegative(input.requiredMarginDb);
  return {
    fiber, connectors, splices, idealSplitter, splitterExcess, total, receive, margin,
    requiredMargin, meets: margin >= requiredMargin,
  };
}

/** Calculate a component path; splitter ratio and excess loss remain distinct terms. */
export function calculateNetworkBudget(design: Design) {
  const fiberLoss = nonnegative(design.lengthKm) * nonnegative(design.attenuationDbKm);
  const splitterDivision = design.nodes.reduce((sum, node) =>
    node.kind === 'splitter'
      ? sum + 10 * Math.log10(Math.max(1, Math.round(nonnegative(node.splitRatio ?? 1))))
      : sum, 0);
  const splitterExcess = design.nodes.reduce((sum, node) =>
    node.kind === 'splitter' ? sum + nonnegative(node.excessLossDb ?? 0) : sum, 0);
  const componentLoss = design.nodes.reduce((sum, node) => sum + (
    node.kind === 'splitter'
      ? 10 * Math.log10(Math.max(1, Math.round(nonnegative(node.splitRatio ?? 1)))) + nonnegative(node.excessLossDb ?? 0)
      : nonnegative(node.lossDb)
  ), 0);
  const total = fiberLoss + componentLoss;
  const txPower = Number.isFinite(design.txPowerDbm) ? design.txPowerDbm : 0;
  const sensitivity = Number.isFinite(design.rxSensitivityDbm) ? design.rxSensitivityDbm : 0;
  const receive = txPower - total;
  const margin = receive - sensitivity;
  const requiredMargin = nonnegative(design.requiredMarginDb);
  return {
    fiberLoss, componentLoss, splitterDivision, splitterExcess, total, receive, margin,
    requiredMargin, meets: margin >= requiredMargin,
  };
}

const finite = (value: unknown): boolean => typeof value === 'number' && Number.isFinite(value);

/** Checks untrusted data (storage, imported file, cloud document) before it is used as a design. */
export function isDesign(value: unknown): value is Design {
  const design = value as Design | null | undefined;
  return !!design && typeof design.name === 'string' && Array.isArray(design.nodes)
    && [design.lengthKm, design.attenuationDbKm, design.txPowerDbm, design.rxSensitivityDbm, design.requiredMarginDb].every(finite)
    && design.nodes.every((node) => !!node && ['connector', 'splice', 'odf', 'splitter'].includes(node.kind)
      && finite(node.lossDb) && (node.kind !== 'splitter' || (finite(node.splitRatio) && finite(node.excessLossDb))));
}
