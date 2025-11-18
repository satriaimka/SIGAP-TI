import apiClient from './client';
import type {
  Ticket,
  TicketListResponse,
  TicketResponse,
  TicketFilters,
  CreateTicketRepairData,
  CreateTicketZoomData,
  UpdateTicketData,
  AssignTicketData,
  TicketComment,
} from '../types/ticket';

export const ticketsApi = {
  // Get list of tickets with filters
  getTickets: async (filters?: TicketFilters): Promise<TicketListResponse> => {
    const params = new URLSearchParams();
    
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== '') {
          params.append(key, value.toString());
        }
      });
    }

    const response = await apiClient.get<TicketListResponse>(
      `/tickets?${params.toString()}`
    );
    return response.data;
  },

  // Get single ticket detail
  getTicket: async (id: number): Promise<Ticket> => {
    const response = await apiClient.get<TicketResponse>(`/tickets/${id}`);
    return response.data.data;
  },

  // Create repair ticket
  createRepairTicket: async (data: CreateTicketRepairData): Promise<Ticket> => {
    const response = await apiClient.post<TicketResponse>('/tickets/repair', data);
    return response.data.data;
  },

  // Create zoom booking ticket
  createZoomTicket: async (data: CreateTicketZoomData): Promise<Ticket> => {
    const response = await apiClient.post<TicketResponse>('/tickets/zoom', data);
    return response.data.data;
  },

  // Update ticket
  updateTicket: async (id: number, data: UpdateTicketData): Promise<Ticket> => {
    const response = await apiClient.patch<TicketResponse>(`/tickets/${id}`, data);
    return response.data.data;
  },

  // Assign ticket to technician
  assignTicket: async (id: number, data: AssignTicketData): Promise<Ticket> => {
    const response = await apiClient.post<TicketResponse>(`/tickets/${id}/assign`, data);
    return response.data.data;
  },

  // Close ticket
  closeTicket: async (id: number): Promise<Ticket> => {
    const response = await apiClient.post<TicketResponse>(`/tickets/${id}/close`);
    return response.data.data;
  },

  // Cancel ticket
  cancelTicket: async (id: number, reason: string): Promise<Ticket> => {
    const response = await apiClient.post<TicketResponse>(`/tickets/${id}/cancel`, { reason });
    return response.data.data;
  },

  // Get recommended technician
  getRecommendedTechnician: async () => {
    const response = await apiClient.get('/tickets/recommended-technician');
    return response.data.data;
  },

  // Add attachments
  addAttachments: async (id: number, files: File[]): Promise<void> => {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('attachments[]', file);
    });

    await apiClient.post(`/tickets/${id}/attachments`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },

  // Delete attachment
  deleteAttachment: async (ticketId: number, attachmentId: number): Promise<void> => {
    await apiClient.delete(`/tickets/${ticketId}/attachments/${attachmentId}`);
  },

  // Download attachment
  downloadAttachment: (ticketId: number, attachmentId: number): string => {
    return `${import.meta.env.VITE_API_URL}/tickets/${ticketId}/attachments/${attachmentId}/download`;
  },
};

export const commentsApi = {
  // Get comments for a ticket
  getComments: async (ticketId: number): Promise<TicketComment[]> => {
    const response = await apiClient.get(`/tickets/${ticketId}/comments`);
    return response.data.data;
  },

  // Add comment
  addComment: async (ticketId: number, comment: string, isInternal: boolean = false): Promise<TicketComment> => {
    const response = await apiClient.post(`/tickets/${ticketId}/comments`, {
      comment,
      is_internal: isInternal,
    });
    return response.data.data;
  },

  // Update comment
  updateComment: async (ticketId: number, commentId: number, comment: string): Promise<TicketComment> => {
    const response = await apiClient.patch(`/tickets/${ticketId}/comments/${commentId}`, {
      comment,
    });
    return response.data.data;
  },

  // Delete comment
  deleteComment: async (ticketId: number, commentId: number): Promise<void> => {
    await apiClient.delete(`/tickets/${ticketId}/comments/${commentId}`);
  },
};
