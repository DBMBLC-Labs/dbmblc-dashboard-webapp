import { useQuery } from "@tanstack/react-query";
import { getSalesDashboardOverview } from "./sales-dashboard-service";
import type { SalesDashboardOverviewParams } from "./types";

export const salesDashboardQueryKeys = {
  all: ["sales-dashboard"] as const,
  overview: (params: SalesDashboardOverviewParams) =>
    [...salesDashboardQueryKeys.all, "overview", params] as const,
};

export function useSalesDashboardOverview(
  params: SalesDashboardOverviewParams = {}
) {
  return useQuery({
    queryKey: salesDashboardQueryKeys.overview(params),
    queryFn: () => getSalesDashboardOverview(params),
  });
}
