import { useQuery } from "@tanstack/react-query";
import { getInventoryErpDashboardOverview } from "./inventory-erp-dashboard-service";

export const inventoryErpDashboardQueryKeys = {
  all: ["inventory-erp-dashboard"] as const,
  overview: () => [...inventoryErpDashboardQueryKeys.all, "overview"] as const,
};

export function useInventoryErpDashboardOverview() {
  return useQuery({
    queryKey: inventoryErpDashboardQueryKeys.overview(),
    queryFn: getInventoryErpDashboardOverview,
  });
}
