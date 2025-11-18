import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date | undefined): string {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date: string | Date | undefined): string {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatCurrency(amount: number | undefined): string {
  if (amount === undefined || amount === null) return '₹0';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    open: 'bg-blue-100 text-blue-800',
    scheduled: 'bg-purple-100 text-purple-800',
    in_progress: 'bg-yellow-100 text-yellow-800',
    resolved: 'bg-green-100 text-green-800',
    closed: 'bg-gray-100 text-gray-800',
    cancelled: 'bg-red-100 text-red-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-800';
}

export function getPriorityColor(priority: string): string {
  const colors: Record<string, string> = {
    urgent: 'bg-red-100 text-red-800 border-red-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-green-100 text-green-800 border-green-200',
  };
  return colors[priority] || 'bg-gray-100 text-gray-800 border-gray-200';
}

export function getIssueTypeLabel(issueType: string): string {
  const labels: Record<string, string> = {
    warranty_claim: 'Warranty Claim',
    maintenance: 'Maintenance',
    repair: 'Repair',
    installation_defect: 'Installation Defect',
    other: 'Other',
  };
  return labels[issueType] || issueType;
}

export function calculateDaysRemaining(endDate: string | Date): number {
  const end = new Date(endDate);
  const now = new Date();
  const diff = end.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function isWarrantyActive(endDate: string | Date): boolean {
  return calculateDaysRemaining(endDate) > 0;
}

export function calculateResolutionTime(
  createdAt: string | Date,
  resolvedAt?: string | Date
): number {
  if (!resolvedAt) return 0;
  const created = new Date(createdAt);
  const resolved = new Date(resolvedAt);
  const diff = resolved.getTime() - created.getTime();
  return Math.round(diff / (1000 * 60 * 60)); // hours
}

export function isSLABreached(slaTime?: string | Date, resolvedAt?: string | Date): boolean {
  if (!slaTime) return false;
  const sla = new Date(slaTime);
  const resolved = resolvedAt ? new Date(resolvedAt) : new Date();
  return resolved > sla;
}
