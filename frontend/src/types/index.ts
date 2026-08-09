export type FindingSeverity = 'critical' | 'warning' | 'info' | 'passed';
export type FindingConfidence = 'confirmed' | 'probable' | 'informational';
export type FindingCategory = 
  | 'pin_conflict'
  | 'peripheral_mismatch'
  | 'dma_conflict'
  | 'gpio_config_mismatch'
  | 'clock_violation'
  | 'hardware_missing'
  | 'firmware_missing';

export interface EvidenceItem {
  type: 'hardware' | 'firmware';
  source: string; // e.g. "hardware.csv:6" or "gpio.c:42"
  line: number;
  content: string;
}

export interface CodeSnippet {
  file: string;
  lineStart: number;
  lineEnd: number;
  currentCode: string;
  suggestedFix: string;
}

export interface Finding {
  id: string;
  severity: FindingSeverity;
  confidence: FindingConfidence;
  category: FindingCategory;
  title: string;
  resource: string;
  hardwareAssignment: string;
  firmwareAssignment: string;
  reason: string;
  recommendation: string;
  evidence: EvidenceItem[];
  codeSnippet?: CodeSnippet;
  status: 'open' | 'resolved' | 'ignored';
}

export interface PinStatusInfo {
  pin: string;
  name: string;
  isGpioCapable: boolean;
  pinType: 'gpio' | 'power' | 'ground' | 'system' | 'reset' | 'clock';
  activeSignal?: string;
  peripheral?: string;
  alternateFunction?: string;
  status: 'ok' | 'conflict' | 'warning' | 'unassigned' | 'system';
  activeFindingId?: string;
}

export interface AnalysisSummary {
  criticalCount: number;
  warningCount: number;
  passedCount: number;
  totalChecks: number;
}

export interface AnalysisResult {
  projectId: string;
  timestamp: string;
  healthScore: number;
  summary: AnalysisSummary;
  findings: Finding[];
  pinStatusMap: Record<string, PinStatusInfo>;
}

export interface HardwareResource {
  component: string;
  interface: string;
  signal: string;
  pin: string;
  line_number?: number;
  source_file?: string;
}

export interface FirmwareResource {
  resource: string;
  function: string;
  peripheral?: string;
  alternate_function?: string;
  mode?: string;
  pull?: string;
  speed?: string;
  source_file: string;
  line_number: number;
  raw_code?: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  mcuTarget: string;
  boardRevision: string;
  createdAt: string;
  updatedAt: string;
  hardwareMapFileName?: string;
  firmwareFiles: string[];
  hardwareResources: HardwareResource[];
  firmwareResources: FirmwareResource[];
  lastAnalysisResult?: AnalysisResult;
}

export interface MCUPinDefinition {
  pinNumber: number;
  pinName: string;
  isGpioCapable: boolean;
  pinType: string;
  defaultSignal?: string;
  alternateFunctions: Record<string, string>;
}

export interface MCUSpecification {
  mcuId: string;
  name: string;
  family: string;
  package: string;
  totalPhysicalPins: number;
  gpioPinCount: number;
  core: string;
  flashKb: number;
  sramKb: number;
  pins: MCUPinDefinition[];
}

export interface AIExplanationResponse {
  findingId: string;
  resource: string;
  category: string;
  severity: string;
  confidence: string;
  technicalExplanation: string;
  hardwareImpact: string;
  remediationSteps: string[];
  disclaimer: string;
}
