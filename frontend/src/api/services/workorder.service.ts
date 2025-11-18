import apiClient from '../client';

export interface WorkOrder {
  id: number;
  wo_number: string;
  ticket_id: number;
  ticket_number: string;
  bmn_id: number;
  bmn_kode_barang: string;
  bmn_nup: string;
  bmn_nama_barang: string;
  wo_type: 'sparepart' | 'vendor' | 'license';
  status: 'requested' | 'in_procurement' | 'completed' | 'failed' | 'cancelled';
  sparepart_name: string | null;
  sparepart_price: number | null;
  vendor_name: string | null;
  vendor_contact: string | null;
  vendor_price: number | null;
  license_type: string | null;
  license_duration: number | null;
  license_price: number | null;
  procurement_notes: string | null;
  completed_at: string | null;
  failed_reason: string | null;
  cancelled_reason: string | null;
  created_by: number;
  created_by_name: string;
  created_at: string;
  updated_at: string;
}

export interface CreateWorkOrderData {
  ticket_id: number;
  wo_type: 'sparepart' | 'vendor' | 'license';
  sparepart_name?: string;
  sparepart_price?: number;
  vendor_name?: string;
  vendor_contact?: string;
  vendor_price?: number;
  license_type?: string;
  license_duration?: number;
  license_price?: number;
  procurement_notes?: string;
}

export interface UpdateWorkOrderData {
  status?: WorkOrder['status'];
  sparepart_name?: string;
  sparepart_price?: number;
  vendor_name?: string;
  vendor_contact?: string;
  vendor_price?: number;
  license_type?: string;
  license_duration?: number;
  license_price?: number;
  procurement_notes?: string;
  failed_reason?: string;
  cancelled_reason?: string;
}

export interface WorkOrderListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: WorkOrder['status'] | 'all';
  wo_type?: WorkOrder['wo_type'] | 'all';
  date_from?: string;
  date_to?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface WorkOrderListResponse {
  data: WorkOrder[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface WorkOrderStats {
  total_work_orders: number;
  requested: number;
  in_procurement: number;
  completed: number;
  failed: number;
  cancelled: number;
  total_sparepart: number;
  total_vendor: number;
  total_license: number;
  total_cost: number;
}

export const workOrderService = {
  // Get all work orders with filters and pagination
  async getWorkOrders(params?: WorkOrderListParams): Promise<WorkOrderListResponse> {
    const response = await apiClient.get('/work-orders', { params });
    return response.data;
  },

  // Get work order statistics
  async getWorkOrderStats(params?: { date_from?: string; date_to?: string }): Promise<WorkOrderStats> {
    const response = await apiClient.get('/work-orders/stats', { params });
    return response.data;
  },

  // Get single work order by ID
  async getWorkOrderById(id: number): Promise<WorkOrder> {
    const response = await apiClient.get(`/work-orders/${id}`);
    return response.data;
  },

  // Create new work order
  async createWorkOrder(data: CreateWorkOrderData): Promise<WorkOrder> {
    const response = await apiClient.post('/work-orders', data);
    return response.data;
  },

  // Update work order
  async updateWorkOrder(id: number, data: UpdateWorkOrderData): Promise<WorkOrder> {
    const response = await apiClient.put(`/work-orders/${id}`, data);
    return response.data;
  },

  // Delete work order
  async deleteWorkOrder(id: number): Promise<void> {
    await apiClient.delete(`/work-orders/${id}`);
  },

  // Mark as completed
  async completeWorkOrder(id: number): Promise<WorkOrder> {
    const response = await apiClient.post(`/work-orders/${id}/complete`);
    return response.data;
  },

  // Mark as failed
  async failWorkOrder(id: number, reason: string): Promise<WorkOrder> {
    const response = await apiClient.post(`/work-orders/${id}/fail`, { reason });
    return response.data;
  },

  // Cancel work order
  async cancelWorkOrder(id: number, reason: string): Promise<WorkOrder> {
    const response = await apiClient.post(`/work-orders/${id}/cancel`, { reason });
    return response.data;
  },
};
