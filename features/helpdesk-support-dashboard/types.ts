export type HelpdeskSupportDashboardOverview = {
  summary: {
    openTickets: number;
    resolvedToday: number;
    firstResponseMinutes: number;
    slaCompliance: number;
    escalations: number;
  };
  ticketTrend: Array<{ queue: string; open: number; resolved: number }>;
  ticketChannels: Array<{ channel: string; count: number; color: string }>;
  priorityTickets: Array<{
    id: string;
    customer: string;
    subject: string;
    priority: string;
    status: string;
    assignee: string;
    updatedAtUtc: string;
  }>;
  recentActivities: Array<{
    id: string;
    title: string;
    description: string;
    type: string;
    occurredAtUtc: string;
  }>;
};
