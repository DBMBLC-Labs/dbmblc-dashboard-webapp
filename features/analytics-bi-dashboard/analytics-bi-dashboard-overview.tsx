"use client";

import { AlertTriangle, BarChart3, Brain, ChartNoAxesCombined, RefreshCcw, Target, TrendingUp, UsersRound } from "lucide-react";
import { CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCompactCurrency, formatCurrency, formatNumber } from "@/features/sales-dashboard/formatters";
import { cn } from "@/lib/utils";
import { useAnalyticsBiDashboardOverview } from "./analytics-bi-dashboard-queries";

const impactColors: Record<string, string> = {
  High: "border-rose-300 text-rose-700",
  Medium: "border-amber-300 text-amber-700",
};

export function AnalyticsBiDashboardOverview() {
  const { data, error, isFetching, isLoading, refetch } =
    useAnalyticsBiDashboardOverview();

  if (isLoading) return <DashboardLoading />;
  if (error || !data) return <DashboardError onRetry={() => refetch()} />;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 border-b pb-5 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-medium uppercase text-muted-foreground">
            <span>Analytics / BI</span>
            <span className="size-1 rounded-full bg-muted-foreground/40" />
            <span>Insights</span>
          </div>
          <h1 className="text-2xl font-semibold">Analytics / BI dashboard</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Monitor executive KPIs, segment mix, forecast quality, anomalies, and cross-functional insights.
          </p>
        </div>
        <Button variant="outline" size="sm" className="gap-2" onClick={() => { refetch(); toast.info("Refreshing Analytics / BI dashboard"); }} disabled={isFetching}>
          <RefreshCcw className={cn("size-4", isFetching && "animate-spin")} />
          Refresh
        </Button>
      </header>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Metric label="Revenue" value={formatCurrency(data.summary.revenue)} helper="Current measured period" icon={TrendingUp} color="text-emerald-600" border="border-l-emerald-500" />
        <Metric label="Gross margin" value={`${data.summary.grossMargin.toFixed(1)}%`} helper="Weighted blended margin" icon={BarChart3} color="text-blue-600" border="border-l-blue-500" />
        <Metric label="Retention" value={`${data.summary.customerRetention.toFixed(1)}%`} helper="Customer retention rate" icon={UsersRound} color="text-indigo-600" border="border-l-indigo-500" />
        <Metric label="Forecast accuracy" value={`${data.summary.forecastAccuracy.toFixed(1)}%`} helper="Model confidence" icon={Target} color="text-amber-600" border="border-l-amber-500" />
        <Metric label="Anomalies" value={formatNumber(data.summary.anomalies)} helper="Requires investigation" icon={AlertTriangle} color="text-rose-600" border="border-l-rose-500" />
      </section>

      <section className="grid gap-4 xl:grid-cols-[1.4fr_0.6fr]">
        <Card className="card-hover">
          <CardHeader><CardTitle>KPI trend</CardTitle><CardDescription>Revenue and margin movement.</CardDescription></CardHeader>
          <CardContent>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.kpiTrend} margin={{ top: 8, right: 8, bottom: 4, left: 0 }}>
                  <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
                  <XAxis axisLine={false} dataKey="period" fontSize={12} tickLine={false} tick={{ fill: "var(--muted-foreground)" }} />
                  <YAxis axisLine={false} fontSize={12} tickFormatter={(value) => formatCompactCurrency(value)} tickLine={false} tick={{ fill: "var(--muted-foreground)" }} />
                  <Tooltip formatter={(value, name) => name === "revenue" ? formatCurrency(Number(value)) : `${Number(value).toFixed(1)}%`} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px" }} />
                  <Line type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="margin" stroke="#10b981" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
        <Card className="card-hover">
          <CardHeader><CardTitle>Segment mix</CardTitle><CardDescription>Contribution by customer segment.</CardDescription></CardHeader>
          <CardContent className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data.segmentMix} dataKey="value" innerRadius={52} outerRadius={86} paddingAngle={3} stroke="var(--card)" strokeWidth={3}>
                  {data.segmentMix.map((item) => <Cell key={item.segment} fill={item.color} />)}
                </Pie>
                <Tooltip formatter={(value) => `${value}%`} contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: "8px" }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </section>

      <Card className="card-hover">
        <CardHeader><CardTitle>Insight queue</CardTitle><CardDescription>Analytical findings that can drive decisions.</CardDescription></CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-3">
          {data.insights.map((insight) => (
            <div key={insight.id} className="rounded-lg border p-3">
              <div className="flex items-start justify-between gap-3">
                <Brain className="mt-0.5 size-4 text-primary" />
                <Badge variant="outline" className={cn("border bg-transparent", impactColors[insight.impact])}>{insight.impact}</Badge>
              </div>
              <p className="mt-3 text-sm font-medium">{insight.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{insight.description}</p>
              <p className="mt-3 text-xs text-muted-foreground">{insight.owner}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function Metric({ label, value, helper, icon: Icon, color, border }: { label: string; value: string; helper: string; icon: React.ComponentType<{ className?: string }>; color: string; border: string }) {
  return <Card className={cn("card-hover border-l-4 shadow-sm shadow-black/[0.02]", border)}><CardHeader className="flex flex-row items-center justify-between space-y-0 pb-1"><CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle><Icon className={cn("size-4", color)} /></CardHeader><CardContent><div className="text-2xl font-semibold">{value}</div><p className="mt-1 text-xs text-muted-foreground">{helper}</p></CardContent></Card>;
}

function DashboardLoading() {
  return <div className="space-y-6"><Skeleton className="h-24" /><section className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">{Array.from({ length: 5 }).map((_, index) => <Skeleton key={index} className="h-32" />)}</section><Skeleton className="h-96" /></div>;
}

function DashboardError({ onRetry }: { onRetry: () => void }) {
  return <div className="flex min-h-[60vh] items-center justify-center"><Card className="w-full max-w-md"><CardHeader><div className="mb-2 flex size-10 items-center justify-center rounded-md border border-red-200 text-red-600"><ChartNoAxesCombined className="size-5" /></div><CardTitle>Analytics / BI dashboard unavailable</CardTitle><CardDescription>Confirm the API route is available.</CardDescription></CardHeader><CardContent><Button onClick={onRetry} className="gap-2"><RefreshCcw className="size-4" />Retry</Button></CardContent></Card></div>;
}
