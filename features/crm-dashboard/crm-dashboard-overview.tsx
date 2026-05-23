"use client";

import {
  Activity,
  ArrowUpRight,
  BadgeDollarSign,
  CheckCircle2,
  CircleAlert,
  ContactRound,
  Handshake,
  RefreshCcw,
  UserRoundCheck,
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
import { cn } from "@/lib/utils";
import {
  formatCompactCurrency,
  formatCurrency,
  formatDateTime,
  formatNumber,
} from "@/features/sales-dashboard/formatters";
import { useCrmDashboardOverview } from "./crm-dashboard-queries";
import type { CrmDashboardOverview } from "./types";

const statusColors: Record<string, string> = {
  "New lead": "border-blue-300 text-blue-700",
  Negotiation: "border-amber-300 text-amber-700",
  Proposal: "border-indigo-300 text-indigo-700",
  Qualified: "border-emerald-300 text-emerald-700",
};

const activityColors: Record<string, string> = {
  Contact: "bg-blue-500",
  "Deal update": "bg-indigo-500",
  "Follow-up": "bg-emerald-500",
};

export function CrmDashboardOverview() {
  const { data, error, isFetching, isLoading, refetch } =
    useCrmDashboardOverview();

  if (isLoading) {
    return <CrmDashboardLoading />;
  }

  if (error || !data) {
    return <CrmDashboardError onRetry={() => refetch()} />;
  }

  return (
    <CrmDashboardContent
      data={data}
      isFetching={isFetching}
      onRefresh={() => refetch()}
    />
  );
}

function CrmDashboardContent({
  data,
  isFetching,
  onRefresh,
}: {
  data: CrmDashboardOverview;
  isFetching: boolean;
  onRefresh: () => void;
}) {
  const totalLeadSources = data.leadSources.reduce(
    (total, item) => total + item.leads,
    0
  );

  function handleRefresh() {
    onRefresh();
    toast.info("Refreshing CRM dashboard");
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
            <span>CRM</span>
            <span className="size-1 rounded-full bg-muted-foreground/40" />
            <span>Overview</span>
          </div>
          <h1 className="text-2xl font-semibold">CRM dashboard</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Track pipeline movement, relationship health, lead sources, and
            priority account follow-ups.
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
          <Badge variant="outline" className="border-blue-300 text-blue-700">
            CRM category
          </Badge>
        </div>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <SummaryCard
          label="Contacts"
          value={formatNumber(data.summary.totalContacts)}
          helper="Active relationship records"
          icon={ContactRound}
          borderClassName="border-l-blue-500"
          iconClassName="text-blue-600"
        />
        <SummaryCard
          label="Active deals"
          value={formatNumber(data.summary.activeDeals)}
          helper="Open opportunities"
          icon={Handshake}
          borderClassName="border-l-indigo-500"
          iconClassName="text-indigo-600"
        />
        <SummaryCard
          label="Pipeline value"
          value={formatCurrency(data.summary.pipelineValue)}
          helper="Weighted sales opportunity"
          icon={BadgeDollarSign}
          borderClassName="border-l-emerald-500"
          iconClassName="text-emerald-600"
        />
        <SummaryCard
          label="Conversion rate"
          value={`${data.summary.conversionRate.toFixed(1)}%`}
          helper="Lead to won deal"
          icon={UserRoundCheck}
          borderClassName="border-l-amber-500"
          iconClassName="text-amber-600"
        />
        <SummaryCard
          label="Follow-ups due"
          value={formatNumber(data.summary.followUpsDue)}
          helper="Needs action"
          icon={CircleAlert}
          borderClassName="border-l-rose-500"
          iconClassName="text-rose-600"
        />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <Card className="card-hover">
          <CardHeader className="flex flex-row items-start justify-between gap-4">
            <div>
              <CardTitle>Pipeline by stage</CardTitle>
              <CardDescription>Opportunity value and deal count.</CardDescription>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open pipeline view"
              onClick={() => toast.info("Pipeline view opened")}
            >
              <ArrowUpRight className="size-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.pipeline}
                  margin={{ top: 8, right: 8, bottom: 4, left: 0 }}
                >
                  <CartesianGrid
                    stroke="var(--border)"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    axisLine={false}
                    dataKey="stage"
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
                      name === "value"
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
                  <Bar dataKey="value" fill="var(--primary)" radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Lead sources</CardTitle>
            <CardDescription>Current lead acquisition mix.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="mx-auto h-44 max-w-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.leadSources}
                    dataKey="leads"
                    innerRadius={48}
                    outerRadius={76}
                    paddingAngle={3}
                    stroke="var(--card)"
                    strokeWidth={3}
                  >
                    {data.leadSources.map((item) => (
                      <Cell key={item.source} fill={item.color} />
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
              {data.leadSources.map((item) => (
                <div key={item.source} className="space-y-1">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <div className="flex items-center gap-2">
                      <span
                        className="size-2 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-medium">{item.source}</span>
                    </div>
                    <span className="text-muted-foreground">
                      {formatNumber(item.leads)}
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.round((item.leads / totalLeadSources) * 100)}%`,
                        backgroundColor: item.color,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Priority accounts</CardTitle>
            <CardDescription>Accounts that need the next clear action.</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Value</TableHead>
                  <TableHead className="hidden lg:table-cell">Next action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.priorityAccounts.map((account) => (
                  <TableRow key={account.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{account.company}</p>
                        <p className="text-xs text-muted-foreground">
                          {account.contactName} - {account.owner}
                        </p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "border bg-transparent",
                          statusColors[account.status] ??
                            "border-border text-muted-foreground"
                        )}
                      >
                        {account.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      {formatCurrency(account.value)}
                    </TableCell>
                    <TableCell className="hidden text-muted-foreground lg:table-cell">
                      {account.nextAction}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="card-hover">
          <CardHeader>
            <CardTitle>Relationship health</CardTitle>
            <CardDescription>Customer account attention levels.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.relationshipHealth.map((item) => (
              <div key={item.label} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className={cn("size-2 rounded-full", item.color)} />
                  <span className="text-sm font-medium">{item.label}</span>
                </div>
                <span className="text-sm font-semibold">
                  {formatNumber(item.count)}
                </span>
              </div>
            ))}
            <div className="rounded-md border p-3">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 size-4 text-emerald-600" />
                <div>
                  <p className="text-sm font-medium">Retention signal</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Most active accounts are healthy, with a small at-risk segment
                    needing timely follow-up.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <Card className="card-hover">
        <CardHeader>
          <CardTitle>Recent CRM activity</CardTitle>
          <CardDescription>Latest account and pipeline updates.</CardDescription>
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

function CrmDashboardLoading() {
  return (
    <div className="space-y-6">
      <div className="space-y-2 border-b pb-5">
        <Skeleton className="h-3 w-36" />
        <Skeleton className="h-8 w-56" />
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

function CrmDashboardError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="mb-2 flex size-10 items-center justify-center rounded-md border border-red-200 text-red-600">
            <Activity className="size-5" />
          </div>
          <CardTitle>CRM dashboard unavailable</CardTitle>
          <CardDescription>
            The CRM dashboard request failed. Confirm the API route is available.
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
