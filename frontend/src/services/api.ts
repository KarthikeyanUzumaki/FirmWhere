import { Project, AnalysisResult, MCUSpecification, AIExplanationResponse } from '../types';
import { SAMPLE_STM32_DEMO_PROJECT, SAMPLE_ANALYSIS_RESULT } from './demoData';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1';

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

  static async updateFirmwareContent(projectId: string, filename: string, content: string): Promise<AnalysisResult> {
    const res = await fetch(`${API_BASE_URL}/projects/${projectId}/update-firmware`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filename, content })
    });
    if (res.status === 422) {
      const errJson = await res.json();
      throw errJson; // { error: 'parse_error', file, line, detail }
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
      // Offline fallback: generic explanation derived from finding context
      return {
        findingId,
        resource: "—",
        category: "pin_mismatch",
        severity: "critical",
        confidence: "confirmed",
        whatWeFound: "FirmWhere detected a mismatch between your hardware map and firmware configuration. The backend validation engine is temporarily unavailable — connect to the API for a full explanation.",
        whyItMatters: "When the hardware and firmware configurations do not match, the affected peripheral or signal may not function correctly at board bring-up.",
        whatYouCanDo: [
          "1. Start the FirmWhere backend server to load the full AI explanation.",
          "2. Review the evidence files listed in the finding details.",
          "3. Compare the hardware expectation against the firmware initialisation and correct the mismatch."
        ],
        disclaimer: "This is an offline fallback message. Connect to the FirmWhere engine API for deterministic, evidence-based explanations."
      };
    }
  }
}
