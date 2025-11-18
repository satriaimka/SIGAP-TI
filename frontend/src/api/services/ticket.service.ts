import apiClient from '../client';

export interface Ticket {
  id: number;
  ticket_number: string;
  user_id: number;
  user_name: string;
  user_email: string;
  user_phone: string | null;
  user_unit: string | null;
  bmn_id: number | null;
  bmn_kode_barang: string | null;
  bmn_nup: string | null;
  bmn_nama_barang: string | null;
  issue_description: string;
  issue_category: 'hardware' | 'software' | 'network' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'pending' | 'assigned' | 'in_progress' | 'waiting_sparepart' | 'completed' | 'cancelled';
  assigned_to: number | null;
  technician_name: string | null;
  diagnosis: string | null;
  solution: string | null;
  completed_at: string | null;
  cancelled_at: string | null;
  cancellation_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTicketData {
  bmn_id?: number;
  issue_description: string;
  issue_category: 'hardware' | 'software' | 'network' | 'other';
  priority: 'low' | 'medium' | 'high' | 'urgent';
}

export interface UpdateTicketData {
  issue_description?: string;
  issue_category?: 'hardware' | 'software' | 'network' | 'other';
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  status?: Ticket['status'];
  assigned_to?: number;
  diagnosis?: string;
  solution?: string;
}

export interface TicketListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: Ticket['status'] | 'all';
  priority?: Ticket['priority'] | 'all';
  category?: Ticket['issue_category'] | 'all';
  assigned_to?: number;
  date_from?: string;
  date_to?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface TicketListResponse {
  data: Ticket[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface TicketStats {
  total_tickets: number;
  pending: number;
  assigned: number;
  in_progress: number;
  waiting_sparepart: number;
  completed: number;
  cancelled: number;
  avg_resolution_time: number; // in hours
}

export const ticketService = {
  // Get all tickets with filters and pagination
  async getTickets(params?: TicketListParams): Promise<TicketListResponse> {
    const response = await apiClient.get('/tickets', { params });
    return response.data;
  },

  // Get ticket statistics
  async getTicketStats(params?: { date_from?: string; date_to?: string }): Promise<TicketStats> {
    const response = await apiClient.get('/tickets/stats', { params });
    return response.data;
  },

  // Get single ticket by ID
  async getTicketById(id: number): Promise<Ticket> {
    const response = await apiClient.get(`/tickets/${id}`);
    return response.data;
  },

  // Create new ticket
  async createTicket(data: CreateTicketData): Promise<Ticket> {
    const response = await apiClient.post('/tickets', data);
    return response.data;
  },

  // Update ticket
  async updateTicket(id: number, data: UpdateTicketData): Promise<Ticket> {
    const response = await apiClient.put(`/tickets/${id}`, data);
    return response.data;
  },

  // Delete ticket
  async deleteTicket(id: number): Promise<void> {
    await apiClient.delete(`/tickets/${id}`);
  },

  // Assign ticket to technician
  async assignTicket(id: number, technician_id: number): Promise<Ticket> {
    const response = await apiClient.post(`/tickets/${id}/assign`, { technician_id });
    return response.data;
  },

  // Add diagnosis
  async addDiagnosis(id: number, diagnosis: string): Promise<Ticket> {
    const response = await apiClient.post(`/tickets/${id}/diagnosis`, { diagnosis });
    return response.data;
  },

  // Complete ticket
  async completeTicket(id: number, solution: string): Promise<Ticket> {
    const response = await apiClient.post(`/tickets/${id}/complete`, { solution });
    return response.data;
  },

  // Cancel ticket
  async cancelTicket(id: number, reason: string): Promise<Ticket> {
    const response = await apiClient.post(`/tickets/${id}/cancel`, { reason });
    return response.data;
  },
};
