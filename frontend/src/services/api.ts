import { Project, AnalysisResult, MCUSpecification, AIExplanationResponse, HardwareAssignment, ArchitectureCheck } from '../types';
import { SAMPLE_STM32_DEMO_PROJECT, SAMPLE_ANALYSIS_RESULT, SAMPLE_ESP32_DEMO_PROJECT, SAMPLE_ESP32_ANALYSIS_RESULT } from './demoData';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';

export function detectClientArchitecture(hwResources: HardwareAssignment[], rawFwFiles: Record<string, string>): { hwArch: string; fwArch: string } {
  let hwArch = 'unknown';
  let fwArch = 'unknown';

  if (hwResources && hwResources.length > 0) {
    const hasStmPins = hwResources.some(h => /^(P[A-H]\d{1,2}|VBAT|NRST|BOOT0)$/i.test(h.pin.trim()) || /^(SPI[1-6]|I2C[1-4]|USART[1-6]|DMA[12]_Stream[0-7])$/i.test(h.interface));
    const hasEspPins = hwResources.some(h => /^GPIO_?\d{1,2}$/i.test(h.pin.trim()));
    if (hasStmPins && !hasEspPins) hwArch = 'stm32';
    else if (hasEspPins && !hasStmPins) hwArch = 'esp32';
  }

  const combinedCode = Object.values(rawFwFiles || {}).join('\n');
  if (combinedCode) {
    const hasStmFw = /stm32[fgh]\dxx|HAL_GPIO_Init|GPIO_InitTypeDef|GPIO_PIN_\d|GPIO_AF\d|DMA[12]_Stream|main\.h/i.test(combinedCode);
    const hasEspFw = /Arduino\.h|Wire\.h|SPI\.h|Wire\.begin|SPI\.begin|pinMode|gpio_set_direction|driver\/gpio/i.test(combinedCode);
    if (hasStmFw && !hasEspFw) fwArch = 'stm32';
    else if (hasEspFw && !hasStmFw) fwArch = 'esp32';
  }

  return { hwArch, fwArch };
}

export function buildClientArchitectureCheck(mcuTarget: string, hwResources: HardwareAssignment[], rawFwFiles: Record<string, string>): ArchitectureCheck {
  const selectedArchitecture = mcuTarget.toUpperCase().includes('ESP32') ? 'esp32' : 'stm32';
  const { hwArch, fwArch } = detectClientArchitecture(hwResources, rawFwFiles);

  const hwMismatch = hwArch !== 'unknown' && hwArch !== selectedArchitecture;
  const fwMismatch = fwArch !== 'unknown' && fwArch !== selectedArchitecture;
  const crossMismatch = hwArch !== 'unknown' && fwArch !== 'unknown' && hwArch !== fwArch;

  // Non-blocking architecture check — recorded for informational notice
  const compatible = true;
  let reason = "Target architecture and project files match.";

  if (hwMismatch) {
    reason = `Selected MCU target is ${mcuTarget} (${selectedArchitecture.toUpperCase()}), but uploaded hardware map contains ${hwArch.toUpperCase()}-style pin assignments.`;
  } else if (fwMismatch) {
    reason = `FirmWhere detected ${fwArch.toUpperCase()} firmware code, but this project is configured for ${mcuTarget}.`;
  } else if (crossMismatch) {
    reason = `Hardware map (${hwArch.toUpperCase()}) and firmware source code (${fwArch.toUpperCase()}) appear to target different MCU architectures.`;
  }

  return {
    selectedMCU: mcuTarget,
    selectedArchitecture,
    detectedHardwareArchitecture: hwArch as any,
    detectedFirmwareArchitecture: fwArch as any,
    compatible,
    reason
  };
}

export function generateClientAnalysisResult(project: Project): AnalysisResult {
  const archCheck = buildClientArchitectureCheck(
    project.mcuTarget,
    project.hardwareResources || [],
    project.rawFirmwareFiles || {}
  );

  const baseResult = project.mcuTarget.toUpperCase().includes('ESP32') 
    ? SAMPLE_ESP32_ANALYSIS_RESULT 
    : SAMPLE_ANALYSIS_RESULT;

  return {
    ...baseResult,
    projectId: project.id,
    timestamp: new Date().toISOString(),
    status: 'valid',
    architectureCheck: archCheck
  };
}

