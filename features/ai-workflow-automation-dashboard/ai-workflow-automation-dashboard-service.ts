import { apiClient } from "@/lib/api/http-client";
import { isApiEnabled } from "@/lib/api/runtime-config";
import type { AiWorkflowAutomationDashboardOverview } from "./types";

export const AI_WORKFLOW_AUTOMATION_DASHBOARD_OVERVIEW_ENDPOINT =
  "/api/dashboard/ai-workflow-automation/overview";

const previewData: AiWorkflowAutomationDashboardOverview = {
  summary: {
    activeWorkflows: 24,
    runsToday: 1847,
    successRate: 96.8,
    timeSavedHours: 312,
    exceptions: 11,
  },
  workflowRuns: [
    { workflow: "Invoice extraction", successful: 428, failed: 9 },
    { workflow: "Lead qualification", successful: 312, failed: 6 },
    { workflow: "Ticket triage", successful: 519, failed: 12 },
    { workflow: "Report generation", successful: 204, failed: 4 },
  ],
  channelUsage: [
    { channel: "Email", count: 642, color: "#3b82f6" },
    { channel: "API", count: 518, color: "#10b981" },
    { channel: "Forms", count: 276, color: "#6366f1" },
    { channel: "Chat", count: 198, color: "#f59e0b" },
  ],
  exceptions: [
    {
      id: "ex-1",
      workflow: "Invoice extraction",
      owner: "Finance Ops",
      severity: "High",
      issue: "Missing purchase order reference",
      lastFailedAtUtc: "2026-05-22T10:12:00Z",
    },
    {
      id: "ex-2",
      workflow: "Lead qualification",
      owner: "Revenue Ops",
      severity: "Medium",
      issue: "Ambiguous company domain",
      lastFailedAtUtc: "2026-05-22T08:34:00Z",
    },
    {
      id: "ex-3",
      workflow: "Ticket triage",
      owner: "Support Ops",
      severity: "Medium",
      issue: "Unclassified intent",
      lastFailedAtUtc: "2026-05-21T16:48:00Z",
    },
  ],
  recentActivities: [
    {
      id: "act-1",
      title: "Automation run completed",
      description: "Invoice extraction processed 128 documents.",
      type: "Run",
      occurredAtUtc: "2026-05-22T11:40:00Z",
    },
    {
      id: "act-2",
      title: "Workflow version published",
      description: "Lead qualification model prompt updated.",
      type: "Change",
      occurredAtUtc: "2026-05-22T09:05:00Z",
    },
  ],
};

export async function getAiWorkflowAutomationDashboardOverview() {
  if (!isApiEnabled()) {
    return previewData;
  }

  try {
    const response = await apiClient.get<AiWorkflowAutomationDashboardOverview>(
      AI_WORKFLOW_AUTOMATION_DASHBOARD_OVERVIEW_ENDPOINT
    );

    return response.data;
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      return previewData;
    }

    throw error;
  }
}
