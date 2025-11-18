import apiClient from './client';

export interface ZoomBooking {
  id: number;
  ticket_id: number;
  zoom_account_id: number | null;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  start_at: string;
  end_at: string;
  meeting_title: string;
  meeting_link: string | null;
  meeting_password: string | null;
  cohost_name: string | null;
  breakout_rooms: number | null;
  participants_est: number | null;
  approved_by: number | null;
  approved_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
  ticket?: any;
  zoomAccount?: {
    id: number;
    email: string;
    display_name: string;
    type: string;
  };
  approver?: {
    id: number;
    name: string;
    email: string;
  };
}

export interface ZoomAccount {
  id: number;
  email: string;
  display_name: string;
  type: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ZoomBookingListResponse {
  success: boolean;
  data: ZoomBooking[];
  meta: {
    current_page: number;
    total: number;
    per_page: number;
    last_page: number;
  };
}

export interface ZoomBookingFilters {
  search?: string;
  status?: string;
  date_from?: string;
  date_to?: string;
  per_page?: number;
  page?: number;
}

export const zoomApi = {
  // Get list of zoom bookings with filters
  getBookings: async (filters?: ZoomBookingFilters): Promise<ZoomBookingListResponse> => {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, value.toString());
        }
      });
    }

    const response = await apiClient.get<any>(
      `/zoom/bookings?${params.toString()}`
    );
    
    return {
      success: response.data.success,
      data: response.data.data,
      meta: response.data.meta,
    };
  },

  // Get single zoom booking detail
  getBooking: async (id: number): Promise<ZoomBooking> => {
    const response = await apiClient.get(`/zoom/bookings/${id}`);
    return response.data.data;
  },

  // Get zoom booking statistics
  getStatistics: async (): Promise<any> => {
    const response = await apiClient.get('/zoom/bookings/statistics');
    return response.data.data;
  },

  // Get available zoom accounts for a time slot
  getAvailableAccounts: async (startAt: string, endAt: string): Promise<ZoomAccount[]> => {
    const response = await apiClient.get(
      `/zoom/available-accounts?start_at=${encodeURIComponent(startAt)}&end_at=${encodeURIComponent(endAt)}`
    );
    return response.data.data;
  },

  // Approve zoom booking (Admin Layanan only)
  approve: async (id: number, zoomAccountId: number, meetingLink?: string, meetingPassword?: string): Promise<ZoomBooking> => {
    const response = await apiClient.post(`/zoom/bookings/${id}/approve`, {
      zoom_account_id: zoomAccountId,
      meeting_link: meetingLink,
      meeting_password: meetingPassword,
    });
    return response.data.data;
  },

  // Reject zoom booking (Admin Layanan only)
  reject: async (id: number, reason: string): Promise<ZoomBooking> => {
    const response = await apiClient.post(`/zoom/bookings/${id}/reject`, {
      rejection_reason: reason,
    });
    return response.data.data;
  },

  // Get all zoom accounts (Super Admin only)
  getAccounts: async (): Promise<ZoomAccount[]> => {
    const response = await apiClient.get('/zoom/accounts');
    return response.data.data;
  },
};
