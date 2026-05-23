"use client";

import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  ClipboardCheck,
  Factory,
  PackageSearch,
  RefreshCcw,
  Warehouse,
} from "lucide-react";
import type { ComponentType } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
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
import {
  formatCompactCurrency,
  formatCurrency,
  formatDateTime,
  formatNumber,
} from "@/features/sales-dashboard/formatters";
import { cn } from "@/lib/utils";
import { useInventoryErpDashboardOverview } from "./inventory-erp-dashboard-queries";
import type { InventoryErpDashboardOverview } from "./types";

const riskColors: Record<string, string> = {
  Critical: "border-rose-300 text-rose-700",
  Low: "border-amber-300 text-amber-700",
};

const orderColors: Record<string, string> = {
  "Awaiting confirmation": "border-amber-300 text-amber-700",
  Confirmed: "border-emerald-300 text-emerald-700",
  "In transit": "border-blue-300 text-blue-700",
};

const activityColors: Record<string, string> = {
  Inventory: "bg-rose-500",
  Purchasing: "bg-blue-500",
  Transfer: "bg-emerald-500",
};

export function InventoryErpDashboardOverview() {
  const { data, error, isFetching, isLoading, refetch } =
    useInventoryErpDashboardOverview();

  if (isLoading) {
    return <InventoryErpDashboardLoading />;
  }

  if (error || !data) {
    return <InventoryErpDashboardError onRetry={() => refetch()} />;
  }

  return (
    <InventoryErpDashboardContent
      data={data}
      isFetching={isFetching}
      onRefresh={() => refetch()}
    />
  );
}

