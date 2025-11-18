import apiClient from './client';

export interface ControlCardEntry {
  id: number;
  asset_id: number;
  work_order_id: number | null;
  entry_date: string;
  problem_description: string;
  action_taken: string;
  spareparts_used: string | null;
  cost: number | null;
  technician_name: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  asset?: {
    id: number;
    kode_barang: string;
    nup: string;
    nama_barang: string;
  };
  workOrder?: any;
}

export interface ControlCardListResponse {
  success: boolean;
  data: ControlCardEntry[];
  meta: {
    current_page: number;
    total: number;
    per_page: number;
    last_page: number;
  };
}

export interface ControlCardFilters {
  search?: string;
  asset_id?: number;
  date_from?: string;
  date_to?: string;
  per_page?: number;
  page?: number;
}

export interface CreateControlCardEntryData {
  entry_date: string;
  problem_description: string;
  action_taken: string;
  spareparts_used?: string;
  cost?: number;
  technician_name?: string;
  notes?: string;
}

export const controlCardsApi = {
  // Get list of control card entries with filters
  getEntries: async (filters?: ControlCardFilters): Promise<ControlCardListResponse> => {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, value.toString());
        }
      });
    }

    const response = await apiClient.get<any>(
      `/control-cards/entries?${params.toString()}`
    );
    
    return {
      success: response.data.success,
      data: response.data.data,
      meta: response.data.meta,
    };
  },

  // Get single entry detail
  getEntry: async (id: number): Promise<ControlCardEntry> => {
    const response = await apiClient.get(`/control-cards/entries/${id}`);
    return response.data.data;
  },

  // Get control card for specific asset
  getAssetControlCard: async (assetId: number): Promise<ControlCardEntry[]> => {
    const response = await apiClient.get(`/control-cards/assets/${assetId}`);
    return response.data.data;
  },

  // Get statistics
  getStatistics: async (): Promise<any> => {
    const response = await apiClient.get('/control-cards/statistics');
    return response.data.data;
  },

  // Create entry from work order (Admin Penyedia only)
  createEntryFromWorkOrder: async (workOrderId: number, data: CreateControlCardEntryData): Promise<ControlCardEntry> => {
    const response = await apiClient.post(`/control-cards/work-orders/${workOrderId}/entries`, data);
    return response.data.data;
  },

  // Update entry (Admin Penyedia only)
  updateEntry: async (id: number, data: Partial<CreateControlCardEntryData>): Promise<ControlCardEntry> => {
    const response = await apiClient.patch(`/control-cards/entries/${id}`, data);
    return response.data.data;
  },

  // Delete entry (Admin Penyedia only)
  deleteEntry: async (id: number): Promise<void> => {
    await apiClient.delete(`/control-cards/entries/${id}`);
  },
};
