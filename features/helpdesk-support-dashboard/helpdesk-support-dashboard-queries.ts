import { useQuery } from "@tanstack/react-query";
import { getHelpdeskSupportDashboardOverview } from "./helpdesk-support-dashboard-service";

export const helpdeskSupportDashboardQueryKeys = {
  all: ["helpdesk-support-dashboard"] as const,
  overview: () => [...helpdeskSupportDashboardQueryKeys.all, "overview"] as const,
};

export function useHelpdeskSupportDashboardOverview() {
  return useQuery({
    queryKey: helpdeskSupportDashboardQueryKeys.overview(),
    queryFn: getHelpdeskSupportDashboardOverview,
  });
}
