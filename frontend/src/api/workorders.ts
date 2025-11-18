import apiClient from './client';

export interface WorkOrder {
  id: number;
  code: string;
  ticket_id: number;
  diagnosis_id: number;
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  vendor_name: string | null;
  vendor_contact: string | null;
  vendor_address: string | null;
  cost_estimate: number | null;
  actual_cost: number | null;
  started_at: string | null;
  completed_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  ticket?: any;
  diagnosis?: any;
  spareparts?: Array<{
    id: number;
    name: string;
    quantity: number;
    unit: string;
    price: number;
  }>;
}

export interface WorkOrderListResponse {
  success: boolean;
  data: WorkOrder[];
  meta: {
    current_page: number;
    total: number;
    per_page: number;
    last_page: number;
  };
}

export interface WorkOrderFilters {
  search?: string;
  status?: string;
  vendor_name?: string;
  date_from?: string;
  date_to?: string;
  per_page?: number;
  page?: number;
}

export const workOrdersApi = {
  // Get list of work orders with filters
  getWorkOrders: async (filters?: WorkOrderFilters): Promise<WorkOrderListResponse> => {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, value.toString());
        }
      });
    }

    const response = await apiClient.get<any>(
      `/work-orders?${params.toString()}`
    );
    
    return {
      success: response.data.success,
      data: response.data.data,
      meta: response.data.meta,
    };
  },

  // Get single work order detail
  getWorkOrder: async (id: number): Promise<WorkOrder> => {
    const response = await apiClient.get(`/work-orders/${id}`);
    return response.data.data;
  },

  // Get work order statistics
  getStatistics: async (): Promise<any> => {
    const response = await apiClient.get('/work-orders/statistics');
    return response.data.data;
  },

  // Update work order status (Admin Penyedia only)
  updateStatus: async (id: number, status: string, notes?: string): Promise<WorkOrder> => {
    const response = await apiClient.patch(`/work-orders/${id}/status`, {
      status,
      notes,
    });
    return response.data.data;
  },

  // Update vendor information (Admin Penyedia only)
  updateVendor: async (id: number, vendorData: {
    vendor_name: string;
    vendor_contact?: string;
    vendor_address?: string;
    cost_estimate?: number;
  }): Promise<WorkOrder> => {
    const response = await apiClient.patch(`/work-orders/${id}/vendor`, vendorData);
    return response.data.data;
  },
};