function InventoryErpDashboardContent({
  data,
  isFetching,
  onRefresh,
}: {
  data: InventoryErpDashboardOverview;
  isFetching: boolean;
  onRefresh: () => void;
}) {
  function handleRefresh() {
    onRefresh();
    toast.info("Refreshing Inventory / ERP dashboard");
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
            <span>Inventory / ERP</span>
            <span className="size-1 rounded-full bg-muted-foreground/40" />
            <span>Operations</span>
          </div>
          <h1 className="text-2xl font-semibold">Inventory / ERP dashboard</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Monitor stock value, reorder risk, warehouse utilization,
            purchasing, and fulfillment status.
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
          <Badge variant="outline" className="border-indigo-300 text-indigo-700">
            ERP category
          </Badge>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard
          label="Stock value"
          value={formatCurrency(data.summary.totalStockValue)}
          helper="Current inventory valuation"
          icon={Boxes}
          borderClassName="border-l-emerald-500"
          iconClassName="text-emerald-600"
        />
        <SummaryCard
          label="Total SKUs"
          value={formatNumber(data.summary.totalSkus)}
          helper="Tracked inventory items"
          icon={PackageSearch}
          borderClassName="border-l-blue-500"
          iconClassName="text-blue-600"
        />
        <SummaryCard
          label="Low stock"
          value={formatNumber(data.summary.lowStockItems)}
          helper="Items below reorder point"
          icon={AlertTriangle}
          borderClassName="border-l-rose-500"
          iconClassName="text-rose-600"
        />
        <SummaryCard
          label="Open POs"
          value={formatNumber(data.summary.openPurchaseOrders)}
          helper="Purchase orders in progress"
          icon={ClipboardCheck}
          borderClassName="border-l-amber-500"
          iconClassName="text-amber-600"
        />
        <SummaryCard
          label="Warehouse use"
          value={`${data.summary.warehouseUtilization.toFixed(1)}%`}
          helper="Capacity utilization"
          icon={Warehouse}
          borderClassName="border-l-indigo-500"
          iconClassName="text-indigo-600"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Stock value by category</CardTitle>
              <CardDescription>Inventory value grouped by ERP category.</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open inventory valuation"
              onClick={() => toast.info("Inventory valuation view opened")}
            >
              <ArrowUpRight className="size-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.categoryStock}
                  margin={{ top: 8, right: 8, bottom: 4, left: 0 }}
                >
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    axisLine={false}
                    dataKey="category"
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
                    formatter={(value, name) =>
                      name === "stockValue"
                        ? formatCurrency(Number(value))
                        : formatNumber(Number(value))
                    }
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                      boxShadow: "0 12px 30px rgba(15, 23, 42, 0.10)",
                    }}
                  />
                  <Bar
                    dataKey="stockValue"
                    fill="var(--primary)"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Fulfillment status</CardTitle>
            <CardDescription>Active outbound workflow.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="mx-auto h-44 max-w-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.fulfillmentStatus}
                    dataKey="count"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={3}
                    stroke="var(--card)"
                    strokeWidth={3}
                  >
                    {data.fulfillmentStatus.map((item) => (
                      <Cell key={item.status} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatNumber(Number(value))}
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "8px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {data.fulfillmentStatus.map((item) => (
                <div
                  key={item.status}
                  className="flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="size-2 rounded-full"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium">{item.status}</span>
                  </div>
                  <span className="text-muted-foreground">
                    {formatNumber(item.count)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Inventory risk</CardTitle>
            <CardDescription>Items requiring purchasing or transfer action.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>On hand</TableHead>
                  <TableHead className="hidden lg:table-cell">Location</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.riskItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{item.itemName}</p>
                        <p className="text-xs text-muted-foreground">{item.sku}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "border bg-transparent",
                          riskColors[item.status] ??
                            "border-border text-muted-foreground"
                        )}
                      >
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatNumber(item.stockOnHand)} / {formatNumber(item.reorderPoint)}
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">
                      {item.location}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Supplier performance</CardTitle>
            <CardDescription>Open orders and on-time delivery rate.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.supplierPerformance.map((supplier) => (
              <div key={supplier.supplier} className="space-y-2">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium">{supplier.supplier}</span>
                  <span className="text-muted-foreground">
                    {supplier.openOrders} open
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${supplier.onTimeRate}%` }}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  {supplier.onTimeRate}% on-time delivery
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[0.95fr_1.05fr]">
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Open purchase orders</CardTitle>
            <CardDescription>Expected replenishment and supplier status.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {data.purchaseOrders.map((order) => (
              <div key={order.id} className="rounded-lg border p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{order.supplier}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {order.reference} - {formatDateTime(order.expectedAtUtc)}
                    </p>
                  </div>
                  <Badge
                    variant="outline"
                    className={cn(
                      "shrink-0 border bg-transparent",
                      orderColors[order.status] ??
                        "border-border text-muted-foreground"
                    )}
                  >
                    {order.status}
                  </Badge>
                </div>
                <p className="mt-3 text-sm font-semibold">
                  {formatCurrency(order.value)}
                </p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Recent ERP activity</CardTitle>
            <CardDescription>Latest inventory and purchasing events.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="divide-y">
              {data.recentActivities.map((activity) => (
                <div key={activity.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                  <span
                    className={cn(
                      "mt-1.5 size-2 rounded-full",
                      activityColors[activity.type] ?? "bg-muted-foreground"
                    )}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-medium">{activity.title}</p>
                      <Badge variant="outline" className="border bg-transparent">
                        {activity.type}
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
          </CardContent>
        </Card>
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  helper,
  icon: Icon,
  borderClassName,
  iconClassName,
}: {
  label: string;
  value: string;
  helper: string;
  icon: ComponentType<{ className?: string }>;
  borderClassName: string;
  iconClassName: string;
}) {
  return (
    <Card
      className={cn(
        "card-hover border-l-4 shadow-sm shadow-black/[0.02]",
        borderClassName
      )}
    >
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
        <Icon className={cn("size-4", iconClassName)} />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-semibold">{value}</div>
        <p className="mt-1 text-xs text-muted-foreground">{helper}</p>
      </CardContent>
    </Card>
  );
}

function InventoryErpDashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b pb-5">
        <Skeleton className="h-3 w-44" />
        <Skeleton className="h-8 w-72" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, index) => (
          <Skeleton key={index} className="h-32" />
        ))}
      </section>
      <section className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <Skeleton className="h-96" />
        <Skeleton className="h-96" />
      </section>
    </div>
  );
}

function InventoryErpDashboardError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-md border border-red-200 text-red-600">
            <Factory className="size-5" />
          </div>
          <CardTitle>Inventory / ERP dashboard unavailable</CardTitle>
          <CardDescription>
            The Inventory / ERP dashboard request failed. Confirm the API route
            is available.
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
