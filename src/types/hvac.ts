export type EquipmentType =
  | 'split-conv'
  | 'split-inverter'
  | 'multi-split'
  | 'cassete'
  | 'piso-teto'
  | 'janela'
  | 'vrf';

export type RefrigerantType = 'R-32' | 'R-410A' | 'R-22' | 'R-407C';

export type BlockId =
  | 'nao-gela'
  | 'nao-liga'
  | 'eletrica'
  | 'agua-gelo'
  | 'ruidos'
  | 'comando'
  | 'codigos'
  | 'inverter'
  | 'instalacao'
  | 'comercial-vrf';

export type DiagramType =
  | 'split-cooling-cycle'
  | 'electrical-power-chain'
  | 'inverter-pcb-test'
  | 'conventional-compressor'
  | 'drain-and-ice'
  | 'airflow-noise'
  | 'control-sensors'
  | 'indoor-fan-motor'
  | 'eev-and-4way'
  | 'installation-piping'
  | 'cassete-pisoteto'
  | 'multisplit-vrf'
  | 'acj-window';

export type ProbabilityLevel = 'MUITO COMUM' | 'COMUM' | 'MENOS COMUM';

export interface DiagnosticCause {
  rank: number;
  title: string;
  probabilityPct: number;
  level: ProbabilityLevel;
  detail: string;
}

export interface DiagnosticStep {
  num: string;
  title: string;
  action: string;
  confirmation: string;
  expectedRange?: string;
  caution?: string;
  pinTarget?: string;
}

export interface DecisionRule {
  condition: string;
  action: string;
  linkedCardId?: string;
}

export type CalculatorKind =
  | 'ntc'
  | 'refrigerant'
  | 'inverter'
  | 'deltat'
  | 'capacitor'
  | 'trava30s';

export interface DiagnosticBranchOption {
  id: string;
  label: string;
  badge?: string;
  description: string;
  nextSteps: DiagnosticStep[];
  highlightedCauseRanks?: number[];
  decisionOverride?: DecisionRule[];
  recommendedCalculator?: CalculatorKind;
}

export interface DiagnosticBranchPoint {
  stepNum: string;
  title: string;
  prompt: string;
  pinTarget?: string;
  options: DiagnosticBranchOption[];
}

export interface DiagnosticCard {
  id: string;
  blockId: BlockId;
  title: string;
  subtitle: string;
  system: string;
  equipmentTypes: EquipmentType[];
  tools: string[];
  diagramType: DiagramType;
  causes: DiagnosticCause[];
  steps: DiagnosticStep[];
  branchPoint?: DiagnosticBranchPoint;
  decisionTree: DecisionRule[];
  beforeReplacingWarning: string;
  safetyNote: string;
  preventionSummary: string;
  estimatedAvoidedCost: string;
  relatedCalculator?: CalculatorKind;
  suggestedServices: string[];
}

export interface LedPattern {
  ledName: string;
  color: 'red' | 'green' | 'amber';
  blinks: number;
  pauseMs: number;
  onOffMs: number;
}

export interface ErrorCodeEntry {
  id: string;
  brand: string;
  code: string;
  altCodes?: string[];
  ledPattern?: LedPattern;
  title: string;
  description: string;
  isNotADefect?: boolean;
  benchAction: string;
  causes: string[];
  linkedCardId: string;
}

export type ReadingStatus = 'NORMAL' | 'ATENCAO' | 'DEFEITO' | 'NAO_E_DEFEITO';

export interface MeasuredReading {
  id: string;
  source:
    | 'ficha'
    | 'ntc'
    | 'gas'
    | 'inverter'
    | 'deltat'
    | 'capacitor'
    | 'trava30s'
    | 'codigo'
    | 'manual';
  label: string;
  value: string;
  status: ReadingStatus;
  detail?: string;
  timestamp: string;
}

export interface ServiceCatalogItem {
  id: string;
  name: string;
  clientLabel: string;
  category: string;
  defaultPrice: number;
  defaultPartCost: number;
  btuMultiplier?: boolean;
}

export interface ReportUnit {
  id: string;
  equipmentType: EquipmentType;
  brand: string;
  btu: string;
  refrigerant: RefrigerantType;
  modelCode?: string;
  location: string;
  symptom: string;
  confirmedCause: string;
  cardId?: string;
  readings: MeasuredReading[];
  preventionText: string;
  avoidedCostText: string;
}

export interface ReportLineItem {
  id: string;
  serviceId?: string;
  clientLabel: string;
  internalNote: string;
  unitPrice: number;
  partCost: number;
  partInBag: boolean;
  qty: number;
}

export interface ServiceReport {
  id: string;
  reportNumber: number;
  createdAt: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  warrantyLabel: string;
  units: ReportUnit[];
  items: ReportLineItem[];
  notes: string;
  status: 'rascunho' | 'enviado' | 'aprovado';
}

export interface TechProfile {
  companyName: string;
  technicianName: string;
  phone: string;
  city: string;
  pixKey: string;
  pixRecipient: string;
  defaultWarranty: string;
  nextReportNumber: number;
}

export interface BenchContext {
  equipmentType: EquipmentType;
  brand: string;
  btu: string;
  refrigerant: RefrigerantType;
  modelCode?: string;
}

export interface EquipmentModelSpec {
  id: string;
  brand: string;
  series: string;
  modelCode: string;
  indoorCode?: string;
  outdoorCode?: string;
  aliases?: string[];
  equipmentType: EquipmentType;
  cycle: 'Frio' | 'Quente/Frio';
  btu: string;
  voltage: string;
  powerFeed: 'Evaporadora' | 'Condensadora' | 'Consultar etiqueta';
  refrigerant: RefrigerantType;
  factoryChargeGrams?: number;
  factoryChargeRange?: string;
  prechargedLengthM: number;
  extraChargeGPerM: number;
  liquidPipe: string;
  suctionPipe: string;
  minPipeLengthM: number;
  maxPipeLengthM: number;
  maxElevationM: number;
  recommendedBreakerA: string;
  interconnectCable: string;
  nominalCurrentA?: string;
  indoorFanMotor:
    | 'BLDC (5 fios DC)'
    | 'AC / PG (3 fios + Hall)'
    | 'AC (Capacitor)'
    | 'Consultar placa';
  ntcProfileHint: string;
  notes?: string;
  manualUrl?: string;
  sourceLabel: string;
  verified: boolean;
  isCustom?: boolean;
}

export type AppTab =
  | 'fichas'
  | 'triagem'
  | 'aferir'
  | 'codigos'
  | 'modelos'
  | 'laudo'
  | 'ajustes';

export interface TriageOption {
  label: string;
  nextNodeId?: string;
  result?: TriageResult;
}

export interface TriageResult {
  title: string;
  probableCause: string;
  summary: string;
  cardIds: string[];
  recommendedCalculator?: CalculatorKind;
}

export interface TriageNode {
  id: string;
  category: string;
  question: string;
  tip?: string;
  options: TriageOption[];
}
