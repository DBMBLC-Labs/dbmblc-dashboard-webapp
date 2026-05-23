"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  DollarSign,
  Download,
  FileWarning,
  RefreshCcw,
  ShoppingCart,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { useSalesDashboardOverview } from "./sales-dashboard-queries";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDateTime,
  formatDueDate,
  formatNumber,
  formatPeriod,
} from "./formatters";
import type { SalesDashboardOverviewResponse } from "./types";

type Indicator = {
  border: string;
  icon: string;
  dot: string;
};

type MetricCard = {
  label: string;
  value: string;
  helper: string;
  icon: React.ComponentType<{ className?: string }>;
  indicator: Indicator;
};

const indicators: Indicator[] = [
  {
    border: "border-l-emerald-500",
    icon: "text-emerald-600",
    dot: "bg-emerald-500",
  },
  { border: "border-l-blue-500", icon: "text-blue-600", dot: "bg-blue-500" },
  {
    border: "border-l-indigo-500",
    icon: "text-indigo-600",
    dot: "bg-indigo-500",
  },
  { border: "border-l-amber-500", icon: "text-amber-600", dot: "bg-amber-500" },
  { border: "border-l-rose-500", icon: "text-rose-600", dot: "bg-rose-500" },
];

const statusColors: Record<string, string> = {
  Cancelled: "border-red-300 text-red-700",
  Completed: "border-emerald-300 text-emerald-700",
  Pending: "border-amber-300 text-amber-700",
  Processing: "border-blue-300 text-blue-700",
};

const priorityColors: Record<string, string> = {
  High: "border-orange-300 text-orange-700",
  Low: "border-border text-muted-foreground",
  Normal: "border-blue-300 text-blue-700",
  Urgent: "border-red-300 text-red-700",
};

const eventColors: Record<string, string> = {
  CustomerCreated: "border-blue-300 text-blue-700",
  InvoiceIssued: "border-amber-300 text-amber-700",
  InvoicePaid: "border-emerald-300 text-emerald-700",
  OrderCreated: "border-indigo-300 text-indigo-700",
  TaskCreated: "border-rose-300 text-rose-700",
};

export function SalesDashboardOverview() {
  const [showAllCustomers, setShowAllCustomers] = useState(false);
  const [scheduledReport, setScheduledReport] = useState(false);
  const { data, error, isFetching, isLoading, refetch } =
    useSalesDashboardOverview({
    limit: showAllCustomers ? 10 : 5,
    trendMonths: 6,
  });

  if (isLoading) {
    return <SalesDashboardLoading />;
  }

  if (error || !data) {
    return <SalesDashboardError onRetry={() => refetch()} />;
  }

  return (
    <SalesDashboardContent
      data={data}
      isFetching={isFetching}
      onRefresh={() => refetch()}
      scheduledReport={scheduledReport}
      setScheduledReport={setScheduledReport}
      showAllCustomers={showAllCustomers}
      setShowAllCustomers={setShowAllCustomers}
    />
  );
}

