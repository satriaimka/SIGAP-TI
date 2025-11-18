export interface Unit {
  id: number;
  code: string;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  unit_id: number;
  unit?: Unit;
  status: 'active' | 'suspended';
  roles: string[];
  created_at: string;
  updated_at: string;
}

export interface Ticket {
  id: number;
  code: string;
  type: 'repair' | 'zoom';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'submitted' | 'assigned' | 'in_progress' | 'waiting_wo' | 'resolved' | 'closed' | 'unrepairable' | 'cancelled';
  requester_id: number;
  requester?: User;
  assignee_id: number | null;
  assignee?: User;
  unit_id: number;
  unit?: Unit;
  location: string;
  created_at: string;
  updated_at: string;
  resolved_at?: string | null;
  closed_at?: string | null;
  
  // Repair specific
  problem_category?: string;
  asset_code?: string;
  asset_name?: string;
  
  // Zoom specific
  meeting_title?: string;
  meeting_date?: string;
  start_time?: string;
  end_time?: string;
  participant_count?: number;
  meeting_link?: string;
  meeting_password?: string;
  pic_name?: string;
  pic_phone?: string;
  
  // Relations count
  comments_count?: number;
  attachments_count?: number;
}

export interface TicketAttachment {
  id: number;
  ticket_id: number;
  filename: string;
  original_filename: string;
  file_path: string;
  file_size: number;
  mime_type: string;
  uploaded_by: number;
  uploader?: User;
  created_at: string;
}

export interface TicketComment {
  id: number;
  ticket_id: number;
  user_id: number;
  user?: User;
  comment: string;
  is_internal: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateTicketRepairData {
  title: string;
  description: string;
  location: string;
  kode_barang: string;
  nup: string;
  attachments?: File[];
}

export interface CreateTicketZoomData {
  title: string;
  description?: string;
  start_at: string; // ISO datetime format
  end_at: string; // ISO datetime format
  cohost_name?: string;
  breakout_rooms?: number;
  participants_est?: number;
  supporting_file?: File;
}

export interface UpdateTicketData {
  title?: string;
  description?: string;
  priority?: 'low' | 'medium' | 'high' | 'urgent';
  location?: string;
  problem_category?: string;
  asset_code?: string;
  asset_name?: string;
}

export interface AssignTicketData {
  assignee_id: number;
  notes?: string;
}

export interface PaginationMeta {
  current_page: number;
  total: number;
  per_page: number;
  last_page: number;
}

export interface TicketListResponse {
  success: boolean;
  data: Ticket[];
  meta: PaginationMeta;
}

export interface TicketResponse {
  success: boolean;
  data: Ticket;
}

export interface TicketFilters {
  search?: string;
  type?: 'repair' | 'zoom' | '';
  status?: string;
  priority?: string;
  requester_id?: number;
  assignee_id?: number;
  unit_id?: number;
  date_from?: string;
  date_to?: string;
  per_page?: number;
  page?: number;
}
