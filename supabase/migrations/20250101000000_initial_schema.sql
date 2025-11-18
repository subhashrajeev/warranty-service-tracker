-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create enum types
CREATE TYPE user_role AS ENUM ('admin', 'technician', 'client', 'staff');
CREATE TYPE ticket_status AS ENUM ('open', 'scheduled', 'in_progress', 'resolved', 'closed', 'cancelled');
CREATE TYPE ticket_priority AS ENUM ('low', 'medium', 'high', 'urgent');
CREATE TYPE issue_type AS ENUM ('warranty_claim', 'maintenance', 'repair', 'installation_defect', 'other');

-- Profiles table (extends Supabase auth.users)
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    role user_role NOT NULL DEFAULT 'client',
    avatar_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clients table (can link to profiles or exist independently)
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    company_name TEXT,
    contact_person TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Projects table
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
    project_name TEXT NOT NULL,
    project_code TEXT UNIQUE NOT NULL,
    description TEXT,
    location TEXT,
    start_date DATE,
    completion_date DATE,
    total_value DECIMAL(12, 2),
    status TEXT DEFAULT 'active',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Warranties table
CREATE TABLE warranties (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    duration_months INTEGER NOT NULL,
    items_covered JSONB NOT NULL DEFAULT '[]',
    terms TEXT,
    notes TEXT,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Service tickets table
CREATE TABLE service_tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_number TEXT UNIQUE NOT NULL,
    project_id UUID REFERENCES projects(id) ON DELETE CASCADE NOT NULL,
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
    warranty_id UUID REFERENCES warranties(id) ON DELETE SET NULL,
    created_by_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    assigned_to UUID REFERENCES profiles(id) ON DELETE SET NULL,

    issue_type issue_type NOT NULL,
    priority ticket_priority NOT NULL DEFAULT 'medium',
    status ticket_status NOT NULL DEFAULT 'open',

    title TEXT NOT NULL,
    description TEXT NOT NULL,
    photos JSONB DEFAULT '[]',

    preferred_date TIMESTAMPTZ,
    scheduled_at TIMESTAMPTZ,
    started_at TIMESTAMPTZ,
    resolved_at TIMESTAMPTZ,
    closed_at TIMESTAMPTZ,

    resolution_notes TEXT,
    resolution_photos JSONB DEFAULT '[]',

    is_warranty_covered BOOLEAN DEFAULT false,
    total_cost DECIMAL(10, 2) DEFAULT 0,
    client_cost DECIMAL(10, 2) DEFAULT 0,

    sla_due_at TIMESTAMPTZ,
    sla_breached BOOLEAN DEFAULT false,

    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ticket logs table (audit trail)
CREATE TABLE ticket_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id UUID REFERENCES service_tickets(id) ON DELETE CASCADE NOT NULL,
    user_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    note TEXT,
    old_value JSONB,
    new_value JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Ticket parts table
CREATE TABLE ticket_parts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id UUID REFERENCES service_tickets(id) ON DELETE CASCADE NOT NULL,
    part_name TEXT NOT NULL,
    part_code TEXT,
    quantity DECIMAL(10, 2) NOT NULL DEFAULT 1,
    unit_cost DECIMAL(10, 2) NOT NULL DEFAULT 0,
    total_cost DECIMAL(10, 2) GENERATED ALWAYS AS (quantity * unit_cost) STORED,
    warranty_covered BOOLEAN DEFAULT false,
    notes TEXT,
    added_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- SLA configurations table
CREATE TABLE sla_configs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    priority ticket_priority NOT NULL UNIQUE,
    response_hours INTEGER NOT NULL,
    resolution_hours INTEGER NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications queue table
CREATE TABLE notification_queue (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    ticket_id UUID REFERENCES service_tickets(id) ON DELETE CASCADE,
    recipient_email TEXT,
    recipient_phone TEXT,
    notification_type TEXT NOT NULL,
    channel TEXT NOT NULL, -- 'email' or 'whatsapp'
    subject TEXT,
    message TEXT NOT NULL,
    template_data JSONB,
    sent BOOLEAN DEFAULT false,
    sent_at TIMESTAMPTZ,
    error TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_profiles_role ON profiles(role);
CREATE INDEX idx_profiles_email ON profiles(email);
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_projects_client_id ON projects(client_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_warranties_project_id ON warranties(project_id);
CREATE INDEX idx_warranties_active ON warranties(is_active);
CREATE INDEX idx_service_tickets_project_id ON service_tickets(project_id);
CREATE INDEX idx_service_tickets_client_id ON service_tickets(client_id);
CREATE INDEX idx_service_tickets_assigned_to ON service_tickets(assigned_to);
CREATE INDEX idx_service_tickets_status ON service_tickets(status);
CREATE INDEX idx_service_tickets_priority ON service_tickets(priority);
CREATE INDEX idx_service_tickets_created_at ON service_tickets(created_at DESC);
CREATE INDEX idx_ticket_logs_ticket_id ON ticket_logs(ticket_id);
CREATE INDEX idx_ticket_parts_ticket_id ON ticket_parts(ticket_id);
CREATE INDEX idx_notification_queue_sent ON notification_queue(sent);

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_clients_updated_at BEFORE UPDATE ON clients
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON projects
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_warranties_updated_at BEFORE UPDATE ON warranties
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_service_tickets_updated_at BEFORE UPDATE ON service_tickets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_ticket_parts_updated_at BEFORE UPDATE ON ticket_parts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sla_configs_updated_at BEFORE UPDATE ON sla_configs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to generate ticket number
CREATE OR REPLACE FUNCTION generate_ticket_number()
RETURNS TEXT AS $$
DECLARE
    new_number TEXT;
    count INTEGER;
BEGIN
    SELECT COUNT(*) INTO count FROM service_tickets;
    new_number := 'WST-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || LPAD((count + 1)::TEXT, 4, '0');
    RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Function to calculate SLA due date
CREATE OR REPLACE FUNCTION calculate_sla_due_date(ticket_priority ticket_priority, created_time TIMESTAMPTZ)
RETURNS TIMESTAMPTZ AS $$
DECLARE
    resolution_hours INTEGER;
BEGIN
    SELECT sla_configs.resolution_hours INTO resolution_hours
    FROM sla_configs
    WHERE priority = ticket_priority;

    IF resolution_hours IS NULL THEN
        -- Default SLA if not configured
        CASE ticket_priority
            WHEN 'urgent' THEN resolution_hours := 4;
            WHEN 'high' THEN resolution_hours := 24;
            WHEN 'medium' THEN resolution_hours := 72;
            WHEN 'low' THEN resolution_hours := 168;
        END CASE;
    END IF;

    RETURN created_time + (resolution_hours || ' hours')::INTERVAL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-generate ticket number and SLA
CREATE OR REPLACE FUNCTION set_ticket_defaults()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.ticket_number IS NULL THEN
        NEW.ticket_number := generate_ticket_number();
    END IF;

    IF NEW.sla_due_at IS NULL THEN
        NEW.sla_due_at := calculate_sla_due_date(NEW.priority, NEW.created_at);
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_service_ticket_defaults BEFORE INSERT ON service_tickets
    FOR EACH ROW EXECUTE FUNCTION set_ticket_defaults();

-- Trigger to log ticket changes
CREATE OR REPLACE FUNCTION log_ticket_changes()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'UPDATE' THEN
        -- Log status changes
        IF OLD.status IS DISTINCT FROM NEW.status THEN
            INSERT INTO ticket_logs (ticket_id, user_id, action, old_value, new_value)
            VALUES (NEW.id, NEW.assigned_to, 'status_changed',
                    jsonb_build_object('status', OLD.status),
                    jsonb_build_object('status', NEW.status));
        END IF;

        -- Log assignment changes
        IF OLD.assigned_to IS DISTINCT FROM NEW.assigned_to THEN
            INSERT INTO ticket_logs (ticket_id, user_id, action, old_value, new_value)
            VALUES (NEW.id, NEW.assigned_to, 'assigned',
                    jsonb_build_object('assigned_to', OLD.assigned_to),
                    jsonb_build_object('assigned_to', NEW.assigned_to));
        END IF;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER log_service_ticket_changes AFTER UPDATE ON service_tickets
    FOR EACH ROW EXECUTE FUNCTION log_ticket_changes();

-- Insert default SLA configurations
INSERT INTO sla_configs (priority, response_hours, resolution_hours, description) VALUES
    ('urgent', 1, 4, 'Critical issues requiring immediate attention'),
    ('high', 4, 24, 'Important issues affecting operations'),
    ('medium', 24, 72, 'Standard service requests'),
    ('low', 48, 168, 'Non-urgent maintenance requests');

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE warranties ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_tickets ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ticket_parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE sla_configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_queue ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles" ON profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Admins can update all profiles" ON profiles
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- RLS Policies for service_tickets
CREATE POLICY "Admins and staff can view all tickets" ON service_tickets
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role IN ('admin', 'staff')
        )
    );

CREATE POLICY "Technicians can view assigned tickets" ON service_tickets
    FOR SELECT USING (
        assigned_to = auth.uid() OR
        EXISTS (
            SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'staff')
        )
    );

