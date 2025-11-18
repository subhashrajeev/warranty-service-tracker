import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { getStatusColor, getPriorityColor, formatDateTime } from '@/lib/utils';
import { LogOut, Wrench, CheckCircle, Calendar } from 'lucide-react';

export default async function TechnicianPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single();

  if (profile?.role !== 'technician') {
    redirect('/');
  }

  // Fetch assigned tickets
  const { data: tickets } = await supabase
    .from('service_tickets')
    .select(
      `
      *,
      project:projects(project_name, location, client:clients(contact_person, phone))
    `
    )
    .eq('assigned_to', user.id)
    .in('status', ['scheduled', 'in_progress', 'open'])
    .order('scheduled_at', { ascending: true });

  const handleSignOut = async () => {
    'use server';
    const supabase = await createClient();
    await supabase.auth.signOut();
    redirect('/login');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile-friendly Header */}
      <header className="bg-blue-600 text-white p-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold">Technician Portal</h1>
            <p className="text-sm opacity-90">{profile?.full_name}</p>
          </div>
          <form action={handleSignOut}>
            <button type="submit" className="p-2 hover:bg-blue-700 rounded-lg transition-colors">
              <LogOut className="w-5 h-5" />
            </button>
          </form>
        </div>
      </header>

      {/* Stats Cards */}
      <div className="p-4 grid grid-cols-3 gap-3">
        <div className="bg-white rounded-lg p-4 text-center shadow">
          <Calendar className="w-6 h-6 text-purple-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">
            {tickets?.filter((t) => t.status === 'scheduled').length || 0}
          </div>
          <div className="text-xs text-gray-600">Scheduled</div>
        </div>
        <div className="bg-white rounded-lg p-4 text-center shadow">
          <Wrench className="w-6 h-6 text-yellow-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">
            {tickets?.filter((t) => t.status === 'in_progress').length || 0}
          </div>
          <div className="text-xs text-gray-600">In Progress</div>
        </div>
        <div className="bg-white rounded-lg p-4 text-center shadow">
          <CheckCircle className="w-6 h-6 text-green-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">
            {tickets?.filter((t) => t.status === 'open').length || 0}
          </div>
          <div className="text-xs text-gray-600">Open</div>
        </div>
      </div>

      {/* Tickets List */}
      <div className="p-4 space-y-3">
        <h2 className="text-lg font-semibold text-gray-900">Assigned Tickets</h2>
        {tickets && tickets.length > 0 ? (
          tickets.map((ticket) => (
            <Link
              key={ticket.id}
              href={`/technician/tickets/${ticket.id}`}
              className="block bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="font-medium text-gray-900">{ticket.ticket_number}</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                  {ticket.status.replace('_', ' ')}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{ticket.title}</h3>
              <div className="space-y-1 text-sm text-gray-600">
                <div className="flex items-center">
                  <span className="font-medium mr-2">Project:</span>
                  {ticket.project?.project_name}
                </div>
                <div className="flex items-center">
                  <span className="font-medium mr-2">Client:</span>
                  {ticket.project?.client?.contact_person}
                </div>
                <div className="flex items-center">
                  <span className="font-medium mr-2">Phone:</span>
                  <a href={`tel:${ticket.project?.client?.phone}`} className="text-blue-600">
                    {ticket.project?.client?.phone}
                  </a>
                </div>
                {ticket.scheduled_at && (
                  <div className="flex items-center">
                    <span className="font-medium mr-2">Scheduled:</span>
                    {formatDateTime(ticket.scheduled_at)}
                  </div>
                )}
                <div className="flex items-center">
                  <span className="font-medium mr-2">Location:</span>
                  {ticket.project?.location}
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-gray-200">
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(ticket.priority)}`}>
                  Priority: {ticket.priority}
                </span>
                {ticket.is_warranty_covered && (
                  <span className="ml-2 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Under Warranty
                  </span>
                )}
              </div>
            </Link>
          ))
        ) : (
          <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
            No assigned tickets at the moment
          </div>
        )}
      </div>
    </div>
  );
}
