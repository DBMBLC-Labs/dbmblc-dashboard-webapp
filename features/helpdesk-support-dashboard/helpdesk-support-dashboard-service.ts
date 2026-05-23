import { apiClient } from "@/lib/api/http-client";
import { isApiEnabled } from "@/lib/api/runtime-config";
import type { HelpdeskSupportDashboardOverview } from "./types";

export const HELPDESK_SUPPORT_DASHBOARD_OVERVIEW_ENDPOINT =
  "/api/dashboard/helpdesk-support/overview";

const previewData: HelpdeskSupportDashboardOverview = {
  summary: {
    openTickets: 142,
    resolvedToday: 86,
    firstResponseMinutes: 18,
    slaCompliance: 94.2,
    escalations: 9,
  },
  ticketTrend: [
    { queue: "Billing", open: 32, resolved: 28 },
    { queue: "Technical", open: 58, resolved: 34 },
    { queue: "Account", open: 27, resolved: 19 },
    { queue: "Operations", open: 25, resolved: 5 },
  ],
  ticketChannels: [
    { channel: "Email", count: 61, color: "#3b82f6" },
    { channel: "Portal", count: 44, color: "#10b981" },
    { channel: "Chat", count: 29, color: "#6366f1" },
    { channel: "Phone", count: 8, color: "#f59e0b" },
  ],
  priorityTickets: [
    {
      id: "ticket-1",
      customer: "Atlas Manufacturing",
      subject: "Integration outage after token rotation",
      priority: "Urgent",
      status: "Escalated",
      assignee: "Support Lead",
      updatedAtUtc: "2026-05-22T10:50:00Z",
    },
    {
      id: "ticket-2",
      customer: "Northstar Trading",
      subject: "Invoice sync discrepancy",
      priority: "High",
      status: "Investigating",
      assignee: "Billing Support",
      updatedAtUtc: "2026-05-22T09:18:00Z",
    },
    {
      id: "ticket-3",
      customer: "Brightline Services",
      subject: "User cannot access reports",
      priority: "Normal",
      status: "Waiting on customer",
      assignee: "Support Ops",
      updatedAtUtc: "2026-05-21T15:21:00Z",
    },
  ],
  recentActivities: [
    {
      id: "act-1",
      title: "SLA warning cleared",
      description: "Technical queue response backlog returned under threshold.",
      type: "SLA",
      occurredAtUtc: "2026-05-22T11:25:00Z",
    },
    {
      id: "act-2",
      title: "Ticket escalated",
      description: "Atlas Manufacturing outage moved to engineering support.",
      type: "Escalation",
      occurredAtUtc: "2026-05-22T10:52:00Z",
    },
  ],
};

export async function getHelpdeskSupportDashboardOverview() {
  if (!isApiEnabled()) {
    return previewData;
  }

  try {
    const response = await apiClient.get<HelpdeskSupportDashboardOverview>(
      HELPDESK_SUPPORT_DASHBOARD_OVERVIEW_ENDPOINT
    );

    return response.data;
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      return previewData;
    }

    throw error;
  }
}