CREATE POLICY "Clients can view their own tickets" ON service_tickets
    FOR SELECT USING (
        client_id IN (
            SELECT id FROM clients WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Admins and staff can create tickets" ON service_tickets
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role IN ('admin', 'staff')
        )
    );

CREATE POLICY "Admins and staff can update all tickets" ON service_tickets
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role IN ('admin', 'staff')
        )
    );

CREATE POLICY "Technicians can update assigned tickets" ON service_tickets
    FOR UPDATE USING (
        assigned_to = auth.uid()
    );

-- RLS Policies for ticket_parts
CREATE POLICY "Ticket parts viewable by ticket viewers" ON ticket_parts
    FOR SELECT USING (
        ticket_id IN (
            SELECT id FROM service_tickets
        )
    );

CREATE POLICY "Admins, staff, and assigned technicians can manage parts" ON ticket_parts
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role IN ('admin', 'staff')
        ) OR
        ticket_id IN (
            SELECT id FROM service_tickets WHERE assigned_to = auth.uid()
        )
    );

-- RLS Policies for other tables (simplified - admins and staff have full access)
CREATE POLICY "Admin and staff full access to clients" ON clients
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role IN ('admin', 'staff')
        )
    );

CREATE POLICY "Admin and staff full access to projects" ON projects
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role IN ('admin', 'staff')
        )
    );

CREATE POLICY "Admin and staff full access to warranties" ON warranties
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid() AND role IN ('admin', 'staff')
        )
    );

CREATE POLICY "All authenticated users can view SLA configs" ON sla_configs
    FOR SELECT TO authenticated USING (true);

CREATE POLICY "Admins can manage SLA configs" ON sla_configs
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

CREATE POLICY "Ticket logs viewable by ticket viewers" ON ticket_logs
    FOR SELECT USING (
        ticket_id IN (SELECT id FROM service_tickets)
    );

CREATE POLICY "Notification queue accessible by admins" ON notification_queue
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
        )
    );

-- Create a function to handle new user registration
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO profiles (id, email, full_name, role)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
        COALESCE((NEW.raw_user_meta_data->>'role')::user_role, 'client')
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();
