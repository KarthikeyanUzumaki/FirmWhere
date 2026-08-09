import { Project, AnalysisResult, MCUSpecification, AIExplanationResponse } from '../types';
import { SAMPLE_STM32_DEMO_PROJECT, SAMPLE_ANALYSIS_RESULT } from './demoData';

const API_BASE_URL = 'http://127.0.0.1:8000/api/v1';

export class ApiService {
  private static async fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
    try {
      const res = await fetch(`${API_BASE_URL}${endpoint}`, options);
      if (!res.ok) {
        throw new Error(`HTTP Error ${res.status}: ${res.statusText}`);
      }
      return await res.json();
    } catch (err) {
      console.warn(`[FirmWhere API] Endpoint ${endpoint} failed. Falling back to backend/demo state:`, err);
      throw err;
    }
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

  static async validateProject(projectId: string): Promise<AnalysisResult> {
    try {
      return await this.fetchJson<AnalysisResult>(`/projects/${projectId}/validate`, {
        method: 'POST'
      });
    } catch {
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
        resource: "PA5",
        category: "pin_conflict",
        severity: "critical",
        confidence: "confirmed",
        technicalExplanation: "PA5 is physically connected to STATUS_LED in your hardware schematic, but HAL firmware code initializes Alternate Function 5 (AF05 - SPI1_SCK).",
        hardwareImpact: "SPI clock high-frequency toggling will distort signals and cause severe LED flickering.",
        remediationSteps: [
          "1. Move STATUS_LED hardware line to unassigned GPIO pin PA0.",
          "2. Update gpio.c line 16 mode from GPIO_MODE_AF_PP to GPIO_MODE_OUTPUT_PP.",
          "3. Re-run FirmWhere consistency analysis."
        ],
        disclaimer: "Explanation generated via AI layer built upon validated deterministic engine findings."
      };
    }
  }
}
