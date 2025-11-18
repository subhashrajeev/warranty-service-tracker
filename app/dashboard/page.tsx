import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { AlertTriangle, CheckCircle, Clock, TrendingUp, Wrench, FileText } from 'lucide-react';
import { formatCurrency, getStatusColor, getPriorityColor } from '@/lib/utils';

export default async function DashboardPage() {
  const supabase = await createClient();

  // Fetch dashboard statistics
  const { data: allTickets } = await supabase.from('service_tickets').select('*');

  const openTickets = allTickets?.filter((t) => t.status === 'open').length || 0;
  const inProgressTickets = allTickets?.filter((t) => t.status === 'in_progress').length || 0;
  const overdueTickets =
    allTickets?.filter(
      (t) => t.sla_due_at && new Date(t.sla_due_at) < new Date() && t.status !== 'resolved' && t.status !== 'closed'
    ).length || 0;

  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const resolvedThisMonth =
    allTickets?.filter((t) => {
      if (!t.resolved_at) return false;
      const resolvedDate = new Date(t.resolved_at);
      return resolvedDate.getMonth() === currentMonth && resolvedDate.getFullYear() === currentYear;
    }).length || 0;

  // Recent tickets
  const { data: recentTickets } = await supabase
    .from('service_tickets')
    .select(
      `
      *,
      project:projects(project_name, client:clients(contact_person))
    `
    )
    .order('created_at', { ascending: false })
    .limit(5);

  // Active warranties
  const { data: activeWarranties } = await supabase
    .from('warranties')
    .select('*, project:projects(project_name)')
    .eq('is_active', true)
    .gte('end_date', new Date().toISOString().split('T')[0])
    .limit(5);

  const stats = [
    {
      title: 'Open Tickets',
      value: openTickets,
      icon: AlertTriangle,
      color: 'bg-blue-500',
      change: '+3 from yesterday',
    },
    {
      title: 'In Progress',
      value: inProgressTickets,
      icon: Wrench,
      color: 'bg-yellow-500',
      change: 'Active work',
    },
    {
      title: 'Resolved This Month',
      value: resolvedThisMonth,
      icon: CheckCircle,
      color: 'bg-green-500',
      change: '+12 from last month',
    },
    {
      title: 'Overdue',
      value: overdueTickets,
      icon: Clock,
      color: 'bg-red-500',
      change: 'Needs attention',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Overview of service requests and warranties</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.title} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon className="w-6 h-6 text-white" />
              </div>
              <span className="text-sm text-gray-500">{stat.change}</span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900">{stat.value}</h3>
            <p className="text-sm text-gray-600 mt-1">{stat.title}</p>
          </div>
        ))}
      </div>

      {/* Recent Tickets */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">Recent Service Tickets</h2>
          <Link href="/dashboard/tickets" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            View All
          </Link>
        </div>
        <div className="divide-y divide-gray-200">
          {recentTickets && recentTickets.length > 0 ? (
            recentTickets.map((ticket) => (
              <Link
                key={ticket.id}
                href={`/dashboard/tickets/${ticket.id}`}
                className="block px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <span className="font-medium text-gray-900">{ticket.ticket_number}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(ticket.status)}`}>
                        {ticket.status.replace('_', ' ')}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(ticket.priority)}`}>
                        {ticket.priority}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{ticket.title}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {ticket.project?.project_name} • {ticket.project?.client?.contact_person}
                    </p>
                  </div>
                  <div className="text-right text-sm text-gray-500">
                    {new Date(ticket.created_at).toLocaleDateString()}
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="px-6 py-8 text-center text-gray-500">No tickets found</div>
          )}
        </div>
      </div>

      {/* Active Warranties */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-900">Active Warranties</h2>
          <Link href="/dashboard/warranties" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            View All
          </Link>
        </div>
        <div className="divide-y divide-gray-200">
          {activeWarranties && activeWarranties.length > 0 ? (
            activeWarranties.map((warranty) => {
              const daysRemaining = Math.ceil(
                (new Date(warranty.end_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
              );
              return (
                <div key={warranty.id} className="px-6 py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <FileText className="w-5 h-5 text-gray-400" />
                        <span className="font-medium text-gray-900">{warranty.project?.project_name}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        {warranty.duration_months} months warranty • Expires: {new Date(warranty.end_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          daysRemaining < 30 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {daysRemaining} days left
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-6 py-8 text-center text-gray-500">No active warranties found</div>
          )}
        </div>
      </div>
    </div>
  );
}
