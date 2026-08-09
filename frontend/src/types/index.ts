export type FindingSeverity = 'critical' | 'warning' | 'info' | 'passed';
export type FindingConfidence = 'confirmed' | 'probable' | 'informational';

export interface EvidenceItem {
  type: 'hardware' | 'firmware';
  source: string; // e.g. "hardware_map_conflict.csv:2" or "firmware_conflict.c:21"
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
  category: string;
  title: string;                 // e.g. "Hardware and firmware don't match" or "Two features are using the same resource"
  resource: string;              // e.g. "PA5", "PB6", "PB7", "DMA2_Stream2 / Channel 3"
  hardwareAssignment: string;    // e.g. "Flash memory — Clock signal"
  firmwareAssignment: string;    // e.g. "General-purpose output"
  reason: string;                // Plain language explanation
  recommendation: string;        // Plain language suggestions
  evidence: EvidenceItem[];
  codeSnippet?: CodeSnippet;
  status: 'open' | 'resolved' | 'ignored';
}

export interface PinStatusInfo {
  pin: string;
  name: string;
  isGpioCapable: boolean;
  pinType: string;
  hardwareSignal?: string;
  firmwareSignal?: string;
  status: 'ok' | 'conflict' | 'warning' | 'unassigned' | 'system';
  activeFindingId?: string;
}

export interface AnalysisSummary {
  criticalCount: number;         // Problems
  warningCount: number;          // Things to check
  passedCount: number;           // Checks passed
  totalChecks: number;
}

export interface ArchitectureCheck {
  selectedMCU: string;
  selectedArchitecture: 'stm32' | 'esp32';
  detectedHardwareArchitecture: 'stm32' | 'esp32' | 'unknown';
  detectedFirmwareArchitecture: 'stm32' | 'esp32' | 'unknown';
  compatible: boolean;
  reason: string;
}

export interface AnalysisResult {
  projectId: string;
  timestamp: string;
  healthScore: number;
  summary: AnalysisSummary;
  findings: Finding[];
  pinStatusMap: Record<string, PinStatusInfo>;
  status?: 'valid' | 'architecture_mismatch' | 'unknown_architecture';
  architectureCheck?: ArchitectureCheck;
}

export interface HardwareAssignment {
  pin: string;
  component: string;
  interface: string;
  signal: string;
  userLabel: string;
  line_number: number;
  source_file: string;
}

export interface FirmwareAssignment {
  pin: string;
  function: string;
  userLabel: string;
  mode?: string;
  alternate_function?: string;
  nss_mode?: string;
  dma_channel?: string;
  peripheral?: string;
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
  hardwareResources: HardwareAssignment[];
  firmwareResources: FirmwareAssignment[];
  rawFirmwareFiles?: Record<string, string>;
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
  /** Plain-language: what was detected */
  whatWeFound: string;
  /** Plain-language: why it matters */
  whyItMatters: string;
  /** Ordered list of remediation steps */
  whatYouCanDo: string[];
  /** Architecture disclaimer */
  disclaimer: string;
}
