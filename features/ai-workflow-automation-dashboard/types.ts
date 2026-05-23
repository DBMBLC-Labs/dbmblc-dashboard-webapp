export type AiWorkflowAutomationDashboardOverview = {
  summary: {
    activeWorkflows: number;
    runsToday: number;
    successRate: number;
    timeSavedHours: number;
    exceptions: number;
  };
  workflowRuns: Array<{ workflow: string; successful: number; failed: number }>;
  channelUsage: Array<{ channel: string; count: number; color: string }>;
  exceptions: Array<{
    id: string;
    workflow: string;
    owner: string;
    severity: string;
    issue: string;
    lastFailedAtUtc: string;
  }>;
  recentActivities: Array<{
    id: string;
    title: string;
    description: string;
    type: string;
    occurredAtUtc: string;
  }>;
};
