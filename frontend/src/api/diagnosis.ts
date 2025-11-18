import apiClient from './client';

export interface DiagnosisData {
  problem_category: string;
  problem_description: string;
  action_taken?: string;
  result?: string;
  is_repairable: boolean;
  notes?: string;
  spareparts?: Array<{
    name: string;
    quantity: number;
    unit: string;
  }>;
}

export interface Diagnosis {
  id: number;
  ticket_id: number;
  technician_id: number;
  problem_category: string;
  problem_description: string;
  action_taken: string | null;
  result: string | null;
  is_repairable: boolean;
  notes: string | null;
  created_at: string;
  updated_at: string;
  technician?: {
    id: number;
    name: string;
    email: string;
  };
  spareparts?: Array<{
    id: number;
    name: string;
    quantity: number;
    unit: string;
  }>;
}

export const diagnosisApi = {
  // Get diagnosis for a ticket
  getDiagnosis: async (ticketId: number): Promise<Diagnosis> => {
    const response = await apiClient.get(`/tickets/${ticketId}/diagnosis`);
    return response.data.data;
  },

  // Create diagnosis for a ticket
  createDiagnosis: async (ticketId: number, data: DiagnosisData): Promise<Diagnosis> => {
    const response = await apiClient.post(`/tickets/${ticketId}/diagnosis`, data);
    return response.data.data;
  },
};
