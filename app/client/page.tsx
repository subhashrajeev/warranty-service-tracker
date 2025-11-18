import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { getStatusColor, getPriorityColor, formatDateTime } from '@/lib/utils';
import { LogOut, Plus, Ticket, ShieldCheck } from 'lucide-react';

export default async function ClientPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();

  if (profile?.role !== 'client') {
    redirect('/');
  }

  // Get client record
  const { data: client } = await supabase.from('clients').select('*').eq('user_id', user.id).single();

  if (!client) {
    return <div className="p-8 text-center">No client record found. Please contact support.</div>;
  }

  // Fetch tickets for this client
  const { data: tickets } = await supabase
    .from('service_tickets')
    .select(
      `
      *,
      project:projects(project_name),
      assigned_technician:profiles!service_tickets_assigned_to_fkey(full_name, phone)
    `
    )
    .eq('client_id', client.id)
    .order('created_at', { ascending: false });

  // Fetch warranties
  const { data: warranties } = await supabase
    .from('warranties')
    .select(
      `
      *,
      project:projects!inner(id, project_name, client_id)
    `
    )
    .eq('project.client_id', client.id)
    .eq('is_active', true);

  const handleSignOut = async () => {
    'use server';
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">IVR INTERIORS</h1>
              <p className="text-sm text-gray-600">Client Portal - {profile?.full_name}</p>
            </div>
            <form action={handleSignOut}>
              <button
                type="submit"
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <LogOut className="w-5 h-5" />
                <span>Sign Out</span>
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <Ticket className="w-8 h-8 text-blue-600 mb-2" />
            <div className="text-2xl font-bold text-gray-900">{tickets?.length || 0}</div>
            <div className="text-sm text-gray-600">Total Tickets</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <Ticket className="w-8 h-8 text-yellow-600 mb-2" />
            <div className="text-2xl font-bold text-gray-900">
              {tickets?.filter((t) => t.status === 'open' || t.status === 'in_progress').length || 0}
            </div>
            <div className="text-sm text-gray-600">Active Tickets</div>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <ShieldCheck className="w-8 h-8 text-green-600 mb-2" />
            <div className="text-2xl font-bold text-gray-900">{warranties?.length || 0}</div>
            <div className="text-sm text-gray-600">Active Warranties</div>
          </div>
        </div>

        {/* Create New Ticket Button */}
        <div className="mb-6">
          <Link
            href="/client/new-ticket"
            className="inline-flex items-center space-x-2 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span>Create Service Request</span>
          </Link>
        </div>

        {/* Service Tickets */}
        <div className="bg-white rounded-lg shadow mb-8">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">My Service Tickets</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {tickets && tickets.length > 0 ? (
              tickets.map((ticket) => (
                <div key={ticket.id} className="px-6 py-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="font-medium text-gray-900">{ticket.ticket_number}</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                          {ticket.status.replace('_', ' ')}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(ticket.priority)}`}>
                          {ticket.priority}
                        </span>
                      </div>
                      <h3 className="font-semibold text-gray-900 mb-1">{ticket.title}</h3>
                      <p className="text-sm text-gray-600">{ticket.project?.project_name}</p>
                      {ticket.assigned_technician && (
                        <p className="text-sm text-gray-500 mt-1">
                          Assigned to: {ticket.assigned_technician.full_name}
                        </p>
                      )}
                      {ticket.scheduled_at && (
                        <p className="text-sm text-gray-500">Scheduled: {formatDateTime(ticket.scheduled_at)}</p>
                      )}
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      Created: {formatDateTime(ticket.created_at)}
                    </div>
                  </div>
                  {ticket.resolution_notes && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded">
                      <p className="text-sm font-medium text-green-900">Resolution:</p>
                      <p className="text-sm text-green-800 mt-1">{ticket.resolution_notes}</p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="px-6 py-12 text-center text-gray-500">No service tickets found</div>
            )}
          </div>
        </div>

        {/* Active Warranties */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Active Warranties</h2>
          </div>
          <div className="divide-y divide-gray-200">
            {warranties && warranties.length > 0 ? (
              warranties.map((warranty) => {
                const daysRemaining = Math.ceil(
                  (new Date(warranty.end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
                );
                return (
                  <div key={warranty.id} className="px-6 py-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-semibold text-gray-900">{warranty.project?.project_name}</h3>
                        <p className="text-sm text-gray-600 mt-1">
                          Duration: {warranty.duration_months} months
                        </p>
                        <p className="text-sm text-gray-600">
                          Valid until: {new Date(warranty.end_date).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          daysRemaining < 30 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {daysRemaining} days left
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="px-6 py-12 text-center text-gray-500">No active warranties</div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
