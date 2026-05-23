export type SalesDashboardSummaryResponse = {
  totalRevenue: number;
  revenueThisMonth: number;
  totalCustomers: number;
  activeOrders: number;
  unpaidInvoices: number;
  overdueInvoices: number;
  pendingTasks: number;
};

export type RevenueTrendPointResponse = {
  period: string;
  revenue: number;
};

export type StatusBreakdownResponse = {
  status: string;
  count: number;
};

export type TopCustomerResponse = {
  customerId: string;
  name: string;
  revenue: number;
  orderCount: number;
  lastActivityAtUtc: string | null;
};

export type RecentActivityResponse = {
  id: string;
  eventType: string;
  title: string;
  description: string;
  occurredAtUtc: string;
};

export type SalesDashboardTaskResponse = {
  id: string;
  title: string;
  status: string;
  priority: string;
  dueAtUtc: string | null;
};

export type SalesDashboardOverviewResponse = {
  summary: SalesDashboardSummaryResponse;
  revenueTrend: RevenueTrendPointResponse[];
  orderStatus: StatusBreakdownResponse[];
  topCustomers: TopCustomerResponse[];
  recentActivities: RecentActivityResponse[];
  pendingTasks: SalesDashboardTaskResponse[];
};

export type SalesDashboardOverviewParams = {
  organizationId?: string;
  trendMonths?: number;
  limit?: number;
};