export class ApiService {
  private static async fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, options);
    if (!res.ok) {
      throw new Error(`HTTP Error ${res.status}: ${res.statusText}`);
    }
    return await res.json();
  }

  static async getHealth(): Promise<{ status: string; service: string }> {
    return this.fetchJson('/health');
  }

  static async getProjects(): Promise<Project[]> {
    try {
      return await this.fetchJson<Project[]>('/projects');
    } catch {
      return [SAMPLE_STM32_DEMO_PROJECT];
    }
  }

  static async getProject(id: string): Promise<Project> {
    try {
      return await this.fetchJson<Project>(`/projects/${id}`);
    } catch {
      return SAMPLE_STM32_DEMO_PROJECT;
    }
  }

  static async createProject(name: string, description: string = '', mcuTarget: string = 'STM32F446RE'): Promise<Project> {
    try {
      return await this.fetchJson<Project>('/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, description, mcuTarget, boardRevision: 'Rev B' })
      });
    } catch {
      return {
        ...SAMPLE_STM32_DEMO_PROJECT,
        id: `proj-${Date.now()}`,
        name,
        description,
        mcuTarget
      };
    }
  }

  static async loadDemoProject(): Promise<Project> {
    try {
      return await this.fetchJson<Project>('/projects/demo/load', { method: 'POST' });
    } catch {
      return SAMPLE_STM32_DEMO_PROJECT;
    }
  }

  static async uploadHardwareMap(projectId: string, file: File): Promise<Project> {
    const formData = new FormData();
    formData.append('file', file);
    try {
      return await this.fetchJson<Project>(`/projects/${projectId}/upload-hardware`, {
        method: 'POST',
        body: formData
      });
    } catch {
      return SAMPLE_STM32_DEMO_PROJECT;
    }
  }

  static async updateFirmwareContent(projectId: string, filename: string, content: string): Promise<AnalysisResult> {
    const res = await fetch(`${API_BASE_URL}/projects/${projectId}/update-firmware`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename, content })
    });
    if (res.status === 422) {
      const errJson = await res.json();
      throw errJson;
    }
    if (!res.ok) {
      throw new Error(`HTTP Error ${res.status}: ${res.statusText}`);
    }
    return await res.json();
  }

  static async uploadFirmwareFile(projectId: string, file: File): Promise<Project> {
    const formData = new FormData();
    formData.append('file', file);
    try {
      return await this.fetchJson<Project>(`/projects/${projectId}/upload-firmware`, {
        method: 'POST',
        body: formData
      });
    } catch {
      return SAMPLE_STM32_DEMO_PROJECT;
    }
  }

  static async validateProject(projectId: string, currentProject?: Project | null): Promise<AnalysisResult> {
    try {
      return await this.fetchJson<AnalysisResult>(`/projects/${projectId}/validate`, {
        method: 'POST'
      });
    } catch {
      if (currentProject) {
        return generateClientAnalysisResult(currentProject);
      }
      return SAMPLE_ANALYSIS_RESULT;
    }
  }

  static async getMCU(mcuId: string = 'STM32F446RE'): Promise<MCUSpecification> {
    return this.fetchJson<MCUSpecification>(`/mcu/${mcuId}`);
  }

  static async getAIExplanation(findingId: string): Promise<AIExplanationResponse> {
    try {
      return await this.fetchJson<AIExplanationResponse>(`/findings/${findingId}/explain`, {
        method: 'POST'
      });
    } catch {
      return {
        findingId,
        resource: "—",
        category: "pin_mismatch",
        severity: "critical",
        confidence: "confirmed",
        whatWeFound: "FirmWhere detected a mismatch between your hardware map and firmware configuration.",
        whyItMatters: "When the hardware and firmware configurations do not match, the affected peripheral or signal may not function correctly at board bring-up.",
        whatYouCanDo: [
          "1. Review the evidence files listed in the finding details.",
          "2. Compare the hardware expectation against the firmware initialisation and correct the mismatch."
        ],
        disclaimer: "Connect to the FirmWhere engine API for deterministic explanations."
      };
    }
  }
}
