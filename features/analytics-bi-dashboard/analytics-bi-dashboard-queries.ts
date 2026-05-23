import { useQuery } from "@tanstack/react-query";
import { getAnalyticsBiDashboardOverview } from "./analytics-bi-dashboard-service";

export const analyticsBiDashboardQueryKeys = {
  all: ["analytics-bi-dashboard"] as const,
  overview: () => [...analyticsBiDashboardQueryKeys.all, "overview"] as const,
};

export function useAnalyticsBiDashboardOverview() {
  return useQuery({
    queryKey: analyticsBiDashboardQueryKeys.overview(),
    queryFn: getAnalyticsBiDashboardOverview,
  });
}
