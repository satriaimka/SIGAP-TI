import apiClient from '../client';

export interface ZoomBooking {
  id: number;
  booking_number: string;
  user_id: number;
  user_name: string;
  user_email: string;
  user_phone: string | null;
  user_unit: string | null;
  meeting_title: string;
  meeting_description: string | null;
  meeting_date: string;
  start_time: string;
  end_time: string;
  participant_count: number;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  zoom_meeting_id: string | null;
  zoom_meeting_url: string | null;
  zoom_passcode: string | null;
  approved_by: number | null;
  approved_by_name: string | null;
  approved_at: string | null;
  rejected_by: number | null;
  rejected_by_name: string | null;
  rejected_at: string | null;
  rejection_reason: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateZoomBookingData {
  meeting_title: string;
  meeting_description?: string;
  meeting_date: string;
  start_time: string;
  end_time: string;
  participant_count: number;
}

export interface UpdateZoomBookingData {
  meeting_title?: string;
  meeting_description?: string;
  meeting_date?: string;
  start_time?: string;
  end_time?: string;
  participant_count?: number;
}

export interface ZoomBookingListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: ZoomBooking['status'] | 'all';
  date_from?: string;
  date_to?: string;
  user_id?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface ZoomBookingListResponse {
  data: ZoomBooking[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ZoomBookingStats {
  total_bookings: number;
  pending: number;
  approved: number;
  rejected: number;
  completed: number;
  cancelled: number;
  monthly_bookings: number;
}

export const zoomService = {
  // Get all zoom bookings with filters and pagination
  async getZoomBookings(params?: ZoomBookingListParams): Promise<ZoomBookingListResponse> {
    const response = await apiClient.get('/zoom-bookings', { params });
    return response.data;
  },

  // Get zoom booking statistics
  async getZoomBookingStats(params?: { date_from?: string; date_to?: string }): Promise<ZoomBookingStats> {
    const response = await apiClient.get('/zoom-bookings/stats', { params });
    return response.data;
  },

  // Get single zoom booking by ID
  async getZoomBookingById(id: number): Promise<ZoomBooking> {
    const response = await apiClient.get(`/zoom-bookings/${id}`);
    return response.data;
  },

  // Create new zoom booking
  async createZoomBooking(data: CreateZoomBookingData): Promise<ZoomBooking> {
    const response = await apiClient.post('/zoom-bookings', data);
    return response.data;
  },

  // Update zoom booking
  async updateZoomBooking(id: number, data: UpdateZoomBookingData): Promise<ZoomBooking> {
    const response = await apiClient.put(`/zoom-bookings/${id}`, data);
    return response.data;
  },

  // Delete zoom booking
  async deleteZoomBooking(id: number): Promise<void> {
    await apiClient.delete(`/zoom-bookings/${id}`);
  },

  // Approve zoom booking
  async approveZoomBooking(id: number, zoomDetails?: { meeting_id: string; meeting_url: string; passcode: string }): Promise<ZoomBooking> {
    const response = await apiClient.post(`/zoom-bookings/${id}/approve`, zoomDetails);
    return response.data;
  },

  // Reject zoom booking
  async rejectZoomBooking(id: number, reason: string): Promise<ZoomBooking> {
    const response = await apiClient.post(`/zoom-bookings/${id}/reject`, { reason });
    return response.data;
  },

  // Cancel zoom booking
  async cancelZoomBooking(id: number, reason: string): Promise<ZoomBooking> {
    const response = await apiClient.post(`/zoom-bookings/${id}/cancel`, { reason });
    return response.data;
  },

  // Mark as completed
  async completeZoomBooking(id: number): Promise<ZoomBooking> {
    const response = await apiClient.post(`/zoom-bookings/${id}/complete`);
    return response.data;
  },
};
