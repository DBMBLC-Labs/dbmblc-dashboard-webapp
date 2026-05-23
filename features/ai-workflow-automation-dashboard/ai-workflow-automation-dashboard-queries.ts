import { useQuery } from "@tanstack/react-query";
import { getAiWorkflowAutomationDashboardOverview } from "./ai-workflow-automation-dashboard-service";

export const aiWorkflowAutomationDashboardQueryKeys = {
  all: ["ai-workflow-automation-dashboard"] as const,
  overview: () => [...aiWorkflowAutomationDashboardQueryKeys.all, "overview"] as const,
};

export function useAiWorkflowAutomationDashboardOverview() {
  return useQuery({
    queryKey: aiWorkflowAutomationDashboardQueryKeys.overview(),
    queryFn: getAiWorkflowAutomationDashboardOverview,
  });
}
