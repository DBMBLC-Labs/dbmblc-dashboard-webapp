import { apiClient } from "@/lib/api/http-client";
import { isApiEnabled } from "@/lib/api/runtime-config";
import type { CrmDashboardOverview } from "./types";

export const CRM_DASHBOARD_OVERVIEW_ENDPOINT = "/api/dashboard/crm/overview";

const previewData: CrmDashboardOverview = {
  summary: {
    totalContacts: 1248,
    activeDeals: 86,
    pipelineValue: 486500,
    conversionRate: 28.4,
    followUpsDue: 19,
  },
  pipeline: [
    { stage: "New lead", value: 62500, deals: 22 },
    { stage: "Qualified", value: 104000, deals: 18 },
    { stage: "Proposal", value: 142500, deals: 15 },
    { stage: "Negotiation", value: 98000, deals: 8 },
    { stage: "Won", value: 79500, deals: 6 },
  ],
  leadSources: [
    { source: "Referral", leads: 38, color: "#10b981" },
    { source: "Website", leads: 31, color: "#3b82f6" },
    { source: "Outbound", leads: 19, color: "#6366f1" },
    { source: "Events", leads: 12, color: "#f59e0b" },
  ],
  relationshipHealth: [
    { label: "Healthy", count: 68, color: "bg-emerald-500" },
    { label: "Needs attention", count: 17, color: "bg-amber-500" },
    { label: "At risk", count: 6, color: "bg-rose-500" },
  ],
  priorityAccounts: [
    {
      id: "account-1",
      company: "Northstar Trading",
      contactName: "Maya Reyes",
      status: "Proposal",
      value: 84500,
      nextAction: "Send revised pricing",
      owner: "Sales Lead",
    },
    {
      id: "account-2",
      company: "Atlas Manufacturing",
      contactName: "Jordan Lee",
      status: "Negotiation",
      value: 72000,
      nextAction: "Confirm implementation timeline",
      owner: "Account Manager",
    },
    {
      id: "account-3",
      company: "Summit Retail Group",
      contactName: "Elena Cruz",
      status: "Qualified",
      value: 38500,
      nextAction: "Schedule discovery call",
      owner: "Sales Lead",
    },
    {
      id: "account-4",
      company: "Brightline Services",
      contactName: "Noah Santos",
      status: "New lead",
      value: 24500,
      nextAction: "Review requirements",
      owner: "CRM Admin",
    },
  ],
  recentActivities: [
    {
      id: "activity-1",
      title: "Proposal moved forward",
      description: "Northstar Trading requested revised commercial terms.",
      type: "Deal update",
      occurredAtUtc: "2026-05-22T09:30:00Z",
    },
    {
      id: "activity-2",
      title: "Follow-up completed",
      description: "Atlas Manufacturing confirmed decision stakeholders.",
      type: "Follow-up",
      occurredAtUtc: "2026-05-22T05:45:00Z",
    },
    {
      id: "activity-3",
      title: "New contact added",
      description: "Summit Retail Group added a finance approver.",
      type: "Contact",
      occurredAtUtc: "2026-05-21T14:10:00Z",
    },
  ],
};

export async function getCrmDashboardOverview() {
  if (!isApiEnabled()) {
    return previewData;
  }

  try {
    const response = await apiClient.get<CrmDashboardOverview>(
      CRM_DASHBOARD_OVERVIEW_ENDPOINT
    );

    return response.data;
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      return previewData;
    }

    throw error;
  }
}
