import { useQuery } from "@tanstack/react-query";
import { getCrmDashboardOverview } from "./crm-dashboard-service";

export const crmDashboardQueryKeys = {
  all: ["crm-dashboard"] as const,
  overview: () => [...crmDashboardQueryKeys.all, "overview"] as const,
};

export function useCrmDashboardOverview() {
  return useQuery({
    queryKey: crmDashboardQueryKeys.overview(),
    queryFn: getCrmDashboardOverview,
  });
}
