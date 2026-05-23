import { apiClient } from "@/lib/api/http-client";
import { isApiEnabled } from "@/lib/api/runtime-config";
import type {
  SalesDashboardOverviewParams,
  SalesDashboardOverviewResponse,
} from "./types";

export const SALES_DASHBOARD_OVERVIEW_ENDPOINT = "/api/dashboard/overview";

function generateSalesPreviewData(
  params: SalesDashboardOverviewParams
): SalesDashboardOverviewResponse {
  const trendMonths = params.trendMonths ?? 6;
  const limit = params.limit ?? 5;
  
  // Generate revenue trend data
  const revenueTrend = Array.from({ length: trendMonths }, (_, i) => {
    const date = new Date();
    date.setMonth(date.getMonth() - (trendMonths - 1 - i));
    return {
      period: date.toISOString(),
      revenue: Math.floor(Math.random() * 50000) + 30000, // $30k-$80k per month
    };
  });

  // Generate summary data
  const totalRevenue = revenueTrend.reduce((sum, item) => sum + item.revenue, 0);
  const revenueThisMonth = revenueTrend[revenueTrend.length - 1]?.revenue ?? 0;

  return {
    summary: {
      totalRevenue: totalRevenue,
      revenueThisMonth: revenueThisMonth,
      totalCustomers: Math.floor(Math.random() * 500) + 200,
      activeOrders: Math.floor(Math.random() * 100) + 50,
      unpaidInvoices: Math.floor(Math.random() * 30) + 10,
      overdueInvoices: Math.floor(Math.random() * 10) + 2,
      pendingTasks: Math.floor(Math.random() * 20) + 5,
    },
    revenueTrend: revenueTrend,
    orderStatus: [
      { status: "Completed", count: Math.floor(Math.random() * 100) + 50 },
      { status: "Processing", count: Math.floor(Math.random() * 50) + 20 },
      { status: "Pending", count: Math.floor(Math.random() * 30) + 10 },
      { status: "Cancelled", count: Math.floor(Math.random() * 10) + 2 },
    ],
    topCustomers: Array.from({ length: limit }, (_, i) => ({
      customerId: `customer-${i + 1}`,
      name: [
        "Acme Corporation",
        "Tech Solutions Inc",
        "Global Industries",
        "Innovation Labs",
        "Digital Dynamics",
      ][i] || `Customer ${i + 1}`,
      revenue: Math.floor(Math.random() * 50000) + 10000,
      orderCount: Math.floor(Math.random() * 50) + 10,
      lastActivityAtUtc: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
    })),
    recentActivities: Array.from({ length: limit }, (_, i) => ({
      id: `activity-${i + 1}`,
      eventType: ["Order", "Payment", "User", "System"][Math.floor(Math.random() * 4)],
      title: [
        "New order placed",
        "Payment received",
        "User registered",
        "System update completed",
        "Invoice generated",
        "Customer support ticket",
      ][Math.floor(Math.random() * 6)] || `Activity ${i + 1}`,
      description: "Detailed description of the activity that occurred in the system.",
      occurredAtUtc: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString(),
    })),
    pendingTasks: Array.from({ length: limit }, (_, i) => ({
      id: `task-${i + 1}`,
      title: [
        "Review customer feedback",
        "Process pending orders",
        "Update inventory records",
        "Resolve billing disputes",
        "Generate monthly reports",
      ][i] || `Task ${i + 1}`,
      status: ["In Progress", "Pending", "Review", "To Do"][Math.floor(Math.random() * 4)],
      priority: ["High", "Normal", "Low", "Urgent"][Math.floor(Math.random() * 4)],
      dueAtUtc: new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString(),
    })),
  };
}

export async function getSalesDashboardOverview(
  params: SalesDashboardOverviewParams = {}
): Promise<SalesDashboardOverviewResponse> {
  if (isApiEnabled()) {
    const response = await apiClient.get<SalesDashboardOverviewResponse>(
      SALES_DASHBOARD_OVERVIEW_ENDPOINT,
      { params }
    );

    return response.data;
  }

  await new Promise((resolve) => setTimeout(resolve, 450));

  return generateSalesPreviewData(params);
}
