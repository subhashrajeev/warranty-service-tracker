// Database types for Warranty Service Tracker

export type UserRole = 'admin' | 'technician' | 'client' | 'staff';

export type TicketStatus = 'open' | 'scheduled' | 'in_progress' | 'resolved' | 'closed' | 'cancelled';

export type TicketPriority = 'low' | 'medium' | 'high' | 'urgent';

export type IssueType = 'warranty_claim' | 'maintenance' | 'repair' | 'installation_defect' | 'other';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: UserRole;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  user_id?: string;
  company_name?: string;
  contact_person: string;
  email: string;
  phone: string;
  address?: string;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  client_id: string;
  project_name: string;
  project_code: string;
  description?: string;
  location?: string;
  start_date?: string;
  completion_date?: string;
  total_value?: number;
  status: string;
  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;
  // Relations
  client?: Client;
  warranties?: Warranty[];
}

export interface WarrantyCoveredItem {
  item: string;
  description: string;
}

export interface Warranty {
  id: string;
  project_id: string;
  start_date: string;
  end_date: string;
  duration_months: number;
  items_covered: WarrantyCoveredItem[];
  terms?: string;
  notes?: string;
  is_active: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Relations
  project?: Project;
}

export interface ServiceTicket {
  id: string;
  ticket_number: string;
  project_id: string;
  client_id: string;
  warranty_id?: string;
  created_by_id?: string;
  assigned_to?: string;

  issue_type: IssueType;
  priority: TicketPriority;
  status: TicketStatus;

  title: string;
  description: string;
  photos: string[];

  preferred_date?: string;
  scheduled_at?: string;
  started_at?: string;
  resolved_at?: string;
  closed_at?: string;

  resolution_notes?: string;
  resolution_photos: string[];

  is_warranty_covered: boolean;
  total_cost: number;
  client_cost: number;

  sla_due_at?: string;
  sla_breached: boolean;

  metadata?: Record<string, any>;
  created_at: string;
  updated_at: string;

  // Relations
  project?: Project;
  client?: Client;
  warranty?: Warranty;
  created_by?: Profile;
  assigned_technician?: Profile;
  logs?: TicketLog[];
  parts?: TicketPart[];
}

export interface TicketLog {
  id: string;
  ticket_id: string;
  user_id?: string;
  action: string;
  note?: string;
  old_value?: Record<string, any>;
  new_value?: Record<string, any>;
  created_at: string;
  // Relations
  user?: Profile;
}

export interface TicketPart {
  id: string;
  ticket_id: string;
  part_name: string;
  part_code?: string;
  quantity: number;
  unit_cost: number;
  total_cost: number;
  warranty_covered: boolean;
  notes?: string;
  added_by?: string;
  created_at: string;
  updated_at: string;
  // Relations
  added_by_user?: Profile;
}

export interface SLAConfig {
  id: string;
  priority: TicketPriority;
  response_hours: number;
  resolution_hours: number;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface NotificationQueue {
  id: string;
  ticket_id?: string;
  recipient_email?: string;
  recipient_phone?: string;
  notification_type: string;
  channel: 'email' | 'whatsapp';
  subject?: string;
  message: string;
  template_data?: Record<string, any>;
  sent: boolean;
  sent_at?: string;
  error?: string;
  created_at: string;
}

// Form types
export interface CreateTicketForm {
  project_id: string;
  issue_type: IssueType;
  priority: TicketPriority;
  title: string;
  description: string;
  preferred_date?: Date;
  photos?: File[];
}

export interface UpdateTicketForm {
  status?: TicketStatus;
  assigned_to?: string;
  scheduled_at?: Date;
  priority?: TicketPriority;
  resolution_notes?: string;
  resolution_photos?: File[];
}

export interface CreateWarrantyForm {
  project_id: string;
  start_date: Date;
  duration_months: number;
  items_covered: WarrantyCoveredItem[];
  terms?: string;
  notes?: string;
}

export interface AddPartForm {
  ticket_id: string;
  part_name: string;
  part_code?: string;
  quantity: number;
  unit_cost: number;
  warranty_covered: boolean;
  notes?: string;
}

// Dashboard statistics
export interface DashboardStats {
  total_tickets: number;
  open_tickets: number;
  in_progress_tickets: number;
  resolved_this_month: number;
  overdue_tickets: number;
  avg_resolution_time_hours: number;
  warranty_claims_rate: number;
}

export interface TicketVolumeByMonth {
  month: string;
  count: number;
  resolved: number;
  open: number;
}

// Extended ticket with all relations
export interface ServiceTicketWithRelations extends ServiceTicket {
  project: Project & { client: Client };
  warranty?: Warranty;
  created_by?: Profile;
  assigned_technician?: Profile;
  logs: (TicketLog & { user?: Profile })[];
  parts: TicketPart[];
}