function SalesDashboardContent({
  data,
  isFetching,
  onRefresh,
  scheduledReport,
  setScheduledReport,
  showAllCustomers,
  setShowAllCustomers,
}: {
  data: SalesDashboardOverviewResponse;
  isFetching: boolean;
  onRefresh: () => void;
  scheduledReport: boolean;
  setScheduledReport: (value: boolean) => void;
  showAllCustomers: boolean;
  setShowAllCustomers: (value: boolean) => void;
}) {
  const [completedTaskIds, setCompletedTaskIds] = useState<Set<string>>(
    () => new Set()
  );
  const metrics: MetricCard[] = [
    {
      label: "Total revenue",
      value: formatCurrency(data.summary.totalRevenue),
      helper: `${formatCurrency(data.summary.revenueThisMonth)} this month`,
      icon: DollarSign,
      indicator: indicators[0],
    },
    {
      label: "Total customers",
      value: formatNumber(data.summary.totalCustomers),
      helper: "Customers across connected data sources",
      icon: Users,
      indicator: indicators[1],
    },
    {
      label: "Active orders",
      value: formatNumber(data.summary.activeOrders),
      helper: "Open operational workload",
      icon: ShoppingCart,
      indicator: indicators[2],
    },
    {
      label: "Unpaid invoices",
      value: formatNumber(data.summary.unpaidInvoices),
      helper: `${formatNumber(data.summary.overdueInvoices)} overdue`,
      icon: FileWarning,
      indicator: indicators[3],
    },
    {
      label: "Pending tasks",
      value: formatNumber(data.summary.pendingTasks),
      helper: "Follow-ups requiring action",
      icon: ClipboardList,
      indicator: indicators[4],
    },
  ];

  const revenueTrend = useMemo(
    () =>
      data.revenueTrend.map((item) => ({
        ...item,
        label: formatPeriod(item.period),
      })),
    [data.revenueTrend]
  );

  const visibleTasks = data.pendingTasks.filter(
    (task) => !completedTaskIds.has(task.id)
  );

  function handleRefresh() {
    onRefresh();
    toast.info("Refreshing dashboard data");
  }

  function handleExport() {
    exportDashboardCsv(data);
    toast.success("Dashboard CSV exported");
  }

  function handleScheduleReport() {
    setScheduledReport(!scheduledReport);
    toast.success(
      scheduledReport
        ? "Scheduled report paused"
        : "Weekly dashboard report scheduled"
    );
  }

  function handleCustomerClick(customerName: string) {
    toast.info(`${customerName} profile preview opened`);
  }

  function handleTaskComplete(taskId: string, taskTitle: string) {
    setCompletedTaskIds((current) => {
      const next = new Set(current);
      next.add(taskId);
      return next;
    });
    toast.success(`Marked "${taskTitle}" as done`);
  }

  function handleAddTask() {
    toast.info("Task creation flow ready for the next backend endpoint");
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
            <span>Sales</span>
            <span className="size-1 rounded-full bg-muted-foreground/40" />
            <span>Overview</span>
          </div>
          <h1 className="text-2xl font-semibold">Sales dashboard</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Monitor revenue, customers, orders, invoices, and follow-up work.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={handleRefresh}
            disabled={isFetching}
          >
            <RefreshCcw className={cn("size-4", isFetching && "animate-spin")} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={handleExport}
          >
            <Download className="size-4" />
            Export
          </Button>
          <Button
            variant={scheduledReport ? "secondary" : "outline"}
            size="sm"
            className="gap-2"
            onClick={handleScheduleReport}
          >
            <CalendarClock className="size-4" />
            {scheduledReport ? "Report scheduled" : "Schedule report"}
          </Button>
          <Badge variant="outline" className="border-emerald-300 text-emerald-700">
            Live API data
          </Badge>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} metric={metric} />
        ))}
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.45fr_0.55fr]">
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Revenue trend</CardTitle>
              <CardDescription>
                Monthly revenue from dashboard reporting.
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open revenue report"
              onClick={() => toast.info("Revenue report view opened")}
            >
              <ArrowUpRight className="size-4" />
            </Button>
          </CardHeader>
          <CardContent>
            {revenueTrend.length ? (
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={revenueTrend}
                    margin={{ top: 8, right: 8, bottom: 4, left: 0 }}
                  >
                    <CartesianGrid
                      stroke="var(--border)"
                      strokeDasharray="3 3"
                      vertical={false}
                    />
                    <XAxis
                      axisLine={false}
                      dataKey="label"
                      fontSize={12}
                      tickLine={false}
                      tick={{ fill: "var(--muted-foreground)" }}
                    />
                    <YAxis
                      axisLine={false}
                      fontSize={12}
                      tickFormatter={(value) => formatCompactCurrency(value)}
                      tickLine={false}
                      tick={{ fill: "var(--muted-foreground)" }}
                    />
                    <Tooltip
                      cursor={{ fill: "var(--muted)" }}
                      formatter={(value) => formatCurrency(Number(value))}
                      contentStyle={{
                        background: "var(--card)",
                        border: "1px solid var(--border)",
                        borderRadius: "8px",
                        boxShadow: "0 12px 30px rgba(15, 23, 42, 0.10)",
                      }}
                    />
                    <Bar
                      dataKey="revenue"
                      fill="url(#revenueGradient)"
                      radius={[5, 5, 0, 0]}
                    />
                    <defs>
                      <linearGradient
                        id="revenueGradient"
                        x1="0"
                        x2="0"
                        y1="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="var(--chart-1)" />
                        <stop offset="100%" stopColor="var(--primary)" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyPanel message="No revenue data yet." />
            )}
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Order status</CardTitle>
            <CardDescription>Current status breakdown.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.orderStatus.length ? (
              data.orderStatus.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between gap-3 border-b pb-3 last:border-0 last:pb-0"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "size-2 rounded-full",
                        getStatusDot(item.status)
                      )}
                    />
                    <Badge
                      variant="outline"
                      className={cn(
                        "border bg-transparent",
                        statusColors[item.status] ??
                          "border-border text-muted-foreground"
                      )}
                    >
                      {item.status}
                    </Badge>
                  </div>
                  <span className="text-sm font-semibold">
                    {formatNumber(item.count)}
                  </span>
                </div>
              ))
            ) : (
              <EmptyPanel message="No order status data yet." />
            )}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Top customers</CardTitle>
              <CardDescription>
                Highest revenue customers from connected records.
              </CardDescription>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAllCustomers(!showAllCustomers)}
            >
              {showAllCustomers ? "Show less" : "View all"}
            </Button>
          </CardHeader>
          <CardContent>
            {data.topCustomers.length ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Customer</TableHead>
                    <TableHead>Revenue</TableHead>
                    <TableHead>Orders</TableHead>
                    <TableHead className="hidden lg:table-cell">
                      Last activity
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.topCustomers.map((customer, index) => (
                    <TableRow key={customer.customerId}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <div
                            className={cn(
                              "flex size-8 items-center justify-center rounded-full border text-xs font-semibold",
                              getCustomerIndicator(index)
                            )}
                          >
                            {customer.name.slice(0, 2).toUpperCase()}
                          </div>
                          <button
                            className="text-left hover:underline"
                            type="button"
                            onClick={() => handleCustomerClick(customer.name)}
                          >
                            {customer.name}
                          </button>
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">
                        {formatCurrency(customer.revenue)}
                      </TableCell>
                      <TableCell>{formatNumber(customer.orderCount)}</TableCell>
                      <TableCell className="hidden text-muted-foreground lg:table-cell">
                        {formatDateTime(customer.lastActivityAtUtc)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <EmptyPanel message="No customers to show yet." />
            )}
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Pending tasks</CardTitle>
              <CardDescription>Follow-ups and daily work items.</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={handleAddTask}>
              Add task
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {visibleTasks.length ? (
              visibleTasks.map((task) => (
                <div
                  key={task.id}
                  className="rounded-lg border p-3 transition-colors hover:border-foreground/20"
                >
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      aria-label={`Mark ${task.title} as done`}
                      onClick={() => handleTaskComplete(task.id, task.title)}
                    >
                      <CheckCircle2
                      className={cn(
                        "mt-0.5 size-4 shrink-0 transition-transform hover:scale-110",
                        getPriorityIconColor(task.priority)
                      )}
                      />
                    </button>
                    <div className="min-w-0 flex-1 space-y-2">
                      <p className="text-sm font-medium">{task.title}</p>
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge
                          variant="outline"
                          className={cn(
                            "border bg-transparent",
                            getPriorityColor(task.priority)
                          )}
                        >
                          {task.priority}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          {task.status} - {formatDueDate(task.dueAtUtc)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyPanel message="No pending tasks." />
            )}
          </CardContent>
        </Card>
      </section>

      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Recent activity</CardTitle>
          <CardDescription>
            Operational events across the dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.recentActivities.length ? (
            <div className="divide-y">
              {data.recentActivities.map((activity) => (
                <div key={activity.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                  <span
                    className={cn(
                      "mt-1.5 size-2 rounded-full",
                      getEventDot(activity.eventType)
                    )}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <Badge
                        variant="outline"
                        className={cn(
                          "border bg-transparent",
                          eventColors[activity.eventType] ??
                            "border-border text-muted-foreground"
                        )}
                      >
                        {activity.eventType}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {activity.description}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {formatDateTime(activity.occurredAtUtc)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <EmptyPanel message="No recent activity." />
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function MetricCard({ metric }: { metric: MetricCard }) {
  return (
    <Card
      className={cn(
        "card-hover border-l-4 shadow-sm shadow-black/[0.02]",
        metric.indicator.border
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {metric.label}
        </CardTitle>
        <metric.icon className={cn("size-4", metric.indicator.icon)} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{metric.value}</div>
        <p className="mt-1 text-xs text-muted-foreground">{metric.helper}</p>
      </CardContent>
    </Card>
  );
}

function SalesDashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b pb-5">
        <Skeleton className="h-3 w-40" />
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {indicators.map((indicator) => (
          <Card
            key={indicator.border}
            className={cn("border-l-4", indicator.border)}
          >
            <CardHeader className="flex flex-row items-center justify-between pb-1">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="size-4 rounded-full" />
            </CardHeader>
            <CardContent className="space-y-2">
              <Skeleton className="h-8 w-24" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </section>
      <section className="grid gap-4 xl:grid-cols-[1.45fr_0.55fr]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </section>
    </div>
  );
}

function SalesDashboardError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-md border border-red-200 text-red-600">
            <AlertTriangle className="size-5" />
          </div>
          <CardTitle>Dashboard data unavailable</CardTitle>
          <CardDescription>
            The API request failed. Make sure the backend is running at the URL
            configured in `NEXT_PUBLIC_API_BASE_URL`.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={onRetry} className="gap-2">
            <RefreshCcw className="size-4" />
            Retry
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function EmptyPanel({ message }: { message: string }) {
  return (
    <div className="flex min-h-32 items-center justify-center rounded-md border border-dashed text-sm text-muted-foreground">
      {message}
    </div>
  );
}

function getStatusDot(status: string) {
  const values: Record<string, string> = {
    Cancelled: "bg-red-500",
    Completed: "bg-emerald-500",
    Pending: "bg-amber-500",
    Processing: "bg-blue-500",
  };

  return values[status] ?? "bg-muted-foreground";
}

function getEventDot(eventType: string) {
  const values: Record<string, string> = {
    CustomerCreated: "bg-blue-500",
    InvoiceIssued: "bg-amber-500",
    InvoicePaid: "bg-emerald-500",
    OrderCreated: "bg-indigo-500",
    TaskCreated: "bg-rose-500",
  };

  return values[eventType] ?? "bg-muted-foreground";
}

function getPriorityColor(priority: string) {
  return (
    priorityColors[priority] ?? "border-border text-muted-foreground"
  );
}

function getPriorityIconColor(priority: string) {
  const values: Record<string, string> = {
    High: "text-orange-600",
    Low: "text-muted-foreground",
    Normal: "text-blue-600",
    Urgent: "text-red-600",
  };

  return values[priority] ?? "text-muted-foreground";
}

function getCustomerIndicator(index: number) {
  const values = [
    "border-emerald-300 text-emerald-700",
    "border-blue-300 text-blue-700",
    "border-indigo-300 text-indigo-700",
    "border-amber-300 text-amber-700",
    "border-rose-300 text-rose-700",
  ];

  return values[index % values.length];
}

function exportDashboardCsv(data: SalesDashboardOverviewResponse) {
  const rows = [
    ["Section", "Name", "Value", "Detail"],
    ["Summary", "Total revenue", data.summary.totalRevenue, ""],
    ["Summary", "Revenue this month", data.summary.revenueThisMonth, ""],
    ["Summary", "Total customers", data.summary.totalCustomers, ""],
    ["Summary", "Active orders", data.summary.activeOrders, ""],
    ["Summary", "Unpaid invoices", data.summary.unpaidInvoices, ""],
    ["Summary", "Overdue invoices", data.summary.overdueInvoices, ""],
    ["Summary", "Pending tasks", data.summary.pendingTasks, ""],
    ...data.revenueTrend.map((item) => [
      "Revenue trend",
      item.period,
      item.revenue,
      "",
    ]),
    ...data.orderStatus.map((item) => [
      "Order status",
      item.status,
      item.count,
      "",
    ]),
    ...data.topCustomers.map((customer) => [
      "Top customer",
      customer.name,
      customer.revenue,
      `${customer.orderCount} orders`,
    ]),
    ...data.pendingTasks.map((task) => [
      "Pending task",
      task.title,
      task.priority,
      task.dueAtUtc ?? "No due date",
    ]),
  ];

  const csv = rows
    .map((row) => row.map((value) => csvEscape(String(value))).join(","))
    .join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = `dbmblc-dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function csvEscape(value: string) {
  if (!/[",\n]/.test(value)) {
    return value;
  }

  return `"${value.replaceAll('"', '""')}"`;
}
