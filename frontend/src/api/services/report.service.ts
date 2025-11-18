import apiClient from '../client';

export interface ReportParams {
  report_type: 'tickets' | 'workorders' | 'technician_performance' | 'assets' | 'zoom' | 'summary';
  date_from: string;
  date_to: string;
  format?: 'json' | 'excel' | 'pdf';
  // Optional filters based on report type
  status?: string;
  priority?: string;
  category?: string;
  technician_id?: number;
  wo_type?: string;
  asset_kondisi?: string;
}

export interface TicketReport {
  total_tickets: number;
  by_status: Record<string, number>;
  by_priority: Record<string, number>;
  by_category: Record<string, number>;
  avg_resolution_time: number;
  tickets: Array<{
    ticket_number: string;
    user_name: string;
    issue_category: string;
    priority: string;
    status: string;
    created_at: string;
    completed_at: string | null;
    resolution_time: number | null;
  }>;
}

export interface WorkOrderReport {
  total_work_orders: number;
  by_status: Record<string, number>;
  by_type: Record<string, number>;
  total_cost: number;
  avg_cost: number;
  work_orders: Array<{
    wo_number: string;
    ticket_number: string;
    wo_type: string;
    status: string;
    cost: number;
    created_at: string;
    completed_at: string | null;
  }>;
}

export interface TechnicianPerformanceReport {
  technician_id: number;
  technician_name: string;
  total_assigned: number;
  total_completed: number;
  total_in_progress: number;
  avg_resolution_time: number;
  completion_rate: number;
  tickets: Array<{
    ticket_number: string;
    issue_category: string;
    priority: string;
    status: string;
    assigned_at: string;
    completed_at: string | null;
    resolution_time: number | null;
  }>;
}

export interface AssetReport {
  total_assets: number;
  by_kondisi: Record<string, number>;
  by_status: Record<string, number>;
  total_repairs: number;
  total_repair_cost: number;
  avg_repairs_per_asset: number;
  assets: Array<{
    kode_barang: string;
    nup: string;
    nama_barang: string;
    kondisi: string;
    status: string;
    repair_count: number;
    last_repair_date: string | null;
    total_repair_cost: number;
  }>;
}

export interface ZoomReport {
  total_bookings: number;
  by_status: Record<string, number>;
  total_participants: number;
  avg_participants: number;
  approval_rate: number;
  bookings: Array<{
    booking_number: string;
    user_name: string;
    meeting_title: string;
    meeting_date: string;
    start_time: string;
    end_time: string;
    participant_count: number;
    status: string;
    approved_at: string | null;
  }>;
}

export interface SummaryReport {
  period: {
    from: string;
    to: string;
  };
  tickets: {
    total: number;
    completed: number;
    pending: number;
    completion_rate: number;
  };
  work_orders: {
    total: number;
    completed: number;
    total_cost: number;
  };
  assets: {
    total: number;
    active: number;
    needs_repair: number;
  };
  zoom: {
    total_bookings: number;
    approved: number;
    approval_rate: number;
  };
  technicians: {
    total: number;
    avg_tickets_per_technician: number;
  };
}

export const reportService = {
  // Generate report data
  async generateReport(params: ReportParams): Promise<any> {
    const response = await apiClient.get('/reports/generate', { params });
    return response.data;
  },

  // Export report to Excel
  async exportToExcel(params: ReportParams): Promise<Blob> {
    const response = await apiClient.get('/reports/export/excel', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  // Export report to PDF
  async exportToPdf(params: ReportParams): Promise<Blob> {
    const response = await apiClient.get('/reports/export/pdf', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  // Get quick stats for dashboard
  async getQuickStats(params?: { date_from?: string; date_to?: string }): Promise<SummaryReport> {
    const response = await apiClient.get('/reports/quick-stats', { params });
    return response.data;
  },
};
