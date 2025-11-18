import apiClient from './client';

export interface TicketsByStatus {
  submitted: number;
  assigned: number;
  in_progress: number;
  waiting_wo: number;
  resolved: number;
  closed: number;
  unrepairable: number;
}

export interface TicketsByType {
  repair: number;
  zoom: number;
}

export interface GeneralStats {
  tickets_by_status: TicketsByStatus;
  tickets_by_type: TicketsByType;
}

export interface UsersByRole {
  name: string;
  count: number;
}

export interface SuperAdminStats {
  total_users: number;
  active_users: number;
  suspended_users: number;
  users_by_role: UsersByRole[];
}

export interface WorkOrderByType {
  sparepart: number;
  vendor: number;
  license: number;
}

export interface AdminPenyediaStats {
  pending_wo: number;
  in_procurement: number;
  completed_wo: number;
  total_wo: number;
  by_type: WorkOrderByType;
}

export interface AdminLayananStats {
  new_tickets: number;
  assigned_tickets: number;
  in_progress_tickets: number;
  waiting_wo_tickets: number;
  pending_zoom: number;
  total_tickets: number;
}

export interface DashboardData {
  super_admin_stats?: SuperAdminStats;
  admin_penyedia_stats?: AdminPenyediaStats;
  admin_layanan_stats?: AdminLayananStats;
  general_stats: GeneralStats;
}

export interface RecentTicket {
  type: string;
  action: string;
  ticket_code: string;
  status: string;
  created_at: string;
}

export interface DashboardResponse {
  success: boolean;
  data: DashboardData;
}

export interface ActivitiesResponse {
  success: boolean;
  data: RecentTicket[];
}

export const dashboardApi = {
  getStats: async (): Promise<DashboardData> => {
    const response = await apiClient.get<DashboardResponse>('/dashboard');
    return response.data.data;
  },

  getRecentActivities: async (): Promise<RecentTicket[]> => {
    const response = await apiClient.get<ActivitiesResponse>('/dashboard/activities');
    return response.data.data;
  },
};
