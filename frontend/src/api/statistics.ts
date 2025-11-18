import apiClient from './client';

export interface TicketStatistics {
  total: number;
  submitted: number;
  in_progress: number;
  waiting_wo: number;
  resolved: number;
  closed: number;
  unrepairable: number;
}

export interface WorkOrderStatistics {
  total: number;
  requested: number;
  in_procurement: number;
  delivered: number;
  completed: number;
  failed: number;
  by_type: {
    sparepart: number;
    vendor: number;
    license: number;
  };
}

export interface ZoomStatistics {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  completed: number;
}

export interface UserStatistics {
  total_users: number;
  active_users: number;
  suspended_users: number;
  multi_role_users: number;
}

export interface BmnStatistics {
  total_assets: number;
  condition_baik: number;
  condition_rusak_ringan: number;
  condition_rusak_berat: number;
}

export const statisticsApi = {
  // Get ticket statistics
  getTicketStats: async (): Promise<TicketStatistics> => {
    const response = await apiClient.get('/tickets/statistics');
    return response.data.data;
  },

  // Get work order statistics
  getWorkOrderStats: async (): Promise<WorkOrderStatistics> => {
    const response = await apiClient.get('/work-orders/statistics');
    return response.data.data;
  },

  // Get zoom booking statistics
  getZoomStats: async (): Promise<ZoomStatistics> => {
    const response = await apiClient.get('/zoom/bookings/statistics');
    return response.data.data;
  },

  // Get user statistics (Super Admin only)
  getUserStats: async (): Promise<UserStatistics> => {
    const response = await apiClient.get('/users/stats');
    return response.data.data;
  },

  // Get BMN statistics
  getBmnStats: async (): Promise<BmnStatistics> => {
    const response = await apiClient.get('/assets-bmn/stats');
    return response.data.data;
  },
};
