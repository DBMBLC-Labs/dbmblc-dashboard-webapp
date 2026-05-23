import { apiClient } from "@/lib/api/http-client";
import { isApiEnabled } from "@/lib/api/runtime-config";
import type { AnalyticsBiDashboardOverview } from "./types";

export const ANALYTICS_BI_DASHBOARD_OVERVIEW_ENDPOINT =
  "/api/dashboard/analytics-bi/overview";

const previewData: AnalyticsBiDashboardOverview = {
  summary: {
    revenue: 1284500,
    grossMargin: 41.7,
    customerRetention: 88.9,
    forecastAccuracy: 93.1,
    anomalies: 5,
  },
  kpiTrend: [
    { period: "Jan", revenue: 186000, margin: 38.2 },
    { period: "Feb", revenue: 204000, margin: 39.8 },
    { period: "Mar", revenue: 218000, margin: 41.1 },
    { period: "Apr", revenue: 246000, margin: 40.9 },
    { period: "May", revenue: 281500, margin: 43.4 },
  ],
  segmentMix: [
    { segment: "Enterprise", value: 46, color: "#6366f1" },
    { segment: "Mid-market", value: 31, color: "#3b82f6" },
    { segment: "SMB", value: 17, color: "#10b981" },
    { segment: "Other", value: 6, color: "#f59e0b" },
  ],
  insights: [
    {
      id: "insight-1",
      title: "Enterprise accounts expanded faster than forecast",
      description: "Expansion revenue exceeded the monthly model by 12.4%.",
      impact: "High",
      owner: "Revenue Ops",
    },
    {
      id: "insight-2",
      title: "Support load correlates with renewal risk",
      description: "Accounts with 4+ urgent tickets show lower retention signals.",
      impact: "Medium",
      owner: "Customer Success",
    },
    {
      id: "insight-3",
      title: "Inventory delays affected fulfillment margin",
      description: "Rush shipping costs increased in the operations segment.",
      impact: "Medium",
      owner: "Operations",
    },
  ],
  recentActivities: [
    {
      id: "act-1",
      title: "Forecast model refreshed",
      description: "Revenue forecast updated with latest pipeline and order data.",
      type: "Forecast",
      occurredAtUtc: "2026-05-22T12:10:00Z",
    },
    {
      id: "act-2",
      title: "Anomaly detected",
      description: "Unexpected margin dip detected in fulfillment costs.",
      type: "Anomaly",
      occurredAtUtc: "2026-05-22T08:22:00Z",
    },
  ],
};

export async function getAnalyticsBiDashboardOverview() {
  if (!isApiEnabled()) {
    return previewData;
  }

  try {
    const response = await apiClient.get<AnalyticsBiDashboardOverview>(
      ANALYTICS_BI_DASHBOARD_OVERVIEW_ENDPOINT
    );

    return response.data;
  } catch (error) {
    if (process.env.NODE_ENV === "development") {
      return previewData;
    }

    throw error;
  }
}
